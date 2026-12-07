# 🌿 CinnaGrade ES

### Ceylon Cinnamon Grading & Export Quality Advisor

A rule-based **expert system** that grades a batch of Ceylon cinnamon against **SLS 81:2021** and **ISO 6539:2014**, diagnoses quality problems, and decides whether the batch is ready for export to a chosen market.

Built with the **[Experta](https://github.com/nilp0inter/experta)** shell (a Python port of CLIPS).

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Experta](https://img.shields.io/badge/Shell-Experta%20(CLIPS)-8B4513)
![Flask](https://img.shields.io/badge/UI-Flask%20%2B%20HTML%2FJS-000000?logo=flask)
![Rules](https://img.shields.io/badge/Rules-105-6B3A1E)

![Home screen](screenshots/01-home.png)

---

## Why this problem?

Cinnamon is one of Sri Lanka's most valuable spice exports, but grading quills (Alba, C5 Special, C4, M5, H1 …) depends on scarce expert knowledge: quill diameter, quills per kg, foxing, broken pieces, moisture, and the rules of each buyer market (EU SO₂ limits, US lead limits, Mexican preferences). Small growers and new exporters often find out a batch fails only after it is rejected.

CinnaGrade ES captures that expertise as explicit, cited production rules and walks the user through a short consultation.

## Features

| | |
|---|---|
| **Backward-chaining questions** | Asks one question at a time, and only what the rules currently need |
| **Six knowledge modules** | Identity → Authenticity → Grade → Quality → Diagnosis → Export |
| **Certainty factors** | Every rule has a CF; multiple rules supporting one conclusion are combined MYCIN-style |
| **Missing information** | Answer *Unknown* and the system asks a fallback question, assumes a default with lower certainty, or ignores the item |
| **WHY explanation** | Shows the rule being tried and the goal chain behind each question |
| **HOW explanation** | Every conclusion opens into a full proof tree back to the user's answers |
| **Conflict resolution** | Grade: the finest grade the batch satisfies wins; verdict: the worst check wins. Alternatives are listed |
| **Working memory panel** | Live view of facts (user answer / assumed / unknown) |
| **Knowledge base browser** | All 105 rules searchable, with module, CF and source |
| **Console mode** | Same engine from the terminal, with `why` and `how` commands |

## Screenshots

<table>
<tr>
<td width="50%"><b>Picture-based questions</b><br><img src="screenshots/02-question.png" alt="Question screen"></td>
<td width="50%"><b>WHY: the rule chain behind a question</b><br><img src="screenshots/03-why.png" alt="Why explanation"></td>
</tr>
<tr>
<td width="50%"><b>Grade and export verdict</b><br><img src="screenshots/04-results.png" alt="Results"></td>
<td width="50%"><b>HOW: proof tree for a conclusion</b><br><img src="screenshots/05-how.png" alt="How explanation"></td>
</tr>
<tr>
<td colspan="2"><b>Knowledge base browser</b><br><img src="screenshots/06-kb.png" alt="Knowledge base"></td>
</tr>
</table>

## Architecture

```
            ┌─────────────────────────────┐
  User ───▶ │  Web UI (HTML/CSS/JS)       │   or   cli.py (console)
            └──────────────┬──────────────┘
                           │ JSON API (/api/step, /api/kb, /api/cases)
            ┌──────────────▼──────────────┐
            │  Flask server  (app.py)     │
            └──────────────┬──────────────┘
            ┌──────────────▼──────────────┐
            │  Consultation driver        │  CF combination, WHY / HOW,
            │  (es/advisor.py)            │  missing-information policy
            └──────────────┬──────────────┘
            ┌──────────────▼──────────────┐
            │  Experta inference engine   │  Rete matcher, agenda,
            │  + Knowledge base (es/kb.py)│  salience-based conflict resolution
            └─────────────────────────────┘
```

| Module | Rules | What it decides |
|---|---:|---|
| Authenticity | 5 | True Ceylon cinnamon (*C. zeylanicum*) or suspected cassia |
| Grade | 24 | SLS 81:2021 grade from diameter, quills/kg, foxing |
| Quality | 30 | Moisture, broken pieces, mould, insects, ash, SO₂ … |
| Diagnosis | 25 | Likely cause of each defect and how to fix it |
| Export | 21 | Market-specific requirements and the final verdict |

The domain knowledge comes from SLS 81:2021, ISO 6539:2014, Export Development Board guides, EU regulation 2022/144 (Ceylon cinnamon PGI) and the EU JRC 2025 cinnamon fraud study. Each rule records its source. See [`docs/knowledge-base.md`](docs/knowledge-base.md) for the full rule list and [`docs/research/03-cinnamon-domain.md`](docs/research/03-cinnamon-domain.md) for the domain research.

## Getting started

Requires **Python 3.12** (Windows commands shown; use `source .venv/bin/activate` on Linux/macOS).

Experta 1.9.4 pins `frozendict==1.2`, which does not work on Python 3.10+, so install it without its pins and then a newer `frozendict`:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install --no-deps experta==1.9.4 schema==0.6.7
pip install -r cinnamon-es/requirements.txt
```

Run it:

```bash
cd cinnamon-es
python app.py          # web UI at http://localhost:8080
python cli.py          # console mode (why, u = unknown, back, how <n>)
python -m unittest discover -s tests -t .   # validation tests
```

Click one of the **sample batches** on the home screen to see a full consultation instantly.

## Project structure

```
cinnamon-es/
├── app.py            Flask server and JSON API
├── cli.py            Console mode
├── export_kb.py      Regenerates docs/knowledge-base.md from the rules
├── es/
│   ├── kb.py         Knowledge base: 105 Experta rules with CF and source
│   ├── questions.py  Askable attributes, options, missing-info policy
│   ├── advisor.py    Consultation driver, CF combination, WHY / HOW
│   ├── texts.py      Explanation texts and the SLS 81 grade table
│   └── cases.py      Sample batches
├── web/              Front end (works offline; ?mock=1 uses sample JSON)
└── tests/            Validation cases
docs/
├── knowledge-base.md
└── research/03-cinnamon-domain.md
```

## Known shell limitation

Experta 1.9.4 is no longer maintained. In some fact orders its Rete network leaves a `NOT(...)` activation on the agenda after the blocking fact appears, so every rule that uses `NOT` re-checks its negated condition when it fires (`CinnamonKB.absent`).

## Future work

- Image-based checks (quill diameter, foxing %) from a phone photo
- Sinhala-language interface for growers
- More buyer markets and lab-test integration

---

## Module

**CM 3610 - Expert Systems** · Level 3, Semester 1
