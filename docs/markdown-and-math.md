# Markdown and math rendering

Task statements are converted to HTML by `lib/render-md.ts` using Remark, Rehype, and `rehype-katex`.
Some newer statement sections use `components/markdown-renderer.tsx`, but both paths rely on KaTeX markup and its matching stylesheet.

## Pandoc image attributes

Olympiad statements use Pandoc attribute lists on images:

```markdown
![Dzelzceļu tīkla piemērs, N=10](pacelam.png){width=24em}
```

CommonMark leaves `{width=24em}` as text. `lib/pandoc-image-attrs.ts` consumes that suffix and both renderers apply it as CSS `width` / `height`.

- Bare number: pixels (`{width=300}` → `300px`)
- Allowed units: `%`, `em`, `rem`, `px`, `ex`, `ch`, `vw`, `vh`, `cm`, `mm`, `in`, `pt`, `pc`
- Other values are ignored (do not put them in `style`)
- HTML `<img width=300>` still works; `rehypeFixImages` only fills width from the stored file when neither an HTML nor a CSS width is set

After changing the parser:

1. Render a story containing `![alt](file.png){width=24em}`.
2. Confirm `{width=24em}` is not visible as text.
3. Confirm the image's computed width is `24em`.

The alt text becomes the caption. For an image without a caption, leave it empty.

## Punctuation around inline math

Browsers may break the line between inline math and adjacent punctuation, leaving `(` at the end of a line or a period alone on the next line.
`lib/rehype-no-break-math-punctuation.ts` wraps inline math with an adjacent opening parenthesis or trailing punctuation (`)`, `]`, `.`, `,`, `;`, `:`, `!`, `?`), including optional whitespace, in a `<span style="white-space: nowrap">`.
Formulas with more than 16 visible characters are not wrapped this way, because they have to break at their own operators to fit a phone screen. KaTeX does not break after commas; use `\allowbreak` in long lists.
It runs after `rehype-katex` in both pipelines (`lib/render-md.ts` for statements and `components/markdown-renderer.tsx` for React-rendered sections), and skips display math wrapped in `katex-display`.
The visitor must keep returning `SKIP`, otherwise the newly created wrapper is visited again and the math gets wrapped repeatedly.

Verify with a statement containing `($1 \leq K \leq 99$).`: slowly narrow the text column (or resize the viewport) and confirm the parentheses and period stay with the formula.

## Interactive task traces

Interactive tasks store each example as a single trace (`examples[].trace` on the task API) instead of an input/output pair.
`app/(platform)/tasks/[task_id]/interaction-trace.tsx` splits it into messages on lines that contain exactly `---` and renders alternating blocks: the first block comes from the judging system, the second from the solver, and so on.
A leading `---` makes the solver speak first, and messages may span multiple lines.
The per-example note (`examples[].md_note`) is markdown and can contain KaTeX and statement images.

## KaTeX version constraint

`rehype-katex` 7 renders with KaTeX 0.16 and expects the KaTeX 0.16 CSS class names.
Keep the direct `katex` dependency on the latest compatible 0.16 release unless `rehype-katex` adds support for a newer major version.

Using KaTeX 0.18 CSS with the 0.16 renderer breaks formula sizing.
For example, the renderer emits `sizing reset-size6 size3` for a superscript, while KaTeX 0.18 CSS targets `katex-sizing reset-size6 size3`.
The formula remains positioned as a superscript, but its font size incorrectly matches the base text.

After changing either dependency:

1. Run `yarn build`.
2. Open a task containing an exponent such as `10^{18}`.
3. Verify that the superscript's computed font size is 70% of the surrounding KaTeX base size.
