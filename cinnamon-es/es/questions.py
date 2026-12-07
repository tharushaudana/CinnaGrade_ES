"""Askable attributes: the questions the expert system may ask.

Each question belongs to a module of the goal agenda. WHEN a question is asked
is decided by the question rules in kb.py (relevance), not here; ORDER only
breaks ties when several questions are needed at the same time.
"""

MODULES = ["identity", "authenticity", "grade", "quality", "diagnosis", "export"]

# Missing-information policy for an "unknown" answer (lecture slides 68-70):
#   ("assume", value, cf)  assume a default value with reduced certainty
#   ("ask", other_attr)    ask a fallback question instead
#   ("ignore",)            rules needing it cannot fire (default)
QUESTIONS = {
    # ---------------- identity ----------------
    "form": dict(module="identity", short="Product form", type="menu",
        text="What form is the cinnamon batch in?",
        help="Quills are the ~1050 mm rolled sticks. Quillings are broken pieces of quills; "
             "featherings are inner-bark shavings; chips are trimmings.",
        options=[("quills", "Whole quills"), ("quillings", "Quillings (broken quill pieces)"),
                 ("featherings", "Featherings"), ("chips", "Chips"), ("ground", "Ground powder")]),
    "role": dict(module="identity", short="Your role", type="menu",
        text="What is your role in the supply chain?",
        help="Export paperwork questions are only asked to exporters.",
        options=[("producer", "Grower / peeler"), ("collector", "Collector / processor"),
                 ("exporter", "Exporter")]),
    "market": dict(module="identity", short="Target market", type="menu",
        text="Which market is this batch intended for?",
        help="Different markets apply extra rules (e.g., EU aflatoxin, lead and SO2 limits).",
        options=[("eu", "European Union / UK"), ("usa", "USA"),
                 ("latam", "Mexico / Latin America"), ("other", "Other / not decided")]),

    # ---------------- authenticity ----------------
    "layers": dict(module="authenticity", short="Quill cross-section", type="menu",
        text="Look at the cut end of a quill. What do you see?",
        help="Ceylon cinnamon (C. zeylanicum) quills are many thin, paper-like layers rolled like a "
             "cigar. Cassia is a single thick, hard layer curling in from both edges.",
        options=[("many_thin", "Many thin, paper-like layers"),
                 ("single_thick", "A single thick, hard layer")]),
    "species": dict(module="authenticity", short="Species declaration", type="menu",
        text="Is the whole batch from a known source of 100% Ceylon cinnamon (C. zeylanicum)?",
        help="Mixed or unknown sources risk cassia adulteration: an EU JRC (2025) study found "
             "about 9% of 'Ceylon' samples contained cassia.",
        options=[("yes", "Yes, known Ceylon source"), ("unsure", "Mixed / not sure")]),

    # ---------------- grade (SLS 81:2021 Table 5) ----------------
    "diameter": dict(module="grade", short="Max quill diameter", type="number", unit="mm", min=1, max=60,
        text="What is the typical maximum diameter of the quills?",
        help="Measure across the widest quills with a ruler or vernier caliper.",
        unknown=("ignore",)),
    "quills_per_kg": dict(module="grade", short="Quills per kg", type="number", unit="quills/kg", min=1, max=100,
        text="How many whole quills (about 1050 mm long) make up 1 kg?",
        help="Weigh a bundle of whole quills and count them.",
        unknown=("ignore",)),
    "foxing": dict(module="grade", short="Foxing", type="number", unit="%", min=0, max=100,
        text="What percentage of the quill surface shows foxing (reddish-brown patches)?",
        help="Foxing = reddish-brown discolouration. If you are not sure, the system assumes 10% "
             "with reduced certainty (CF 0.7).",
        unknown=("assume", 10, 0.7)),
    "broken": dict(module="grade", short="Broken pieces", type="number", unit="%", min=0, max=100,
        text="What percentage (by weight) of the bale is broken pieces shorter than 200 mm?",
        help="SLS 81 limits broken pieces to 1% (Alba/Continental), 2% (Mexican), 3% (Hamburg).",
        unknown=("ignore",)),

    # ---------------- quality ----------------
    "moisture": dict(module="quality", short="Moisture content", type="number", unit="%", min=0, max=60,
        text="What is the measured moisture content of the batch?",
        help="SLS 81 limit: 14% for whole forms, 12% for ground. No meter? Answer Unknown and a "
             "field test will be asked instead.",
        unknown=("ask", "snap")),
    "snap": dict(module="quality", short="Snap test", type="menu",
        text="Bend a quill (or a piece). Does it snap crisply or bend?",
        help="Field test used when moisture is unknown: well-dried bark snaps crisply.",
        options=[("crisp", "Snaps crisply"), ("bends", "Bends / feels leathery")]),
    "colour": dict(module="quality", short="Colour", type="menu",
        text="What is the overall colour of the batch?",
        help="Good Ceylon cinnamon is light tan to golden brown.",
        options=[("golden", "Pale golden / light tan"), ("light_brown", "Light-medium brown"),
                 ("dark_brown", "Dark / uneven brown")]),
    "mould": dict(module="quality", short="Mould", type="menu",
        text="Is there any visible mould or a musty smell?",
        help="SLS 81 / ISO 6539: no visible mould allowed; odour must be fresh, free from mustiness.",
        options=[("none", "None, fresh aroma"), ("musty", "Slight musty smell, no visible mould"),
                 ("visible", "Visible mould")]),
    "insects": dict(module="quality", short="Insects", type="menu",
        text="Any insects, insect damage or excreta?",
        help="Live insects are not allowed in an export consignment (ISO 6539 cl. 6.3).",
        options=[("none", "None"), ("dead", "Dead insects / fragments"), ("live", "Live insects")]),
    "extraneous": dict(module="quality", short="Extraneous matter", type="menu",
        text="Is there sand, leaves, outer-bark scrapings or other foreign matter?",
        help="ISO 6539 cl. 6.4: free from extraneous matter and unscraped bark.",
        options=[("none", "None"), ("trace", "Trace amounts"), ("obvious", "Obvious / easily seen")]),
    "storage": dict(module="quality", short="Storage", type="menu",
        text="How has the batch been stored?",
        help="Humidity and long storage cause mould, insect attack and aroma loss.",
        options=[("good", "Dry, ventilated, off the floor, sealed jute/PP bags"),
                 ("humid", "Humid place or on the floor"), ("long", "Longer than 6 months")]),
    "fumigated": dict(module="quality", short="SO2 fumigation", type="menu",
        text="Was the batch fumigated with sulphur (SO2)?",
        help="SLS 81 / EU limit for SO2 residue: 150 mg/kg (EU allows it only on C. zeylanicum).",
        options=[("no", "No"), ("tested", "Yes, and residue was tested"),
                 ("untested", "Yes, residue not tested")]),
    "so2": dict(module="quality", short="SO2 residue", type="number", unit="mg/kg", min=0, max=2000,
        text="What SO2 residue did the test report?", help="Limit: 150 mg/kg.",
        unknown=("ignore",)),
    "lab_report": dict(module="quality", short="Lab report", type="menu",
        text="Do you have an SLS 81 laboratory test report for this batch?",
        help="Typical tests: volatile oil, total ash, acid-insoluble ash, moisture.",
        options=[("yes", "Yes"), ("no", "No")]),
    "volatile_oil": dict(module="quality", short="Volatile oil", type="number", unit="ml/100 g", min=0, max=10,
        text="Volatile oil content from the lab report?",
        help="SLS 81 minimum: 1.0 ml/100 g (0.5 for chips and ground).", unknown=("ignore",)),
    "ash": dict(module="quality", short="Total ash", type="number", unit="%", min=0, max=30,
        text="Total ash from the lab report?",
        help="SLS 81 maximum: 5% for whole forms, 8% for ground.", unknown=("ignore",)),

    # ---------------- diagnosis (asked only when a symptom needs explaining) ----------------
    "peel_delay": dict(module="diagnosis", short="Peeling delay", type="menu",
        text="How long after cutting were the stems peeled?",
        help="Peeling on the day of harvest is best practice (EDB).",
        options=[("same_day", "Same day"), ("one_two", "1-2 days"), ("more", "More than 2 days")]),
    "ferment": dict(module="diagnosis", short="Curing time", type="menu",
        text="How long were the quills stacked/covered for curing (fermentation)?",
        help="Recommended: about 1 day.",
        options=[("one", "About 1 day"), ("two", "2 days"), ("more", "More than 2 days")]),
    "rain": dict(module="diagnosis", short="Wet during drying", type="menu",
        text="Did the quills get wet or stay in high humidity while drying?", help="",
        options=[("no", "No"), ("briefly", "Briefly"), ("yes", "Yes, for a long time")]),
    "drying": dict(module="diagnosis", short="Drying method", type="menu",
        text="How were the quills dried?",
        help="Best practice: shade racks 4-7 days then mild sun, or a mechanical dryer at 40-45 C.",
        options=[("shade", "Shade racks, then mild sun"), ("strong_sun", "Direct strong sun from the start"),
                 ("dryer", "Mechanical dryer (40-45 C)"), ("ground", "On the ground / floor")]),
    "stem_age": dict(module="diagnosis", short="Stem maturity", type="menu",
        text="How mature were the stems at harvest?",
        help="Harvest when the bark turns brown (stems about 3-5 cm).",
        options=[("young", "Young, bark still green"), ("mature", "Mature, bark turned brown"),
                 ("old", "Very old / thick (over 5 cm)")]),
    "tools": dict(module="diagnosis", short="Peeling tools", type="menu",
        text="What were the peeling knives made of?",
        help="Iron or carbon-steel knives stain the bark dark.",
        options=[("brass", "Brass or stainless steel"), ("iron", "Iron / carbon steel")]),

    # ---------------- export paperwork ----------------
    "edb_reg": dict(module="export", short="EDB registration", type="menu",
        text="Is the exporter registered with the Export Development Board (EDB)?", help="",
        options=[("yes", "Yes"), ("no", "No")]),
    "slsi_cert": dict(module="export", short="SLSI pre-export certificate", type="menu",
        text="Does the batch have an SLSI pre-export quality certificate (SLS 81 inspection)?", help="",
        options=[("yes", "Yes"), ("no", "No / not yet")]),
    "pack": dict(module="export", short="Pack type", type="menu",
        text="Will it be exported in bulk bales or as consumer retail packs?", help="",
        options=[("bulk", "Bulk bales / sacks"), ("retail", "Retail consumer packs")]),
    "logo_docs": dict(module="export", short="Lion logo documents", type="menu",
        text='For the "Pure Ceylon Cinnamon" lion logo: do you have an SLS 81 test report AND a '
             'GMP/HACCP/ISO 22000 certificate?',
        help="EDB requires both to license the lion logo (consumer packs only).",
        options=[("yes", "Yes, both"), ("no", "No")]),
    "pgi_member": dict(module="export", short="PGI membership", type="menu",
        text='Is the exporter a member of ACCPGI (to use the EU "Ceylon Cinnamon" PGI mark)?',
        help="EU PGI Reg. 2022/144: only ACCPGI members may use the mark, on 100% Ceylon cinnamon.",
        options=[("yes", "Yes"), ("no", "No")]),
}

# Tie-break order when several questions are pending.
ORDER = list(QUESTIONS)


def option_label(attr, value):
    q = QUESTIONS.get(attr, {})
    if value == "unknown":
        return "Unknown"
    for v, label in q.get("options", []):
        if v == value:
            return label
    if q.get("type") == "number" and isinstance(value, (int, float)):
        v = int(value) if float(value).is_integer() else value
        return f"{v} {q.get('unit', '')}".strip()
    return str(value)


def unknown_policy(attr):
    return QUESTIONS.get(attr, {}).get("unknown", ("ignore",))
