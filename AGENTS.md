# GOmotions website: house rules

This is the GOmotions website, an EmDash (Astro) site on Cloudflare Workers with D1 and R2.
`plan/brief.md` is the source of truth. Read it before every phase and refer back to it.

## House rules

- Verify every EmDash API against the EmDash docs MCP (`search_docs`) before using it. Do not rely on memory.
- Server-rendered (`output: "server"`). No `getStaticPaths` for CMS content.
- Pages are built from a `blocks` field. One block type per section type, one Astro component per block type, registered with `defineBlockComponents`.
- Block field names follow EmDash editor conventions: `headline`, `eyebrow`, `{x}_label` + `{x}_url`, `image` + `image_caption`, `anchor_id`. Use one `variant` select instead of duplicate blocks.
- Styling uses tokens from `src/styles/tokens.css` only. No hard-coded colours, sizes or fonts in components.
- Dark mode uses `.dark` / `.light` on `<html>` plus `light-dark()` colours (EmDash convention).
- All editable text lives in EmDash (blocks, menus, site settings). Nothing hard-coded.
- Images use `<Image>` from `emdash/ui`; only the main above-the-fold image gets `priority`. Links from fields pass through `sanitizeHref()`.
- SEO via `<EmDashHead>`. Navigation via `getMenu()`. Identity via `getSiteSettings()`.
- No client JavaScript unless essential. Respect `prefers-reduced-motion`.
- Definition of Done: Lighthouse >= 95 in all four, 0 axe violations, WCAG 2.2 AA, no layout shift, works at 375px and 1440px in both themes.
- Work one phase at a time. Stop and wait for Gent's approval after each phase.

Phases: 1 tokens + styleguide → 2 forms/bookings/shop approach → 3 `seed.json` (block types first) → 4 block components in batches → 5 base layout → 6 content → 7 QA → 8 launch.

## Brand and copy

- Brand summary: `brand/brand.md`. Sitemap: `plan/sitemap.md`. Open questions: `plan/open-questions.md`.
- Language is Dutch, no URL prefix. `<html lang="nl">`.
- Voice: helder, verdiepend, menselijk. Never zweverig, belerend or vaag.
  No exclamation marks, no emoji, no hype words (naadloos, revolutionair, baanbrekend, next level, ultiem, geweldig, fantastisch, levensveranderend and the like).
- No unverified claims: no numbers, certifications, results or scientific validation unless Monique has confirmed them.
- The logo is not final. Use the site title as a text wordmark until a logo is approved.

## Project specifics

- Base: the EmDash `marketing-cloudflare` template (EmDash 1.7.1). Its original notes are kept in `plan/template-reference.md` for reference; the Halden demo content and template blocks get replaced in phases 3 to 6.
- `src/styles/tokens.css` section 7 holds aliases for the template's variable names, so unrebuilt template parts render on-brand. Remove each alias once nothing uses it.
- Fonts are self-hosted from `@fontsource-variable/*` through Astro's local font provider (`astro.config.mjs`). No requests to Google.
- `/styleguide` is a developer reference (noindex, no CMS data). It is the one page allowed to contain fixed text. It reads `tokens.css` and computes the contrast table at render time, so keep `light-dark(#hex, #hex)` or `var(--token)` values for colour tokens.
- Agent skills: `.agents/skills/` (building-emdash-site, creating-plugins, emdash-cli), from the template at EmDash 1.7.1. Update with `npx skills update`.

## Commands

```bash
pnpm install
pnpm dev        # http://localhost:4321, admin at /_emdash/admin, tokens at /styleguide
pnpm build
pnpm typecheck
```
