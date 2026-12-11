# The content model: every fact lives in one record. Appended to the seed by make-seed.py.
CATS = ["Coaching", "Familieopstellingen", "Relaties", "Opleidingen & Workshops"]
def F(slug, label, type="string", **x): return {"slug": slug, "label": label, "type": type, **x}
def S(slug, label, options, **x): return F(slug, label, "select", validation={"options": options}, **x)
def T(label="Naam"): return F("title", label, required=True)

MODEL = [
  ("diensten", "Diensten", "Dienst", [T(), S("categorie", "Categorie", CATS, required=True), F("volgorde", "Volgorde", "integer"), F("samenvatting", "Korte omschrijving", "text"),
    F("inhoud", "Tekst", "portableText"), F("foto", "Foto", "image"), F("voor_wie", "Voor wie", "text"), S("locatie", "Locatie", ["Praktijk Amsterdam", "Online via Zoom", "Amsterdam of Zoom", "Groep op locatie"]),
    F("duur", "Duur"), F("prijs", "Prijs in euro", "number"), S("prijs_eenheid", "Prijs per", ["per sessie", "per traject", "per dag", "per deelnemer"]), F("knoptekst", "Knoptekst"), F("path", "Webadres")]),
  ("edities", "Edities", "Editie", [T(), F("dienst_slug", "Dienst (slug uit diensten)"), F("startdatum", "Startdatum", "datetime", required=True), F("einddatum", "Einddatum", "datetime"), F("plaats", "Plaats"),
    F("plekken", "Aantal plekken", "integer"), S("beschikbaarheid", "Beschikbaarheid", ["Open", "Vol", "Afgelast"]), F("prijs", "Prijs, alleen als die afwijkt", "number")]),
  ("producten", "Producten", "Product", [T(), S("type", "Soort", ["Boek", "E-book", "Meditatie", "Overig"]), F("tekst", "Omschrijving", "text"), F("foto", "Foto", "image"), F("prijs", "Prijs in euro", "number"), F("link", "Externe verkooplink", "url"), F("volgorde", "Volgorde", "integer")]),
  ("reviews", "Reviews", "Review", [T("Naam van de schrijver"), F("citaat", "Review", "text", required=True), S("bron", "Bron", ["Website", "Google"]), F("datum", "Datum", "datetime"), F("dienst_slug", "Dienst (slug uit diensten)"), F("toestemming", "Toestemming gegeven", "boolean"), F("op_home", "Tonen op home", "boolean")]),
  ("bedrijfsgegevens", "Bedrijfsgegevens", "Bedrijfsgegevens", [T("Bedrijfsnaam"), F("persoon", "Persoon"), F("rol", "Rol"), F("omschrijving", "Omschrijving", "text"), F("telefoon", "Telefoon met landcode"), F("email", "E-mail"), F("straat", "Straat en nummer"), F("postcode", "Postcode"), F("plaats", "Plaats"), F("slogan", "Slogan onder het logo"), F("kvk", "KvK-nummer"), F("openingstijden", "Bereikbaarheid", "text"), F("instagram", "Instagram-adres"), F("linkedin", "LinkedIn-adres"), F("facebook", "Facebook-adres"), F("youtube", "YouTube-adres"), F("header_knop", "Knop in de header (slug uit Acties)")]),
  ("acties", "Acties", "Actie", [T("Naam (voor jezelf)"), S("soort", "Soort", ["Pagina of link", "WhatsApp", "E-mail", "Telefoon"], required=True), F("bestemming", "Pagina of link, alleen bij Pagina of link"), F("bericht", "Voorgeschreven WhatsApp-bericht", "text"),
    F("knoptekst", "Tekst op de knop"), S("stijl", "Stijl", ["Gevuld", "Omlijnd", "Geschreven"])]),
  ("handleiding", "Handleiding", "Handleiding", [T("Titel"), F("inhoud", "Handleiding", "portableText")]),
]

# Sections that show records. Nothing is typed twice.
LISTS = [("services", "Diensten", "squares-four", [F("headline", "Headline"), S("category", "Categorie (leeg = alle)", CATS)]),
         ("reviews", "Reviews", "quotes", [F("headline", "Headline"), F("only_home", "Alleen reviews voor de home", "boolean")]),
         ("agenda", "Agenda", "calendar", [F("headline", "Headline")]),
         ("products", "Producten", "shopping-bag", [F("headline", "Headline")])]

def add_model(seed):
    for slug, label, one, fields in MODEL:
        if not any(c["slug"] == slug for c in seed["collections"]):
            seed["collections"].append({"slug": slug, "label": label, "labelSingular": one, "supports": ["drafts", "revisions", "seo", "search"], "fields": fields})
