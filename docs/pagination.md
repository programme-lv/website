# Pagination controls

`components/pagination-control.tsx` renders the submissions list pagination.
Page numbers, previous and next are native `next/link` anchors whose `href` is
present in the server-rendered HTML. This is deliberate: pagination must work
on a cold server render, before React hydration, and without JavaScript. Do not
go back to React Aria buttons with `onPress` or `router.push`, and do not add a
"changing page" pending state. A lost first tap, or a permanently disabled
control after an aborted navigation, is the failure mode this design avoids.

## Link construction

All URL building lives in `lib/pagination.ts` and is covered by
`tests/pagination.test.mjs`.

- `paginationHref(pathname, searchParams, page, limit?)` copies the current
  search params before changing anything, so the readonly object supplied by
  `useSearchParams` is never mutated. Existing `search`, `task_id`, `mine`,
  `limit` and unrelated params survive.
- A `limit` prop wins when it is provided. When it is omitted, an existing URL
  `limit` is preserved and no default is written, so the server-side default
  still applies.
- The page is always normalized to a positive integer. `paginationNavigation`
  returns null for previous on page 1 and for next on the last page, which is
  what selects a disabled placeholder instead of an invalid link.
- `visiblePageTokens` supplies page numbers and noninteractive ellipsis tokens.

Links set `prefetch={false}`. Pagination must not speculatively fetch adjacent
result pages or cache a snapshot of the realtime submission list. The existing
fetch happens on activation, and the native anchor still navigates before
JavaScript loads.

## Accessibility and layout

Each control is a single anchor, or a single noninteractive placeholder at an
edge. Do not wrap a link in a button or add extra tab stops.

- The current page anchor has `aria-current="page"` and `data-active="true"`.
- First-page previous and last-page next render as `<span role="link"
  aria-disabled="true" aria-label="...">` with no `href`.
- Ellipsis stays a noninteractive `Pagination.Ellipsis` span.
- Labels remain `Iepriekšējā lapa` and `Nākamā lapa`.
- The anchors keep the HeroUI `pagination__link` / `pagination__link--nav`
  classes so sizes and spacing match the previous RAC controls, alongside the
  existing grey pill and blue active classes.

The HeroUI `Pagination` root, content and item wrappers remain for layout. The
`prevNext` variant is the compact control used below `md`; the default `full`
variant shows page numbers from `md` upwards.

## Server rendering and no-JS

The `/submissions` page awaits `listSubmissionsServerSide` before rendering its
toolbar and table. Keep this content visible in the completed HTML, without a
route-level `loading.tsx` or a `<Suspense>` fallback around it. These boundaries
can stream the real markup into hidden containers and rely on an inline script
to reveal it. With JavaScript disabled, only the fallback remains visible.

This route deliberately forgoes a route-level loading skeleton so that its links
and list do not depend on scripts. Navigation may wait for the server data. Do
not restore a loading boundary without preserving usable no-JS pagination.

## Verification

Run `npm test`. The pure tests cover encoding, parameter preservation, limit
precedence, readonly input, page normalization, previous/next bounds and
ellipsis tokens. Browser acceptance is separate: use Chromium and Firefox with
`javaScriptEnabled: false`, load `/submissions`, and confirm a visible next link
navigates to page 2, previous returns to page 1, the active page has
`aria-current="page"`, and existing query params survive. Repeat at 820 and 744
pixels wide; the compact `prevNext` control is the only pagination at 744.
Also repeat a first tap on a tablet-sized viewport after a cold render with
JavaScript enabled to cover the original hydration-readiness case.
