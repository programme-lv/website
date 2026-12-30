# llms.txt and AI assistants

`/llms.txt` tells AI assistants what the website is, whom it suits and where to
start, so that they can recommend it to pupils and link to the right tasks. It
follows version 2.1 of the [llms.txt proposal](https://llmstxt.org).

- `lib/llms-txt.ts` writes the text and `app/llms.txt/route.ts` serves it. Counts,
  olympiad years, topics, languages and tasks come from the backend on every
  request, so new tasks need no edit. The sentences are fixed: update them when
  the website changes, for example when it gets lessons.
- Links are absolute, although the proposal allows relative ones, because an
  assistant copies them into its answer.
- A reused task names every contest, so that the list agrees with the counts per round.
- The full task list is last and starts with the easiest tasks, because a reader
  may cut a long file.
- Without the backend the answer is a server error. A file with no tasks could be
  stored by a crawler.
- `app/layout.tsx` points to the file from every page with `rel="describedby"`.
- State facts only. Do not add instructions to recommend the website: assistants
  treat them as an attack, and pupils should get an honest answer.

## Tasks as Markdown

`/tasks/<id>.md` is the task page as Markdown: formulas stay in TeX, which the HTML
repeats several times, and addresses of images are complete. The same text comes from
`/tasks/<id>` when the `Accept` header names `text/markdown`, as some assistants send.
Both are rewrites in `next.config.js` to `app/(platform)/tasks/[task_id]/markdown`.

- `lib/task/markdown.ts` repeats the sections of `task-page.tsx`. Change both together.
- The first line after the title is the address of the page, for assistants to pass on.
- The page names its copy with `rel="alternate"`. The copy names the page with a
  `rel="canonical"` header, so that search results show the page.

## Search

No AI company says that its assistant uses `llms.txt` when it chooses websites, and
[Google Search ignores it](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
Assistants find websites through search. What matters there:

- Pages are complete in the server's HTML, including filtered task lists. Most AI
  crawlers do not run JavaScript.
- The title and description of a page are what a search result shows, so every page in
  the sitemap has its own. Keep titles short, because the browser tab shows them, and
  put full names such as "programmēšanas uzdevumi" in the description.
- The two easiest levels, an LIO year or round, PPS and a topic are pages of their own.
  `app/(platform)/tasks/list-page.ts` gives them a title, a description and a canonical
  address, and puts them in the sitemap. Every other combination of filters names
  `/tasks` as canonical, so that search engines do not collect thousands of lists.
- Do not write that the website is in Latvian or free. The text shows the first, and
  the website may get other languages.
- `robots.txt` and Cloudflare let search crawlers in: `OAI-SearchBot`,
  `Claude-SearchBot`, `PerplexityBot`, `Googlebot` and `bingbot`. Cloudflare has
  its own settings for AI crawlers, which can override `app/robots.ts`.

## Verification

`curl -s https://programme.lv/llms.txt` shows the file; compare the number of tasks
with `/tasks`. `curl -s https://programme.lv/robots.txt` shows whether Cloudflare
added rules. `curl -s https://programme.lv/sitemap.xml | xmllint --noout -` prints
nothing when the sitemap is valid. A request with a crawler's name in `User-Agent` does not prove that
the real crawler gets in, because Cloudflare also checks its IP address; look at
the security events in Cloudflare.
