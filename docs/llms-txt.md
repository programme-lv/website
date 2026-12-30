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

## What it does not do

No AI company says that its assistant uses the file when it chooses websites, and
[Google Search ignores it](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
Assistants find websites through search. What matters there:

- Pages are complete in the server's HTML, including filtered task lists. Most AI
  crawlers do not run JavaScript.
- The title and description of a page are what a search result shows. `/tasks` and
  `/about` still have the general description from `config/site.ts`.
- `robots.txt` and Cloudflare let search crawlers in: `OAI-SearchBot`,
  `Claude-SearchBot`, `PerplexityBot`, `Googlebot` and `bingbot`. Cloudflare has
  its own settings for AI crawlers, which can override `app/robots.ts`.

## Verification

`curl -s https://programme.lv/llms.txt` shows the file; compare the number of tasks
with `/tasks`. `curl -s https://programme.lv/robots.txt` shows whether Cloudflare
added rules. A request with a crawler's name in `User-Agent` does not prove that
the real crawler gets in, because Cloudflare also checks its IP address; look at
the security events in Cloudflare.
