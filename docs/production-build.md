# Production build

`yarn build` (`next build`) type-checks. Pull requests run it in the Dockerfile builder stage (`publish-ghcr.yml`), so a type error fails the PR check. The release tag reuses that image instead of building again.

Success API payloads are `{ status: "success", data }`. For `{ message: string }` bodies the string is `data.message`. Error payloads keep `message` on the response root. Do not read `response.message` after narrowing to `status === "success"`.
