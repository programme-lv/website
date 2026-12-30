# Logo

Three strokes, `[ ]` above a `_`, on a grid of 16 x 16 squares. Every stroke is 2 squares thick and the right bracket is 1 lower. In the name they are the `o`.

| File | Where it is shown |
| --- | --- |
| `components/logo-drawings.json` | Header from `md` up, without the name, at 24 pixels. In winter it is the same drawing as in `favicon.ico`. To stay sharp at another size, it needs other drawings. |
| `app/favicon.ico` | Browser tab: 16, 20, 24, 32, 48 and 64 pixels. The squares do not fit into the three smallest, so those have drawings of their own. |
| `app/apple-icon.png` | Home screen of a phone. It has no rounded corners, because phones cut them off themselves. |
| `public/link-preview.png` | Next to a shared link, unless the page has a [picture of its own](link-previews.md). |
| `assets/logo.svg` | The name: the title of the About page, and on the picture for a task link. It is 132 x 19 squares, so it is sharp at 264 x 38 or 396 x 57 pixels. |

## Through the year

The logo in the header changes by itself, at midnight in Latvia. `lib/logo-day.ts` decides which drawing a date has. Everywhere else the logo stays the everyday one.

- A season only changes the colours of the brackets. Winter has the everyday ones.
- A special day has a drawing of its own, for that one day. Nothing stays for a whole month.
- Easter and Programmers' Day are calculated for every year. LIO rounds are not: add their dates to `contests` every autumn, from the [LIO calendar](https://lio.lv/kalend/kalend.htm). If nobody does, only the cup is missing.
- The root layout renders `components/logo-icon.tsx` on the server, and the header gets it through `LogoContext`. So a page contains one drawing instead of all 18, and the clock of the visitor does not matter. A page that stays open at midnight changes when it is reloaded.

## Changing the files

- Next.js finds the two files in `app/` by their names and adds a hash of their content to the address, so a new icon replaces the old one in browsers at once. Do not list icons in `metadata`, and do not keep a second `favicon.ico` in `public/`.
- When `link-preview.png` changes, give it a new name in `config/site.ts`. Chat apps remember pictures by their address.
- The private project docs repository keeps the drawings, animations and design rules in `logo/`. See `logo/README.md` there for the build instructions. Edit the sources there and run `node website.mjs /path/to/website` from `logo/src/` to regenerate the files in the table above.
