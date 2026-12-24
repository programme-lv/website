const SYMBOLS: Record<string, string> = {
  leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", ne: "≠", lt: "<", gt: ">",
  times: "×", cdot: "·", ldots: "...", dots: "...", cdots: "...", circ: "°",
};

function plainMath(tex: string): string {
  return tex
    .replace(/\\([a-z]+)/g, (_, name: string) => SYMBOLS[name] ?? " ")
    .replace(/[\\{}^_$]/g, "");
}

/** The start of a Markdown statement as plain text, for link previews. */
export function statementSummary(markdown: string, maxLength = 200): string {
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)(\{[^}]*\})?/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/\$\$?([^$]+)\$\$?/g, (_, tex: string) => plainMath(tex))
    .replace(/^\s*(#+|[-*]|\d+\.)\s+/gm, "")
    .replace(/[*`]|__/g, "")
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:!?])/g, "$1")
    .trim();
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[.,;:(-]+$/, "") + "...";
}
