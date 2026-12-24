import type { Element, ElementContent, Parent, Root } from "hast";
import { SKIP, visit } from "unist-util-visit";

const OPENING_PAREN = /\((\s*)$/;
const TRAILING_PUNCTUATION = /^(?:\s*[)\].,;:!?])+/;

// About 200 px, which fits next to a list marker on a 320 px screen.
const MAX_UNBROKEN_LENGTH = 16;

/** Characters drawn on screen, without the MathML copy for screen readers. */
function visibleLength(node: Element): number {
  let length = 0;
  visit(node, (child) => {
    if (isElement(child) && classNameList(child.properties?.className).includes("katex-mathml")) {
      return SKIP;
    }
    if (child.type === "text") {
      length += child.value.replace(/[\s\u200b]/g, "").length;
    }
  });
  return length;
}

function classNameList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }
  return value == null ? [] : [String(value)];
}

function isElement(node: unknown): node is Element {
  return typeof node === "object" && node != null && (node as { type?: unknown }).type === "element";
}

function isInlineKatex(node: Element, parent: Parent | undefined): boolean {
  if (node.tagName !== "span" || !classNameList(node.properties?.className).includes("katex")) {
    return false;
  }
  const parentClasses = isElement(parent) ? classNameList(parent.properties?.className) : [];
  return !parentClasses.includes("katex-display");
}

/**
 * Browsers may break between inline math and adjacent punctuation, leaving
 * an opening parenthesis before the formula or punctuation after it stranded.
 * Wrap the formula and its punctuation so they travel together. Long formulas
 * are left alone: they have to wrap, or they would be wider than a phone screen.
 */
export function rehypeNoBreakMathPunctuation() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index: number | undefined, parent: Parent | undefined) => {
      if (index == null || parent == null || !isInlineKatex(node, parent)) {
        return;
      }

      const prev = parent.children[index - 1];
      const next = parent.children[index + 1];
      const opening = prev?.type === "text" ? prev.value.match(OPENING_PAREN) : null;
      const trailing = next?.type === "text" ? next.value.match(TRAILING_PUNCTUATION) : null;
      if ((opening == null && trailing == null) || visibleLength(node) > MAX_UNBROKEN_LENGTH) {
        return;
      }

      const children: ElementContent[] = [];
      if (opening != null && prev?.type === "text") {
        const start = opening.index ?? 0;
        children.push({ type: "text", value: prev.value.slice(start) });
        prev.value = prev.value.slice(0, start);
      }
      children.push(node);
      if (trailing != null && next?.type === "text") {
        children.push({ type: "text", value: trailing[0] });
        next.value = next.value.slice(trailing[0].length);
      }

      parent.children.splice(index, 1, {
        type: "element",
        tagName: "span",
        properties: { style: "white-space: nowrap" },
        children,
      });
      // Do not descend into the new wrapper, or the math would be wrapped again.
      return SKIP;
    });
  };
}
