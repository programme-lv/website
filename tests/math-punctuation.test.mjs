import assert from "node:assert/strict";
import test from "node:test";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import { rehypeNoBreakMathPunctuation } from "../lib/rehype-no-break-math-punctuation.ts";

const renderer = unified()
  .use(remarkParse)
  .use(remarkMath)
  .use(remarkRehype)
  .use(rehypeKatex)
  .use(rehypeNoBreakMathPunctuation);

test("punctuation following inline math stays with the formula", () => {
  for (const punctuation of [".", ",", ":", ";", ").", ") ,", "!", "]?", " ."]) {
    const tree = renderer.runSync(renderer.parse(`Before $X$${punctuation} after.`));
    const [before, wrapper, after] = tree.children[0].children;

    assert.equal(before.value, "Before ");
    assert.equal(wrapper.properties.style, "white-space: nowrap");
    assert.deepEqual(wrapper.children[0].properties.className, ["katex"]);
    assert.equal(wrapper.children[1].value, punctuation);
    assert.equal(after.value, " after.");
  }
});

test("opening parentheses and trailing punctuation share a wrapper", () => {
  const tree = renderer.runSync(renderer.parse("Before ($X$). After."));
  const wrapper = tree.children[0].children[1];

  assert.equal(wrapper.properties.style, "white-space: nowrap");
  assert.equal(wrapper.children[0].value, "(");
  assert.deepEqual(wrapper.children[1].properties.className, ["katex"]);
  assert.equal(wrapper.children[2].value, ").");
});

test("a long formula can still break to fit a phone screen", () => {
  const tree = renderer.runSync(renderer.parse("Before ($2+12+17=3+7+21=2+7+22$), after."));
  assert.deepEqual(tree.children[0].children[1].properties.className, ["katex"]);
});

test("math without adjacent punctuation and display math are not wrapped", () => {
  const inline = renderer.runSync(renderer.parse("Before $X$ after."));
  assert.deepEqual(inline.children[0].children[1].properties.className, ["katex"]);

  const display = renderer.runSync(renderer.parse("$$\nX\n$$"));
  assert.deepEqual(display.children[0].properties.className, ["katex-display"]);
  assert.deepEqual(display.children[0].children[0].properties.className, ["katex"]);
});
