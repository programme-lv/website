# Links, previews and missing pages

- `app/(platform)/tasks/[task_id]/opengraph-image.tsx` draws the image shown when
  a task link is shared in a chat. Fonts are in `assets/fonts` because the image
  renderer cannot use the website's web fonts. Page-level `openGraph` replaces the
  default from `app/layout.tsx` instead of merging with it, so repeat the site name
  and locale there. A page without a picture of its own also needs
  `images: [siteConfig.linkPreview]`, the one with the [logo](logo.md).
- The preview text is the start of the statement. `lib/task/summary.ts` turns
  Markdown and formulas into plain text.
- `getTaskById` returns the backend's `404` as a normal error response and throws
  on other failures. Pages call `notFound()` for the first, so a wrong link shows
  "Lapa nav atrasta" with status 404, and an outage shows `app/error.tsx`.
  `getSubmission` returns null in the same case. That page still has status 200,
  because `loading.tsx` has already started the response.
- `app/sitemap.ts` lists tasks, filtered task lists and changelog entries on request;
  the backend is not available during the build. Next.js copies addresses into the XML
  as they are, so `&` has to be written as `&amp;`, or search engines reject the file.
  `app/robots.ts` points to it. Cloudflare can add its
  own rules above ours in the public `robots.txt`; see [llms.txt](llms-txt.md).
- Pass every address taken from the query string through `safeRedirect`
  (`lib/safe-redirect.ts`) before navigating to it.

To check: `curl -s -o /dev/null -w '%{http_code}' <site>/tasks/no-such-task` prints
`404`, and the `og:image` address of a task page returns a PNG with Latvian letters.
