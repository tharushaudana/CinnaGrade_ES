"""Validation tests for the knowledge base (run: python -m unittest -v)."""
import unittest

from es.advisor import consult, knowledge_base
from es.cases import CASES


def finish(answers):
    """Answer every question from `answers` ('unknown' if missing) until done."""
    given, asked = {}, []
    for _ in range(60):
        r = consult(given)
        if r["status"] == "done":
            return r, asked
        attr = r["question"]["attr"]
        asked.append(attr)
        given[attr] = answers.get(attr, "unknown")
    raise AssertionError("consultation did not terminate")


def codes(r, kind):
    return {c["code"] for c in r["results"]["conclusions"] if c["kind"] == kind}


class GradeRules(unittest.TestCase):
    BASE = dict(form="quills", role="producer", market="other", layers="many_thin", species="yes",
                broken=0, moisture=12, colour="golden", mould="none", insects="none",
                extraneous="none", storage="good", fumigated="no", lab_report="no")

    def grade(self, d, c, f):
        r, _ = finish(dict(self.BASE, diameter=d, quills_per_kg=c, foxing=f))
        return r["results"]["grade"]["code"]

    def test_sls81_table(self):
        self.assertEqual(self.grade(5, 50, 0), "alba")
        self.assertEqual(self.grade(7, 35, 5), "c5_extra_special")
        self.assertEqual(self.grade(9, 31, 5), "c5_special")
        self.assertEqual(self.grade(11, 28, 12), "c5")
        self.assertEqual(self.grade(15, 23, 15), "c4")
        self.assertEqual(self.grade(17, 21, 18), "c3")
        self.assertEqual(self.grade(15, 23, 40), "m5_special")
        self.assertEqual(self.grade(17, 21, 40), "m5")
        self.assertEqual(self.grade(20, 16, 50), "m4")
        self.assertEqual(self.grade(22, 11, 20), "h1")
        self.assertEqual(self.grade(24, 9, 35), "h2_special")
        self.assertEqual(self.grade(30, 8, 50), "h2")
        self.assertEqual(self.grade(36, 6, 62), "h3")
        self.assertEqual(self.grade(45, 4, 10), "off_grade")
        self.assertEqual(self.grade(20, 16, 70), "off_grade")

    def test_conflict_set_selects_finest(self):
        r, _ = finish(dict(self.BASE, diameter=9, quills_per_kg=31, foxing=5))
        cs = r["results"]["conflict_set"]
        self.assertGreater(len(cs), 1)
        self.assertEqual([c for c in cs if c["selected"]][0]["conclusion"], "C5 Special")

    def test_assume_unknown_foxing_lowers_cf(self):
        r, _ = finish(dict(self.BASE, diameter=9, quills_per_kg=31, foxing="unknown"))
        self.assertEqual(r["results"]["grade"]["code"], "c5_special")
        self.assertAlmostEqual(r["results"]["grade"]["cf"], 0.7)
        self.assertTrue(r["results"]["assumptions"])

    def test_unknown_diameter_is_ignored(self):
        r, _ = finish(dict(self.BASE, diameter="unknown", quills_per_kg=31, foxing=5))
        self.assertIsNone(r["results"]["grade"])
        self.assertIn("grade_undetermined", codes(r, "warn"))


class QuestioningAndExplanation(unittest.TestCase):
    def test_ground_skips_quill_questions(self):
        _, asked = finish(CASES[2]["answers"])
        for attr in ("diameter", "quills_per_kg", "foxing", "layers", "snap"):
            self.assertNotIn(attr, asked)

    def test_diagnosis_only_with_symptom(self):
        _, asked = finish(CASES[0]["answers"])
        for attr in ("peel_delay", "ferment", "rain", "tools"):
            self.assertNotIn(attr, asked)

    def test_moisture_unknown_asks_snap_test(self):
        _, asked = finish(CASES[1]["answers"])
        self.assertIn("snap", asked)

    def test_why_is_given(self):
        r = consult({"form": "quills"})
        self.assertEqual(r["status"], "question")
        self.assertTrue(r["why"])

    def test_how_tree_and_cf_combination(self):
        r, _ = finish(CASES[1]["answers"])
        advice = {c["code"]: c for c in r["results"]["conclusions"] if c["kind"] == "advice"}
        # d3 (0.7) and d4 (0.5) both support covered drying: 0.7 + 0.5 * 0.3 = 0.85
        self.assertAlmostEqual(advice["covered_drying"]["cf"], 0.85)
        self.assertEqual(len(advice["covered_drying"]["how"]["conditions"]), 2)


class Verdicts(unittest.TestCase):
    def test_cases(self):
        expected = ["ready", "not_ready", "not_ready", "not_ready"]
        for case, want in zip(CASES, expected):
            r, _ = finish(case["answers"])
            self.assertEqual(r["results"]["verdict"]["code"], want, case["name"])

    def test_cassia_eu_so2(self):
        r, _ = finish(CASES[3]["answers"])
        self.assertTrue({"cassia_suspected", "so2", "eu_so2_cassia"} <= codes(r, "fail"))

    def test_conditional_when_paperwork_missing(self):
        r, _ = finish(dict(CASES[0]["answers"], slsi_cert="no"))
        self.assertEqual(r["results"]["verdict"]["code"], "conditional")
        self.assertIn("get_slsi", codes(r, "advice"))

    def test_kb_metadata(self):
        kb = knowledge_base()
        self.assertGreaterEqual(len(kb["rules"]), 90)
        for rule in kb["rules"]:
            self.assertTrue(rule["if"] and rule["then"] and 0 < rule["cf"] <= 1)


if __name__ == "__main__":
    unittest.main()
