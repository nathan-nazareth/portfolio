# portfolio

Nathan Nazareth's portfolio site: a static, zero-JavaScript site built from TypeScript at build time and served as Cloudflare Workers static assets.

## What it is

- One page per project, plus an index, an about page with a contact form, a thank-you page and a 404, all generated from the project list and the profile.
- No JavaScript reaches the browser. One stylesheet, one self-hosted display font.
- The Open Graph card, JSON-LD, sitemap, robots.txt and security headers are generated alongside the pages.
- Every project gets its own preview card, so a shared project link shows that project.
- A project can show a screenshot; the package ships the file and the page serves it.

## Layout

Node 24 or newer is required (`npm ci` installs the dev tooling; nothing else is needed).

| path | what lives there |
| --- | --- |
| `src/packages/projects` | the project list and the profile |
| `src/packages/site` | the renderer, styles, fonts, headers, preview card |
| `scripts/build-site.ts` | writes `dist/` |
| `scripts/check-links.ts` | checks the links that leave the site |
| `scripts/log-decision.ts` | appends one row to `decisions.tsv` |
| `src/packages/*/tests` | behavioural tests, one file per package |

Both packages are deep modules: import them through their entry points (`src/packages/projects/index.ts`, `src/packages/site/index.ts`), never their internals. `npm run lint:boundaries` enforces that, including for tests.

## Commands

| command | what it does |
| --- | --- |
| `npm run build` | renders the site into `dist/` |
| `npm test` | runs the vitest suite |
| `npm test -- --coverage` | the suite with a v8 coverage report |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint:boundaries` | dependency-cruiser rules |
| `npm run validate` | checks the built pages with html-validate |
| `npm run check:links` | asks every external link the site points at |
| `npm run check` | typecheck, boundaries, tests, build (which checks internal links), validate |
| `npm run deploy` | build, then `wrangler deploy` |

## Editing content

Edit `src/packages/projects/lib/data.ts`. The build fails on unsound data: duplicate slugs, empty copy, links that are not `https` URLs, a shipped project with nowhere to link.

Add `email` to the profile and the site shows a mailto link in the nav and the footer, and puts the address in the structured data. Leave it out and no contact link appears.

The `about` section of the profile holds everything the about page says about you: your age, where you live, how you are schooled, what you are working on, how you work, what you are looking for, and the contact form's endpoint. The age is a number in one place, so every sentence that mentions it moves together. Update it on your birthday.

The contact form is a plain HTML form that posts to the Formspree endpoint in the profile. It carries a honeypot field, and the Content-Security-Policy allows that one host and nothing else. A message lands in your inbox and the sender lands on `/thanks`.

The preview card draws the project name and tagline with a bitmap font that covers `A–Z`, an exclamation mark, a comma, a colon, a hyphen, a period and a space. Anything else fails the build rather than drawing a blank.

The build also checks every internal link in every page: a link to a page or a fragment that does not exist fails the build.

`npm run check:links` checks the links that leave the site. A missing page fails; a rate limit or a timeout is only a warning.

A screenshot lives in `src/packages/projects/assets/`. Give the project a `shot` with its route, alt text and size, and the build refuses a shot the package does not ship.

## Deploying

`npm run deploy` publishes `dist/` as Workers static assets. `wrangler.jsonc` points at `dist/` and serves `404.html` for unknown paths. The live site is <https://portfolio.n8-nazareth.workers.dev>.

## Notes

- Fraunces is vendored at `src/packages/site/assets/fonts/`. The site makes no third-party request.
- The vendored font is instanced: one optical size, weights 500 to 700, 32 KB. A metric-matched Georgia fallback stands in until it loads, so the swap does not move the text.
- The Content-Security-Policy allows the inline JSON-LD by hash, so it stays strict without `'unsafe-inline'`.
- The policy allows `form-action` to Formspree only, because the contact form posts there and nowhere else.
- The preview card is drawn from the project list. Cards live at `/og.png` and `/og/<slug>.png`.
- Screenshots live in `src/packages/projects/assets/` and are served from `/shots/<file>`. The one on the site is a WebP, 16 KB, shot in the repository of the project it shows.
- The tests check that every page balances its tags, that the JSON-LD parses, and that each page keeps its own preview card.
- `HSTS`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` and `frame-ancestors 'none'` are set for every response; fonts and preview cards are cached for a week.
