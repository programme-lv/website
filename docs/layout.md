# Site shell

Platform pages use [components/layout.tsx](../components/layout.tsx). Header and footer backgrounds are full-bleed. Default inner content is capped at `--page-max` (`68rem`) via `max-w-(--page-max)`. Task statement pages use `readingWidth` to align header/footer content with the statement's `75ch` reading width (plus the shell's horizontal padding).

The header is one row and is not sticky. Scroll and it leaves. From `md` up it starts with the [logo](logo.md), which links to `/tasks`. There is no name beside it, because visitors know where they are, and no logo below `md`, to keep the bar uncluttered. Tabs are Uzdevumi and Iesūtījumi, plus [Klases](classes.md) for teacher accounts and Admin for admin. Each tab shows its Tabler icon (`IconListCheck` for Uzdevumi, `IconInbox` for Iesūtījumi, `IconUsers` for Klases) before the label, and the same icons appear in the hamburger modal. Current tab uses a 3px `#0f62fe` underline. Jaunumi ([changelog](changelog.md)) and Par mums live in the footer only. Below `md`, tabs collapse into the hamburger modal so the bar stays one layer. The [bell](notifications.md) sits next to the username.

`/about` opens with the text in `content/about.md`. The page reads the file at request time, so `outputFileTracingIncludes` in `next.config.js` must list it, as for the [changelog](changelog.md#constraints). The text is in English on an otherwise Latvian page. If it is replaced with a Latvian one, remove `lang="en"` from its `<article>`.

The footer email is not in the first HTML; it is assembled in the client after 2s. Until then the address shows as `...`.

`/tasks/[id]` is a normal scrolling page on a white background, with content capped at `75ch`. Illustration, title, and origin share the top row with CPU/RAM and Iesūtīt risinājumu from `md` up; on smaller screens these stack. Admins see an icon-only edit link in the title row. Origin prefers `origin_notes_short.lv` and falls back to `origin_notes.lv` for older backends or missing short notes. Statement prose is left-aligned at every breakpoint (`lang="lv"` on the article); subtasks/scoring precede examples. The statement retains the shell's horizontal inset on mobile.

Monaco is not mounted until Iesūtīt risinājumu. From `md` up, that button opens a modal that `next/dynamic`s the editor with `ssr: false`. Below `md`, it goes to `/tasks/[id]/submit` (`wide`). Guests get the login modal instead. If that login was opened from the submit control, sign-in reopens the submit modal (`md+`) or `/submit` (below `md`). Navbar login on the task page does not. Draft code and language live in `sessionStorage` until the browser restarts. The editor chrome is one bar at the top (“Iesūtīt risinājumu”, language, Iesūtīt) and Atvērt failu in a bar under the editor. Atvērt failu only seeds the editor from a local file (not uploaded). Language follows the file extension if it matches an enabled `listProgrammingLanguages` id.

For signed-in users with submissions for the task, the controls show Mani iesūtījumi linking to the filtered submission list and the user's best score. Submission existence and scores refresh every 15 seconds; no inline submission list is shown here.

`/submissions/{id}` uses the same `main` `px-4` as other pages. The public `id` is last in the metadata row, light and muted.

Default `main` is `min-h-[calc(100vh-3rem)]`, so the footer sits below the first viewport. Auth routes do not use this shell.

## Printing

Browser printing (`Ctrl+P`) is handled with Tailwind `print:` utilities, not JavaScript. The shell hides its header, footer, and mobile menu; the task page hides the submit/edit/Mani iesūtījumi controls and all copy icons. The CPU/RAM limits stay visible because they belong to the printed statement.

`main` and the page wrapper drop their viewport min-heights in print so a trailing blank sheet is not added. `styles/globals.css` adds the rules utilities cannot express: a white page background, `break-after: avoid` on headings, `break-inside: avoid` for tables, code, and statement figures (so an image never separates from its caption or splits across a sheet), images capped to the printable column, and exact color adjustment for code blocks. Keep interactive-only controls out of print by adding `print:hidden` at the control, not by hiding whole content sections.

Example cards and visible-input cards must not split either. Chrome ignores `break-inside: avoid` on flex items and on boxes containing a flex row, so in print their wrapping flex containers become `print:block`, each card becomes `print:w-full`, and the input/output row inside each card becomes `print:block`. This stacks examples and visible-input cards instead of laying them side by side; without it a card can be cut at a page boundary or lose its output. The page, article, and statement wrappers also drop their bottom padding in print (`print:pb-0`) so a few trailing pixels do not create an empty last sheet.
