# GOmotions

EmDash + Astro on Cloudflare Workers.

## Run it
```sh
npm install
npm run dev
```
Admin: http://localhost:4321/_emdash/admin

## Deploy (Cloudflare Workers Builds)
Worker `gomotions` > Settings > Build > connect this repository.
Production branch `main`. Build command: leave empty (`postinstall` builds).
Deploy command: `npx wrangler deploy`.

Bindings are in `wrangler.jsonc`: D1 `gomotions-emdash`, R2 `gomotions-media`, KV `gomotions-session`.
After the first deploy, open `/_emdash/admin` right away and create the admin account:
until then anyone who finds the address can claim it.

## Admin screens (under Plugins)
| Screen | What it does |
| --- | --- |
| Theme Studio | Colours, fonts, type, shape, motion. Live preview, draft, publish, history, presets, JSON export |
| Search engines | Google, Bing, Yandex, Pinterest, Meta codes; sitemap; IndexNow; Cloudflare Web Analytics |
| AI visibility | Business profile (structured data), crawler rules, llms.txt, Markdown copies, crawler log, monthly question log |
| Forms | EmDash forms, ready for the contact form |

Per page and post, use the SEO panel in the editor.

## Content and addresses
Public addresses match the previous WordPress site, with a trailing slash. A page under another page
has its address in the field "Web address". Old shop and archive addresses answer with a 301.
`seed/seed.json` is built by `python3 scripts/make-seed.py`. On a site that is already set up, open
**Site structure** in the admin and press **Load structure**.

## Going live
The site stays hidden from search until Settings > General > Go live.

## Not set up yet
Original texts and blog posts (import from WordPress), full design, shop and payments, contact form, outgoing email, custom domain.
