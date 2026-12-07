# Knowledge Base: CinnaGrade ES

_Generated from `cinnamon-es/es/kb.py` by `export_kb.py`. Do not edit by hand._

**105 production rules** in Experta, plus 32 askable questions.
CF 1.0 = crisp limit from a standard (SLS 81:2021 / ISO 6539:2014); CF < 1.0 = expert heuristic.

| Module | Rules |
|---|---|
| authenticity | 5 |
| grade | 24 |
| quality | 30 |
| diagnosis | 25 |
| export | 21 |

## Authenticity

| ID | IF | THEN | CF | Source |
|---|---|---|---|---|
| A1 | quill cross-section = single thick layer | fail: suspected cassia | 0.9 | ISO 6539:2014 description; cassia identification literature |
| A2 | quill cross-section = many thin layers **AND** species = known Ceylon source | pass: authentic Ceylon cinnamon | 0.95 | ISO 6539:2014 description |
| A3 | species = mixed / unsure **AND** form = ground | warn: authenticity unverified | 0.9 | EU JRC (2025) cinnamon fraud study |
| A4 | species = mixed / unsure **AND** form ≠ ground | warn: authenticity unverified | 0.7 | EU JRC (2025) cinnamon fraud study |
| A5 | form ∈ {featherings, chips, ground} **AND** species = known Ceylon source | pass: authentic Ceylon cinnamon | 0.6 | Heuristic: non-quill forms cannot be verified visually |

## Grade

| ID | IF | THEN | CF | Source |
|---|---|---|---|---|
| G1 | form = quills **AND** diameter ≤ 6 mm **AND** quills/kg ≥ 45 **AND** foxing ≤ 10% | grade candidate = Alba | 0.9 | SLS 81:2021 Table 5 (ISO 6539 allows no foxing for Alba) |
| G2 | form = quills **AND** diameter ≤ 8 mm **AND** quills/kg ≥ 33 **AND** foxing ≤ 10% | grade candidate = C5 Extra Special | 1.0 | SLS 81:2021 Table 5 |
| G3 | form = quills **AND** diameter ≤ 10 mm **AND** quills/kg ≥ 30 **AND** foxing ≤ 10% | grade candidate = C5 Special | 1.0 | SLS 81:2021 Table 5 |
| G4 | form = quills **AND** diameter ≤ 12 mm **AND** quills/kg ≥ 27 **AND** foxing ≤ 15% | grade candidate = C5 | 0.9 | SLS 81:2021 Table 5 (sources differ on the foxing cap: 5% vs 15%) |
| G5 | form = quills **AND** diameter ≤ 16 mm **AND** quills/kg ≥ 22 **AND** foxing ≤ 15% | grade candidate = C4 | 1.0 | SLS 81:2021 Table 5 |
| G6 | form = quills **AND** diameter ≤ 18 mm **AND** quills/kg ≥ 20 **AND** foxing ≤ 20% | grade candidate = C3 | 1.0 | SLS 81:2021 Table 5 |
| G7 | form = quills **AND** diameter ≤ 16 mm **AND** quills/kg ≥ 22 **AND** foxing ≤ 60% | grade candidate = M5 Special | 1.0 | SLS 81:2021 Table 5 |
| G8 | form = quills **AND** diameter ≤ 18 mm **AND** quills/kg ≥ 20 **AND** foxing ≤ 60% | grade candidate = M5 | 1.0 | SLS 81:2021 Table 5 |
| G9 | form = quills **AND** diameter ≤ 21 mm **AND** quills/kg ≥ 15 **AND** foxing ≤ 60% | grade candidate = M4 | 1.0 | SLS 81:2021 Table 5 |
| G10 | form = quills **AND** diameter ≤ 23 mm **AND** quills/kg ≥ 10 **AND** foxing ≤ 25% | grade candidate = H1 | 1.0 | SLS 81:2021 Table 5 |
| G11 | form = quills **AND** diameter ≤ 25 mm **AND** quills/kg ≥ 9 **AND** foxing ≤ 40% | grade candidate = H2 Special | 1.0 | SLS 81:2021 Table 5 |
| G12 | form = quills **AND** diameter ≤ 32 mm **AND** quills/kg ≥ 7 **AND** foxing ≤ 55% | grade candidate = H2 | 1.0 | SLS 81:2021 Table 5 |
| G13 | form = quills **AND** diameter ≤ 38 mm **AND** quills/kg ≥ 6 **AND** foxing ≤ 65% | grade candidate = H3 | 1.0 | SLS 81:2021 Table 5 |
| G14 | form = quills **AND** diameter > 38 mm | grade candidate = Off-grade | 0.9 | Outside SLS 81:2021 Table 5 |
| G15 | form = quills **AND** quills/kg < 6 | grade candidate = Off-grade | 0.9 | Outside SLS 81:2021 Table 5 |
| G16 | form = quills **AND** foxing > 65% | grade candidate = Off-grade | 0.9 | Outside SLS 81:2021 Table 5 |
| G17 | form = quillings | grade candidate = Quillings | 1.0 | ISO 6539:2014 (≤ 3% featherings and chips) |
| G18 | form = featherings | grade candidate = Featherings | 1.0 | ISO 6539:2014 (≤ 5% chips) |
| G19 | form = chips | grade candidate = Chips | 1.0 | ISO 6539:2014 |
| G20 | form = ground | grade candidate = Ground cinnamon | 1.0 | SLS 81:2021 (ground cinnamon) |
| G21 | grade ∈ Alba/Continental **AND** broken pieces > 1% | fail: broken pieces over bale limit | 1.0 | SLS 81:2021 bale rules |
| G22 | grade ∈ Mexican **AND** broken pieces > 2% | fail: broken pieces over bale limit | 1.0 | SLS 81:2021 bale rules |
| G23 | grade ∈ Hamburg **AND** broken pieces > 3% | fail: broken pieces over bale limit | 1.0 | SLS 81:2021 bale rules |
| G24 | form = quills **AND** no grade could be established | warn: grade undetermined | 1.0 | SLS 81:2021 Table 5 needs diameter and quills/kg |

## Quality

| ID | IF | THEN | CF | Source |
|---|---|---|---|---|
| Q1 | form ≠ ground **AND** moisture > 14% | fail: moisture | 1.0 | SLS 81:2021 Table 1 (max 14%) |
| Q2 | form = ground **AND** moisture > 12% | fail: moisture | 1.0 | SLS 81:2021 Table 1 (max 12%, ground) |
| Q3 | moisture = unknown **AND** snap test = bends | fail: moisture | 0.7 | Expert field test (heuristic) |
| Q4 | form ≠ ground **AND** moisture ≤ 14% | pass: moisture | 1.0 | SLS 81:2021 Table 1 |
| Q5 | form = ground **AND** moisture ≤ 12% | pass: moisture | 1.0 | SLS 81:2021 Table 1 |
| Q6 | moisture = unknown **AND** snap test = crisp | pass: moisture | 0.6 | Expert field test (heuristic) |
| Q7 | mould = visible | fail: mould | 1.0 | SLS 81 / ISO 6539: no visible mould |
| Q8 | mould = musty smell | warn: mould risk | 0.7 | ISO 6539: odour free from mustiness |
| Q9 | mould = none | pass: mould | 1.0 | SLS 81 / ISO 6539 |
| Q10 | insects = live | fail: insects | 1.0 | ISO 6539:2014 cl. 6.3 |
| Q11 | insects = dead / fragments | warn: insect fragments | 0.8 | ISO 6539:2014 cl. 6.3 |
| Q12 | insects = none | pass: insects | 1.0 | ISO 6539:2014 cl. 6.3 |
| Q13 | extraneous matter = obvious | fail: extraneous matter | 1.0 | ISO 6539:2014 cl. 6.4 |
| Q14 | extraneous matter = trace | warn: trace extraneous matter | 0.7 | ISO 6539:2014 cl. 6.4 |
| Q15 | extraneous matter = none | pass: extraneous matter | 1.0 | ISO 6539:2014 cl. 6.4 |
| Q16 | storage ∈ {humid / on floor, longer than 6 months} | warn: storage risk | 0.7 | Expert heuristic |
| Q17 | form ∈ {quills, quillings, featherings} **AND** volatile oil < 1.0 ml/100 g | fail: volatile oil | 1.0 | SLS 81:2021 (min 1.0 ml/100 g) |
| Q18 | form ∈ {chips, ground} **AND** volatile oil < 0.5 ml/100 g | fail: volatile oil | 1.0 | SLS 81:2021 (min 0.5 ml/100 g) |
| Q19 | form ∈ {quills, quillings, featherings} **AND** volatile oil ≥ 1.0 ml/100 g | pass: volatile oil | 1.0 | SLS 81:2021 |
| Q20 | form ∈ {chips, ground} **AND** volatile oil ≥ 0.5 ml/100 g | pass: volatile oil | 1.0 | SLS 81:2021 |
| Q21 | form ≠ ground **AND** total ash > 5% | fail: total ash | 1.0 | SLS 81:2021 (total ash max 5%) |
| Q22 | form = ground **AND** total ash > 8% | fail: total ash | 1.0 | SLS 81:2021 (total ash max 8%, ground) |
| Q23 | form ≠ ground **AND** total ash ≤ 5% | pass: total ash | 1.0 | SLS 81:2021 |
| Q24 | form = ground **AND** total ash ≤ 8% | pass: total ash | 1.0 | SLS 81:2021 |
| Q25 | SO2 residue > 150 mg/kg | fail: SO2 residue | 1.0 | SLS 81 / EU Reg. 1333/2008 (150 mg/kg) |
| Q26 | SO2 residue ≤ 150 mg/kg | pass: SO2 residue | 1.0 | SLS 81 / EU Reg. 1333/2008 |
| Q27 | fumigated = yes, residue not tested | warn: SO2 untested | 0.8 | Expert heuristic |
| Q28 | market = EU **AND** fumigated = yes **AND** suspected cassia | fail: EU SO2 rule (cassia) | 1.0 | EU Reg. 1333/2008: SO2 only permitted on C. zeylanicum |
| Q29 | lab report = no **AND** role = exporter | warn: no lab report | 0.9 | SLSI pre-export inspection uses SLS 81 tests |
| Q30 | lab report = no **AND** form = ground | warn: no lab report | 0.8 | EU JRC (2025): ground cinnamon often fails ash / lead |

## Diagnosis

| ID | IF | THEN | CF | Source |
|---|---|---|---|---|
| D1 | foxing > 15% **AND** peeling delay > same day | advice: peel on the day of harvest | 0.7 | EDB processing guide; expert heuristic |
| D2 | foxing > 15% **AND** curing time ≥ 2 days | advice: limit curing to about 1 day | 0.7 | EDB processing guide; expert heuristic |
| D3 | foxing > 15% **AND** wet during drying = yes | advice: covered / mechanical drying | 0.7 | Expert heuristic |
| D4 | foxing > 15% **AND** storage = humid | advice: covered / mechanical drying | 0.5 | Expert heuristic |
| D5 | fail: moisture | advice: re-dry the batch | 1.0 | SLS 81 limit; Uva Wellassa Univ. dryer study (40-45 C) |
| D6 | fail: mould | advice: mould handling | 1.0 | SLS 81 / ISO 6539 |
| D7 | warn: mould risk | advice: mould handling | 0.7 | Expert heuristic |
| D8 | fail: insects | advice: licensed fumigation and re-inspection | 1.0 | ISO 6539; good storage practice |
| D9 | fail: volatile oil **AND** drying = strong sun from start | advice: shade-dry | 0.6 | ITDG / Practical Action; Uva Wellassa Univ. study |
| D10 | fail: volatile oil **AND** stem maturity = young | advice: harvest mature stems | 0.6 | EDB harvesting guide |
| D11 | fail: volatile oil **AND** storage > 6 months | advice: FIFO and PP packaging | 0.6 | ITDG / Practical Action |
| D12 | fail: total ash **AND** drying = on the ground | advice: dry on raised racks | 0.8 | Expert heuristic |
| D13 | fail: extraneous matter **AND** drying = on the ground | advice: dry on raised racks | 0.7 | Expert heuristic |
| D14 | fail: extraneous matter | advice: clean and sort | 1.0 | ISO 6539:2014 cl. 6.4 |
| D15 | grade ∈ Hamburg **AND** stem maturity = very old | advice: harvest younger stems | 0.7 | EDB / ITDG: stems > 5 cm give coarse bark |
| D16 | colour = dark brown **AND** peeling tools = iron | advice: use brass / stainless tools | 0.6 | ITDG / Practical Action |
| D17 | colour = dark brown **AND** curing time ≥ 2 days | advice: limit curing to about 1 day | 0.5 | Expert heuristic (unverified) |
| D18 | form = quills **AND** colour ≠ golden **AND** drying = strong sun from start | advice: shade-dry | 0.5 | ITDG: strong early sun warps and darkens quills |
| D19 | fail: SO2 residue | advice: reduce SO2 | 1.0 | EU / SLS 81 limit; fumigation good practice |
| D20 | warn: SO2 untested | advice: test SO2 residue | 0.8 | Expert heuristic |
| D21 | fail: broken pieces | advice: re-bale | 1.0 | SLS 81:2021 bale rules |
| D22 | grade = off-grade | advice: sell as quillings / for grinding | 0.8 | Trade practice |
| D23 | fail: suspected cassia | advice: lab authenticity test | 0.9 | EU JRC (2025); HPLC coumarin / NIR / DNA methods |
| D24 | warn: authenticity unverified | advice: lab authenticity test | 0.8 | EU JRC (2025) |
| D25 | warn: storage risk | advice: improve storage | 0.8 | Expert heuristic |

## Export

| ID | IF | THEN | CF | Source |
|---|---|---|---|---|
| E1 | market = EU | info: EU import requirements | 1.0 | EU Reg. 2023/915 (contaminants), 1333/2008; CBI |
| E2 | market = USA | info: USA import requirements | 1.0 | US FDA FSMA: facility registration and Prior Notice |
| E3 | market = USA **AND** form = ground | warn: test for lead | 0.8 | FDA lead alerts on ground cinnamon (2024) |
| E4 | market ∈ {Latin America, other} | info: phytosanitary certificate | 0.8 | NPQS Sri Lanka: phytosanitary certificate on importer demand |
| E5 | grade ∈ Mexican | info: suggested market Mexico / Latin America | 0.7 | Trade practice (Mexican grades) |
| E6 | grade ∈ {Alba, C5 Extra Special, C5 Special} | info: suggested market premium retail | 0.7 | Trade practice |
| E7 | grade ∈ {C5, C4, C3} | info: suggested market Europe / Continental | 0.7 | Trade practice (Continental grades) |
| E8 | grade ∈ Hamburg / non-quill forms | info: suggested use grinding / extraction | 0.7 | Trade practice (Hamburg grades) |
| E9 | EDB registration = no | advice: register with EDB | 1.0 | EDB exporter registration |
| E10 | SLSI pre-export certificate = no | advice: obtain SLSI certificate | 1.0 | SLSI export inspection scheme (SLS 81) |
| E11 | pack = retail **AND** lion logo documents = no | warn: lion logo not eligible | 1.0 | EDB "Pure Ceylon Cinnamon" lion logo scheme |
| E12 | pack = retail **AND** lion logo documents = yes **AND** no mandatory check failed | info: lion logo eligible | 0.9 | EDB "Pure Ceylon Cinnamon" lion logo scheme |
| E13 | pack = retail **AND** market = EU **AND** ACCPGI member = no | warn: PGI mark not permitted | 1.0 | EU Reg. 2022/144 (Ceylon Cinnamon PGI) |
| E14 | pack = retail **AND** market = EU **AND** ACCPGI member = yes **AND** pass: authentic | info: PGI mark eligible | 0.9 | EU Reg. 2022/144 (Ceylon Cinnamon PGI) |
| V1 | a mandatory check failed | verdict candidate = not ready | 1.0 | Any SLS 81 / ISO 6539 failure blocks export |
| V2 | no mandatory check failed **AND** role = exporter **AND** EDB registration ≠ yes | verdict candidate = conditional | 1.0 | EDB registration required to export |
| V3 | no mandatory check failed **AND** role = exporter **AND** SLSI certificate ≠ yes | verdict candidate = conditional | 1.0 | SLSI pre-export certificate required |
| V4 | no mandatory check failed **AND** a warning exists | verdict candidate = conditional | 0.8 | Unresolved quality risks |
| V5 | no mandatory check failed **AND** no warnings **AND** role = exporter **AND** EDB registration = yes **AND** SLSI certificate = yes | verdict candidate = ready | 0.95 | All checks passed |
| V6 | no mandatory check failed **AND** no warnings **AND** role ≠ exporter | verdict candidate = ready | 0.9 | Quality checks passed (sell to a registered exporter) |
| V7 | no mandatory check failed **AND** no warnings **AND** role = unknown | verdict candidate = conditional | 0.6 | Role unknown: paperwork could not be checked |

## Askable questions

| Attribute | Module | Question | If unknown |
|---|---|---|---|
| `form` | identity | What form is the cinnamon batch in? | ignore |
| `role` | identity | What is your role in the supply chain? | ignore |
| `market` | identity | Which market is this batch intended for? | ignore |
| `layers` | authenticity | Look at the cut end of a quill. What do you see? | ignore |
| `species` | authenticity | Is the whole batch from a known source of 100% Ceylon cinnamon (C. zeylanicum)? | ignore |
| `diameter` | grade | What is the typical maximum diameter of the quills? | ignore |
| `quills_per_kg` | grade | How many whole quills (about 1050 mm long) make up 1 kg? | ignore |
| `foxing` | grade | What percentage of the quill surface shows foxing (reddish-brown patches)? | assume 10 (CF × 0.7) |
| `broken` | grade | What percentage (by weight) of the bale is broken pieces shorter than 200 mm? | ignore |
| `moisture` | quality | What is the measured moisture content of the batch? | ask fallback `snap` |
| `snap` | quality | Bend a quill (or a piece). Does it snap crisply or bend? | ignore |
| `colour` | quality | What is the overall colour of the batch? | ignore |
| `mould` | quality | Is there any visible mould or a musty smell? | ignore |
| `insects` | quality | Any insects, insect damage or excreta? | ignore |
| `extraneous` | quality | Is there sand, leaves, outer-bark scrapings or other foreign matter? | ignore |
| `storage` | quality | How has the batch been stored? | ignore |
| `fumigated` | quality | Was the batch fumigated with sulphur (SO2)? | ignore |
| `so2` | quality | What SO2 residue did the test report? | ignore |
| `lab_report` | quality | Do you have an SLS 81 laboratory test report for this batch? | ignore |
| `volatile_oil` | quality | Volatile oil content from the lab report? | ignore |
| `ash` | quality | Total ash from the lab report? | ignore |
| `peel_delay` | diagnosis | How long after cutting were the stems peeled? | ignore |
| `ferment` | diagnosis | How long were the quills stacked/covered for curing (fermentation)? | ignore |
| `rain` | diagnosis | Did the quills get wet or stay in high humidity while drying? | ignore |
| `drying` | diagnosis | How were the quills dried? | ignore |
| `stem_age` | diagnosis | How mature were the stems at harvest? | ignore |
| `tools` | diagnosis | What were the peeling knives made of? | ignore |
| `edb_reg` | export | Is the exporter registered with the Export Development Board (EDB)? | ignore |
| `slsi_cert` | export | Does the batch have an SLSI pre-export quality certificate (SLS 81 inspection)? | ignore |
| `pack` | export | Will it be exported in bulk bales or as consumer retail packs? | ignore |
| `logo_docs` | export | For the "Pure Ceylon Cinnamon" lion logo: do you have an SLS 81 test report AND a GMP/HACCP/ISO 22000 certificate? | ignore |
| `pgi_member` | export | Is the exporter a member of ACCPGI (to use the EU "Ceylon Cinnamon" PGI mark)? | ignore |
