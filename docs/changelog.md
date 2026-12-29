# Changelog (Jaunumi)

`/changelog` lists user-facing news in Latvian, newest first. Each entry also has
its own page at `/changelog/<slug>`, meant for sharing. The footer links to the list.
Engineering history belongs in the separate docs repository's `CHANGELOG.md`.

There is no database or admin page. An entry is one Markdown file, and publishing
it means releasing the website, so an entry goes live with the feature it describes.

## Add an entry

Create `content/changelog/yyyy-mm-dd-slug.md`:

```markdown
# Title

The first paragraph is also the description in link previews.

More text, lists and [links](/tasks) are optional.
```

- The file name sets the date and the URL. Use lowercase ASCII letters, digits and hyphens in the slug.
- Keep a slug once it is released, because people share the link. Changing the date part is safe.
- Use root-relative links for programme.lv pages.
- Put images in `public/changelog/` and refer to them as `/changelog/<file>`.

`yarn test` checks every file. A bad name, missing title or reused slug fails CI.

## Constraints

- Pages read the files at request time. `outputFileTracingIncludes` in `next.config.js`
  copies them into the standalone image; without it, the pages work in `yarn dev`
  and fail in production.
- WhatsApp and similar apps build previews from the Open Graph tags on the entry
  page. Those tags need absolute URLs, which come from `metadataBase` in
  `app/layout.tsx`. The picture (`linkPreview` in `config/site.ts`) has an opaque
  background because previews may show transparency as black.

## Verification

Run `yarn build`, start the server from a copy of `.next/standalone`, then open
`/changelog` and one entry. Check that `og:title`, `og:description` and an
absolute `og:image` are in the entry's HTML.
