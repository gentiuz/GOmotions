TONES = ["Paper", "Soft", "Main", "Support 1", "Support 2", "Support 3", "Support 4", "Support 5", "Tint Main", "Tint 2", "Tint 3", "Tint 5"]

def f(slug, label, type="string", **extra):
    return {"slug": slug, "label": label, "type": type, **extra}

def select(slug, label, options):
    return f(slug, label, "select", validation={"options": options})

ACT = f("action", "Action button (slug from Acties, replaces the button text and link)")
ACT2 = f("action_2", "Second action button (slug from Acties)")
EXTRA = {"hero": [select("layout", "Layout", ["Split", "Centered", "Cover"]), ACT, ACT2], "split": [select("image_side", "Photo side", ["Left", "Right"]), ACT],
         "cta": [ACT, ACT2], "contact": [ACT, ACT2]}
exec(open('scripts/model.py').read())
NEW = [
    ("statement", "Large sentence", "quotes", [f("statement", "Sentence (*words* in italic)", "text")]),
    ("story", "Story in chapters", "list-numbers", [f("headline", "Headline"), f("chapters", "Chapters", "repeater", validation={"subFields": [{"slug": "title", "type": "string", "label": "Title"}, {"slug": "text", "type": "text", "label": "Text"}, {"slug": "image", "type": "image", "label": "Photo"}]})]),
    ("banner", "Wide photo", "image", [f("image", "Image", "image"), f("caption", "Caption")]),
    ("gallery", "Photo gallery", "images", [f("headline", "Headline"), f("images", "Photos", "repeater", validation={"subFields": [{"slug": "image", "type": "image", "label": "Image"}]})]),
    ("ticker", "Word band", "text", [f("words", "Words (one per line)", "text")]),
    ("video", "Video", "play", [f("headline", "Headline"), f("url", "YouTube or Vimeo address")]),
]

NEW += LISTS

def upgrade(seed):
    add_model(seed)
    types = seed["blockTypes"]
    for slug, label, icon, fields in NEW:
        if not any(t["slug"] == slug for t in types):
            types.append({"slug": slug, "label": label, "icon": icon, "category": "Sections", "currentVersion": 1,
                          "versions": [{"version": 1, "fields": fields + [f("anchor_id", "Section ID")]}]})
    for t in types:
        fields = t["versions"][0]["fields"]
        for extra in EXTRA.get(t["slug"], []) + [select("tone", "Background color", TONES)]:
            if not any(x["slug"] == extra["slug"] for x in fields):
                fields.append(extra)
        if t["slug"] == "cards":
            subs = next(x for x in fields if x["slug"] == "cards")["validation"]["subFields"]
            if not any(s["slug"] == "image" for s in subs):
                subs.append({"slug": "image", "type": "image", "label": "Photo"})
    for c in seed["collections"]:
        for field in c["fields"]:
            if field["type"] == "blocks":
                field["validation"]["allowedTypes"] = [t["slug"] for t in types]
