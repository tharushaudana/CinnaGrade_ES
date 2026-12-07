"""CinnaGrade ES: KNOWLEDGE BASE, written for the Experta shell.

Experta (a Python port of CLIPS) gives us the inference engine: a Rete
pattern matcher, an agenda (the conflict set) and salience-based conflict
resolution, running FORWARD CHAINING. This file is the static knowledge.

  Answer   facts = dynamic knowledge supplied by the user (working memory)
  Concl    facts = intermediate / final conclusions derived by rules
  Need     facts = "I need to ask this question" (goal-directed questioning)
  Grade / Verdict = results chosen by explicit conflict resolution

Each production rule is an Experta @Rule. Its docstring is the human-readable
IF ... THEN ... text used by the Knowledge Base browser and the HOW explanation.
@kb(module, CF, source) attaches the certainty factor (CF) and knowledge source:
CF 1.0 = crisp limit from a standard (SLS 81:2021 / ISO 6539:2014);
CF < 1.0 = an expert heuristic (rule of thumb).

Salience (Experta's conflict-resolution strategy) orders the work:
   100  missing-information policy (assume defaults for "unknown")
    50  question (relevance) rules
     0  domain rules (authenticity, grade candidates, quality, diagnosis, export)
   -50  grade conflict resolution  (finest grade in the conflict set wins)
  -100  verdict candidate rules     (only when no question is pending)
  -200  verdict conflict resolution (worst verdict wins)
"""
import functools

from experta import AS, NOT, P, W, Fact, KnowledgeEngine, Rule

from .questions import QUESTIONS, unknown_policy


# ----------------------------------------------------------------- facts
class Answer(Fact):
    """attr, value, cf, source (user | assumed | unknown)"""


class Concl(Fact):
    """kind (candidate|vcandidate|pass|fail|warn|advice|info), code"""


class Need(Fact):
    """attr, module, why (tuple of rule ids)"""


class Grade(Fact):
    """value: the grade selected by conflict resolution"""


class Verdict(Fact):
    """value: ready | conditional | not_ready"""


class Resolved(Fact):
    """what: marks that a conflict resolution step has run"""


# ------------------------------------------------------- pattern helpers
def _num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def lt(n): return P(lambda v: _num(v) and v < n)
def le(n): return P(lambda v: _num(v) and v <= n)
def gt(n): return P(lambda v: _num(v) and v > n)
def ge(n): return P(lambda v: _num(v) and v >= n)
def one_of(*vals): return P(lambda v: v in vals)
def not_(*vals): return P(lambda v: v not in vals and v != "unknown")


def A(attr, value=None):
    """Pattern: the user's answer for attr (any value if value is None)."""
    return Answer(attr=attr, value=W() if value is None else value)


def C(kind, code=None):
    """Pattern: a conclusion fact."""
    return Concl(kind=kind, code=W() if code is None else code)


CONTINENTAL = ("alba", "c5_extra_special", "c5_special", "c5", "c4", "c3")
MEXICAN = ("m5_special", "m5", "m4")
HAMBURG = ("h1", "h2_special", "h2", "h3")
GRADE_PRIORITY = list(CONTINENTAL + MEXICAN + HAMBURG) + [
    "quillings", "featherings", "chips", "ground", "off_grade"]
VERDICT_SEVERITY = {"not_ready": 3, "conditional": 2, "ready": 1}

# ------------------------------------------------------- rule registry
RULES = {}  # id -> metadata (module, cf, source, IF conditions, THEN, text)


def kb(module, cf, source):
    """Register a production rule's metadata (CF, source, IF/THEN text)."""
    def deco(fn):
        doc = " ".join(fn.__doc__.split())
        if_part, then_part = doc[3:].split(" THEN ", 1)
        RULES[fn.__name__] = dict(
            id=fn.__name__, module=module, cf=cf, source=source,
            conditions=[c.strip() for c in if_part.split(" AND ")],
            then=then_part.strip(), text=doc)

        @functools.wraps(fn)
        def fire(self, **matched):
            self.trace.append(fn.__name__)
            return fn(self, **matched)
        return fire
    return deco


# ============================================================ the engine
class CinnamonKB(KnowledgeEngine):

    def __init__(self):
        super().__init__()
        self.trace = []    # rule firing order (forward-chaining trace)
        self.proofs = {}   # (kind, code) -> [(rule_id, premises, notes)]

    # ---- actions used by rule bodies ---------------------------------
    def conclude(self, kind, code, matched, notes=()):
        rule_id = self.trace[-1]
        premises = []
        for f in matched.values():
            if isinstance(f, Answer):
                premises.append(("answer", f["attr"]))
            elif isinstance(f, Concl):
                premises.append(("concl", (f["kind"], f["code"])))
            elif isinstance(f, Grade):
                premises.append(("grade", f["value"]))
        record = (rule_id, tuple(premises), tuple(notes))
        proofs = self.proofs.setdefault((kind, code), [])
        if record not in proofs:
            proofs.append(record)
        self.declare(Concl(kind=kind, code=code))

    def absent(self, cls, **fields):
        """Fire-time re-check of a negated (NOT) condition against working memory.
        Experta 1.9.4 sometimes leaves a NOT activation on the agenda after the
        blocking fact is declared (order-dependent Rete bug), so every rule that
        uses NOT re-verifies it here before acting."""
        return not any(isinstance(f, cls) and all(f.get(k) == v for k, v in fields.items())
                       for f in self.facts.values())

    def need(self, attr, *why):
        if not self.absent(Answer, attr=attr):
            return
        self.declare(Need(attr=attr, module=QUESTIONS[attr]["module"], why=tuple(why)))

    def concluded(self, kind):
        return [f["code"] for f in self.facts.values()
                if isinstance(f, Concl) and f["kind"] == kind]

    # ================================================================
    # 0. MISSING INFORMATION: ask / assume / ignore   (salience 100)
    # ================================================================
    @Rule(AS.f << Answer(value="unknown", source="unknown"), salience=100)
    def missing_information(self, f):
        policy = unknown_policy(f["attr"])
        if policy[0] == "assume":        # assume a default, with lower certainty
            self.modify(f, value=policy[1], cf=policy[2], source="assumed")
        # "ask" -> a fallback question rule fires; "ignore" -> rules cannot match

    # ================================================================
    # 1. QUESTION RULES: ask only what the rules need   (salience 50)
    # ================================================================
    @Rule(NOT(A("form")), salience=50)
    def ask_form(self): self.need("form", "g3", "e6")

    @Rule(A("form"), NOT(A("role")), salience=50)
    def ask_role(self): self.need("role", "v5")

    @Rule(A("form"), NOT(A("market")), salience=50)
    def ask_market(self): self.need("market", "e1")

    @Rule(A("form", one_of("quills", "quillings")), NOT(A("layers")), salience=50)
    def ask_layers(self): self.need("layers", "a1", "q28")

    @Rule(A("form"), NOT(A("species")), salience=50)
    def ask_species(self): self.need("species", "a2", "e14")

    @Rule(A("form", "quills"), NOT(A("diameter")), salience=50)
    def ask_diameter(self): self.need("diameter", "g1", "e6")

    @Rule(A("form", "quills"), NOT(A("quills_per_kg")), salience=50)
    def ask_count(self): self.need("quills_per_kg", "g1", "e6")

    @Rule(A("form", "quills"), NOT(A("foxing")), salience=50)
    def ask_foxing(self): self.need("foxing", "g1", "e6")

    @Rule(A("form", "quills"), NOT(A("broken")), salience=50)
    def ask_broken(self): self.need("broken", "g21", "v1")

    @Rule(A("form"), NOT(A("moisture")), salience=50)
    def ask_moisture(self): self.need("moisture", "q1", "v1")

    @Rule(A("moisture", "unknown"), A("form", not_("ground")), NOT(A("snap")), salience=50)
    def ask_snap(self): self.need("snap", "q3", "v1")

    @Rule(A("form", not_("ground")), NOT(A("colour")), salience=50)
    def ask_colour(self): self.need("colour", "d16")

    @Rule(A("form"), NOT(A("mould")), salience=50)
    def ask_mould(self): self.need("mould", "q7", "v1")

    @Rule(A("form"), NOT(A("insects")), salience=50)
    def ask_insects(self): self.need("insects", "q10", "v1")

    @Rule(A("form"), NOT(A("extraneous")), salience=50)
    def ask_extraneous(self): self.need("extraneous", "q13", "v1")

    @Rule(A("form"), NOT(A("storage")), salience=50)
    def ask_storage(self): self.need("storage", "q16", "v4")

    @Rule(A("form"), NOT(A("fumigated")), salience=50)
    def ask_fumigated(self): self.need("fumigated", "q27", "v4")

    @Rule(A("fumigated", "tested"), NOT(A("so2")), salience=50)
    def ask_so2(self): self.need("so2", "q25", "v1")

    @Rule(A("form"), NOT(A("lab_report")), salience=50)
    def ask_lab_report(self): self.need("lab_report", "q29", "v4")

    @Rule(A("lab_report", "yes"), NOT(A("volatile_oil")), salience=50)
    def ask_volatile_oil(self): self.need("volatile_oil", "q17", "v1")

    @Rule(A("lab_report", "yes"), NOT(A("ash")), salience=50)
    def ask_ash(self): self.need("ash", "q21", "v1")

    # diagnosis questions: only asked when there is a SYMPTOM to explain
    @Rule(A("form", "quills"), A("foxing", gt(15)), NOT(A("peel_delay")), salience=50)
    def ask_peel_delay(self): self.need("peel_delay", "d1")

    @Rule(A("form", "quills"), A("foxing", gt(15)), NOT(A("ferment")), salience=50)
    def ask_ferment_foxing(self): self.need("ferment", "d2")

    @Rule(A("colour", "dark_brown"), NOT(A("ferment")), salience=50)
    def ask_ferment_colour(self): self.need("ferment", "d17")

    @Rule(A("form", "quills"), A("foxing", gt(15)), NOT(A("rain")), salience=50)
    def ask_rain(self): self.need("rain", "d3")

    @Rule(C("fail", "volatile_oil"), NOT(A("drying")), salience=50)
    def ask_drying_oil(self): self.need("drying", "d9")

    @Rule(C("fail", "ash"), NOT(A("drying")), salience=50)
    def ask_drying_ash(self): self.need("drying", "d12")

    @Rule(C("fail", "extraneous"), NOT(A("drying")), salience=50)
    def ask_drying_extraneous(self): self.need("drying", "d13")

    @Rule(A("form", "quills"), A("colour", one_of("light_brown", "dark_brown")),
          NOT(A("drying")), salience=50)
    def ask_drying_colour(self): self.need("drying", "d18")

    @Rule(C("fail", "volatile_oil"), NOT(A("stem_age")), salience=50)
    def ask_stem_age_oil(self): self.need("stem_age", "d10")

    @Rule(Grade(value=one_of(*HAMBURG)), NOT(A("stem_age")), salience=50)
    def ask_stem_age_grade(self): self.need("stem_age", "d15")

    @Rule(A("colour", "dark_brown"), NOT(A("tools")), salience=50)
    def ask_tools(self): self.need("tools", "d16")

    @Rule(A("role", "exporter"), NOT(A("edb_reg")), salience=50)
    def ask_edb(self): self.need("edb_reg", "v2")

    @Rule(A("role", "exporter"), NOT(A("slsi_cert")), salience=50)
    def ask_slsi(self): self.need("slsi_cert", "v3")

    @Rule(A("role", "exporter"), NOT(A("pack")), salience=50)
    def ask_pack(self): self.need("pack", "e11")

    @Rule(A("pack", "retail"), NOT(A("logo_docs")), salience=50)
    def ask_logo_docs(self): self.need("logo_docs", "e11")

    @Rule(A("pack", "retail"), A("market", "eu"), NOT(A("pgi_member")), salience=50)
    def ask_pgi(self): self.need("pgi_member", "e13")

    # ================================================================
    # 2. AUTHENTICITY (Ceylon vs cassia)
    # ================================================================
    @Rule(AS.f1 << A("layers", "single_thick"))
    @kb("authenticity", 0.9, "ISO 6539:2014 description; cassia identification literature")
    def a1(self, **f):
        """IF quill cross-section = single thick layer THEN fail: suspected cassia"""
        self.conclude("fail", "cassia_suspected", f)

    @Rule(AS.f1 << A("layers", "many_thin"), AS.f2 << A("species", "yes"))
    @kb("authenticity", 0.95, "ISO 6539:2014 description")
    def a2(self, **f):
        """IF quill cross-section = many thin layers AND species = known Ceylon source THEN pass: authentic Ceylon cinnamon"""
        self.conclude("pass", "authentic", f)

    @Rule(AS.f1 << A("species", "unsure"), AS.f2 << A("form", "ground"))
    @kb("authenticity", 0.9, "EU JRC (2025) cinnamon fraud study")
    def a3(self, **f):
        """IF species = mixed / unsure AND form = ground THEN warn: authenticity unverified"""
        self.conclude("warn", "authenticity_unverified", f)

    @Rule(AS.f1 << A("species", "unsure"), AS.f2 << A("form", not_("ground")))
    @kb("authenticity", 0.7, "EU JRC (2025) cinnamon fraud study")
    def a4(self, **f):
        """IF species = mixed / unsure AND form ≠ ground THEN warn: authenticity unverified"""
        self.conclude("warn", "authenticity_unverified", f)

    @Rule(AS.f1 << A("form", one_of("featherings", "chips", "ground")), AS.f2 << A("species", "yes"))
    @kb("authenticity", 0.6, "Heuristic: non-quill forms cannot be verified visually")
    def a5(self, **f):
        """IF form ∈ {featherings, chips, ground} AND species = known Ceylon source THEN pass: authentic Ceylon cinnamon"""
        self.conclude("pass", "authentic", f)

    # ================================================================
    # 3. GRADE CANDIDATES (SLS 81:2021 Table 5) -> conflict set
    # ================================================================
    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(6)),
          AS.f3 << A("quills_per_kg", ge(45)), AS.f4 << A("foxing", le(10)))
    @kb("grade", 0.9, "SLS 81:2021 Table 5 (ISO 6539 allows no foxing for Alba)")
    def g1(self, **f):
        """IF form = quills AND diameter ≤ 6 mm AND quills/kg ≥ 45 AND foxing ≤ 10% THEN grade candidate = Alba"""
        self.conclude("candidate", "alba", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(8)),
          AS.f3 << A("quills_per_kg", ge(33)), AS.f4 << A("foxing", le(10)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g2(self, **f):
        """IF form = quills AND diameter ≤ 8 mm AND quills/kg ≥ 33 AND foxing ≤ 10% THEN grade candidate = C5 Extra Special"""
        self.conclude("candidate", "c5_extra_special", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(10)),
          AS.f3 << A("quills_per_kg", ge(30)), AS.f4 << A("foxing", le(10)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g3(self, **f):
        """IF form = quills AND diameter ≤ 10 mm AND quills/kg ≥ 30 AND foxing ≤ 10% THEN grade candidate = C5 Special"""
        self.conclude("candidate", "c5_special", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(12)),
          AS.f3 << A("quills_per_kg", ge(27)), AS.f4 << A("foxing", le(15)))
    @kb("grade", 0.9, "SLS 81:2021 Table 5 (sources differ on the foxing cap: 5% vs 15%)")
    def g4(self, **f):
        """IF form = quills AND diameter ≤ 12 mm AND quills/kg ≥ 27 AND foxing ≤ 15% THEN grade candidate = C5"""
        self.conclude("candidate", "c5", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(16)),
          AS.f3 << A("quills_per_kg", ge(22)), AS.f4 << A("foxing", le(15)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g5(self, **f):
        """IF form = quills AND diameter ≤ 16 mm AND quills/kg ≥ 22 AND foxing ≤ 15% THEN grade candidate = C4"""
        self.conclude("candidate", "c4", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(18)),
          AS.f3 << A("quills_per_kg", ge(20)), AS.f4 << A("foxing", le(20)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g6(self, **f):
        """IF form = quills AND diameter ≤ 18 mm AND quills/kg ≥ 20 AND foxing ≤ 20% THEN grade candidate = C3"""
        self.conclude("candidate", "c3", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(16)),
          AS.f3 << A("quills_per_kg", ge(22)), AS.f4 << A("foxing", le(60)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g7(self, **f):
        """IF form = quills AND diameter ≤ 16 mm AND quills/kg ≥ 22 AND foxing ≤ 60% THEN grade candidate = M5 Special"""
        self.conclude("candidate", "m5_special", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(18)),
          AS.f3 << A("quills_per_kg", ge(20)), AS.f4 << A("foxing", le(60)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g8(self, **f):
        """IF form = quills AND diameter ≤ 18 mm AND quills/kg ≥ 20 AND foxing ≤ 60% THEN grade candidate = M5"""
        self.conclude("candidate", "m5", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(21)),
          AS.f3 << A("quills_per_kg", ge(15)), AS.f4 << A("foxing", le(60)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g9(self, **f):
        """IF form = quills AND diameter ≤ 21 mm AND quills/kg ≥ 15 AND foxing ≤ 60% THEN grade candidate = M4"""
        self.conclude("candidate", "m4", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(23)),
          AS.f3 << A("quills_per_kg", ge(10)), AS.f4 << A("foxing", le(25)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g10(self, **f):
        """IF form = quills AND diameter ≤ 23 mm AND quills/kg ≥ 10 AND foxing ≤ 25% THEN grade candidate = H1"""
        self.conclude("candidate", "h1", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(25)),
          AS.f3 << A("quills_per_kg", ge(9)), AS.f4 << A("foxing", le(40)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g11(self, **f):
        """IF form = quills AND diameter ≤ 25 mm AND quills/kg ≥ 9 AND foxing ≤ 40% THEN grade candidate = H2 Special"""
        self.conclude("candidate", "h2_special", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(32)),
          AS.f3 << A("quills_per_kg", ge(7)), AS.f4 << A("foxing", le(55)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g12(self, **f):
        """IF form = quills AND diameter ≤ 32 mm AND quills/kg ≥ 7 AND foxing ≤ 55% THEN grade candidate = H2"""
        self.conclude("candidate", "h2", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", le(38)),
          AS.f3 << A("quills_per_kg", ge(6)), AS.f4 << A("foxing", le(65)))
    @kb("grade", 1.0, "SLS 81:2021 Table 5")
    def g13(self, **f):
        """IF form = quills AND diameter ≤ 38 mm AND quills/kg ≥ 6 AND foxing ≤ 65% THEN grade candidate = H3"""
        self.conclude("candidate", "h3", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("diameter", gt(38)))
    @kb("grade", 0.9, "Outside SLS 81:2021 Table 5")
    def g14(self, **f):
        """IF form = quills AND diameter > 38 mm THEN grade candidate = Off-grade"""
        self.conclude("candidate", "off_grade", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("quills_per_kg", lt(6)))
    @kb("grade", 0.9, "Outside SLS 81:2021 Table 5")
    def g15(self, **f):
        """IF form = quills AND quills/kg < 6 THEN grade candidate = Off-grade"""
        self.conclude("candidate", "off_grade", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("foxing", gt(65)))
    @kb("grade", 0.9, "Outside SLS 81:2021 Table 5")
    def g16(self, **f):
        """IF form = quills AND foxing > 65% THEN grade candidate = Off-grade"""
        self.conclude("candidate", "off_grade", f)

    @Rule(AS.f1 << A("form", "quillings"))
    @kb("grade", 1.0, "ISO 6539:2014 (≤ 3% featherings and chips)")
    def g17(self, **f):
        """IF form = quillings THEN grade candidate = Quillings"""
        self.conclude("candidate", "quillings", f)

    @Rule(AS.f1 << A("form", "featherings"))
    @kb("grade", 1.0, "ISO 6539:2014 (≤ 5% chips)")
    def g18(self, **f):
        """IF form = featherings THEN grade candidate = Featherings"""
        self.conclude("candidate", "featherings", f)

    @Rule(AS.f1 << A("form", "chips"))
    @kb("grade", 1.0, "ISO 6539:2014")
    def g19(self, **f):
        """IF form = chips THEN grade candidate = Chips"""
        self.conclude("candidate", "chips", f)

    @Rule(AS.f1 << A("form", "ground"))
    @kb("grade", 1.0, "SLS 81:2021 (ground cinnamon)")
    def g20(self, **f):
        """IF form = ground THEN grade candidate = Ground cinnamon"""
        self.conclude("candidate", "ground", f)

    # ---- CONFLICT RESOLUTION for the grade: specificity (finest grade wins)
    @Rule(A("form"), NOT(Need(module="grade")), NOT(Resolved(what="grade")), salience=-50)
    def resolve_grade(self):
        if not self.absent(Need, module="grade"):
            return
        self.declare(Resolved(what="grade"))
        candidates = self.concluded("candidate")
        if candidates:
            best = min(candidates, key=GRADE_PRIORITY.index)
            self.declare(Grade(value=best))

    # ---- rules that use the selected grade
    @Rule(AS.g << Grade(value=one_of(*CONTINENTAL)), AS.f1 << A("broken", gt(1)))
    @kb("grade", 1.0, "SLS 81:2021 bale rules")
    def g21(self, **f):
        """IF grade ∈ Alba/Continental AND broken pieces > 1% THEN fail: broken pieces over bale limit"""
        self.conclude("fail", "broken_pieces", f)

    @Rule(AS.g << Grade(value=one_of(*MEXICAN)), AS.f1 << A("broken", gt(2)))
    @kb("grade", 1.0, "SLS 81:2021 bale rules")
    def g22(self, **f):
        """IF grade ∈ Mexican AND broken pieces > 2% THEN fail: broken pieces over bale limit"""
        self.conclude("fail", "broken_pieces", f)

    @Rule(AS.g << Grade(value=one_of(*HAMBURG)), AS.f1 << A("broken", gt(3)))
    @kb("grade", 1.0, "SLS 81:2021 bale rules")
    def g23(self, **f):
        """IF grade ∈ Hamburg AND broken pieces > 3% THEN fail: broken pieces over bale limit"""
        self.conclude("fail", "broken_pieces", f)

    @Rule(AS.f1 << A("form", "quills"), Resolved(what="grade"), NOT(Grade()))
    @kb("grade", 1.0, "SLS 81:2021 Table 5 needs diameter and quills/kg")
    def g24(self, **f):
        """IF form = quills AND no grade could be established THEN warn: grade undetermined"""
        if not self.absent(Grade):
            return
        self.conclude("warn", "grade_undetermined", f, notes=["Diameter or quills/kg unknown"])

    # ================================================================
    # 4. QUALITY / COMPLIANCE (SLS 81:2021, ISO 6539:2014, EU)
    # ================================================================
    @Rule(AS.f1 << A("form", not_("ground")), AS.f2 << A("moisture", gt(14)))
    @kb("quality", 1.0, "SLS 81:2021 Table 1 (max 14%)")
    def q1(self, **f):
        """IF form ≠ ground AND moisture > 14% THEN fail: moisture"""
        self.conclude("fail", "moisture", f)

    @Rule(AS.f1 << A("form", "ground"), AS.f2 << A("moisture", gt(12)))
    @kb("quality", 1.0, "SLS 81:2021 Table 1 (max 12%, ground)")
    def q2(self, **f):
        """IF form = ground AND moisture > 12% THEN fail: moisture"""
        self.conclude("fail", "moisture", f)

    @Rule(AS.f1 << A("moisture", "unknown"), AS.f2 << A("snap", "bends"))
    @kb("quality", 0.7, "Expert field test (heuristic)")
    def q3(self, **f):
        """IF moisture = unknown AND snap test = bends THEN fail: moisture"""
        self.conclude("fail", "moisture", f)

    @Rule(AS.f1 << A("form", not_("ground")), AS.f2 << A("moisture", le(14)))
    @kb("quality", 1.0, "SLS 81:2021 Table 1")
    def q4(self, **f):
        """IF form ≠ ground AND moisture ≤ 14% THEN pass: moisture"""
        self.conclude("pass", "moisture", f)

    @Rule(AS.f1 << A("form", "ground"), AS.f2 << A("moisture", le(12)))
    @kb("quality", 1.0, "SLS 81:2021 Table 1")
    def q5(self, **f):
        """IF form = ground AND moisture ≤ 12% THEN pass: moisture"""
        self.conclude("pass", "moisture", f)

    @Rule(AS.f1 << A("moisture", "unknown"), AS.f2 << A("snap", "crisp"))
    @kb("quality", 0.6, "Expert field test (heuristic)")
    def q6(self, **f):
        """IF moisture = unknown AND snap test = crisp THEN pass: moisture"""
        self.conclude("pass", "moisture", f)

    @Rule(AS.f1 << A("mould", "visible"))
    @kb("quality", 1.0, "SLS 81 / ISO 6539: no visible mould")
    def q7(self, **f):
        """IF mould = visible THEN fail: mould"""
        self.conclude("fail", "mould", f)

    @Rule(AS.f1 << A("mould", "musty"))
    @kb("quality", 0.7, "ISO 6539: odour free from mustiness")
    def q8(self, **f):
        """IF mould = musty smell THEN warn: mould risk"""
        self.conclude("warn", "mould_risk", f)

    @Rule(AS.f1 << A("mould", "none"))
    @kb("quality", 1.0, "SLS 81 / ISO 6539")
    def q9(self, **f):
        """IF mould = none THEN pass: mould"""
        self.conclude("pass", "mould", f)

    @Rule(AS.f1 << A("insects", "live"))
    @kb("quality", 1.0, "ISO 6539:2014 cl. 6.3")
    def q10(self, **f):
        """IF insects = live THEN fail: insects"""
        self.conclude("fail", "insects", f)

    @Rule(AS.f1 << A("insects", "dead"))
    @kb("quality", 0.8, "ISO 6539:2014 cl. 6.3")
    def q11(self, **f):
        """IF insects = dead / fragments THEN warn: insect fragments"""
        self.conclude("warn", "insect_fragments", f)

    @Rule(AS.f1 << A("insects", "none"))
    @kb("quality", 1.0, "ISO 6539:2014 cl. 6.3")
    def q12(self, **f):
        """IF insects = none THEN pass: insects"""
        self.conclude("pass", "insects", f)

    @Rule(AS.f1 << A("extraneous", "obvious"))
    @kb("quality", 1.0, "ISO 6539:2014 cl. 6.4")
    def q13(self, **f):
        """IF extraneous matter = obvious THEN fail: extraneous matter"""
        self.conclude("fail", "extraneous", f)

    @Rule(AS.f1 << A("extraneous", "trace"))
    @kb("quality", 0.7, "ISO 6539:2014 cl. 6.4")
    def q14(self, **f):
        """IF extraneous matter = trace THEN warn: trace extraneous matter"""
        self.conclude("warn", "extraneous_trace", f)

    @Rule(AS.f1 << A("extraneous", "none"))
    @kb("quality", 1.0, "ISO 6539:2014 cl. 6.4")
    def q15(self, **f):
        """IF extraneous matter = none THEN pass: extraneous matter"""
        self.conclude("pass", "extraneous", f)

    @Rule(AS.f1 << A("storage", one_of("humid", "long")))
    @kb("quality", 0.7, "Expert heuristic")
    def q16(self, **f):
        """IF storage ∈ {humid / on floor, longer than 6 months} THEN warn: storage risk"""
        self.conclude("warn", "storage_risk", f)

    @Rule(AS.f1 << A("form", one_of("quills", "quillings", "featherings")), AS.f2 << A("volatile_oil", lt(1.0)))
    @kb("quality", 1.0, "SLS 81:2021 (min 1.0 ml/100 g)")
    def q17(self, **f):
        """IF form ∈ {quills, quillings, featherings} AND volatile oil < 1.0 ml/100 g THEN fail: volatile oil"""
        self.conclude("fail", "volatile_oil", f)

    @Rule(AS.f1 << A("form", one_of("chips", "ground")), AS.f2 << A("volatile_oil", lt(0.5)))
    @kb("quality", 1.0, "SLS 81:2021 (min 0.5 ml/100 g)")
    def q18(self, **f):
        """IF form ∈ {chips, ground} AND volatile oil < 0.5 ml/100 g THEN fail: volatile oil"""
        self.conclude("fail", "volatile_oil", f)

    @Rule(AS.f1 << A("form", one_of("quills", "quillings", "featherings")), AS.f2 << A("volatile_oil", ge(1.0)))
    @kb("quality", 1.0, "SLS 81:2021")
    def q19(self, **f):
        """IF form ∈ {quills, quillings, featherings} AND volatile oil ≥ 1.0 ml/100 g THEN pass: volatile oil"""
        self.conclude("pass", "volatile_oil", f)

    @Rule(AS.f1 << A("form", one_of("chips", "ground")), AS.f2 << A("volatile_oil", ge(0.5)))
    @kb("quality", 1.0, "SLS 81:2021")
    def q20(self, **f):
        """IF form ∈ {chips, ground} AND volatile oil ≥ 0.5 ml/100 g THEN pass: volatile oil"""
        self.conclude("pass", "volatile_oil", f)

    @Rule(AS.f1 << A("form", not_("ground")), AS.f2 << A("ash", gt(5)))
    @kb("quality", 1.0, "SLS 81:2021 (total ash max 5%)")
    def q21(self, **f):
        """IF form ≠ ground AND total ash > 5% THEN fail: total ash"""
        self.conclude("fail", "ash", f)

    @Rule(AS.f1 << A("form", "ground"), AS.f2 << A("ash", gt(8)))
    @kb("quality", 1.0, "SLS 81:2021 (total ash max 8%, ground)")
    def q22(self, **f):
        """IF form = ground AND total ash > 8% THEN fail: total ash"""
        self.conclude("fail", "ash", f)

    @Rule(AS.f1 << A("form", not_("ground")), AS.f2 << A("ash", le(5)))
    @kb("quality", 1.0, "SLS 81:2021")
    def q23(self, **f):
        """IF form ≠ ground AND total ash ≤ 5% THEN pass: total ash"""
        self.conclude("pass", "ash", f)

    @Rule(AS.f1 << A("form", "ground"), AS.f2 << A("ash", le(8)))
    @kb("quality", 1.0, "SLS 81:2021")
    def q24(self, **f):
        """IF form = ground AND total ash ≤ 8% THEN pass: total ash"""
        self.conclude("pass", "ash", f)

    @Rule(AS.f1 << A("so2", gt(150)))
    @kb("quality", 1.0, "SLS 81 / EU Reg. 1333/2008 (150 mg/kg)")
    def q25(self, **f):
        """IF SO2 residue > 150 mg/kg THEN fail: SO2 residue"""
        self.conclude("fail", "so2", f)

    @Rule(AS.f1 << A("so2", le(150)))
    @kb("quality", 1.0, "SLS 81 / EU Reg. 1333/2008")
    def q26(self, **f):
        """IF SO2 residue ≤ 150 mg/kg THEN pass: SO2 residue"""
        self.conclude("pass", "so2", f)

    @Rule(AS.f1 << A("fumigated", "untested"))
    @kb("quality", 0.8, "Expert heuristic")
    def q27(self, **f):
        """IF fumigated = yes, residue not tested THEN warn: SO2 untested"""
        self.conclude("warn", "so2_untested", f)

    @Rule(AS.f1 << A("market", "eu"), AS.f2 << A("fumigated", one_of("tested", "untested")),
          AS.f3 << C("fail", "cassia_suspected"))
    @kb("quality", 1.0, "EU Reg. 1333/2008: SO2 only permitted on C. zeylanicum")
    def q28(self, **f):
        """IF market = EU AND fumigated = yes AND suspected cassia THEN fail: EU SO2 rule (cassia)"""
        self.conclude("fail", "eu_so2_cassia", f)

    @Rule(AS.f1 << A("lab_report", "no"), AS.f2 << A("role", "exporter"))
    @kb("quality", 0.9, "SLSI pre-export inspection uses SLS 81 tests")
    def q29(self, **f):
        """IF lab report = no AND role = exporter THEN warn: no lab report"""
        self.conclude("warn", "no_lab_report", f)

    @Rule(AS.f1 << A("lab_report", "no"), AS.f2 << A("form", "ground"))
    @kb("quality", 0.8, "EU JRC (2025): ground cinnamon often fails ash / lead")
    def q30(self, **f):
        """IF lab report = no AND form = ground THEN warn: no lab report"""
        self.conclude("warn", "no_lab_report", f)

    # ================================================================
    # 5. DIAGNOSIS: cause -> remedy (heuristics, CF < 1)
    # ================================================================
    @Rule(AS.f1 << A("foxing", gt(15)), AS.f2 << A("peel_delay", one_of("one_two", "more")))
    @kb("diagnosis", 0.7, "EDB processing guide; expert heuristic")
    def d1(self, **f):
        """IF foxing > 15% AND peeling delay > same day THEN advice: peel on the day of harvest"""
        self.conclude("advice", "peel_same_day", f)

    @Rule(AS.f1 << A("foxing", gt(15)), AS.f2 << A("ferment", one_of("two", "more")))
    @kb("diagnosis", 0.7, "EDB processing guide; expert heuristic")
    def d2(self, **f):
        """IF foxing > 15% AND curing time ≥ 2 days THEN advice: limit curing to about 1 day"""
        self.conclude("advice", "limit_curing", f)

    @Rule(AS.f1 << A("foxing", gt(15)), AS.f2 << A("rain", one_of("briefly", "yes")))
    @kb("diagnosis", 0.7, "Expert heuristic")
    def d3(self, **f):
        """IF foxing > 15% AND wet during drying = yes THEN advice: covered / mechanical drying"""
        self.conclude("advice", "covered_drying", f)

    @Rule(AS.f1 << A("foxing", gt(15)), AS.f2 << A("storage", "humid"))
    @kb("diagnosis", 0.5, "Expert heuristic")
    def d4(self, **f):
        """IF foxing > 15% AND storage = humid THEN advice: covered / mechanical drying"""
        self.conclude("advice", "covered_drying", f)

    @Rule(AS.f1 << C("fail", "moisture"))
    @kb("diagnosis", 1.0, "SLS 81 limit; Uva Wellassa Univ. dryer study (40-45 C)")
    def d5(self, **f):
        """IF fail: moisture THEN advice: re-dry the batch"""
        self.conclude("advice", "redry", f)

    @Rule(AS.f1 << C("fail", "mould"))
    @kb("diagnosis", 1.0, "SLS 81 / ISO 6539")
    def d6(self, **f):
        """IF fail: mould THEN advice: mould handling"""
        self.conclude("advice", "mould_handling", f)

    @Rule(AS.f1 << C("warn", "mould_risk"))
    @kb("diagnosis", 0.7, "Expert heuristic")
    def d7(self, **f):
        """IF warn: mould risk THEN advice: mould handling"""
        self.conclude("advice", "mould_handling", f)

    @Rule(AS.f1 << C("fail", "insects"))
    @kb("diagnosis", 1.0, "ISO 6539; good storage practice")
    def d8(self, **f):
        """IF fail: insects THEN advice: licensed fumigation and re-inspection"""
        self.conclude("advice", "fumigate_licensed", f)

    @Rule(AS.f1 << C("fail", "volatile_oil"), AS.f2 << A("drying", "strong_sun"))
    @kb("diagnosis", 0.6, "ITDG / Practical Action; Uva Wellassa Univ. study")
    def d9(self, **f):
        """IF fail: volatile oil AND drying = strong sun from start THEN advice: shade-dry"""
        self.conclude("advice", "shade_dry", f)

    @Rule(AS.f1 << C("fail", "volatile_oil"), AS.f2 << A("stem_age", "young"))
    @kb("diagnosis", 0.6, "EDB harvesting guide")
    def d10(self, **f):
        """IF fail: volatile oil AND stem maturity = young THEN advice: harvest mature stems"""
        self.conclude("advice", "harvest_mature", f)

    @Rule(AS.f1 << C("fail", "volatile_oil"), AS.f2 << A("storage", "long"))
    @kb("diagnosis", 0.6, "ITDG / Practical Action")
    def d11(self, **f):
        """IF fail: volatile oil AND storage > 6 months THEN advice: FIFO and PP packaging"""
        self.conclude("advice", "fifo_pp", f)

    @Rule(AS.f1 << C("fail", "ash"), AS.f2 << A("drying", "ground"))
    @kb("diagnosis", 0.8, "Expert heuristic")
    def d12(self, **f):
        """IF fail: total ash AND drying = on the ground THEN advice: dry on raised racks"""
        self.conclude("advice", "raised_racks", f)

    @Rule(AS.f1 << C("fail", "extraneous"), AS.f2 << A("drying", "ground"))
    @kb("diagnosis", 0.7, "Expert heuristic")
    def d13(self, **f):
        """IF fail: extraneous matter AND drying = on the ground THEN advice: dry on raised racks"""
        self.conclude("advice", "raised_racks", f)

    @Rule(AS.f1 << C("fail", "extraneous"))
    @kb("diagnosis", 1.0, "ISO 6539:2014 cl. 6.4")
    def d14(self, **f):
        """IF fail: extraneous matter THEN advice: clean and sort"""
        self.conclude("advice", "clean_sort", f)

    @Rule(AS.g << Grade(value=one_of(*HAMBURG)), AS.f1 << A("stem_age", "old"))
    @kb("diagnosis", 0.7, "EDB / ITDG: stems > 5 cm give coarse bark")
    def d15(self, **f):
        """IF grade ∈ Hamburg AND stem maturity = very old THEN advice: harvest younger stems"""
        self.conclude("advice", "younger_stems", f)

    @Rule(AS.f1 << A("colour", "dark_brown"), AS.f2 << A("tools", "iron"))
    @kb("diagnosis", 0.6, "ITDG / Practical Action")
    def d16(self, **f):
        """IF colour = dark brown AND peeling tools = iron THEN advice: use brass / stainless tools"""
        self.conclude("advice", "brass_tools", f)

    @Rule(AS.f1 << A("colour", "dark_brown"), AS.f2 << A("ferment", one_of("two", "more")))
    @kb("diagnosis", 0.5, "Expert heuristic (unverified)")
    def d17(self, **f):
        """IF colour = dark brown AND curing time ≥ 2 days THEN advice: limit curing to about 1 day"""
        self.conclude("advice", "limit_curing", f)

    @Rule(AS.f1 << A("form", "quills"), AS.f2 << A("colour", one_of("light_brown", "dark_brown")),
          AS.f3 << A("drying", "strong_sun"))
    @kb("diagnosis", 0.5, "ITDG: strong early sun warps and darkens quills")
    def d18(self, **f):
        """IF form = quills AND colour ≠ golden AND drying = strong sun from start THEN advice: shade-dry"""
        self.conclude("advice", "shade_dry", f)

    @Rule(AS.f1 << C("fail", "so2"))
    @kb("diagnosis", 1.0, "EU / SLS 81 limit; fumigation good practice")
    def d19(self, **f):
        """IF fail: SO2 residue THEN advice: reduce SO2"""
        self.conclude("advice", "so2_reduce", f)

    @Rule(AS.f1 << C("warn", "so2_untested"))
    @kb("diagnosis", 0.8, "Expert heuristic")
    def d20(self, **f):
        """IF warn: SO2 untested THEN advice: test SO2 residue"""
        self.conclude("advice", "test_so2", f)

    @Rule(AS.f1 << C("fail", "broken_pieces"))
    @kb("diagnosis", 1.0, "SLS 81:2021 bale rules")
    def d21(self, **f):
        """IF fail: broken pieces THEN advice: re-bale"""
        self.conclude("advice", "rebale", f)

    @Rule(AS.g << Grade(value="off_grade"))
    @kb("diagnosis", 0.8, "Trade practice")
    def d22(self, **f):
        """IF grade = off-grade THEN advice: sell as quillings / for grinding"""
        self.conclude("advice", "sell_as_quillings", f)

    @Rule(AS.f1 << C("fail", "cassia_suspected"))
    @kb("diagnosis", 0.9, "EU JRC (2025); HPLC coumarin / NIR / DNA methods")
    def d23(self, **f):
        """IF fail: suspected cassia THEN advice: lab authenticity test"""
        self.conclude("advice", "lab_authenticity", f)

    @Rule(AS.f1 << C("warn", "authenticity_unverified"))
    @kb("diagnosis", 0.8, "EU JRC (2025)")
    def d24(self, **f):
        """IF warn: authenticity unverified THEN advice: lab authenticity test"""
        self.conclude("advice", "lab_authenticity", f)

    @Rule(AS.f1 << C("warn", "storage_risk"))
    @kb("diagnosis", 0.8, "Expert heuristic")
    def d25(self, **f):
        """IF warn: storage risk THEN advice: improve storage"""
        self.conclude("advice", "dry_storage", f)

    # ================================================================
    # 6. EXPORT: markets and paperwork
    # ================================================================
    @Rule(AS.f1 << A("market", "eu"))
    @kb("export", 1.0, "EU Reg. 2023/915 (contaminants), 1333/2008; CBI")
    def e1(self, **f):
        """IF market = EU THEN info: EU import requirements"""
        self.conclude("info", "eu_requirements", f)

    @Rule(AS.f1 << A("market", "usa"))
    @kb("export", 1.0, "US FDA FSMA: facility registration and Prior Notice")
    def e2(self, **f):
        """IF market = USA THEN info: USA import requirements"""
        self.conclude("info", "usa_requirements", f)

    @Rule(AS.f1 << A("market", "usa"), AS.f2 << A("form", "ground"))
    @kb("export", 0.8, "FDA lead alerts on ground cinnamon (2024)")
    def e3(self, **f):
        """IF market = USA AND form = ground THEN warn: test for lead"""
        self.conclude("warn", "usa_lead", f)

    @Rule(AS.f1 << A("market", one_of("latam", "other")))
    @kb("export", 0.8, "NPQS Sri Lanka: phytosanitary certificate on importer demand")
    def e4(self, **f):
        """IF market ∈ {Latin America, other} THEN info: phytosanitary certificate"""
        self.conclude("info", "phyto", f)

    @Rule(AS.g << Grade(value=one_of(*MEXICAN)))
    @kb("export", 0.7, "Trade practice (Mexican grades)")
    def e5(self, **f):
        """IF grade ∈ Mexican THEN info: suggested market Mexico / Latin America"""
        self.conclude("info", "market_latam", f)

    @Rule(AS.g << Grade(value=one_of("alba", "c5_extra_special", "c5_special")))
    @kb("export", 0.7, "Trade practice")
    def e6(self, **f):
        """IF grade ∈ {Alba, C5 Extra Special, C5 Special} THEN info: suggested market premium retail"""
        self.conclude("info", "market_premium", f)

    @Rule(AS.g << Grade(value=one_of("c5", "c4", "c3")))
    @kb("export", 0.7, "Trade practice (Continental grades)")
    def e7(self, **f):
        """IF grade ∈ {C5, C4, C3} THEN info: suggested market Europe / Continental"""
        self.conclude("info", "market_continental", f)

    @Rule(AS.g << Grade(value=one_of(*(HAMBURG + ("quillings", "featherings", "chips", "ground", "off_grade")))))
    @kb("export", 0.7, "Trade practice (Hamburg grades)")
    def e8(self, **f):
        """IF grade ∈ Hamburg / non-quill forms THEN info: suggested use grinding / extraction"""
        self.conclude("info", "market_grinding", f)

    @Rule(AS.f1 << A("edb_reg", "no"))
    @kb("export", 1.0, "EDB exporter registration")
    def e9(self, **f):
        """IF EDB registration = no THEN advice: register with EDB"""
        self.conclude("advice", "register_edb", f)

    @Rule(AS.f1 << A("slsi_cert", "no"))
    @kb("export", 1.0, "SLSI export inspection scheme (SLS 81)")
    def e10(self, **f):
        """IF SLSI pre-export certificate = no THEN advice: obtain SLSI certificate"""
        self.conclude("advice", "get_slsi", f)

    @Rule(AS.f1 << A("pack", "retail"), AS.f2 << A("logo_docs", "no"))
    @kb("export", 1.0, 'EDB "Pure Ceylon Cinnamon" lion logo scheme')
    def e11(self, **f):
        """IF pack = retail AND lion logo documents = no THEN warn: lion logo not eligible"""
        self.conclude("warn", "logo_not_eligible", f)

    @Rule(AS.f1 << A("pack", "retail"), AS.f2 << A("logo_docs", "yes"), NOT(C("fail")),
          Resolved(what="grade"), NOT(Need()), salience=-90)
    @kb("export", 0.9, 'EDB "Pure Ceylon Cinnamon" lion logo scheme')
    def e12(self, **f):
        """IF pack = retail AND lion logo documents = yes AND no mandatory check failed THEN info: lion logo eligible"""
        if not (self.absent(Concl, kind="fail") and self.absent(Need)):
            return
        self.conclude("info", "logo_eligible", f, notes=["No mandatory check failed"])

    @Rule(AS.f1 << A("pack", "retail"), AS.f2 << A("market", "eu"), AS.f3 << A("pgi_member", "no"))
    @kb("export", 1.0, "EU Reg. 2022/144 (Ceylon Cinnamon PGI)")
    def e13(self, **f):
        """IF pack = retail AND market = EU AND ACCPGI member = no THEN warn: PGI mark not permitted"""
        self.conclude("warn", "pgi_not_permitted", f)

    @Rule(AS.f1 << A("pack", "retail"), AS.f2 << A("market", "eu"), AS.f3 << A("pgi_member", "yes"),
          AS.f4 << C("pass", "authentic"))
    @kb("export", 0.9, "EU Reg. 2022/144 (Ceylon Cinnamon PGI)")
    def e14(self, **f):
        """IF pack = retail AND market = EU AND ACCPGI member = yes AND pass: authentic THEN info: PGI mark eligible"""
        self.conclude("info", "pgi_eligible", f)

    # ================================================================
    # 7. VERDICT candidates (only when no question is pending)  -100
    # ================================================================
    @Rule(AS.f1 << C("fail"), Resolved(what="grade"), NOT(Need()), salience=-100)
    @kb("export", 1.0, "Any SLS 81 / ISO 6539 failure blocks export")
    def v1(self, **f):
        """IF a mandatory check failed THEN verdict candidate = not ready"""
        if not (self.absent(Need)):
            return
        self.conclude("vcandidate", "not_ready", f)

    @Rule(NOT(C("fail")), AS.f1 << A("role", "exporter"), AS.f2 << A("edb_reg", one_of("no", "unknown")),
          Resolved(what="grade"), NOT(Need()), salience=-100)
    @kb("export", 1.0, "EDB registration required to export")
    def v2(self, **f):
        """IF no mandatory check failed AND role = exporter AND EDB registration ≠ yes THEN verdict candidate = conditional"""
        if not (self.absent(Concl, kind="fail") and self.absent(Need)):
            return
        self.conclude("vcandidate", "conditional", f, notes=["No mandatory check failed"])

    @Rule(NOT(C("fail")), AS.f1 << A("role", "exporter"), AS.f2 << A("slsi_cert", one_of("no", "unknown")),
          Resolved(what="grade"), NOT(Need()), salience=-100)
    @kb("export", 1.0, "SLSI pre-export certificate required")
    def v3(self, **f):
        """IF no mandatory check failed AND role = exporter AND SLSI certificate ≠ yes THEN verdict candidate = conditional"""
        if not (self.absent(Concl, kind="fail") and self.absent(Need)):
            return
        self.conclude("vcandidate", "conditional", f, notes=["No mandatory check failed"])

    @Rule(NOT(C("fail")), AS.f1 << C("warn"), Resolved(what="grade"), NOT(Need()), salience=-100)
    @kb("export", 0.8, "Unresolved quality risks")
    def v4(self, **f):
        """IF no mandatory check failed AND a warning exists THEN verdict candidate = conditional"""
        if not (self.absent(Concl, kind="fail") and self.absent(Need)):
            return
        self.conclude("vcandidate", "conditional", f, notes=["No mandatory check failed"])

    @Rule(NOT(C("fail")), NOT(C("warn")), AS.f1 << A("role", "exporter"), AS.f2 << A("edb_reg", "yes"),
          AS.f3 << A("slsi_cert", "yes"), Resolved(what="grade"), NOT(Need()), salience=-100)
    @kb("export", 0.95, "All checks passed")
    def v5(self, **f):
        """IF no mandatory check failed AND no warnings AND role = exporter AND EDB registration = yes AND SLSI certificate = yes THEN verdict candidate = ready"""
        if not (self.absent(Concl, kind="fail") and self.absent(Concl, kind="warn") and self.absent(Need)):
            return
        self.conclude("vcandidate", "ready", f, notes=["No mandatory check failed", "No warnings"])

    @Rule(NOT(C("fail")), NOT(C("warn")), AS.f1 << A("role", one_of("producer", "collector")),
          Resolved(what="grade"), NOT(Need()), salience=-100)
    @kb("export", 0.9, "Quality checks passed (sell to a registered exporter)")
    def v6(self, **f):
        """IF no mandatory check failed AND no warnings AND role ≠ exporter THEN verdict candidate = ready"""
        if not (self.absent(Concl, kind="fail") and self.absent(Concl, kind="warn") and self.absent(Need)):
            return
        self.conclude("vcandidate", "ready", f, notes=["No mandatory check failed", "No warnings"])

    @Rule(NOT(C("fail")), NOT(C("warn")), AS.f1 << A("role", "unknown"),
          Resolved(what="grade"), NOT(Need()), salience=-100)
    @kb("export", 0.6, "Role unknown: paperwork could not be checked")
    def v7(self, **f):
        """IF no mandatory check failed AND no warnings AND role = unknown THEN verdict candidate = conditional"""
        if not (self.absent(Concl, kind="fail") and self.absent(Concl, kind="warn") and self.absent(Need)):
            return
        self.conclude("vcandidate", "conditional", f, notes=["No mandatory check failed", "No warnings"])

    # ---- CONFLICT RESOLUTION for the verdict: the most severe wins
    @Rule(NOT(Need()), NOT(Verdict()), Resolved(what="grade"), salience=-200)
    def resolve_verdict(self):
        if not (self.absent(Need) and self.absent(Verdict)):
            return
        candidates = self.concluded("vcandidate")
        if candidates:
            self.declare(Verdict(value=max(candidates, key=VERDICT_SEVERITY.get)))
