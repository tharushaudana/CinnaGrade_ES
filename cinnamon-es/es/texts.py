"""Explanation texts for conclusions, grade labels and the SLS 81 grade table."""

GRADE_LABEL = {
    "alba": "Alba", "c5_extra_special": "C5 Extra Special", "c5_special": "C5 Special",
    "c5": "C5", "c4": "C4", "c3": "C3", "m5_special": "M5 Special", "m5": "M5", "m4": "M4",
    "h1": "H1", "h2_special": "H2 Special", "h2": "H2", "h3": "H3",
    "quillings": "Quillings", "featherings": "Featherings", "chips": "Chips",
    "ground": "Ground cinnamon", "off_grade": "Off-grade (outside SLS 81 quill grades)",
}

# SLS 81:2021 Table 5: (grade, max diameter mm, min quills/kg, max foxing %)
# Used only to suggest "alternative solutions" (how to reach the next grade).
GRADE_TABLE = [
    ("alba", 6, 45, 10), ("c5_extra_special", 8, 33, 10), ("c5_special", 10, 30, 10),
    ("c5", 12, 27, 15), ("c4", 16, 22, 15), ("c3", 18, 20, 20),
    ("m5_special", 16, 22, 60), ("m5", 18, 20, 60), ("m4", 21, 15, 60),
    ("h1", 23, 10, 25), ("h2_special", 25, 9, 40), ("h2", 32, 7, 55), ("h3", 38, 6, 65),
]

CONCLUSION_TEXT = {
    ("pass", "authentic"): "Structure and source consistent with Ceylon cinnamon (C. zeylanicum).",
    ("fail", "cassia_suspected"): "Single thick layer: suspected CASSIA, not Ceylon cinnamon. Not eligible "
                                  "to be sold as Ceylon / PGI / lion logo.",
    ("warn", "authenticity_unverified"): "Authenticity not verified: mixed or unknown source.",
    ("warn", "grade_undetermined"): "Quill grade could not be determined: measure diameter and quills/kg.",
    ("fail", "broken_pieces"): "Broken pieces (< 200 mm) exceed the SLS 81 bale limit for this grade.",
    ("fail", "moisture"): "Moisture above the SLS 81 limit (14% whole / 12% ground).",
    ("pass", "moisture"): "Moisture within the SLS 81 limit.",
    ("fail", "mould"): "Visible mould: the batch must be rejected for export.",
    ("warn", "mould_risk"): "Musty smell: early mould risk; cannot claim 'fresh, free from mustiness'.",
    ("pass", "mould"): "No mould or mustiness.",
    ("fail", "insects"): "Live insects: not acceptable for export.",
    ("warn", "insect_fragments"): "Dead insects / fragments present: clean before shipment.",
    ("pass", "insects"): "Free from insects.",
    ("fail", "extraneous"): "Obvious extraneous matter (ISO 6539 cl. 6.4).",
    ("warn", "extraneous_trace"): "Trace extraneous matter: clean and sort.",
    ("pass", "extraneous"): "Free from extraneous matter.",
    ("warn", "storage_risk"): "Storage conditions put the batch at risk of mould, insects and aroma loss.",
    ("fail", "volatile_oil"): "Volatile oil below the SLS 81 minimum: weak aroma.",
    ("pass", "volatile_oil"): "Volatile oil meets SLS 81.",
    ("fail", "ash"): "Total ash above the SLS 81 limit: probable sand/soil contamination.",
    ("pass", "ash"): "Total ash within the SLS 81 limit.",
    ("fail", "so2"): "SO2 residue above 150 mg/kg: not exportable.",
    ("pass", "so2"): "SO2 residue within 150 mg/kg.",
    ("warn", "so2_untested"): "Fumigated but SO2 residue not tested.",
    ("fail", "eu_so2_cassia"): "EU allows SO2 only on C. zeylanicum: fumigated cassia-like material cannot "
                               "enter the EU.",
    ("warn", "no_lab_report"): "No SLS 81 lab report: volatile oil, ash and SO2 are unverified.",
    ("advice", "peel_same_day"): "Foxing is likely caused by delayed peeling: peel on the day of harvest.",
    ("advice", "limit_curing"): "Over-long curing/fermentation: limit it to about 1 day.",
    ("advice", "covered_drying"): "Humidity/wetting during drying or storage: dry on covered raised racks; "
                                  "use a mechanical dryer (40-45 °C) in wet weather.",
    ("advice", "redry"): "Re-dry the batch to ≤ 14% (12% ground) before baling; a dryer at 40-45 °C for "
                         "2-4 h does not harm oil content.",
    ("advice", "mould_handling"): "Discard mouldy quills, re-dry, use new clean dry jute/PP bags, store off "
                                  "the floor in a ventilated room.",
    ("advice", "fumigate_licensed"): "Fumigate through a licensed operator, clean the store, re-inspect "
                                     "before shipping.",
    ("advice", "shade_dry"): "Avoid strong direct sun at first: shade-dry 4-7 days, roll, then mild sun "
                             "(or a dryer ≤ 45 °C).",
    ("advice", "harvest_mature"): "Harvest only when the bark has turned brown (about 3 years, stems 3-5 cm).",
    ("advice", "fifo_pp"): "Aroma lost in storage: use first-in-first-out and barrier PP packaging "
                           "(not plain polythene).",
    ("advice", "raised_racks"): "Dry on raised racks and keep processing floors clean to avoid sand/soil.",
    ("advice", "clean_sort"): "Clean and sort: remove leaves, outer-bark scrapings and dust.",
    ("advice", "younger_stems"): "Coarse (Hamburg) grade from over-mature thick stems: harvest at 3-5 cm "
                                 "for finer quills.",
    ("advice", "brass_tools"): "Dark staining: use brass or stainless-steel knives instead of iron.",
    ("advice", "so2_reduce"): "Reduce SO2: dry before fumigating, measure the sulphur dose, aerate, re-test.",
    ("advice", "test_so2"): "Test SO2 residue before shipping (limit 150 mg/kg).",
    ("advice", "rebale"): "Remove broken pieces to quillings before baling.",
    ("advice", "sell_as_quillings"): "Not a quill grade: sell as quillings/chips for grinding or oil "
                                     "distillation.",
    ("advice", "lab_authenticity"): "Confirm the species with a lab test (HPLC coumarin, NIR or DNA) before "
                                    "selling as Ceylon cinnamon.",
    ("advice", "dry_storage"): "Store dry and ventilated, off the floor, in sealed jute/PP bags; rotate stock.",
    ("advice", "register_edb"): "Register as an exporter with the Export Development Board (EDB).",
    ("advice", "get_slsi"): "Obtain an SLSI pre-export quality certificate (SLS 81 inspection).",
    ("info", "eu_requirements"): "EU: aflatoxin B1 ≤ 5 µg/kg (total ≤ 10), lead ≤ 2 mg/kg, pesticide MRLs, "
                                 "Salmonella absent, traceable batch label.",
    ("info", "usa_requirements"): "USA: FDA food-facility registration and Prior Notice before arrival; "
                                  "importer FSVP.",
    ("warn", "usa_lead"): "USA, ground cinnamon: test for lead (FDA alerts 2024).",
    ("info", "phyto"): "Some importers require an NPQS phytosanitary certificate (Dept. of Agriculture).",
    ("info", "market_latam"): "Suggested market: Mexico / Latin America (main buyers of Mexican grades).",
    ("info", "market_premium"): "Suggested market: premium EU/USA retail; consider lion-logo / PGI branding.",
    ("info", "market_continental"): "Suggested market: Europe / Continental trade.",
    ("info", "market_grinding"): "Suggested use: grinding / extraction (industrial buyers).",
    ("warn", "logo_not_eligible"): "Not eligible for the 'Pure Ceylon Cinnamon' lion logo: an SLS 81 report "
                                   "and a GMP/HACCP/ISO certificate are needed.",
    ("info", "logo_eligible"): "Eligible to apply to EDB for the 'Pure Ceylon Cinnamon' lion logo.",
    ("warn", "pgi_not_permitted"): "EU PGI 'Ceylon Cinnamon' mark not permitted: ACCPGI membership required.",
    ("info", "pgi_eligible"): "May use the EU PGI 'Ceylon Cinnamon' mark.",
    ("verdict", "ready"): "READY for export",
    ("verdict", "conditional"): "CONDITIONALLY ready: resolve the warnings / paperwork first",
    ("verdict", "not_ready"): "NOT READY for export: one or more mandatory requirements fail",
}
