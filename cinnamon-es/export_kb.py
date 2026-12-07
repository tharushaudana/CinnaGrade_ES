"""Regenerate ../docs/knowledge-base.md from the rules in es/kb.py.

Run:  python export_kb.py
"""
from collections import Counter
from pathlib import Path

from es.kb import RULES
from es.questions import MODULES, QUESTIONS

OUT = Path(__file__).resolve().parent.parent / "docs" / "knowledge-base.md"


def main():
    rules = list(RULES.values())
    counts = Counter(r["module"] for r in rules)
    lines = [
        "# Knowledge Base: CinnaGrade ES",
        "",
        "_Generated from `cinnamon-es/es/kb.py` by `export_kb.py`. Do not edit by hand._",
        "",
        f"**{len(rules)} production rules** in Experta, plus {len(QUESTIONS)} askable questions.",
        "CF 1.0 = crisp limit from a standard (SLS 81:2021 / ISO 6539:2014); CF < 1.0 = expert heuristic.",
        "",
        "| Module | Rules |", "|---|---|",
        *[f"| {m} | {counts.get(m, 0)} |" for m in MODULES if counts.get(m)],
        "",
    ]
    for module in MODULES:
        group = [r for r in rules if r["module"] == module]
        if not group:
            continue
        lines += [f"## {module.capitalize()}", "", "| ID | IF | THEN | CF | Source |", "|---|---|---|---|---|"]
        for r in group:
            cond = " **AND** ".join(r["conditions"])
            lines.append(f"| {r['id'].upper()} | {cond} | {r['then']} | {r['cf']} | {r['source']} |")
        lines.append("")
    lines += ["## Askable questions", "", "| Attribute | Module | Question | If unknown |", "|---|---|---|---|"]
    for attr, q in QUESTIONS.items():
        pol = q.get("unknown", ("ignore",))
        pol_txt = {"assume": f"assume {pol[1:2][0] if len(pol) > 1 else ''} (CF × {pol[-1]})",
                   "ask": f"ask fallback `{pol[-1]}`", "ignore": "ignore"}[pol[0]]
        lines.append(f"| `{attr}` | {q['module']} | {q['text']} | {pol_txt} |")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(rules)} rules)")


if __name__ == "__main__":
    main()
