# CinnaGrade ES: Ceylon Cinnamon Grading & Export Quality Advisor

An expert system for CM 3610 Expert Systems, built with the **Experta** shell (a Python port of CLIPS).

## Setup (Windows, Python 3.12)
Experta 1.9.4 pins `frozendict==1.2`, which breaks on Python ≥ 3.10. Install it without its pins, then a
modern `frozendict`:
```
python -m venv ..\.venv
..\.venv\Scripts\python -m pip install --no-deps experta==1.9.4 schema==0.6.7
..\.venv\Scripts\python -m pip install -r requirements.txt
```

## Run
| What | Command |
|---|---|
| Web UI | `..\.venv\Scripts\python app.py` then open http://localhost:8080 |
| Console mode | `..\.venv\Scripts\python cli.py` (type `why`, `u` = unknown, `back`; `how <n>` after results) |
| Tests | `..\.venv\Scripts\python -m unittest discover -s tests -t .` |
| Regenerate KB doc | `..\.venv\Scripts\python export_kb.py` (writes `../docs/knowledge-base.md`) |

## Layout
```
es/kb.py         KNOWLEDGE BASE: 105 Experta @Rule production rules with CF + source, question rules,
                 conflict resolution (grade: finest wins; verdict: worst wins)
es/questions.py  askable attributes, options, missing-information policy (ask / assume / ignore)
es/texts.py      explanation texts, grade labels, SLS 81 grade table
es/advisor.py    consultation driver: runs the engine, CF combination (MYCIN), WHY chains, HOW trees
es/cases.py      demo sample batches
app.py           Flask server for web/ and the JSON API (/api/step, /api/kb, /api/cases)
cli.py           console mode
web/             UI (HTML/CSS/JS, offline; ?mock=1 uses web/mock/*.json)
tests/           unittest validation cases
```

## Known shell limitation (and workaround)
Experta 1.9.4 is unmaintained. In this KB its Rete network sometimes leaves a `NOT(...)` activation
on the agenda after the blocking fact is declared (it depends on the order facts are declared). Every
rule that uses `NOT` therefore re-checks the negated condition when it fires (`CinnamonKB.absent`).
