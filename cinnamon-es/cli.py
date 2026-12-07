"""CinnaGrade ES console mode: the classic expert-system dialogue.

Run:  python cli.py
At each question type an option number (or a value), 'u' = unknown,
'why' = why is this asked, 'back' = undo, 'quit'. After the results,
type 'how <n>' to see how conclusion n was reached.
"""
import sys

from es.advisor import consult

sys.stdout.reconfigure(encoding="utf-8")


def print_how(node, indent=0):
    pad = "  " * indent
    print(f"{pad}{node['fact']}  [CF {node['cf']:.2f}]")
    print(f"{pad}  by rule {node['rule'].upper()}: {node['rule_text']}")
    print(f"{pad}  source: {node['source']}")
    for c in node["conditions"]:
        print(f"{pad}    - {c['text']}  ({c['from']}, CF {c['cf']:.2f})")
        if c.get("how"):
            print_how(c["how"], indent + 3)


def show_results(r):
    res = r["results"]
    v = res.get("verdict")
    print("\n" + "=" * 70)
    if v:
        print(f"VERDICT: {v['label']}  (CF {v['cf']:.2f})")
    g = res.get("grade")
    print(f"GRADE:   {g['value']} (CF {g['cf']:.2f})" if g else "GRADE:   not applicable")
    if res["conflict_set"]:
        print("\nConflict set (grade rules that matched):")
        for c in res["conflict_set"]:
            mark = "<- selected (finest grade)" if c["selected"] else ""
            print(f"  {c['rule'].upper():5} {c['conclusion']:<22} CF {c['cf']:.2f} {mark}")
    items = res["conclusions"]
    print("\nConclusions:")
    for i, c in enumerate(items, 1):
        print(f" {i:2}. [{c['kind'].upper():6}] {c['text']}  (CF {c['cf']:.2f}, {c['rule'].upper()})")
    for a in res["alternatives"]:
        print(f" * {a['text']}")
    for a in res["assumptions"]:
        print(f" ! {a['text']}")
    print("=" * 70)
    while True:
        cmd = input("\n'how <n>' / 'how grade' / 'how verdict' / 'quit': ").strip().lower()
        if cmd in ("quit", "q", ""):
            return
        if cmd == "how grade" and g:
            print_how(g["how"])
        elif cmd == "how verdict" and v:
            print_how(v["how"])
        elif cmd.startswith("how ") and cmd[4:].isdigit() and 0 < int(cmd[4:]) <= len(items):
            print_how(items[int(cmd[4:]) - 1]["how"])


def main():
    print("CinnaGrade ES: Ceylon Cinnamon Grading & Export Quality Advisor (Experta)\n")
    answers, history = {}, []
    while True:
        r = consult(answers)
        if r["status"] == "done":
            show_results(r)
            return
        q = r["question"]
        print(f"\n[{q['module']}] {q['text']}")
        if q["type"] == "menu":
            for i, o in enumerate(q["options"], 1):
                print(f"   {i}. {o['label']}")
        else:
            print(f"   (number in {q['unit']}, {q['min']}-{q['max']})")
        reply = input("> ").strip()
        low = reply.lower()
        if low == "quit":
            return
        if low == "why":
            for i, w in enumerate(r["why"]):
                lead = "I am asking because I am trying rule" if i == 0 else "  ...which supports rule"
                print(f"   {lead} {w['rule'].upper()}: {w['text']}")
            if q.get("help"):
                print(f"   Note: {q['help']}")
            continue
        if low == "back":
            if history:
                answers.pop(history.pop(), None)
            continue
        if low in ("u", "unknown"):
            value = "unknown"
        elif q["type"] == "menu":
            if reply.isdigit() and 0 < int(reply) <= len(q["options"]):
                value = q["options"][int(reply) - 1]["value"]
            else:
                print("   Please enter an option number, 'u', 'why' or 'back'.")
                continue
        else:
            try:
                value = float(reply)
            except ValueError:
                print("   Please enter a number, 'u', 'why' or 'back'.")
                continue
        answers[q["attr"]] = value
        history.append(q["attr"])


if __name__ == "__main__":
    main()
