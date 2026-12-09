# Open questions: what is unclear or contradictory in the brief

Phase 1, step 3. Each item says what I assumed for now, so work can continue. Items marked **Decide** need Gent's (or Monique's) answer before the phase named.

## A. Brand and design

1. **Brief versus the older brand guide (Library, `brand/gomotions-brand/`).** The older guide uses GO Indigo #34069C, Ink and Linen, Montserrat for headings with Lora for body, 12px cards, pill buttons, soft shadows and a violet-to-coral gradient. The brief uses navy and coral, Cormorant Garamond with Montserrat, 8px corners and flat borders only.
   *Assumed:* the brief wins on colour, type and form; the older guide's voice rules stay (no exclamation marks, no emoji, no hype words, no cure promises). **Decide:** should the Library guide be updated to match, so other work (social, print) does not keep using Indigo and Lora?
2. **Hex values differ from the colour image.** Sampling `GOmotions brand colors 2027 (new).png` gives navy #2D4A6C, blue #6395E1, aqua #68E0EC, sand #E2D5C8, rose #E77EAA, coral #EC6446. The brief lists #244B70, #5297E6, #05E3EE, #E6D4C5, #F677AB, #FE5839. The biggest gap is aqua: the image is a soft turquoise, the brief value is an electric cyan.
   *Assumed:* the brief's values. **Decide:** confirm, or supply the source values from the design file.
3. **Coral cannot carry text or white button labels.** #FE5839 on the light background is 2.81:1 and white on #FE5839 is 3.15:1; AA needs 4.5:1. I added #C4391F (a deeper coral) for primary buttons and coral text, and kept #FE5839 for decoration (rules, link underlines, large marks). In dark mode the brief's #FF806B works as given (5.37:1).
   **Decide:** deeper coral buttons (as proposed), or navy primary buttons with coral kept purely as an accent.
4. **Aqua is the second accent but cannot be text on light** (1.41:1). It is used as a fill with navy text (5.71:1), and as text or focus ring only in dark mode (8.31:1).
5. **Dark-mode surface and second accent were "derive".** Surface: #1E3E5D (a lighter navy). Second accent: #05E3EE unchanged, since it already passes on the dark background.
6. **Light background #F4F1F2 is not in the colour reference** (it is a pinkish grey, close to the palette's sand and rose tints). Kept as the brief states.
7. **Type scale base size is not given.** Assumed 18px body, ratio 1.333. The smallest step (13.5px) is floored to 14px for legibility.
8. **Logo.** The brief says "logo exists, needs refresh"; two rounds of concepts are in progress and none is approved. The site uses the site title as a text wordmark until a logo is chosen.
9. **Voice: who speaks.** The brief says to address the reader as "je", warm and direct, but not whether copy is written by Monique in the first person ("ik") or about GOmotions in the third person. The older guide says first person on the website. **Decide before phase 6 (content).**

## B. Sitemap and navigation

10. **`/werkwijze` is linked but not in the sitemap** (secondary CTA on /relatietherapie). Add a page, or point it to an anchor such as `/relatietherapie#werkwijze`? **Decide before phase 3.**
11. **Legal pages have no rows or URLs.** Section 7 lists privacy, cookies, terms and conditions, and accessibility; the footer menu lists only privacy, cookies and accessibility. Is there a terms page, and is a cookie policy still wanted if analytics is cookieless? Proposed URLs are in `plan/sitemap.md`.
12. **Inzichten has an index but no article page.** Assumed `/inzichten/{slug}` and a posts collection with themes (taxonomy) for search intent. Should the existing WordPress blog posts move over?
13. **Opleidingen** is typed "Services overview" but its goal describes one programme ("de opleiding systemische begeleiding"). One programme, or several (also workshops and opstellingen dates)? This decides whether it needs a collection.
14. **Executive begeleiding and Organisatiewerk** are "under Begeleiding" in the sitemap, but the footer groups them under professionals with Opleidingen, and the primary menu shows neither. Assumed: breadcrumb under Begeleiding, footer as the brief says.
15. **Primary menu has 7 links plus a button.** At 1440px this fits; below about 1100px it collapses into a menu. Fine, flagged only because it is a long bar.
16. **Section types.** "About" (home) and "Story" are near duplicates; merge into one block with a variant. "Locations/Map": an embedded Google Map adds a third party and cookies; propose a static map image with a route link instead.

## C. Forms, bookings, shop (phase 2)

17. **Main CTA versus booking.** "Plan een kennismaking" points to /contact, while bookings say "recommend a tool". Should the CTA open a booking tool directly, or always go through the contact form?
18. **Shop.** The section is titled "Forms, bookings & shop" but lists no shop items. The current site has a WooCommerce shop with Mollie. Is the shop dropped, and if so, where do its products (programmes such as De Magische Overgang, workshops, sailing days) go?
19. **Event registration** is a form, but there is no events or agenda page and dates are "after confirmation". Where do people register, and for what?
20. **Newsletter platform** is open (AVG, EU storage). Plausible (EU-hosted) versus Fathom for analytics is also open.
21. **Notification address** for form submissions is still to be supplied.

## D. Content, proof and launch

22. **Launch date 1 January 2027 is about three weeks away**, while bio, qualifications, photos (shoot planned), testimonials, prices, agenda and contact details are all still to be supplied, and 1 January is a public holiday. Earlier planning said Q4 2026. **Decide:** keep 1 January for a reduced first version, or move the date.
23. **Testimonials.** The current site has about 35 on /aanbevelingen. The brief requires explicit consent; re-confirm consent before reusing them.
24. **Domain.** The brief uses `https://www.gomotions.nl/`. Confirm `www` is the canonical host (and that the bare domain redirects to it), since it affects every canonical URL and redirect.
25. **Current URL inventory.** "Bestaande URL's eerst inventariseren" is a task, not data. I could not reach gomotions.nl from my environment; the inventory can be pulled from the WordPress sitemaps or a crawl on Gent's machine.
26. **Language.** Dutch only, but the reach includes "waar passend internationaal" and executives. Is English planned later? (Affects whether to reserve `/en/` now.)
27. **Editors after launch.** Number of editors still open; affects EmDash user setup, not the build.
