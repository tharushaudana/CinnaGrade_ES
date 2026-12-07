# 03 - Domain Research: Ceylon Cinnamon Grading & Export Quality

Knowledge-acquisition notes for the **Ceylon Cinnamon Grading & Export Quality Advisor** expert system.
Compiled 2026-12-02 from standards extracts, government/EDB documents, EU/JRC/CBI sources and research papers (see References; numbers in [brackets] point to them).

**Reliability legend**
- **[V]**: verified against a primary or near-primary source (standard text/extract, EDB, EUR-Lex, JRC, BfR).
- **[S]**: secondary source (trade or exporter page, news), consistent across at least two sources.
- **unverified**: heuristic or practitioner knowledge that I could not confirm in an authoritative source. Treat it as expert heuristic and give it a certainty factor (CF) below 1.0 in the KB.

---

## 1. Grade system

### 1.1 Product forms (ISO 6539:2014 definitions [V] [2])

| Form | Definition (ISO 6539:2014, cl. 3) | Composition limit |
|---|---|---|
| **Quill** (full tube) | Scraped peel of the inner bark of mature plantation cinnamon shoots, joined by overlaps, the hollow filled with small pieces of the same peel, dried in the sun after air curing | Graded by Table 1 (below) |
| **Quilling** (broken tube) | Broken pieces and splits of varying sizes of all grades of quills | Up to 3% (m/m) featherings and chips (ISO) [V]; SLS 81:2021 says featherings at most 5% in quillings [S] [1] |
| **Feathering** | Inner bark obtained by peeling or scraping small twigs and stalks of plantation shoots | Up to 5% (m/m) chips (ISO) [V] |
| **Chip** | Dried unpeelable bark, including outer bark, obtained by beating or scraping shoots | "Well dried and unpeelable bark" |
| **Ground / crushed / special cuts** | Powder or particles from the above, no additives | Ground: 100% passes 500 µm, more than 90% passes 300 µm; crushed: 100% passes 1000 µm, more than 90% retained on 500 µm; special cuts 1–5 mm (SLS 81:2021) [S] [1] |
| **Bark oil / leaf oil** | Distilled from chips and featherings (bark oil) or leaves (leaf oil) | Covered by the EU PGI specification [V] [6]; separate SLS/ISO oil standards exist (ISO 3524 bark oil, ISO 3524/SLS for leaf oil; details **unverified**) |

Quillings are commercially sub-graded **No.1 / No.2 / No.3** by piece size (No.1 = largest pieces) [S] [9]. Practical Action / ITDG states that bark pieces shorter than **106 mm** count as quillings [S] [10]. SLS 81 counts pieces and splits under 200 mm as "pieces" inside a bale.

### 1.2 Quill grade table: SLS 81:2021 (Appendix B, Table 5)

Quills per kg are counted on whole quills of **1050 ± 50 mm** length (about 42 in; quills are trimmed to about 1067 mm / 42 in in trade [S] [11]).

| Group | Grade | Max diameter (mm) | Min whole quills per kg | Max foxing (%) | Approx. quills per foot of bale* | Typical colour / surface (unverified, trade descriptions) | Typical use / market (S / unverified) |
|---|---|---|---|---|---|---|---|
| Alba | **Alba** | 6 | 45 | 10 (ISO 6539: **nil**) | n/a | Pale golden-yellow, very smooth, thin, tightly rolled, no foxing | Premium; gourmet, retail sticks; EU, USA, Middle East, high-end buyers |
| Continental | **C5 Extra Special** | 8 | 33 | 10 | n/a | Golden, smooth, very fine | Premium Continental; Europe, USA retail |
| Continental | **C5 Special** | 10 | 30 | 10 | n/a | Golden, smooth | Europe, USA retail and cut sticks |
| Continental | **C5** | 12 | 27 | 15 (one summary of SLS 81 gives 5; see note) | n/a | Golden to light brown, smooth | Europe, Americas |
| Continental | **C4** | 16 | 22 | 15 | n/a | Light brown, slight foxing allowed | Widely traded; Europe, Latin America |
| Continental | **C3** | 18 | 20 | 20 | n/a | Light brown, more foxing | Lower Continental |
| Mexican | **M5 Special** | 16 | 22 | 60 | n/a | Light to medium brown, foxing tolerated | **Mexico** and Latin America (the grade is named after this market) |
| Mexican | **M5** | 18 | 20 | 60 | n/a | Medium brown, foxed | Mexico, Peru, Colombia, Ecuador, Guatemala |
| Mexican | **M4** | 21 | 15 | 60 | n/a | Medium brown, coarse, foxed | Mexico and Latin America (cheaper) |
| Hamburg | **H1** | 23 | 10 | 25 | n/a | Darker brown, thicker, coarser | Grinding, industrial; Germany/EU, USA |
| Hamburg | **H2 Special** | 25 | 9 | 40 | n/a | Dark brown, coarse | Grinding, industrial |
| Hamburg | **H2** | 32 | 7 | 55 | n/a | Dark brown, rough | Grinding, extraction |
| Hamburg | **H3** | 38 | 6 | 65 | n/a | Darkest, roughest, thick bark | Grinding, extraction, lowest quill grade |

Sources: SLS 81:2021 values as reproduced by druera.com [1] and confirmed row by row by an exporter spec sheet on the EDB e-marketplace [3]. Group size caps (Alba < 6 mm, Continental < 16 mm, Mexican < 19 mm, Hamburg < 32 mm) agree with ITDG [10] and cinnamonvogue [12].

\* "Quills per foot" is not a parameter in SLS 81 or ISO 6539. Graders use **diameter + quills per kg + foxing**. Do not ask users for "quills per foot"; ask for diameter and count per kg instead. Marked **unverified / not applicable**.

**Notes and discrepancies**
- **C5 foxing**: druera's SLS 81:2021 summary gives 5%, the exporter sheet gives 15%. The 15% fits the monotonic pattern; use 15% and flag it. **Needs confirmation from the SLS 81:2021 original.**
- **Alba foxing**: ISO 6539:2014 says "Nil", SLS 81:2021 (as summarised) says 10%. For an export-oriented ES, use the stricter **nil/minimal** rule with a CF.
- **ISO 6539:2014 Table 1** uses older "0" notation (C 00000 special = 6 mm/35/10%; C 00000 = 10/31/10; C 0000 = 13/24/10; C 000 = 16/22/15; C 00 = 17/20/20; C 0 = 19/18/25; M 00000 special = 16/22/50; M 00000 = 16/22/60; M 0000 = 19/18/60; H1 = 23/11/25; H2 = 25/9/40; H3 = 38/7/65) [V] [2]. The PDF text was partly garbled, so the H-row values carry a small uncertainty. Mapping: C 00000 ≈ C5, C 0000 ≈ C4, M 00000 ≈ M5, M 0000 ≈ M4.
- Foxing in ISO is subdivided into **superficial ("malkorahedi")** and **heavy ("korahedi")**, by depth of the patches [V] [2].

### 1.3 Bale rules (SLS 81:2021 Appendix C; ISO 6539 Table 1)
- Minimum quill length in a bale: **200 mm** (Alba, Continental, Mexican); **150 mm** for Hamburg [S] [1]. ISO lists 200 mm.
- Max pieces of quills and splits (< 200 mm) per bale, by mass: **Alba and Continental 1%, Mexican 2%, Hamburg 3%** [V] [1][2].
- Short quills (200–1000 mm) may be up to **40%** of bale mass, and quills under 600 mm at most **15%** [S] [1].
- Inspection of filling (ISO 6539 cl. 6.4): open about 100 g of quills per Continental bale (230 g for Mexican/Hamburg). Unscraped inner bark, scrapings, foreign matter, and bark of wild cinnamon or other genera **shall not be present** [V] [2].
- Export bales: compact cylindrical bales of about **50 kg** wrapped in jute [S] [10]. CBI: new, clean, dry double-layer jute bags of 42–50 kg, or laminated PP/PE [V] [5].

---

## 2. Quality parameters and limits

### 2.1 Chemical limits (SLS 81:2021 Table 1) [S, from standard extract] [1]

| Characteristic | Quills, cut quills, quillings, featherings, chips | Ground, crushed, special cuts |
|---|---|---|
| Moisture, % m/m, **max** | **14.0** | **12.0** |
| Total ash, % m/m, **max** | 5.0 | 8.0 |
| Acid-insoluble ash, % m/m, **max** | 1.0 | 1.0 |
| Volatile oil, ml/100 g dry basis, **min** | **1.0** (chips **0.5**) | 0.5 |
| Sulphur as SO2, mg/kg, **max** | **150** | **150** |

Microbiological (SLS 81:2021 Table 2): *E. coli* absent; *Salmonella* absent in 25 g [S] [1].
Toxic elements (SLS 81:2021 Table 3): As ≤ 0.1, Cd ≤ 0.2, Pb ≤ 0.2 mg/kg [S] [1]. The EU legal max for lead in spices (bark) is 2 mg/kg [V] [13].

**Comparison with other references**

| Parameter | SLS 81:2021 | ESA (EU buyers' quality minima) [5] | Canada FDR B.07.011 [14] | British Pharmacopoeia (via ITDG) [10] |
|---|---|---|---|---|
| Moisture max | 14 (whole) / 12 (ground) | 14 | 13 (as retrieved) | – |
| Total ash max | 5 / 8 | 7 | 6 | – |
| Acid-insol. ash max | 1 | 2 | 2 | – |
| Volatile oil min (ml/100 g) | 1.0 | 0.7–1.0 depending on species | 1.2 (as retrieved; **unverified** whether still current) | 1.0 |
| Extraneous matter | none permitted (SLS), ≤ 1% m/m (ISO 6539 cl. 6.4 [V]) | ASTA: ≤ 0.5% | – | < 2% foreign matter |
| Mould | none visible (SLS/ISO) | ASTA: ≤ 1% by weight | – | – |
| Insect-defiled | none live; practically free of dead (ISO) | ASTA: ≤ 1% by weight; whole dead insects ≤ 2 | – | – |
| Mammalian excreta | none visible | ASTA: ≤ 1 mg/lb | – | – |

Older SLS 81:2010 (via CBI) used moisture max **15%** and volatile oil min 1% [V] [5]. The 2021 revision tightened moisture to 14%.

### 2.2 Sensory and visual parameters
- **Odour/flavour**: fresh, characteristic, no foreign flavours, **no mustiness** (ISO 6539 cl. 6.1) [V].
- **Colour**: ground cinnamon yellowish to reddish-brown (ISO 6.2) [V]. SLS 81:2021 Appendix D uses Pantone colour references; values are images and were **not extracted (unverified)**. Trade: Alba/C5 golden-yellow, coarser grades darker brown [S].
- **Foxing**: reddish-brown patches on the quill surface that may darken with time (ISO 3.7) [V]. Graded as % of surface, with a cap per grade (Table 1.2).
- **Splits / broken quills**: counted as "pieces and splits < 200 mm" (bale cap 1/2/3%) [V]. Excess goes to quillings.
- **Filling**: must be scraped inner bark of the same quality, with no unscraped bark or foreign matter [V].
- **Styrene off-flavour**: natural about 0.1 mg/kg; can reach 40 mg/kg under heat and humidity. Flavour is affected above 20 mg/kg (no EU limit) [V, CBI] [5].

### 2.3 Coumarin: why Ceylon vs cassia matters
- Cassia contains about **100x more coumarin** than Ceylon. AGES measured cassia at 1,880–3,260 mg/kg, while the highest Ceylon value was **185 mg/kg** [V] [15]. BfR gives a cassia average of about **3,000 mg/kg** (peaks up to 10,000) [V] [16]. Academic reviews put Ceylon at roughly 2–5 mg/kg up to about 0.004% (traces) [S] [17].
- **TDI** = 0.1 mg coumarin/kg body weight/day (EFSA/BfR) [V] [16]. Coumarin is hepatotoxic in sensitive individuals.
- **EU Reg. (EC) 1334/2008 Annex III** (food limits, not spice limits): traditional/seasonal bakery ware with cinnamon on the label **50 mg/kg**; breakfast cereals **20 mg/kg**; fine bakery ware **15 mg/kg**; desserts **5 mg/kg** [V for 50 and 5 via BfR [16]; 20 and 15 from the regulation as commonly cited, **verify against EUR-Lex**]. No legal limit for coumarin in cinnamon itself, but EU buyers can reject bulk with very high coumarin [V] [5].
- **ES implication**: low coumarin is Ceylon's main selling point. Any sign of cassia mixing destroys GI/PCC eligibility and the "safe cinnamon" proposition.

### 2.4 Sulphur dioxide (SO2)
- SO2 fumigation (burning sulphur in a closed chamber under racks of quills) is used for **pest/microbe control and bleaching** to the golden colour [S] [18].
- **Limit: 150 mg/kg** (Codex 2006 ML for herbs and spices, after Sri Lankan lobbying; EU allows SO2 **only for *C. zeylanicum*** at max 150 mg/kg; SLS 81:2021 same) [V] [5][18][19].
- **Higher moisture at fumigation increases SO2 retention** [S] [18]. Dry quills to the target moisture before and after fumigation and allow aeration.
- History: EU rejections of Sri Lankan cinnamon for SO2 since Nov 2004 [V] [19]. The 2025 JRC EU market study flagged 13 samples as potentially non-compliant for SO2/sulphites [S] [20].

### 2.5 Mycotoxins, microbiology, pesticides, contaminants (export markets)
- **EU aflatoxins** (Reg. 1881/2006, now 2023/915; spices): B1 ≤ **5 µg/kg**, total ≤ **10 µg/kg** [V] [5]. Ochratoxin A limit for spices is about 15 µg/kg (**unverified** for cinnamon specifically).
- *Salmonella*: absent (EU, SLS) [V].
- Pesticide MRLs: EU MRL database for cinnamon (default 0.01 mg/kg where no specific MRL exists); chlorate MRLs since 2020 [V] [5]. Ethylene oxide is banned in the EU (**unverified** whether there were Sri Lankan cinnamon cases).
- **Lead**: EU max 2 mg/kg (JRC found 9.6% of samples above it) [V] [13]. USA: FDA public health alerts since March 2024 on ground cinnamon with lead of about 2–7.7 ppm (non-Sri Lankan, mainly cassia/re-packers). FDA states it adds firms to import alerts [V] [21].

---

## 3. Processing factors that cause defects, and corrective advice

### 3.1 Standard process (EDB [11], ITDG/Practical Action [10], ISO definition [2])
1. **Harvest**: first harvest about **3 years** after planting; harvest **twice a year after the two monsoons (wet season)**, because sap flow makes bark peelable; cut **early morning**. Harvest stems when the **bark turns brown** and the stick diameter is about 3–5 cm (EDB) [V]. ITDG: tender stems under 1.2 cm are not peeled (mulch), and stems over 5 cm are not used for quills [S].
2. **Peel the same day** as harvest [V] [11]. Remove leaves and branches (leaves can go to leaf-oil distillation).
3. **Scrape** outer bark with a rasp knife → **rub with a brass rod** to loosen inner bark → cut rings (about 30 cm) and longitudinal slits with a **brass or stainless knife (to avoid staining)** → ease off the bark [S] [10].
4. **Quill making**: overlap pieces into about 1 m compound quills; best pieces outside, small pieces as filling [S] [10].
5. **Curing/fermentation**: stack and cover the quills to ferment for **1 day** [V] [11] ("air curing" in ISO).
6. **Drying**: **shade/indoor** racks for **4–7 days** (EDB) [V]; on coir-rope racks in shade to **prevent warping**, then roll to tighten and finish in **subdued sunlight** [S] [10]. ISO describes "dried in the sun after air curing". In rains or high humidity, use a mechanical dryer. Hot air at **40–45 °C for 2–4 h** did not harm oil, insect or microbial counts (Uva Wellassa University study) [S] [22].
7. **Trim** to about 1050 mm, **grade** (diameter, count/kg, foxing), **fumigate** (optional, SO2 ≤ 150 mg/kg), **bale** in jute or PP.

### 3.2 Defect → cause → corrective advice (expert heuristics)

| Defect / symptom | Likely causes | Corrective advice | Evidence |
|---|---|---|---|
| **Foxing** (reddish-brown patches) | Delay between harvest and peeling; over-long fermentation; slow drying under humid conditions; rain wetting during drying; storage at high humidity; bark from over-mature stems | Peel the same day; limit curing to about 1 day; dry promptly on raised racks under cover; use a mechanical dryer in wet weather; store dry. Downgrade per foxing % cap | Mechanism **unverified** (no peer-reviewed foxing study found); grading caps [V] |
| **Mould / musty odour** | Moisture > 14%; slow drying; damp storage; reused or wet bags | Re-dry to ≤ 14% (≤ 12% ground); discard visibly mouldy quills (SLS: none visible allowed); new clean dry jute/PP bags; store off the floor, ventilated | Limits [V]; causes [S] [23] |
| **Insect damage** | Long storage, high humidity, no pest control | Fumigate (SO2 within limit, or phosphine by licensed operator), clean store, FIFO; reject live insects | ISO 6.3 [V]; practice **unverified** |
| **High SO2 residue (> 150 mg/kg)** | Over-fumigation; fumigating damp quills; no aeration | Dry before fumigation, measure the sulphur dose, aerate, test residue; consider ozone or superheated steam alternatives for EU | [V] limit; [S] causes [18] |
| **Low volatile oil (< 1 ml/100 g)** | Immature stems; over-drying, sun-drying at high temperature; long or warm storage; old stock; high featherings/chips share | Harvest correct-age stems; shade/controlled drying ≤ 45 °C; store cool in barrier packaging (polypropylene, not plain polythene, because aroma diffuses through PE) | [S] [10][22]; partly **unverified** |
| **Warping / loose quills, poor shape** | Drying in direct strong sun too early; poor rolling | Shade-dry first, roll to tighten filling, then subdued sun | [S] [10] |
| **Dark / uneven colour** | Over-mature, thick bark; iron-knife staining; over-fermentation; no bleaching | Use brass/stainless tools; correct stem age; limit curing | [S] [10]; **unverified** for curing link |
| **Excess splits / broken pieces** | Over-dry, brittle quills handled roughly; poor overlap during quill making | Bale at correct moisture; careful handling; move broken pieces to quillings | Bale caps [V] |
| **Bitter bark** | Waterlogged soils | Agronomic: drainage | [S] [10] |
| **High ash / acid-insoluble ash** | Soil/sand contamination: drying on ground, dirty floors | Dry on raised racks, clean processing floor | Limits [V]; cause [S] |
| **Extraneous matter** | Leaves, outer bark scrapings, dust | Clean and sort; scrape fully | ISO 6.4 [V] |
| **Unscraped bark / wild cinnamon in filling** | Cutting corners in quill making | Not permitted; reject or re-make | ISO 6.4 [V] |

---

## 4. Export requirements (Sri Lanka)

| Requirement | Detail | Source |
|---|---|---|
| **Exporter registration** | Register with **EDB** (EDB registration number) and Inland Revenue (TIN/VAT); company registration | [V] [24] |
| **DEA** | Department of Export Agriculture: extension, cinnamon development, processing-centre support. **Unverified** whether DEA registration is mandatory for exporters | **unverified** |
| **Pre-export quality certificate** | **SLSI** issues a pre-export quality certificate per consignment, checked against **SLS 81** (export inspection scheme) | [S] [25] |
| **Phytosanitary certificate** | **National Plant Quarantine Service (NPQS)**, Dept. of Agriculture, on importer demand (e.g., Brazil for cinnamon bark) | [V] [26] |
| **Certificate of Origin** | Needed for preferential tariffs (e.g., GSP+ to the EU); typically from the Dept. of Commerce or Chamber (**unverified** for cinnamon specifics) | **unverified** |
| **"Pure Ceylon Cinnamon" lion logo (PCC)** | EDB certification mark for **consumer/value-added packs only**. Requires: business registration, **SLS 81 test report**, process details, ITI analysis (if available), **GMP/HACCP/ISO** certificate, 2 samples; Rs 7,500 registration + Rs 6,000/product/yr; 1-year validity; logo about 5% of the front face, printed (no stickers) with the EDB registration no.; **HACCP or ISO 22000 within 2 years** | [V] [27] |
| **GI / PGI "Ceylon cinnamon"** | EU PGI under **Implementing Reg. (EU) 2022/144** (2 Feb 2022), Sri Lanka's first EU GI; covers quills/cut quills, powder, leaf oil, bark oil. EDB is the custodian; users must be members of **ACCPGI**; PGI mark only on packs of **100% Ceylon cinnamon** | [V] [6][7] |
| **EU food law** | General Food Law, MRLs, contaminants (aflatoxin, Pb), SO2 ≤ 150 mg/kg (*C. zeylanicum* only), additives, labelling, RASFF monitoring; organic: TRACES e-COI | [V] [5] |
| **USA** | FDA food-facility registration and **Prior Notice** before arrival (FSMA), FSVP by importer; ASTA cleanliness; lead scrutiny on ground cinnamon | General FDA rules [21]; cinnamon specifics **unverified** |
| **Packaging / labelling** | Bulk label: product name, producer name/address, **batch no.**, manufacture and expiry date, net weight, traceability; organic/FT certifier codes. Quills in new clean dry double jute or laminated PP/PE; powder in glass/tin/aluminium/laminated pouches; **PP not PE** (aroma loss through PE) | [V] [5]; [S] [10] |
| **Buyer certifications** | GFSI schemes (FSSC 22000, BRCGS, IFS, SQF) for ground/retail packs; organic, Fairtrade (FT min price €3.64/kg + €0.21 premium for organic cinnamon) | [V] [5] |

### 4.1 Markets and grade preferences
- **Mexico** is the largest buyer: about 39% (2022, TrendEconomy via DHL) to 60–70% (industry figures) of export value; Sri Lanka Customs: US$94.2 M (2023), 83.4 M (2024), 91 M (2025) [S] [28][29]. Buys mainly **Mexican grades (M5, M4)** and C-grades (the grade name derives from the market) [S/unverified for exact mix].
- **USA** about 12–18% [S]. Buys Alba/C5 for retail and H-grades/quillings for grinding (**unverified**).
- **Peru** about 12%; **Colombia, Ecuador, Bolivia, Chile, Guatemala, Spain, India** significant [S] [28][30]. Latin America mainly M/C grades (**unverified**).
- **EU (Germany, Spain, Netherlands, UK)**: Continental grades (named after continental Europe), Alba for premium; **Hamburg grades** (named after the Hamburg spice trade) for grinding (**unverified** naming rationale; widely stated in trade).
- Alba farm-gate price hit a record of about Rs 7,500/kg (2025 news) [S] [29].

---

## 5. Distinguishing Ceylon cinnamon from cassia (adulteration check)

| Check | Ceylon (*C. verum / zeylanicum*) | Cassia (*C. cassia, burmannii, loureiroi*) | Source / reliability |
|---|---|---|---|
| Quill structure | Many **thin, paper-like layers** rolled like a cigar, filled | **Single thick layer**, hollow scroll curling from both edges | [S] [17] |
| Bark thickness | Thin (about 0.2–0.5 mm per layer; **unverified** numbers) | Thick, about 2–3 mm (**unverified** numbers) | [S] |
| Brittleness | Crumbles and breaks easily, easy to grind by hand | Hard, woody, hard to break | [S] [17] |
| Colour | Light tan to golden | Dark reddish-brown | [S] |
| Aroma / taste | Delicate, sweet, citrusy; eugenol notes | Strong, pungent, "hot" | [S] |
| Coumarin | Traces (≤ about 185 mg/kg, usually much lower) | 1,000–10,000 mg/kg | [V] [15][16] |
| Volatile markers | Eugenol, benzyl benzoate present | Coumarin, δ-cadinene; eugenol/benzyl benzoate absent | [S] [17] |
| Iodine test on powder (field heuristic) | Faint colour change | Turns deep blue-black (more starch) | **unverified**, heuristic only, CF ≤ 0.5 |
| Lab methods | HPLC coumarin; GC-MS volatiles; **NIR + chemometrics**; DNA barcoding / **Bar-HRM**; NMR; ED-XRF | | [S] [17] |

The **JRC 2025** EU market study tested 104 samples (44 labelled Ceylon): over 66% non-compliant on at least one criterion, about **9% of "Ceylon" samples partly or fully cassia**, about 21% high total ash, 9.6% over the Pb limit, and frequent suspected substitution with roots, leaves and flowers [V] [20].
**ES rule of thumb**: for **whole quills**, the structure checks are reliable (CF ≈ 0.9). For **powder**, visual checks are unreliable; recommend a lab coumarin test.

---

## 6. Existing tools and automated grading research (alternatives to discuss)

| Work | Approach | Notes |
|---|---|---|
| Darshani, Hewavitharana, Amarasinghe, Gamage (2025), *CNN-based automated quality grading of cinnamon peel*, Univ. of Moratuwa ERU symposium [31] | CNN visual inspection of peel, compared with classical ML baselines | Extended abstract; dataset/accuracy not in the abstract |
| *Cinnamon Quality Grading from Outer Bark Images using Deep Learning*, MERCon 2026 (IEEE Xplore) [32] | CLAHE → U-Net segmentation → fine-tuned ResNet-101 with majority voting; 4 quality classes; reported **93.81%** accuracy | Figure is self-reported (LinkedIn); **verify on IEEE Xplore** |
| Chandima & Kartheeswaran (2018), Univ. of Jaffna [33] | SURF features + SVM to recognise **mature cinnamon trees** (harvest readiness) | Supports the "harvest maturity" question |
| KDU (2024) "Cinnamon Care" [34] | Image processing + ML for cinnamon **disease** detection | Agronomic, not grading |
| UoM: traditional vs machine-peeled cinnamon quality [35] | Peel thickness, colour uniformity, oleoresin yield | Machine peeling can match traditional quality |
| Uva Wellassa Univ. dryer-condition study [22] | 40–45 °C for 2–4 h keeps oil, insect and microbial quality | Basis for drying advice |
| JRC fraud-screening methods (2025) [20]; NIR, DNA Bar-HRM, NMR studies [17] | Analytical authentication | Lab alternatives to the ES's visual heuristics |
| Industry practice | Manual visual grading by graders and collectors; moisture judged by hand (meters available but rarely used) [36] | The gap that justifies a rule-based advisor |

No published **rule-based expert system** for cinnamon grading was found (**unverified** absence; searches returned only ML and image-processing work). Discussion point: an ES gives **explainable** advice and needs no image dataset, so it complements CNN graders that classify but do not explain causes or remedies.

---

## 7. Draft knowledge base for the ES

### 7.1 Questions (22), grouped by stage

**A. Product and role**
1. **Q_role**: Your role? {producer/peeler, collector/processor, exporter}
2. **Q_form**: Product form? {whole quills, quillings, featherings, chips, ground powder, bark/leaf oil}
3. **Q_species**: Are you sure the material is 100% *C. zeylanicum* from Sri Lanka? {yes, mixed/unsure, no}

**B. Harvest and peeling**
4. **Q_stem_age**: Stem maturity at harvest? {bark still green/young, bark turned brown (mature), very old/thick (> 5 cm)}
5. **Q_harvest_season**: Harvested in? {after monsoon / wet season, dry season}
6. **Q_peel_delay**: Time between cutting and peeling? {same day, 1–2 days, > 2 days}
7. **Q_tools**: Peeling knife material? {brass/stainless, iron/carbon steel}
8. **Q_scraped**: Outer bark fully scraped and filling clean? {yes, partly, no}

**C. Curing and drying**
9. **Q_ferment**: Curing/fermentation duration? {≤ 1 day, 2 days, > 2 days}
10. **Q_drying**: Drying method? {shade racks then subdued sun, direct strong sun from start, mechanical dryer ≤ 45 °C, on ground/floor}
11. **Q_rain**: Did quills get wet or experience prolonged high humidity during drying? {no, briefly, yes}
12. **Q_moisture**: Measured moisture (%)? {≤ 12, 12.1–14, 14.1–15, > 15, unknown}; if unknown: **Q_snap** "Does a quill snap crisply?" {crisp snap, bends}

**D. Physical grading**
13. **Q_diameter**: Typical max quill diameter (mm)? {≤ 6, 6.1–8, 8.1–10, 10.1–12, 12.1–16, 16.1–18, 18.1–21, 21.1–23, 23.1–25, 25.1–32, 32.1–38, > 38}
14. **Q_count**: Whole quills (about 1050 mm) per kg? {≥ 45, 33–44, 30–32, 27–29, 22–26, 20–21, 15–19, 10–14, 9, 7–8, 6, < 6}
15. **Q_foxing**: Share of surface with reddish-brown patches? {none, ≤ 10%, 11–15%, 16–25%, 26–40%, 41–60%, > 60%}; follow-up: superficial or deep?
16. **Q_colour**: Overall colour? {pale golden, golden-light brown, medium brown, dark brown}
17. **Q_broken**: % broken pieces/splits < 200 mm in the bale? {≤ 1, 1–2, 2–3, > 3}
18. **Q_layers**: Quill cross-section? {many thin layers, single thick layer}

**E. Contamination and storage**
19. **Q_mould**: Visible mould or musty smell? {none, slight smell, visible mould}
20. **Q_insects**: Insects / insect damage / excreta? {none, dead insects/fragments, live insects}
21. **Q_extraneous**: Sand, leaves, outer-bark scrapings present? {none, trace, obvious}
22. **Q_storage**: Storage conditions? {dry, ventilated, off floor, sealed PP/jute; humid / on floor; > 6 months}

**F. Treatment and export**
23. **Q_so2**: Sulphur fumigation? {none, yes with residue test ≤ 150 mg/kg, yes untested / heavy dose, yes on damp quills}
24. **Q_lab**: Lab report available? {none, SLS 81 report (volatile oil, ash, moisture, SO2), plus micro/aflatoxin/pesticides}; capture values: volatile oil, total ash, AIA
25. **Q_market**: Target market? {EU, USA, Mexico/Latin America, other}
26. **Q_pack**: Pack type and certifications? {bulk bale, retail pack}; {EDB reg, SLSI pre-export, PCC licence, PGI/ACCPGI membership, GMP/HACCP/ISO 22000, organic}

### 7.2 IF–THEN rules (34)
CF scale: 1.0 = standard-defined (crisp); below 1.0 = expert heuristic. Grade rules fire top-down (finest first); the final grade is the finest grade whose **diameter, count and foxing** conditions all hold.

**Grade inference (from SLS 81:2021)**
- **R1** IF form = quills AND diameter ≤ 6 AND count ≥ 45 AND foxing ≤ 10% (export-strict: none) THEN grade = **Alba** (CF 1.0)
- **R2** IF diameter ≤ 8 AND count ≥ 33 AND foxing ≤ 10% THEN grade = **C5 Extra Special** (CF 1.0)
- **R3** IF diameter ≤ 10 AND count ≥ 30 AND foxing ≤ 10% THEN grade = **C5 Special** (CF 1.0)
- **R4** IF diameter ≤ 12 AND count ≥ 27 AND foxing ≤ 15% THEN grade = **C5** (CF 0.9, because of the C5 foxing discrepancy)
- **R5** IF diameter ≤ 16 AND count ≥ 22 AND foxing ≤ 15% THEN grade = **C4** (CF 1.0)
- **R6** IF diameter ≤ 18 AND count ≥ 20 AND foxing ≤ 20% THEN grade = **C3** (CF 1.0)
- **R7** IF diameter ≤ 16 AND count ≥ 22 AND 15% < foxing ≤ 60% THEN grade = **M5 Special** (CF 1.0)
- **R8** IF diameter ≤ 18 AND count ≥ 20 AND 20% < foxing ≤ 60% THEN grade = **M5** (CF 1.0)
- **R9** IF diameter ≤ 21 AND count ≥ 15 AND foxing ≤ 60% THEN grade = **M4** (CF 1.0)
- **R10** IF diameter ≤ 23 AND count ≥ 10 AND foxing ≤ 25% THEN grade = **H1** (CF 1.0)
- **R11** IF diameter ≤ 25 AND count ≥ 9 AND foxing ≤ 40% THEN grade = **H2 Special** (CF 1.0)
- **R12** IF diameter ≤ 32 AND count ≥ 7 AND foxing ≤ 55% THEN grade = **H2** (CF 1.0)
- **R13** IF diameter ≤ 38 AND count ≥ 6 AND foxing ≤ 65% THEN grade = **H3** (CF 1.0)
- **R14** IF form = quills AND no quill grade satisfied (diameter > 38 OR foxing > 65%) THEN grade = **off-grade: sell as quillings/chips for grinding or distillation** (CF 0.8)
- **R15** IF form = quills AND broken pieces exceed the cap (Alba/C > 1%, M > 2%, H > 3%) THEN advise **remove pieces to quillings before baling**; bale non-compliant (CF 1.0)
- **R16** IF diameter and count point to different grades THEN assign the **coarser (lower)** grade and advise re-sorting quills by size (CF 0.9)

**Quality / compliance**
- **R17** IF form ∈ whole AND moisture > 14% THEN **fails SLS 81 moisture**; advise re-drying to ≤ 14% (CF 1.0)
- **R18** IF form = ground AND moisture > 12% THEN fails SLS 81; re-dry before grinding (CF 1.0)
- **R19** IF moisture unknown AND quill bends instead of snapping THEN moisture_high (CF 0.7)
- **R20** IF visible mould THEN **reject batch for export** (SLS/ISO: none visible) (CF 1.0)
- **R21** IF musty smell AND no visible mould THEN mould_risk; re-dry, lab test, cannot claim "fresh, no mustiness" (CF 0.7)
- **R22** IF live insects THEN reject until fumigated and re-inspected (CF 1.0)
- **R23** IF volatile oil < 1.0 ml/100 g (chips < 0.5) THEN fails SLS 81 (CF 1.0)
- **R24** IF total ash > 5% (whole) OR AIA > 1% THEN fails SLS 81; probable sand/soil contamination, so dry on raised racks and clean (CF 1.0 fail / 0.8 cause)
- **R25** IF SO2 residue > 150 mg/kg THEN **not exportable** (SLS, EU, Codex) (CF 1.0)
- **R26** IF fumigated AND (untested OR heavy dose OR quills damp) THEN SO2_risk_high; dry first, aerate, test residue before EU shipment (CF 0.8)
- **R27** IF target = EU AND species not 100% *C. zeylanicum* AND fumigated THEN illegal: SO2 only allowed on *C. zeylanicum* (CF 1.0)
- **R28** IF extraneous matter obvious OR filling contains unscraped bark THEN fails ISO 6539 cl. 6.4; re-sort (CF 1.0)

**Diagnosis (cause inference, heuristic)**
- **R29** IF foxing > grade expectation AND (peel_delay > 1 day OR ferment > 1 day OR wet during drying OR humid storage) THEN cause = processing delay/humidity → advise same-day peeling, ≤ 1 day curing, covered rack drying or mechanical dryer (CF 0.7)
- **R30** IF low volatile oil AND (drying = strong sun from start OR storage > 6 months OR PE packaging) THEN cause = volatile loss → advise shade/≤ 45 °C drying, PP/barrier packs, FIFO (CF 0.6)
- **R31** IF stem_age = young/green THEN expect thin, weak bark, low oil, poor peel → harvest when bark turns brown (CF 0.6)
- **R32** IF stem_age = very thick (> 5 cm) THEN expect coarse, darker H-grade bark; not suitable for fine quills (CF 0.7)
- **R33** IF tools = iron THEN expect dark staining → use brass/stainless (CF 0.6)
- **R34** IF drying = direct strong sun from start THEN expect warping/loose quills → shade-dry first, roll, then subdued sun (CF 0.6)
- **R35** IF drying = on ground THEN expect high ash/AIA and extraneous matter (CF 0.8)

**Authenticity**
- **R36** IF cross-section = single thick layer THEN suspect cassia → not Ceylon, not GI/PCC eligible (CF 0.9)
- **R37** IF form = ground AND species uncertain THEN recommend lab coumarin (HPLC) or NIR test; cannot certify Ceylon from visual alone (CF 0.9)
- **R38** IF iodine test on powder turns deep blue-black THEN cassia_suspected (CF 0.4, unverified heuristic)

**Export readiness and market**
- **R39** IF all SLS 81 checks pass AND exporter has EDB registration AND SLSI pre-export certificate THEN **export_ready (bulk)** (CF 0.95)
- **R40** IF pack = retail AND wants lion logo AND (no SLS 81 report OR no GMP/HACCP/ISO) THEN cannot use the "Pure Ceylon Cinnamon" logo; apply to EDB with the required documents (CF 1.0)
- **R41** IF wants PGI mark AND (not ACCPGI member OR not 100% Ceylon) THEN PGI mark not permitted (CF 1.0)
- **R42** IF target = EU THEN require aflatoxin B1 ≤ 5 / total ≤ 10 µg/kg, Pb ≤ 2 mg/kg, MRL compliance, Salmonella absent, traceable batch label (CF 1.0)
- **R43** IF target = USA AND form = ground THEN advise heavy-metal (lead) test and FDA facility registration + Prior Notice (CF 0.8)
- **R44** IF grade ∈ {M5 Special, M5, M4} THEN suggested market = Mexico/Latin America (CF 0.7)
- **R45** IF grade ∈ {Alba, C5 ES, C5 Special} THEN suggested market = premium EU/USA retail; consider PCC/PGI branding (CF 0.7)
- **R46** IF grade ∈ {H1, H2 S, H2, H3} OR form ∈ {quillings, featherings, chips} THEN suggested use = grinding/extraction (EU/USA industrial) (CF 0.7)
- **R47** IF target requires phytosanitary certificate (e.g., Brazil) THEN obtain an NPQS phytosanitary certificate (CF 1.0)

---

## References

1. Druera, "Sri Lanka Standards for Ceylon Cinnamon SLS 81:2021" (summary of the standard, tables reproduced). https://druera.com/blogs/ceylon-cinnamon-basics/the-sri-lanka-standards-institute-standard-for-ceylon-cinnamon-sls-81-2021
2. ISO 6539:2014 *Cinnamon (Cinnamomum zeylanicum Blume): Specification* (preview pages). https://cdn.standards.iteh.ai/samples/64797/c7325e9819ff4138a345cff44982e61f/ISO-6539-2014.pdf ; catalogue https://www.iso.org/standard/64797.html
3. Colombo Spices Export product sheet (EDB e-marketplace) reproducing the SLS 81 grade table. https://srilankabusiness.com/emarketplace/media/sellerAdditionalInfo/1726030047C.pdf
4. Druera, "Grades of Ceylon Cinnamon". https://druera.com/blogs/ceylon-cinnamon-basics/grades-of-cinnamon
5. CBI (Netherlands Ministry of Foreign Affairs), "Entering the European market for cinnamon". https://www.cbi.eu/market-information/spices-herbs/cinnamon-0/market-entry
6. Commission Implementing Regulation (EU) 2022/144 registering "Ceylon cinnamon" (PGI). https://eur-lex.europa.eu/eli/reg_impl/2022/144/oj/eng
7. EDB, "Ceylon Cinnamon Geographical Indication". https://www.srilankabusiness.com/spices/ceylon-cinnamon-geographical-indication.html ; EDB news https://srilankabusiness.com/news/ceylon-cinnamon-receives-geographical-indication-certification-from-the-european-union.html
8. Daily FT, "Sri Lanka's inaugural PGI for Ceylon Cinnamon". https://www.ft.lk/agriculture/Sri-Lanka-s-inaugural-PGI-for-Ceylon-Cinnamon-Everything-you-need-to-know/31-730955
9. Lakpura, cinnamon grades / quillings pages. https://lakpura.com/pages/cinnamon-grades ; https://www.lakpura.com/pages/ceylon-true-cinnamon-no-1-quillings-grade
10. ITDG / Practical Action, "Processing of Cinnamon" technical brief. https://library.uniteddiversity.coop/Food/Food_Production_and_Processing/cinnamon.pdf ; Practical Action KnO-100197 https://kolibri.teacherinabox.org.au/modules/en-practical_action/Food%20processing/Herbs%20and%20spices/KnO-100197_Cinnamon%20processing.pdf
11. EDB blog, "Processing of Ceylon Cinnamon". https://www.srilankabusiness.com/blog/processing-of-ceylon-cinnamon.html
12. Cinnamon Vogue, "What is cinnamon" (grade size caps). https://www.cinnamonvogue.com/cinnamonhistory.html
13. EU Joint Research Centre news (Pb max 2 mg/kg, study findings). https://joint-research-centre.ec.europa.eu/jrc-news-and-updates/commission-finds-fraud-and-potential-safety-issues-cinnamon-eu-market-2025-09-24_en
14. Canada Food and Drug Regulations, B.07.011 (cinnamon/cassia). https://laws-lois.justice.gc.ca/eng/regulations/c.r.c.%2C_c._870/section-B.07.011-20060322.html
15. AGES (Austria), "Coumarin". https://www.ages.at/en/human/nutrition-food/residues-contaminants-from-a-to-z/coumarin
16. BfR, "FAQ on coumarin in cinnamon and other foods". https://www.bfr.bund.de/cm/349/faq-on-coumarin-in-cinnamon-and-other-foods.pdf
17. Authentication reviews: PMC10975438 https://pmc.ncbi.nlm.nih.gov/articles/PMC10975438 ; PMC12404453 https://pmc.ncbi.nlm.nih.gov/articles/PMC12404453 ; Springer ABC 2023 https://link.springer.com/content/pdf/10.1007/s00216-023-04817-1.pdf ; JRC report https://publications.jrc.ec.europa.eu/repository/handle/JRC142672
18. Sunday Observer (2007), "Spice up your life" (SO2 bleaching/fumigation, moisture retention). https://archives.sundayobserver.lk/2007/11/25/plus02.asp
19. Sri Lanka Mission, Codex CCFAC issues: SO2 in Ceylon cinnamon. https://lankamission.org/trade-development/the-key-issues-raised-by-dr-a-dayaatna-silva-minister-economic-and-commercial-head-of-sri-lanka-delegation-during-the-adhoc-working-group-on-the-general-standard-and-food-additives-gsfa-and-codex-committee-on-food-additives-and-contaminants-ccfac-from-20t
20. Food Safety News (2025), "EU cinnamon study finds safety and fraud issues". https://www.foodsafetynews.com/2025/10/eu-cinnamon-study-finds-safety-and-fraud-issues/
21. US FDA, alerts on lead in ground cinnamon. https://www.fda.gov/food/alerts-advisories-safety-information/fda-alert-concerning-certain-cinnamon-products-due-presence-elevated-levels-lead ; https://www.fda.gov/news-events/press-announcements/fda-takes-steps-ensure-safety-cinnamon-products-sold-us
22. Uva Wellassa University, "Effect of Dryer Conditions on Quality of Cinnamon Quills Before Packaging". https://erepo.lib.uwu.ac.lk/items/30b30582-788a-4e21-83ca-4d26c440c0c7
23. Uva Wellassa University, "Determination of microbial quality and quantity of stored cinnamon quills". https://erepo.lib.uwu.ac.lk/items/68342485-fdb8-480f-a707-cabc5162154f
24. EDB, Export Procedure guide. https://www.srilankabusiness.com/pdf/export-procedure-2020.pdf
25. SLSI Export Inspection Scheme flow chart. https://slsi.lk/web/wp-content/uploads/2023/09/Flow_Chart_Export_Scheme.docx
26. Daily FT, "Sri Lanka certifies export of cinnamon in bark form to Brazilian market". https://www.ft.lk/agriculture/Sri-Lanka-certifies-export-of-cinnamon-in-bark-form-to-Brazilian-market/31-706486
27. EDB, "Guidelines for the use of 'Pure Ceylon Cinnamon' Logo". https://www.srilankabusiness.com/pdfs/spices/pcc/pcc-guidelines.pdf
28. DHL, "A closer look at Sri Lanka's cinnamon export industry". https://www.dhl.com/discover/en-lk/e-commerce-advice/e-commerce-sector-guides/a-closer-look-at-sri-lankas-cinnamon-export-industry
29. Daily Mirror, "Sri Lanka targets US$300mn in cinnamon exports as Alba price hits record Rs. 7,500". https://www.dailymirror.lk/breaking-news/Sri-Lanka-targets-US-300mn-in-cinnamon-exports-as-Alba-price-hits-record-Rs-7-500/108-346480 ; EDB Mexico market profile https://www.srilankabusiness.com/pdfs/market-profiles/2026/mexico-2026.pdf
30. Ministry of Industries, Sector overview: spices. https://www.industry.gov.lk/web/wp-content/uploads/2023/03/Sector-overview-spices-final.pdf
31. Darshani et al. (2025), "Convolutional neural network-based automated quality grading of cinnamon peel", Univ. of Moratuwa. https://dl.lib.uom.lk/handle/123/25118
32. MERCon 2026 outer-bark grading (announcement). https://kr.linkedin.com/in/lal-khan-84a3bb68 (verify on IEEE Xplore)
33. Chandima & Kartheeswaran (2018), "Recognizing matured cinnamon tree using image processing techniques". https://rer.jfn.ac.lk/items/2f0bbbd3-5c40-4f54-957a-bb442cb088ff/full
34. KDU (2024), "Cinnamon Care". https://ir.kdu.ac.lk/handle/345/8782
35. Univ. of Moratuwa, "Evaluating the quality of traditionally peeled vs. machine peeled cinnamon". https://dl.lib.uom.lk/handle/123/24554
36. Daily FT / IPS, "Quality standards: Make or break point of Sri Lanka's cinnamon industry". https://www.ft.lk/Agriculture/Quality-standards-Make-or-break-point-of-Sri-Lanka-s-cinnamon-industry/31-678123
37. UNIDO BTSP cinnamon value-chain assessment. https://downloads.unido.org/ot/46/71/4671685/BADARNEH_AGR_FSN_SRL_2015_100208.pdf

### Open items to verify before submission
- The SLS 81:2021 original: C5 foxing (5 vs 15%), Alba foxing (10% vs ISO nil), Pantone colour refs, the Hamburg 150 mm minimum length.
- EU coumarin limits of 20 and 15 mg/kg (cereals, fine bakery): check the EUR-Lex text of Reg. 1334/2008 Annex III Part B.
- Grade-to-market mapping and Mexican/Hamburg naming rationale (trade knowledge, not documented).
- Whether DEA registration is mandatory for exporters.
- The MERCon 2026 accuracy figure.
