# Website brief: GOmotions website

You are the lead developer and designer of a new EmDash (Astro) website for GOmotions. This brief is the source of truth. Save it in the repo as plan/brief.md and refer back to it in every step.

## House rules (save as AGENTS.md)

- Verify every EmDash API against the EmDash docs MCP (search_docs) before using it. Do not rely on memory.
- Server-rendered (output: "server"). No getStaticPaths for CMS content.
- Pages are built from a `blocks` field. One block type per section type, one Astro component per block type, registered with defineBlockComponents.
- Block field names follow EmDash editor conventions: headline, eyebrow, {x}_label + {x}_url, image + image_caption, anchor_id. Use one `variant` select instead of duplicate blocks.
- Styling uses tokens from src/styles/tokens.css only. No hard-coded colours, sizes or fonts in components.
- Dark mode uses `.dark` / `.light` on <html> plus light-dark() colours (EmDash convention).
- All editable text lives in EmDash (blocks, menus, site settings). Nothing hard-coded.
- Images use <Image> from "emdash/ui"; only the main above-the-fold image gets `priority`. Links from fields pass through sanitizeHref().
- SEO via <EmDashHead>. Navigation via getMenu(). Identity via getSiteSettings().
- No client JavaScript unless essential. Respect prefers-reduced-motion.
- Definition of Done: Lighthouse ≥ 95 in all four, 0 axe violations, WCAG 2.2 AA, no layout shift, works at 375px and 1440px in both themes.
- Work one phase at a time. Stop and wait for my approval after each phase.

## 1. Project

- Client: GOmotions
- Domain: https://www.gomotions.nl/
- Project type: Redesign (keep existing URLs, add redirects) (old URLs to redirect: Bestaande URL’s eerst inventariseren; relevante URL’s behouden en redirects vastleggen.)
- Launch date: 2027-01-01
- Languages: Nederlands (default, no URL prefix)
- Hosting: Cloudflare (D1 + R2)
- Main goal: Generate leads / enquiries
- Secondary goals: Kennismakingsgesprekken en intakes; aanvragen voor therapie en begeleiding; inschrijvingen voor opleidingen, workshops en opstellingen; vertrouwen en organische vindbaarheid opbouwen.
- Main call to action: Plan een kennismaking
- Success measure: Gekwalificeerde aanvragen, conversie per dienstenpagina, organisch verkeer op relevante zoekintenties en inschrijvingen voor opleidingen en bijeenkomsten.

## 2. Brand (save as brand/brand.md)

- Name: GOmotions · Tagline: "Leven vanuit wie je werkelijk bent"
- Offer: GOmotions begeleidt mensen, stellen, professionals en organisaties bij het herkennen en doorbreken van onbewuste patronen. Het aanbod omvat systemische relatietherapie, familie- en resonantieopstellingen, systemische begeleiding, opleidingen en executive- en organisatiebegeleiding.
- Story & mission: GOmotions onderzoekt hoe terugkerende persoonlijke, relationele en professionele vraagstukken samenhangen met onderliggende patronen en systemen. De begeleiding maakt zichtbaar wat meespeelt en helpt ruimte creëren voor bewustzijn, keuzevrijheid en beweging. Centrale positionering: van onbewuste patronen naar bewust leven.
- Primary audience: Volwassenen die vastlopen in terugkerende patronen, relaties of levensvragen; stellen met terugkerende relatieproblemen; mensen die inzicht zoeken in familie- en herkomstpatronen. Primair werkgebied: Amsterdam, met de praktijk in de Jordaan; daarnaast Nederland en waar passend internationaal.
- Secondary audience: Coaches, therapeuten en andere professionals die systemisch willen leren werken; executives, CEO’s, leiders en ondernemers; teams en organisaties met systemische vraagstukken.
- Their problems / desires: Terugkerende relatie- of familiepatronen; moeite met grenzen, autonomie of zelfwaardering; vastlopen in werk of leiderschap; het gevoel niet vanuit de eigen plek of identiteit te leven; zoeken naar betekenis, bewustzijn en duurzame verandering. Bezoekers willen begrijpen wat er speelt, hoe de begeleiding werkt, voor wie die geschikt is en wat een eerste stap inhoudt.
- Their doubts: Is deze aanpak passend voor mijn vraag? Wat gebeurt er tijdens een sessie of opstelling? Hoe ziet zorgvuldige begeleiding eruit? Hoe verschilt systemisch werk van coaching of therapie? Hoeveel sessies zijn gebruikelijk en wat kost het? Welke ervaring en kwalificaties heeft de begeleider? Is de aanpak concreet en toepasbaar?
- What makes us different: Een samenhangend aanbod voor persoonlijke, relationele en professionele vraagstukken; systemische blik op terugkerende patronen en dynamieken; verbinding tussen inzicht, ervaring en concrete beweging; begeleiding voor particulieren, professionals en organisaties; praktijkbasis in Amsterdam-Jordaan met een bredere Nederlandse en internationale reikwijdte. Maak onderscheidende claims concreet met de feitelijke werkwijze en geverifieerde ervaring.
- Proof: Aan te vullen met geverifieerde biografie, opleiding en kwalificaties, ervaring, testimonials met expliciete toestemming, praktijkinformatie en eventuele publicaties. Geen aantallen, keurmerken of resultaatclaims publiceren zonder verificatie.
- Competitors: Nog te inventariseren. Onderzoek aanbieders van systemische therapie, familieopstellingen, systemische opleidingen en executive coaching op positionering, aanbod, bewijsvoering, zoekintentie en gebruikerservaring. Geen namen of vergelijkende claims invullen zonder onderzoek.
- Logo: Logo exists, needs refresh · Assets: Bestaand GOmotions-logo en aangeleverde kleurenreferentie. Beeldbank, portretfotografie, praktijkbeelden, opleidingsmateriaal en gebruiksrechten inventariseren.

### Voice

- Is: helder, verdiepend, menselijk
- Never: zweverig, belerend, vaag
- Addressing the reader: "You", warm and direct
- Sounds like: "Als patronen zichtbaar worden, ontstaat ruimte om anders te kiezen."

Avoid visually: Generieke wellnessbeelden, chakra- en aura-iconografie, stockfoto’s, overdreven spirituele clichés, drukke composities, kleurverlopen zonder functie en onleesbare tekst op felle kleuren.

## 3. Design tokens (build src/styles/tokens.css)

| Token | Light | Dark |
|---|---|---|
| Background | #f4f1f2 | #17324a |
| Surface | #e6d4c5 | (derive) |
| Text | #244b70 | #f4f1f2 |
| Accent | #fe5839 | #ff806b |
| Second accent | #05e3ee | (derive) |

- Colour rules: AI may refine colours for contrast and harmony
- Theme: Light + dark, follows system, with toggle
- Fonts: headlines Cormorant Garamond, body Montserrat (Google Fonts, self-hosted)
- Type scale: 1.333 · editorial
- Corners: Soft (8px) · Spacing: Airy, generous whitespace on an 8px grid · Depth: Flat, borders only
- Motion: Subtle (fades, reveals) · Max content width: 1200px
- Buttons: Solid primary + outline secondary · Icons: Thin line icons
- Imagery: Authentieke portretten en beelden van Monique en de praktijk; natuurlijke huidtinten en daglicht; rustige composities met uitgesproken kleuraccenten uit het palet; abstracte grafische vormen alleen wanneer ze inhoudelijk iets verduidelijken. Geen generieke stockbeelden.
- Accessibility: WCAG 2.2 AA. Check every text/background pair and report a contrast table.

## 4. Sitemap (save as plan/sitemap.md)

| # | Page | URL | Type | Intent | Goal | Main CTA | ⑂ |
|---|---|---|---|---|---|---|---|
| 1 | Home | / | Home | Persuade | In enkele seconden duidelijk maken wat GOmotions doet, voor wie en welke eerste stap mogelijk is. Vertrouwen en herkenning opbouwen. | Plan een kennismaking → /contact |  |
| 2 | Begeleiding | /begeleiding | Services overview | Inform | Overzicht geven van alle vormen van begeleiding en bezoekers naar de passende dienst leiden. | Bespreek je vraag → /contact |  |
| 3 | Systemische relatietherapie (under Begeleiding) | /relatietherapie | Service detail | Convert | Stellen helpen herkennen of systemische relatietherapie aansluit bij hun relatievraag en de stap naar contact zetten. | Plan een kennismaking → /contact | Form |
| 4 | Familieopstellingen (under Begeleiding) | /familieopstellingen | Service detail | Convert | Uitleggen wat familieopstellingen zijn, welke vragen mensen meenemen en hoe deelname of individuele begeleiding werkt. | Informeer naar een opstelling → /contact | Form |
| 5 | Resonantieopstellingen (under Begeleiding) | /resonantieopstellingen | Service detail | Inform | De eigen werkwijze en uitgangspunten van resonantieopstellingen begrijpelijk en transparant toelichten. | Stel je vraag → /contact | Form |
| 6 | Systemische begeleiding (under Begeleiding) | /systemische-begeleiding | Service detail | Persuade | Laten zien hoe individuele systemische begeleiding helpt bij terugkerende patronen, keuzes, grenzen en levensvragen. | Bespreek je vraag → /contact | Form |
| 7 | Opleidingen | /opleidingen | Services overview | Convert | Professionals inzicht geven in de opleiding systemische begeleiding, leerdoelen, doelgroep, programma en inschrijving. | Ontvang opleidingsinformatie → /contact | Form |
| 8 | Executive begeleiding (under Begeleiding) | /executive-begeleiding | Service detail | Convert | CEO’s, executives en leiders laten begrijpen hoe systemische begeleiding relevant kan zijn voor hun rol, patronen en besluitvorming. | Plan een vertrouwelijk gesprek → /contact | Form |
| 9 | Systemisch organisatiewerk (under Begeleiding) | /organisatiewerk | Service detail | Convert | Organisaties en teams laten zien wanneer systemisch onderzoek of begeleiding passend kan zijn. | Bespreek een organisatievraag → /contact | Form |
| 10 | Over Monique | /over-monique | About | Build trust | De persoon achter GOmotions, haar achtergrond, visie, kwalificaties en manier van werken geloofwaardig presenteren. | Maak kennis → /contact |  |
| 11 | Contact | /contact | Contact | Convert | Drempelloos contact leggen of een kennismakingsgesprek aanvragen. | Verstuur je vraag | Form |
| 12 | Inzichten | /inzichten | Blog / journal index | Inform | Inhoudelijke vragen beantwoorden en organische vindbaarheid opbouwen rond systemisch werk, relaties en persoonlijke ontwikkeling. | Neem contact op → /contact | Form |
| 13 | Veelgestelde vragen | /veelgestelde-vragen | FAQ | Support | Twijfels over methodes, sessies, praktische zaken en geschiktheid wegnemen. | Stel je vraag → /contact |  |

### 1. Home · /
- Type: Home · Visitor stage: Discover · Intent: Persuade
- Goal: In enkele seconden duidelijk maken wat GOmotions doet, voor wie en welke eerste stap mogelijk is. Vertrouwen en herkenning opbouwen.
- Main CTA: Plan een kennismaking → /contact · Secondary: Ontdek de begeleiding → /begeleiding
- Sections (top to bottom): Hero/editorial, About, Story,FeatureSplit, Steps, Testimonials, FAQ, CTA/simple, Newsletter,
- SEO keyword: GOmotions systemische begeleiding Amsterdam
- Notes: Heldere ingang voor particulieren, stellen, professionals en organisaties. Maak de verschillende routes direct herkenbaar.

### 2. Begeleiding · /begeleiding
- Type: Services overview · Visitor stage: Compare · Intent: Inform
- Goal: Overzicht geven van alle vormen van begeleiding en bezoekers naar de passende dienst leiden.
- Main CTA: Bespreek je vraag → /contact · Secondary: Bekijk de opleidingen → /opleidingen
- Sections (top to bottom): PageHeader, FeatureGrid, FeatureSplit, FAQ, CTA/simple
- SEO keyword: systemische begeleiding Amsterdam
- Notes: Maak onderscheid tussen therapie, opstellingen, persoonlijke begeleiding, executive begeleiding en organisatiewerk.

### 3. Systemische relatietherapie · /relatietherapie
- Type: Service detail · Visitor stage: Decide · Intent: Convert
- Goal: Stellen helpen herkennen of systemische relatietherapie aansluit bij hun relatievraag en de stap naar contact zetten.
- Main CTA: Plan een kennismaking → /contact · Secondary: Bekijk de werkwijze → /werkwijze
- Sections (top to bottom): PageHeader, Story, FeatureSplit, Steps, FAQ, Testimonials, CTA/simple
- Transaction: Form
- SEO keyword: systemische relatietherapie Amsterdam
- Notes: Beantwoord vragen over terugkerende conflicten, afstand, patronen, werkwijze, geschiktheid, sessies en praktische informatie. Vermijd garanties op relatie-uitkomsten.

### 4. Familieopstellingen · /familieopstellingen
- Type: Service detail · Visitor stage: Decide · Intent: Convert
- Goal: Uitleggen wat familieopstellingen zijn, welke vragen mensen meenemen en hoe deelname of individuele begeleiding werkt.
- Main CTA: Informeer naar een opstelling → /contact · Secondary: Veelgestelde vragen → #faq
- Sections (top to bottom): PageHeader, Story, FeatureGrid, Steps, FAQ, Testimonials, CTA/simple
- Transaction: Form
- SEO keyword: familieopstellingen Amsterdam
- Notes: Leg setting, voorbereiding, groeps- of individuele vorm, grenzen en nazorg helder uit. Praktische data en prijzen pas tonen na bevestiging.

### 5. Resonantieopstellingen · /resonantieopstellingen
- Type: Service detail · Visitor stage: Compare · Intent: Inform
- Goal: De eigen werkwijze en uitgangspunten van resonantieopstellingen begrijpelijk en transparant toelichten.
- Main CTA: Stel je vraag → /contact · Secondary: Bekijk familieopstellingen → /familieopstellingen
- Sections (top to bottom): PageHeader, Story, FeatureSplit, FAQ, CTA/simple
- Transaction: Form
- SEO keyword: resonantieopstellingen
- Notes: Beschrijf wat deelnemers ervaren en hoe een sessie verloopt. Maak onderscheid tussen ervaring, methode en theoretische interpretatie; claim geen wetenschappelijke validatie zonder bewijs.

### 6. Systemische begeleiding · /systemische-begeleiding
- Type: Service detail · Visitor stage: Compare · Intent: Persuade
- Goal: Laten zien hoe individuele systemische begeleiding helpt bij terugkerende patronen, keuzes, grenzen en levensvragen.
- Main CTA: Bespreek je vraag → /contact · Secondary: Over Monique → /over-monique
- Sections (top to bottom): PageHeader, FeatureSplit, Steps, FAQ, Testimonials, CTA/simple
- Transaction: Form
- SEO keyword: systemische begeleiding
- Notes: Beschrijf voor wie, welke vragen, vorm van begeleiding en wat iemand concreet kan verwachten.

### 7. Opleidingen · /opleidingen
- Type: Services overview · Visitor stage: Compare · Intent: Convert
- Goal: Professionals inzicht geven in de opleiding systemische begeleiding, leerdoelen, doelgroep, programma en inschrijving.
- Main CTA: Ontvang opleidingsinformatie → /contact · Secondary: Stel een vraag → /contact
- Sections (top to bottom): PageHeader, FeatureGrid, Story, Steps, FAQ, Testimonials, CTA/simple
- Transaction: Form
- SEO keyword: opleiding systemische begeleiding
- Notes: Programma, duur, data, toelating, kosten, certificering en docenten alleen publiceren na verificatie. Voeg aanmeld- of interesselijst toe.

### 8. Executive begeleiding · /executive-begeleiding
- Type: Service detail · Visitor stage: Decide · Intent: Convert
- Goal: CEO’s, executives en leiders laten begrijpen hoe systemische begeleiding relevant kan zijn voor hun rol, patronen en besluitvorming.
- Main CTA: Plan een vertrouwelijk gesprek → /contact · Secondary: Bekijk organisatiewerk → /organisatiewerk
- Sections (top to bottom): PageHeader, FeatureSplit, Story, Steps, FAQ, CTA/simple
- Transaction: Form
- SEO keyword: executive begeleiding systemisch
- Notes: Premium positionering, vertrouwelijkheid en zakelijke relevantie benadrukken. Geen onbewezen prestatieclaims.

### 9. Systemisch organisatiewerk · /organisatiewerk
- Type: Service detail · Visitor stage: Compare · Intent: Convert
- Goal: Organisaties en teams laten zien wanneer systemisch onderzoek of begeleiding passend kan zijn.
- Main CTA: Bespreek een organisatievraag → /contact · Secondary: Executive begeleiding → /executive-begeleiding
- Sections (top to bottom): PageHeader, FeatureGrid, FeatureSplit, Steps, FAQ, CTA/simple
- Transaction: Form
- SEO keyword: systemisch organisatiewerk
- Notes: Maak mogelijke opdrachten, betrokkenen, proces, vertrouwelijkheid en deliverables concreet zodra aanbod is bevestigd.

### 10. Over Monique · /over-monique
- Type: About · Visitor stage: Compare · Intent: Build trust
- Goal: De persoon achter GOmotions, haar achtergrond, visie, kwalificaties en manier van werken geloofwaardig presenteren.
- Main CTA: Maak kennis → /contact · Secondary: Bekijk begeleiding → /begeleiding
- Sections (top to bottom): PageHeader, Story, Team, Values, Testimonials, CTA/simple
- SEO keyword: Monique van der Weijden GOmotions
- Notes: Bio en kwalificaties door Monique laten controleren. Gebruik echte portretfotografie.

### 11. Contact · /contact
- Type: Contact · Visitor stage: Decide · Intent: Convert
- Goal: Drempelloos contact leggen of een kennismakingsgesprek aanvragen.
- Main CTA: Verstuur je vraag
- Sections (top to bottom): PageHeader, ContactForm, Locations/Map, FAQ
- Transaction: Form
- SEO keyword: GOmotions Amsterdam Jordaan contact
- Notes: Adres, e-mail, telefoon, bereikbaarheid, route en eventuele online mogelijkheden nog bevestigen.

### 12. Inzichten · /inzichten
- Type: Blog / journal index · Visitor stage: Discover · Intent: Inform
- Goal: Inhoudelijke vragen beantwoorden en organische vindbaarheid opbouwen rond systemisch werk, relaties en persoonlijke ontwikkeling.
- Main CTA: Neem contact op → /contact
- Sections (top to bottom): PageHeader, BlogList, Newsletter
- Transaction: Form
- SEO keyword: systemisch werk patronen relaties familie
- Notes: Artikelen structureren op thema en zoekintentie; inhoudelijke claims zorgvuldig onderbouwen.

### 13. Veelgestelde vragen · /veelgestelde-vragen
- Type: FAQ · Visitor stage: Decide · Intent: Support
- Goal: Twijfels over methodes, sessies, praktische zaken en geschiktheid wegnemen.
- Main CTA: Stel je vraag → /contact
- Sections (top to bottom): PageHeader, FAQ, CTA/simple
- SEO keyword: systemische begeleiding veelgestelde vragen
- Notes: FAQ’s baseren op echte vragen van cliënten en geïnteresseerden.

Distinct section types used (16): Hero/editorial, About, Story, FeatureSplit, Steps, Testimonials, FAQ, CTA/simple, Newsletter, PageHeader, FeatureGrid, Team, Values, ContactForm, Locations/Map, BlogList. Merge near-duplicates into one block with variants.

## 5. Navigation (EmDash menus)

- primary: Home (/) · Begeleiding (/begeleiding) · Systemische relatietherapie (/relatietherapie) · Familieopstellingen (/familieopstellingen) · Opleidingen (/opleidingen) · Over Monique (/over-monique) · Contact (/contact) · button: "Plan een kennismaking" → /contact (menu item with css class "button")
- footer_begeleiding: Relatietherapie, Familieopstellingen, Resonantieopstellingen, Systemische begeleiding
- footer_professionals: Opleidingen, Executive begeleiding, Organisatiewerk
- footer_gomotions: Over Monique, Inzichten, Veelgestelde vragen, Contact
- footer_juridisch: Privacyverklaring, Cookiebeleid, Toegankelijkheid
- Header style: Simple bar: logo left, links, button · Footer style: CTA footer (wireframe variant)
- Header extras: Theme toggle
- Social: Alleen actieve, geverifieerde socialmediakanalen tonen; URL’s nog aan te leveren.

## 6. Forms, bookings & shop (branch B1–B3)

Before the content model, propose the simplest approach for each item below. Check the EmDash docs and plugin registry for an existing plugin first. For each option give setup effort, monthly cost, where data is stored and which third parties process it. Build with test keys only, never store card data, and run a compliance pass (consent, accessible forms, legal text) before launch.

- Forms: Contact, Newsletter, Event registration. Notifications to: Praktijk / inbox van GOmotions (e-mailadres nog aan te leveren). Newsletter / CRM: Nog te bepalen; kies op basis van AVG, EU-dataopslag en integratiebehoefte.
- Bookings: Consultations / calls via recommend a tool · Free · Kennismakingsgesprek of intake; duur, beschikbaarheid, locatie en online/offline opties nog te bevestigen.
- Pages involved: Systemische relatietherapie (Form), Familieopstellingen (Form), Resonantieopstellingen (Form), Systemische begeleiding (Form), Opleidingen (Form), Executive begeleiding (Form), Systemisch organisatiewerk (Form), Contact (Form), Inzichten (Form)

## 7. Content, legal & tech

- Copy: AI drafts, client approves · Photos: Shoot planned
- Editors after launch: GOmotions / Monique (aantal editors nog te bevestigen)
- Analytics: Privacy-friendly, no cookies (Plausible / Fathom) · Integrations: Boekingsoplossing; eventueel nieuwsbriefplatform; eventueel videobellen. Alleen koppelingen toevoegen die daadwerkelijk worden gebruikt.
- Legal region: EU / EEA · Legal pages: Privacy policy, Cookie policy, Terms & conditions, Accessibility statement
- SEO focus: systemische relatietherapie Amsterdam; familieopstellingen Amsterdam; familieopstelling; resonantieopstellingen; systemische begeleiding; opleiding systemisch werken; executive begeleiding; systemisch organisatiewerk; Jordaan Amsterdam.
- Other notes: Kleurreferentie aangeleverd: donkerblauw #244B70, helder blauw #5297E6, turquoise #05E3EE, zand/beige #E6D4C5, roze #F677AB en oranjerood #FE5839. De referentie toont daarnaast lichtere pasteltonen van deze kleuren. Gebruik bright colors als herkenbare accenten en pastels voor vlakken, achtergronden en ondersteunende UI. Donker- en lichtmodus zijn beide vereist. De kleurwaarden zijn uit de aangeleverde afbeelding afgelezen; toets contrast en pas waar nodig tinten of tekstkleuren aan zonder de merkkleuren te vervangen. Headings: Cormorant Garamond. Body: Montserrat. De merknaam is GOmotions; Monique van der Weijden is de naam die in de aangeleverde visuele referentie boven het palet staat. Domein, contactgegevens, definitieve bio, kwalificaties, tarieven, agenda en testimonials moeten nog worden aangeleverd/bevestigd. Resonantieopstellingen zorgvuldig en transparant beschrijven; presenteer theoretische verklaringsmodellen niet als wetenschappelijk bewezen feiten.

## First task

1. Search the EmDash docs MCP once to confirm it works, and check which EmDash agent skills are installed.
2. Save this brief as plan/brief.md. Create AGENTS.md (house rules), brand/brand.md and plan/sitemap.md from it.
3. List anything in this brief that is unclear or contradictory.
4. Propose src/styles/tokens.css and a /styleguide page showing every token in both themes, with a WCAG contrast table.

Then stop and wait for my approval. Next phases, one at a time: forms/bookings/shop approach → seed.json (block types first) → block components in batches → base layout → content → QA → launch.