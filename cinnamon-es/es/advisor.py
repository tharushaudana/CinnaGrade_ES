"""Consultation driver: runs the Experta engine on the answers so far and
turns working memory into either the next question (with WHY) or the final
results (with HOW proof trees, certainty factors and the conflict set).

The consultation is stateless: the UI sends all answers each step, the engine
is reset, the answers are declared as facts and forward chaining runs to
quiescence. Pending Need facts mean a question must be asked.
"""
from .kb import (RULES, Answer, CinnamonKB, Concl, Grade, Need, Verdict,
                 GRADE_PRIORITY, VERDICT_SEVERITY)
from .questions import MODULES, ORDER, QUESTIONS, option_label
from .texts import CONCLUSION_TEXT, GRADE_LABEL, GRADE_TABLE

CF_THRESHOLD = 0.2  # MYCIN-style: conclusions below this are not reported


def combine(cf1, cf2):
    """MYCIN parallel combination for two positive CFs: CF1 + CF2 (1 - CF1)."""
    return cf1 + cf2 * (1 - cf1)


def _clean(answers):
    out = {}
    for attr, value in (answers or {}).items():
        q = QUESTIONS.get(attr)
        if q is None or value is None or value == "":
            continue
        if value == "unknown":
            out[attr] = "unknown"
        elif q["type"] == "number":
            try:
                out[attr] = float(value) if "." in str(value) else int(value)
            except (TypeError, ValueError):
                continue
        elif value in {v for v, _ in q["options"]}:
            out[attr] = value
    return out


def run_engine(answers):
    engine = CinnamonKB()
    engine.reset()
    for attr, value in answers.items():
        src = "unknown" if value == "unknown" else "user"
        engine.declare(Answer(attr=attr, value=value, cf=1.0, source=src))
    engine.run()
    return engine


class Explainer:
    """Computes CFs and HOW trees from the proofs recorded during inference."""

    def __init__(self, engine):
        self.engine = engine
        self.answers = {f["attr"]: f for f in engine.facts.values() if isinstance(f, Answer)}
        grade = [f["value"] for f in engine.facts.values() if isinstance(f, Grade)]
        self.grade = grade[0] if grade else None
        self._cf = {}

    # ---- certainty factors ---------------------------------------------
    def premise_cf(self, p):
        kind, ref = p
        if kind == "answer":
            return self.answers[ref]["cf"]
        if kind == "concl":
            return self.cf(ref)
        if kind == "grade":
            return self.cf(("candidate", ref))
        return 1.0

    def rule_cf(self, record):
        rule_id, premises, _ = record
        cfs = [self.premise_cf(p) for p in premises] or [1.0]
        return RULES[rule_id]["cf"] * min(cfs)

    def cf(self, key):
        if key not in self._cf:
            total = 0.0
            for record in self.engine.proofs.get(key, []):
                total = combine(total, self.rule_cf(record))
            self._cf[key] = round(total, 3)
        return self._cf[key]

    # ---- texts -----------------------------------------------------------
    @staticmethod
    def label(key):
        kind, code = key
        if kind == "candidate":
            return f"Grade candidate = {GRADE_LABEL[code]}"
        if kind == "vcandidate":
            return f"Verdict candidate = {code.replace('_', ' ')}"
        return f"{kind.upper()}: {CONCLUSION_TEXT.get(key, code)}"

    def premise_node(self, p):
        kind, ref = p
        if kind == "answer":
            a = self.answers[ref]
            text = f"{QUESTIONS[ref]['short']} = {option_label(ref, a['value'])}"
            if a["source"] == "assumed":
                text += " (assumed: answer was unknown)"
            return dict(text=text, cf=a["cf"], **{"from": a["source"]}, how=None)
        if kind == "concl":
            return dict(text=self.label(ref), cf=self.cf(ref), **{"from": "rule"}, how=self.how(ref))
        if kind == "grade":
            sub = self.how(("candidate", ref))
            sub = dict(sub, fact=f"Grade = {GRADE_LABEL[ref]} (selected by conflict resolution)")
            return dict(text=f"Grade = {GRADE_LABEL[ref]}", cf=self.cf(("candidate", ref)),
                        **{"from": "rule"}, how=sub)
        return dict(text=str(ref), cf=1.0, **{"from": "rule"}, how=None)

    def rule_node(self, key, record):
        rule_id, premises, notes = record
        meta = RULES[rule_id]
        conditions = [self.premise_node(p) for p in premises]
        conditions += [dict(text=n, cf=1.0, **{"from": "rule"}, how=None) for n in notes]
        return dict(fact=self.label(key), cf=round(self.rule_cf(record), 3), rule=rule_id,
                    rule_text=f"{meta['text']} (CF {meta['cf']})", source=meta["source"],
                    conditions=conditions)

    def how(self, key):
        records = self.engine.proofs.get(key, [])
        if len(records) == 1:
            return self.rule_node(key, records[0])
        rules = ", ".join(r[0] for r in records)
        return dict(fact=self.label(key), cf=self.cf(key), rule=rules,
                    rule_text="Several rules support this conclusion; their CFs are combined "
                              "(MYCIN): CF = CF1 + CF2 × (1 − CF1)",
                    source="Certainty-factor combination",
                    conditions=[dict(text=f"Rule {r[0].upper()} → CF {self.rule_cf(r):.2f}",
                                     cf=round(self.rule_cf(r), 3), **{"from": "rule"},
                                     how=self.rule_node(key, r)) for r in records])


def _facts(engine):
    answers = {f["attr"]: f for f in engine.facts.values() if isinstance(f, Answer)}
    out = []
    for attr in ORDER:
        if attr in answers:
            a = answers[attr]
            out.append(dict(attr=attr, label=QUESTIONS[attr]["short"],
                            value=option_label(attr, a["value"]), source=a["source"], cf=a["cf"]))
    for f in engine.facts.values():
        if isinstance(f, Grade):
            out.append(dict(attr="grade", label="Grade (derived)", value=GRADE_LABEL[f["value"]],
                            source="derived", cf=None))
    return out


def _why(need):
    why = []
    for rule_id in need["why"]:
        meta = RULES[rule_id]
        why.append(dict(rule=rule_id, goal=meta["then"], text=f"{meta['text']} (CF {meta['cf']})"))
    return why


def _question(engine, answers):
    needs = [f for f in engine.facts.values() if isinstance(f, Need)]
    need = min(needs, key=lambda n: ORDER.index(n["attr"]))
    q = QUESTIONS[need["attr"]]
    question = dict(attr=need["attr"], module=q["module"], text=q["text"], type=q["type"],
                    short=q["short"], help=q.get("help", ""))
    if q["type"] == "menu":
        question["options"] = [dict(value=v, label=l) for v, l in q["options"]]
    else:
        question.update(unit=q["unit"], min=q["min"], max=q["max"])
    return dict(status="question", question=question, why=_why(need),
                progress=dict(answered=len(answers), module=q["module"], modules=MODULES),
                facts=_facts(engine))


def _alternatives(ex):
    """Alternative solutions: what it would take to reach the next finer grade."""
    alts = []
    g = ex.grade
    names = [row[0] for row in GRADE_TABLE]
    if g in names:
        idx = names.index(g)
        if idx > 0:
            target, dmax, cmin, fmax = GRADE_TABLE[idx - 1]
            gaps = []
            val = lambda a: ex.answers[a]["value"] if a in ex.answers else None
            if (val("diameter") or 0) > dmax:
                gaps.append(f"quills no thicker than {dmax} mm")
            if (val("quills_per_kg") or 0) < cmin:
                gaps.append(f"at least {cmin} quills/kg")
            if (val("foxing") or 0) > fmax:
                gaps.append(f"foxing reduced to ≤ {fmax}%")
            if gaps:
                alts.append(dict(text=f"To reach {GRADE_LABEL[target]}: " + ", ".join(gaps) + ".",
                                 cf=None))
    cands = sorted({c for c in ex.engine.concluded("candidate")}, key=GRADE_PRIORITY.index)
    if len(cands) > 1:
        runner = cands[1]
        alts.append(dict(text=f"Next candidate in the conflict set: {GRADE_LABEL[runner]} "
                              f"(the batch also satisfies this lower grade).",
                         cf=ex.cf(("candidate", runner))))
    return alts


def _results(engine):
    ex = Explainer(engine)
    res = {}

    # grade + conflict set
    if ex.grade:
        key = ("candidate", ex.grade)
        res["grade"] = dict(value=GRADE_LABEL[ex.grade], code=ex.grade, cf=ex.cf(key), how=ex.how(key))
    else:
        res["grade"] = None
    conflict = []
    for code in sorted(set(engine.concluded("candidate")), key=GRADE_PRIORITY.index):
        for i, record in enumerate(engine.proofs[("candidate", code)]):
            conflict.append(dict(rule=record[0], conclusion=GRADE_LABEL[code],
                                 cf=round(ex.rule_cf(record), 3),
                                 priority=GRADE_PRIORITY.index(code) + 1,
                                 selected=(code == ex.grade and i == 0)))
    res["conflict_set"] = conflict
    res["conflict_strategy"] = ("Experta put every matching grade rule on its agenda (the conflict set). "
                                "Conflict resolution by specificity selects the finest (most "
                                "restrictive) grade whose conditions are all satisfied.")

    # verdict
    verdict = [f["value"] for f in engine.facts.values() if isinstance(f, Verdict)]
    if verdict:
        key = ("vcandidate", verdict[0])
        res["verdict"] = dict(code=verdict[0], label=CONCLUSION_TEXT[("verdict", verdict[0])],
                              cf=ex.cf(key), how=ex.how(key))
        res["verdict_candidates"] = sorted(
            [dict(code=c, cf=ex.cf(("vcandidate", c))) for c in set(engine.concluded("vcandidate"))],
            key=lambda d: -VERDICT_SEVERITY[d["code"]])

    # conclusions
    conclusions = []
    for (kind, code), records in engine.proofs.items():
        if kind in ("candidate", "vcandidate"):
            continue
        cf = ex.cf((kind, code))
        if cf < CF_THRESHOLD:
            continue
        conclusions.append(dict(module=RULES[records[0][0]]["module"], kind=kind,
                                code=code, text=CONCLUSION_TEXT.get((kind, code), code), cf=cf,
                                rule=", ".join(r[0] for r in records), how=ex.how((kind, code))))
    order = {"fail": 0, "warn": 1, "advice": 2, "info": 3, "pass": 4}
    conclusions.sort(key=lambda c: (MODULES.index(c["module"]), order[c["kind"]], -c["cf"]))
    res["conclusions"] = conclusions
    res["alternatives"] = _alternatives(ex)
    res["assumptions"] = [
        dict(attr=a, text=f"{QUESTIONS[a]['short']} was unknown: assumed "
                          f"{option_label(a, f['value'])} (CF × {f['cf']})")
        for a, f in ex.answers.items() if f["source"] == "assumed"]
    res["ignored"] = [QUESTIONS[a]["short"] for a, f in ex.answers.items()
                      if f["source"] == "unknown"]
    res["trace"] = [dict(step=i + 1, rule=r, text=RULES[r]["text"])
                    for i, r in enumerate(engine.trace)]
    return res


def consult(answers):
    """One consultation step. Returns a 'question' or a 'done' response."""
    answers = _clean(answers)
    engine = run_engine(answers)
    if any(isinstance(f, Need) for f in engine.facts.values()):
        return _question(engine, answers)
    return dict(status="done", facts=_facts(engine), results=_results(engine),
                progress=dict(answered=len(answers), module="export", modules=MODULES))


def knowledge_base():
    rules = [dict(id=m["id"], module=m["module"], **{"if": m["conditions"]}, then=m["then"],
                  cf=m["cf"], source=m["source"]) for m in RULES.values()]
    questions = [dict(attr=a, text=q["text"], module=q["module"], short=q["short"])
                 for a, q in QUESTIONS.items()]
    return dict(rules=rules, questions=questions, shell="Experta 1.9.4 (Python port of CLIPS)")
