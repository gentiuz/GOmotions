# Builds seed/seed.json: schema, menus and first-draft Dutch copy at the current gomotions.nl addresses.
# Copy is a draft for Monique to approve. Replace nothing live with it: edit in the admin.
import json, itertools

def f(slug, label, type, **k): return {"slug": slug, "label": label, "type": type, **k}
LINK = {"validation": {"pattern": "^(?:$|(?:https?://|mailto:|tel:|/(?!/)|#).+)$"}}
ANCHOR = f("anchor_id", "Section ID (for links like /contact/#route)", "string", validation={"pattern": "^(?:$|[a-z][a-z0-9_-]*)$"})
def link(prefix="button"): return [f(f"{prefix}_label", "Button text", "string"), f(f"{prefix}_url", "Button link", "string", **LINK)]
def sub(slug, label, type="string", required=False): return {"slug": slug, "label": label, "type": type, "required": required}
def rep(slug, label, *fields): return f(slug, label, "repeater", validation={"subFields": list(fields)})
def block(slug, label, desc, icon, fields):
    return {"slug": slug, "label": label, "description": desc, "icon": icon, "category": "Sections", "currentVersion": 1,
            "versions": [{"version": 1, "fields": fields + [ANCHOR]}]}

BLOCKS = [
    block("hero", "Hero", "Opening section", "sparkle", [f("headline", "Headline", "string", required=True), f("intro", "Introduction", "text"), f("image", "Image", "image"), *link()]),
    block("text", "Text", "Headline and text", "text-align-left", [f("headline", "Headline", "string"), f("body", "Text", "portableText")]),
    block("split", "Text and image", "Text beside a photo", "columns", [f("headline", "Headline", "string", required=True), f("body", "Text", "text"), f("image", "Image", "image"), *link()]),
    block("cards", "Cards", "A row of choices", "squares-four", [f("headline", "Headline", "string"), f("intro", "Introduction", "text"),
        rep("cards", "Cards", sub("title", "Title", required=True), sub("text", "Text", "text"), sub("url", "Link"))]),
    block("steps", "Steps", "What happens, in order", "list-numbers", [f("headline", "Headline", "string"), rep("steps", "Steps", sub("title", "Title", required=True), sub("text", "Text", "text"))]),
    block("quotes", "Recommendations", "Quotes from clients (with their consent)", "quotes", [f("headline", "Headline", "string"),
        rep("quotes", "Quotes", sub("quote", "Quote", "text", True), sub("name", "Name", required=True), sub("role", "Role"))]),
    block("faq", "Questions", "Questions and answers", "question", [f("headline", "Headline", "string"), rep("items", "Questions", sub("question", "Question", required=True), sub("answer", "Answer", "text", True))]),
    block("cta", "Call to action", "One clear next step", "megaphone", [f("headline", "Headline", "string", required=True), f("intro", "Introduction", "text"), *link()]),
    block("contact", "Contact details", "WhatsApp, email and address", "envelope", [f("headline", "Headline", "string"), f("intro", "Introduction", "text"),
        f("phone", "Phone, with country code", "string"), f("email", "Email", "string"), f("address", "Address", "text")]),
]

keys = itertools.count(1)
def b(kind, **data): return {"_type": kind, "_version": 1, "_key": f"b{next(keys)}", **{k: v for k, v in data.items() if v is not None}}
def cards(headline, *items, intro=None): return b("cards", headline=headline, intro=intro, cards=[dict(zip(("title", "text", "url"), i)) for i in items])
def steps(headline, *items): return b("steps", headline=headline, steps=[dict(zip(("title", "text"), i)) for i in items])
def faq(headline, *items): return b("faq", headline=headline, items=[dict(zip(("question", "answer"), i)) for i in items])
def para(*texts): return [{"_type": "block", "_key": f"p{next(keys)}", "style": "normal", "markDefs": [], "children": [{"_type": "span", "_key": f"s{next(keys)}", "text": t, "marks": []}]} for t in texts]
def text(headline, *p): return b("text", headline=headline, body=para(*p))
def cta(headline="Zullen we kennismaken?", intro="Een eerste gesprek van twintig minuten is gratis en verplicht je tot niets.", label="Plan een kennismaking", url="/contact/"):
    return b("cta", headline=headline, intro=intro, button_label=label, button_url=url)
UP = "https://www.gomotions.nl/wp-content/uploads/"
def img(file, alt): return {"$media": {"url": UP + file, "alt": alt, "filename": file.split("/")[-1]}}
PORTRAIT = img("2020/10/GOmotions-Monique-van-der-Weijden-portret_home-_64932-af-verbreed.jpg", "Portret van Monique van der Weijden")
WRITES = img("2020/10/GOmotions-Monique-van-der-Weijden-portret_monique-schrijft_62232.jpg", "Monique aan het schrijven")
PORTRAIT2 = img("2020/09/Monique-portret-2a.jpg", "Monique van der Weijden")

pages = []
def page(path, title, *content, description=None, noindex=False):
    slug = "home" if path == "/" else path.strip("/").replace("/", "-")
    nested = path.count("/") > 2
    data = {"title": title, "content": list(content) or [text(None, "Deze tekst wordt overgezet van de huidige website.")]}
    if nested: data["path"] = path
    entry = {"id": slug, "slug": slug, "status": "published", "data": data}
    pages.append(entry)

CONTACT = b("contact", headline="Neem contact op", intro="Stuur een bericht via WhatsApp of e-mail. Ik reageer persoonlijk.",
            phone="+31 6 10890370", email="info@gomotions.nl", address="Lijnbaansgracht 43a\n1015 GR Amsterdam")

page("/", "GOmotions",
    b("hero", headline="Leven vanuit wie je werkelijk bent", intro="Ik ben Monique van der Weijden. Ik begeleid mensen, leiders en teams bij het zichtbaar maken van patronen, zodat er ruimte ontstaat om anders te kiezen.", image=PORTRAIT, button_label="Plan een kennismaking", button_url="/contact/"),
    cards("Waar kan ik je mee helpen?",
        ("Familieopstellingen", "Maak zichtbaar welke patronen in je familie blijven doorwerken.", "/diensten/familieopstellingen/"),
        ("Levenscoaching", "Voor als je iets mist, vastloopt of niet voluit kunt genieten.", "/diensten/levens-coach/"),
        ("Overgangscoaching", "Voor vrouwen en mannen die in de overgang opnieuw hun koers zoeken.", "/diensten/overgangscoach/"),
        ("Bezielend leiderschap", "Voor leiders die voelen dat het zo niet langer kan.", "/diensten/bezielend-leiderschap/"),
        ("Organisatiecoaching", "Verborgen dynamiek in teams en organisaties in beeld.", "/diensten/organisatie-coach/"),
        ("Dagje varen", "Een dag op het water, met tijd voor wat er in je leeft.", "/diensten/dagje-varen/")),
    b("split", headline="Over mij", body="Ongeveer twintig jaar geleden begon ik GOmotions. Ik werk als executive coach en begeleid familie- en organisatieopstellingen, en ik schilder graag.", image=WRITES, button_label="Lees meer over mij", button_url="/over-monique/"),
    cta(), description="Monique van der Weijden begeleidt bij familieopstellingen, coaching en leiderschap in Amsterdam.")

page("/over-monique/", "Over Monique",
    b("split", headline="Van hoofd naar hart", body="Een crisis brengt vaak een boodschap mee, en een kans. Ik help je luisteren: met aandacht, met het systeem waar je deel van bent, en met de middelen die mij zelf het meeste inzicht gaven.", image=PORTRAIT2),
    steps("Mijn weg",
        ("2003 tot 2004", "Opleiding tot begeleider van familieopstellingen aan het Bert Hellinger Instituut."),
        ("2004 tot 2009", "Bachelor Psychosynthese in Utrecht."),
        ("Vanaf 2004", "Organisatie- en familieopstellingen voor bedrijven en overheden."),
        ("Vanaf 2019", "Executive coach van CEO's."),
        ("2021 tot 2025", "Opleiding in reconstructief werk.")),
    text("Naast mijn werk", "Ik ben schilder, moeder van vier en oma van vijf, en ik schreef het boek Wild hart."),
    cta())

page("/werken-met-mij/", "Werken met mij",
    cards("Persoonlijk",
        ("Levenscoaching", "Terug naar wat voor jou klopt.", "/diensten/levens-coach/"),
        ("Familieopstellingen", "Herhalende patronen zichtbaar maken.", "/diensten/familieopstellingen/"),
        ("Overgangscoaching", "Groeien door de overgang heen.", "/diensten/overgangscoach/"),
        ("Dagje varen", "Een volle dag op het water.", "/diensten/dagje-varen/")),
    cards("Zakelijk",
        ("Organisatiecoaching", "Wat speelt er onder de oppervlakte van je team?", "/diensten/organisatie-coach/"),
        ("Bezielend leiderschap", "Leidinggeven met betekenis.", "/diensten/bezielend-leiderschap/")),
    cta())

def service(path, title, lead, questions, flow):
    page(path, title, b("hero", headline=title, intro=lead, button_label="Plan een kennismaking", button_url="/contact/"),
         text("Herken je dit?", *questions), steps("Zo werken we", *flow), cta())

FLOW = [("Kennismaking", "Twintig minuten, gratis. Je vertelt wat er speelt en je stelt je vragen."),
        ("Samen kijken", "We onderzoeken welk patroon meespeelt en wat jij wilt bewegen."),
        ("In beweging", "Je neemt een concrete stap mee die je in je eigen leven kunt toepassen.")]
service("/diensten/familieopstellingen/", "Familieopstellingen", "Als patronen zichtbaar worden, ontstaat ruimte om anders te kiezen.",
        ["Je loopt steeds tegen hetzelfde aan, in relaties, werk of in je familie, en inzicht alleen verandert het niet.", "In een opstelling kijken we naar het systeem waar je deel van bent."], FLOW)
service("/diensten/levens-coach/", "Levenscoaching", "Voor als er iets ontbreekt en je niet goed weet wat.",
        ["Je bent niet gelukkig of je kunt niet voluit genieten, terwijl het op papier klopt."], FLOW)
service("/diensten/overgangscoach/", "Overgangscoaching", "De overgang als kans om opnieuw bij jezelf uit te komen.",
        ["Je lichaam, je energie en je prioriteiten verschuiven. Dat vraagt om een eerlijk gesprek met jezelf."], FLOW)
service("/diensten/dagje-varen/", "Dagje varen", "Een volle dag voor jou alleen, op het water.",
        ["Je hebt afstand nodig om helder te kijken naar je leven, je relaties of je werk."], FLOW)
service("/diensten/organisatie-coach/", "Organisatiecoaching", "Organisatieopstellingen maken verborgen dynamiek zichtbaar.",
        ["Hetzelfde probleem komt terug in een team, ook na nieuwe afspraken of nieuwe mensen."], FLOW)
service("/diensten/bezielend-leiderschap/", "Bezielend leiderschap", "Voor leiders die voelen dat het zo niet langer kan.",
        ["Je draagt veel, het werk levert resultaat, en toch is de betekenis eruit."], FLOW)

page("/contact/", "Contact", CONTACT)
page("/vragen-faq/", "Veelgestelde vragen",
    faq("Veelgestelde vragen",
        ("Is een kennismaking vrijblijvend?", "Ja. Het gesprek duurt twintig minuten, is gratis en verplicht je tot niets."),
        ("Waar werk je?", "Mijn praktijk is aan de Lijnbaansgracht in de Amsterdamse Jordaan."),
        ("Hoe neem ik contact op?", "Via WhatsApp op 06 10890370 of per e-mail op info@gomotions.nl.")), cta())
page("/workshop-familieopstellingen-ademwerk-met-monique-en-rianne/", "Workshop Familieopstellingen en Ademwerk",
    b("hero", headline="Familieopstellingen en ademwerk", intro="Een workshop die ik samen met Rianne Verburg geef, met maximaal twaalf deelnemers.", button_label="Meld je aan", button_url="/contact/"),
    cards("Data in 2027", ("Utrecht", "13 februari 2027", None), ("Amsterdam", "6 maart 2027", None)), cta("Vragen over de workshop?", None, "Stel je vraag"))
page("/workshops/", "Workshops", cards("Workshops",
    ("Familieopstellingen en ademwerk", "Utrecht en Amsterdam, 2027.", "/workshop-familieopstellingen-ademwerk-met-monique-en-rianne/"),
    ("Introductie familieopstellingen", "Online modules.", "/workshops/workshop-introductie-familieopstellingen/"),
    ("Energie in beweging", None, "/workshops/energie-in-beweging/")))
page("/aanbevelingen/", "Aanbevelingen", text("Aanbevelingen", "De ervaringen van cliënten worden hier geplaatst nadat zij opnieuw toestemming hebben gegeven."), cta())
page("/blog/", "Blog")
page("/shop/", "Shop")
for path, title in [
    ("/voor-wie/", "Voor wie"), ("/mannen/", "Mannen"), ("/gratis/", "Gratis"), ("/gratis-drie-geleide-meditaties/", "Drie geleide meditaties"),
    ("/de-magische-overgang/", "De Magische Overgang"), ("/de-magische-overgang/lichamelijke-en-mentale-klachten-in-de-overgang/", "Lichamelijke en mentale klachten in de overgang"),
    ("/quiz/", "Quiz"), ("/quiz/de-magische-overgangsquiz/", "De Magische Overgangsquiz"), ("/burnout-coach/", "Burn-outcoaching"),
    ("/systemische-begeleiding-in-beeld-en-praktijk/", "Systemische begeleiding in beeld en praktijk"),
    ("/opleiding-systemische-begeleiding-voor-organisaties/", "Opleiding systemische begeleiding voor organisaties"),
    ("/workshop-reconstructive-riihs/", "Workshop Reconstructive RIIHS"),
    ("/workshops/workshop-introductie-familieopstellingen/", "Introductie familieopstellingen"),
    ("/workshops/workshop-introductie-familieopstellingen/intro/", "Introductie"),
    ("/workshops/workshop-introductie-familieopstellingen/module-1/", "Module 1"),
    ("/workshops/workshop-introductie-familieopstellingen/module-2/", "Module 2"),
    ("/workshops/workshop-introductie-familieopstellingen/module-3/", "Module 3"),
    ("/workshops/energie-in-beweging/", "Energie in beweging"),
    ("/legal/", "Juridisch"), ("/legal/privacy-policy/", "Privacyverklaring"), ("/legal/algemene-voorwaarden/", "Algemene voorwaarden"),
    ("/product/wijze-woorden-kaarten/", "Wijze woorden kaarten"), ("/product/3-in-1-set/", "3-in-1 set"), ("/product/ebook-wild-hart/", "E-book Wild hart"),
    ("/product/schoenen-voor-systemisch-werk-en-familieopstellingen/", "Schoenen voor systemisch werk"), ("/product/roman-wild-hart-soft-cover/", "Roman Wild hart"),
    ("/product/boekje-30-centimeter-van-je-hoofd-naar-je-hart/", "30 centimeter van je hoofd naar je hart"),
    ("/product/opleiding-systemische-begeleiding-in-beeld-en-praktijk/", "Opleiding systemische begeleiding"),
    ("/bedankt-contact/", "Bedankt"), ("/bedankt-terugbelverzoek/", "Bedankt"), ("/bedankt-introductie/", "Bedankt"), ("/bedankt-e-book/", "Bedankt"), ("/bedankt-webinar/", "Bedankt")]:
    page(path, title)

CATEGORIES = "coaching constellaties familie gezondheid liefde lifestyle mannen menopauze mindfulness omgaan-met-stress overgang passie penopauze podcast psychologie relaties spiritualiteit uncategorized vrouwen".split()
TAGS = "angst coaching constellatie covid covid19 eenzaamheid familie geluk gezondheid liefde lockdown loesje overgang relaties tevredenheid transformatie uitleg verlangen week-van-de-overgang wellbeing welzijn woorden zelfhulp".split()
def terms(slugs): return [{"slug": s, "label": s.replace("-", " ").capitalize()} for s in slugs]
def item(label, url): return {"type": "custom", "label": label, "url": url}

seed = {
    "$schema": "https://emdashcms.com/seed.schema.json", "version": "1",
    "meta": {"name": "GOmotions", "description": "Pages at the current addresses, posts and nine building blocks"},
    "settings": {"title": "GOmotions", "tagline": "Leven vanuit wie je werkelijk bent", "seo": {"titleSeparator": "|"}},
    "blockTypes": BLOCKS,
    "collections": [
        {"slug": "pages", "label": "Pages", "labelSingular": "Page", "urlPattern": "/{slug}", "supports": ["drafts", "revisions", "preview", "seo"], "fields": [
            f("title", "Title", "string", required=True), f("path", "Web address, only for a page under another page (like /legal/privacy-policy/)", "string"),
            f("content", "Sections", "blocks", validation={"allowedTypes": [x["slug"] for x in BLOCKS], "maxItems": 30})]},
        {"slug": "posts", "label": "Posts", "labelSingular": "Post", "urlPattern": "/{slug}", "supports": ["drafts", "revisions", "preview", "scheduling", "search", "seo"], "fields": [
            f("title", "Title", "string", required=True, searchable=True), f("excerpt", "Summary", "text", searchable=True), f("image", "Image", "image"), f("content", "Text", "portableText", searchable=True)]},
    ],
    "taxonomies": [
        {"name": "category", "label": "Categories", "labelSingular": "Category", "hierarchical": True, "collections": ["posts"], "terms": terms(CATEGORIES)},
        {"name": "tag", "label": "Tags", "labelSingular": "Tag", "hierarchical": False, "collections": ["posts"], "terms": terms(TAGS)},
    ],
    "menus": [
        {"name": "hoofdmenu", "label": "Header", "items": [
            item("Over Monique", "/over-monique/"),
            {**item("Werken met mij", "/werken-met-mij/"), "children": [
                item("Familieopstellingen", "/diensten/familieopstellingen/"),
                item("Workshop opstellingen en ademwerk", "/workshop-familieopstellingen-ademwerk-met-monique-en-rianne/"),
                item("Burn-outcoach", "/burnout-coach/"),
                item("Overgangscoach", "/diensten/overgangscoach/"),
                item("Levenscoach", "/diensten/levens-coach/"),
                item("Organisatiecoach", "/diensten/organisatie-coach/"),
                item("Bezielend leiderschap", "/diensten/bezielend-leiderschap/"),
                item("Opleiding voor coaches", "/systemische-begeleiding-in-beeld-en-praktijk/"),
                item("Opleiding voor organisaties", "/opleiding-systemische-begeleiding-voor-organisaties/"),
            ]},
            item("Gratis", "/gratis/"), item("Shop", "/shop/"), item("Aanbevelingen", "/aanbevelingen/"), item("Blog", "/blog/"), item("Contact", "/contact/"),
        ]},
        {"name": "voettekst", "label": "Footer", "items": [item("Workshops", "/workshops/"), item("Veelgestelde vragen", "/vragen-faq/"), item("Contact", "/contact/"), item("Privacy", "/legal/privacy-policy/"), item("Voorwaarden", "/legal/algemene-voorwaarden/")]},
    ],
    "content": {"pages": pages},
}
json.dump(seed, open("seed/seed.json", "w"), indent=1, ensure_ascii=False)
print(len(pages), "pages")

# Section settings shared by every block, plus the three media sections.
seed=json.load(open("seed/seed.json"))
exec(open("scripts/sections.py").read())
upgrade(seed)
json.dump(seed, open("seed/seed.json", "w"), indent=1, ensure_ascii=False)
