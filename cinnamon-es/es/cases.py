"""Sample batches for the demo (pre-filled answers)."""

CASES = [
    dict(name="Premium export batch",
         description="Exporter, EU market: thin golden quills, lab-tested, paperwork complete. "
                     "Foxing unknown (shows the 'assume' policy).",
         answers=dict(form="quills", role="exporter", market="eu", layers="many_thin", species="yes",
                      diameter=9, quills_per_kg=31, foxing="unknown", broken=0.5, moisture=13,
                      colour="golden", mould="none", insects="none", extraneous="none", storage="good",
                      fumigated="no", lab_report="yes", volatile_oil=1.4, ash=4, edb_reg="yes",
                      slsi_cert="yes", pack="bulk")),
    dict(name="Foxed, damp smallholder batch",
         description="Producer selling to Latin America: heavy foxing, no moisture meter, musty, "
                     "fumigated without testing. Shows diagnosis and CF combination.",
         answers=dict(form="quills", role="producer", market="latam", layers="many_thin", species="yes",
                      diameter=17, quills_per_kg=21, foxing=35, broken=1.5, moisture="unknown",
                      snap="bends", colour="dark_brown", mould="musty", insects="none",
                      extraneous="trace", storage="humid", fumigated="untested", lab_report="no",
                      peel_delay="more", ferment="more", rain="yes", drying="strong_sun", tools="iron")),
    dict(name="Ground cinnamon for the USA",
         description="Exporter, retail packs: powder with high ash and uncertain species. "
                     "Shows a different question path (no quill grading).",
         answers=dict(form="ground", role="exporter", market="usa", species="unsure", moisture=11,
                      mould="none", insects="none", extraneous="none", storage="good", fumigated="no",
                      lab_report="yes", volatile_oil=0.8, ash=9, drying="ground", edb_reg="yes",
                      slsi_cert="no", pack="retail", logo_docs="no")),
    dict(name="Suspected cassia for the EU",
         description="Thick single-layer bark, oversized, SO2 fumigated: authenticity and EU SO2 rule.",
         answers=dict(form="quills", role="collector", market="eu", layers="single_thick",
                      species="unsure", diameter=40, quills_per_kg=5, foxing=5, broken=0, moisture=12,
                      colour="golden", mould="none", insects="none", extraneous="none", storage="good",
                      fumigated="tested", so2=200, lab_report="no")),
]
