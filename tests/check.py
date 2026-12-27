"""Python Quest checks. Run: python3 tests/check.py
Proves every quest's solution works on every test save, every starter really is
broken, every "must use" rule is met by the solution, and the bonus game kit
builds from the solutions with every piece counted as the player's own."""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
import harness  # noqa: E402

def blocks():
    out, name, buf = [], None, []
    for line in open(os.path.join(ROOT, "kit.py")).read().split("\n"):
        m = re.match(r"# ==== BLOCK: (\w+)", line)
        if m:
            if name: out.append([name, "\n".join(buf).strip() + "\n"])
            name, buf = m.group(1), []
        else:
            buf.append(line)
    out.append([name, "\n".join(buf).strip() + "\n"])
    return out
KIT = blocks()
KITD = dict(KIT)
quests = json.loads(subprocess.check_output(["node", "-e", "process.stdout.write(JSON.stringify(require(process.argv[1])))", os.path.join(ROOT, "quests.js")]))
fails = 0
def bad(msg):
    global fails
    fails += 1
    print("  FAIL:", msg)
def setup(q, t):
    return "\n".join(KITD[b] for b in q["kit"]) + "\n" + t["data"]

for q in quests:
    print(f"{q['id']} {q['title']}")
    broke = False
    for i, t in enumerate(q["tests"]):
        s = json.loads(harness.pq_run(q["solution"], setup(q, t), q.get("after", "")))
        b = json.loads(harness.pq_run(q["starter"], setup(q, t), q.get("after", "")))
        if q.get("test_mode"):
            if t["expect"] == "pass":
                if s["error"] or "All tests passed" not in s["out"]:
                    bad(f"solution tests fail on the real code: {s['error']}")
                if b["error"] or b["out"] != s["out"]:
                    broke = True
            else:
                if not s["error"] or s["error"]["type"] != "AssertionError":
                    bad(f"solution tests miss the planted bug in save {i+1}")
                if not b["error"] or b["error"]["type"] != "AssertionError":
                    broke = True
        else:
            if s["error"]:
                bad(f"solution errors on save {i+1}: {s['error']}")
                continue
            if not s["out"].strip():
                bad(f"solution prints nothing on save {i+1}")
            if b["error"] or b["out"] != s["out"]:
                broke = True
        for need, _ in q.get("require", []):
            if need not in s["used"]:
                bad(f"solution doesn't use {need}")
    if not broke:
        bad("starter isn't broken on any save")
    b = json.loads(harness.pq_run(q["starter"], setup(q, q["tests"][0]), ""))
    e = b["error"]
    print("   starter:", (f"{e['type']}: {e['msg'][:80]}" + (f" (line {e['line']})" if e['line'] else "") + (f" chain {[x['fn'] for x in e['stack']]}" if len(e['stack'])>1 else "")) if e else "runs, wrong output")

# the bonus kit builds from every solution, all pieces counted as the player's
pieces = {q["provides"]["block"]: {"quest": q["id"], "code": q["solution"], "setup": setup(q, q["tests"][0]), "exports": q["provides"]["exports"]} for q in quests if q.get("provides")}
report = json.loads(harness.pq_build(json.dumps(KIT), json.dumps(pieces)))
print("\nkit:", report)
for name, how in report.items():
    if name in pieces and how != "yours":
        bad(f"kit piece {name} fell back to the reference")
# and a broken piece falls back cleanly
broken = dict(pieces); broken["damage"] = dict(pieces["damage"], code="def damage(:\n")
r2 = json.loads(harness.pq_build(json.dumps(KIT), json.dumps(broken)))
if r2["damage"] != "fallback": bad("a broken piece didn't fall back")
# output sent live while the code runs must match the final output, even when it ends in an error
live = []
r = json.loads(harness.pq_run("print('a', 1)\nprint('b')\nprint(1/0)", "", "", live.append))
if "".join(live) != r["out"] or r["out"] != "a 1\nb\n" or r["error"]["type"] != "ZeroDivisionError":
    bad(f"live output doesn't match: {live} {r}")
print(f"\n{len(quests)} quests, {fails} problems")
sys.exit(1 if fails else 0)
