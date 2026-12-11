# House rules

EmDash on Astro, running on Cloudflare Workers (D1, R2, KV). This repo is the
skeleton for client sites. Content and design come later.

## Where things live
- `src/site/`: what differs per client (language, routes, Markdown shape).
- `src/kit/`: shared by every client. No client names, no copy.
- `src/plugins/studio/`: Theme Studio (design). Admin only.
- `src/plugins/visibility/`: search engine and AI visibility screens. Admin only.
- `seed/seed.json`: collections and block types for a fresh database.

## Rules
- Design values are CSS variables from the theme. No hard-coded colours or fonts in components.
- Structure and design stay apart: editors change content, only admins change design.
- One block type, one component in `src/components/blocks/`, registered in `Sections.astro`.
- Every public page gets its head from `EmDashHead` through `Base.astro`.
- New admin routes use `permission: 'settings:manage'`.
- Clean every stored value before it reaches HTML, CSS or a file.
- Keep every old URL, or add a 301 redirect.
- Respect `prefers-reduced-motion`. Text meets WCAG AA.

## Before finishing
`npm run check && npm test && npm run build`
