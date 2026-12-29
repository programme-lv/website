# Logo

Three strokes, `[ ]` above a `_`, on a grid of 16 x 16 squares. Every stroke is 2 squares thick and the right bracket is 1 lower. In the name they are the `o`.

| File | Where it is shown |
| --- | --- |
| `components/logo-icon.tsx` | Header from `md` up, without the name, at 24 pixels. The same drawing as in `favicon.ico`. To stay sharp at another size, it needs another drawing. |
| `app/favicon.ico` | Browser tab: 16, 20, 24, 32, 48 and 64 pixels. The squares do not fit into the three smallest, so those have drawings of their own. |
| `app/apple-icon.png` | Home screen of a phone. It has no rounded corners, because phones cut them off themselves. |
| `public/link-preview.png` | Next to a shared link, unless the page has a [picture of its own](link-previews.md). |
| `assets/logo.svg` | The name, on the picture for a task link. |

- Next.js finds the two files in `app/` by their names and adds a hash of their content to the address, so a new icon replaces the old one in browsers at once. Do not list icons in `metadata`, and do not keep a second `favicon.ico` in `public/`.
- When `link-preview.png` changes, give it a new name in `config/site.ts`. Chat apps remember pictures by their address.
- The drawings and all other forms of the logo (one colour, for dark backgrounds, seasons, special days) are in the project's `logo/` folder, next to this repository. Its `README.md` has the rules and the build.
