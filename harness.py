# Python Quest harness.
# Runs a learner's quest code: the quest's setup first (the game pieces built so
# far and the test data), then the learner's code, then any test calls Bit makes.
# It records what was printed and reports errors with the line number, the chain
# of functions the error came through, and a "did you mean" guess for typos.
# Each run gets a fresh, empty folder, so quests that save files start clean.
#
# It also builds the bonus game's kit: the reference game pieces, with every
# piece the learner finished swapped in for their own version. If one of theirs
# won't load, the reference piece is used instead, so the game always runs.
# The browser runs this inside Pyodide; tests/check.py runs it under CPython.
import ast
import builtins
import difflib
import json
import os
import shutil
import sys
import tempfile
import traceback

FILENAME = "quest.py"
TESTFILE = "bit_test.py"
SETUPFILE = "game_so_far.py"
MAX_OUTPUT = 100_000


class _Recorder:
    def __init__(self, emit=None):
        self.parts = []
        self.size = 0
        self.emit = emit

    def write(self, s):
        s = str(s)
        self.size += len(s)
        if self.size > MAX_OUTPUT:
            raise RuntimeError("too much printing")
        self.parts.append(s)
        if self.emit and s:
            self.emit(s)
        return len(s)

    def flush(self):
        pass

    def isatty(self):
        return False


def _no_input(prompt=""):
    raise EOFError("Python Quest doesn't use input(). The game data is filled in for you.")


def _used(code):
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []
    found = set()
    for node in ast.walk(tree):
        found.add(type(node).__name__)
        if isinstance(node, ast.Call):
            f = node.func
            if isinstance(f, ast.Name):
                found.add("call:" + f.id)
            elif isinstance(f, ast.Attribute):
                found.add("call:." + f.attr)
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            mod = node.module if isinstance(node, ast.ImportFrom) else node.names[0].name
            found.add("import:" + (mod or ""))
        if isinstance(node, ast.Raise):
            found.add("Raise")
        if isinstance(node, ast.Assert):
            found.add("Assert")
        if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
            for d in node.decorator_list:
                name = d.id if isinstance(d, ast.Name) else d.attr if isinstance(d, ast.Attribute) else ""
                if name:
                    found.add("@" + name)
    return sorted(found)


def _suggest(name, options):
    if not name:
        return None
    pool = [o for o in options if not o.startswith("__")]
    hit = difflib.get_close_matches(name, pool, n=1, cutoff=0.6)
    return hit[0] if hit else None


def _error(e, namespace):
    line = None
    hidden = False
    stack = []
    if isinstance(e, SyntaxError) and e.filename == FILENAME:
        line = e.lineno
        msg = e.msg
    else:
        frames = traceback.extract_tb(e.__traceback__)
        for frame in frames:
            if frame.filename == FILENAME:
                line = frame.lineno
                stack.append({"line": frame.lineno, "fn": frame.name})
        hidden = line is None and any(f.filename == TESTFILE for f in frames)
        msg = str(e)
        # Collapse a function calling itself over and over into one entry with a count.
        squashed = []
        for f in stack:
            if squashed and squashed[-1]["fn"] == f["fn"] and f["fn"] != "<module>":
                squashed[-1]["times"] = squashed[-1].get("times", 1) + 1
                squashed[-1]["line"] = f["line"]
            else:
                squashed.append(dict(f))
        stack = squashed[:3] + squashed[-3:] if len(squashed) > 6 else squashed
    maybe = None
    if isinstance(e, NameError) and not isinstance(e, UnboundLocalError):
        maybe = _suggest(getattr(e, "name", None), list(namespace) + dir(builtins))
    elif isinstance(e, AttributeError):
        obj = getattr(e, "obj", None)
        if obj is not None:
            maybe = _suggest(getattr(e, "name", None), dir(obj))
    return {"type": type(e).__name__, "msg": msg, "line": line, "hidden": hidden, "maybe": maybe, "stack": stack}


def pq_run(code, setup="", after="", emit=None):
    # emit, if given, is called with each bit of output as it happens, so the
    # page can show it live (and still has it if the code never finishes).
    rec = _Recorder(emit)
    saved = (sys.stdout, sys.stderr, builtins.input, os.getcwd())
    work = tempfile.mkdtemp(prefix="quest_")
    error = None
    namespace = {"__name__": "__main__", "__builtins__": builtins}
    try:
        os.chdir(work)
        if setup:
            exec(compile(setup, SETUPFILE, "exec"), namespace)
        sys.stdout = rec
        sys.stderr = rec
        builtins.input = _no_input
        exec(compile(code, FILENAME, "exec"), namespace)
        if after:
            exec(compile(after, TESTFILE, "exec"), namespace)
    except SystemExit:
        pass
    except BaseException as e:  # report everything the learner's code raises
        error = _error(e, namespace)
    finally:
        sys.stdout, sys.stderr, builtins.input = saved[0], saved[1], saved[2]
        try:
            os.chdir(saved[3])
        except OSError:
            pass
        shutil.rmtree(work, ignore_errors=True)
    return json.dumps({"out": "".join(rec.parts), "error": error, "used": _used(code)})


# ---------------- the bonus game's kit ----------------
KIT = {}
REF = {}
KIT_DIR = None


def pq_build(blocks_json, pieces_json):
    """blocks: [[name, reference_code], ...] in order.
    pieces: {block_name: {"quest": id, "code": learner_code, "setup": data_code, "exports": [...]}}.
    Returns which blocks are the learner's own and which fell back."""
    global KIT_DIR
    blocks = json.loads(blocks_json)
    pieces = json.loads(pieces_json)
    KIT.clear()
    REF.clear()
    KIT.update({"__name__": "kit", "__builtins__": builtins})
    REF.update({"__name__": "ref", "__builtins__": builtins})
    report = {}
    saved = (sys.stdout, sys.stderr, builtins.input, os.getcwd())
    work = tempfile.mkdtemp(prefix="kit_")
    try:
        os.chdir(work)
        sys.stdout = _Recorder()
        sys.stderr = sys.stdout
        builtins.input = _no_input
        for name, ref_code in blocks:
            exec(compile(ref_code, "ref_" + name + ".py", "exec"), REF)
            piece = pieces.get(name)
            used_theirs = False
            if piece:
                trial = dict(KIT)
                try:
                    exec(compile(piece.get("setup") or "", SETUPFILE, "exec"), trial)
                    exec(compile(piece["code"], FILENAME, "exec"), trial)
                    if all(callable(trial.get(x)) for x in piece.get("exports", [])):
                        for x in piece["exports"]:
                            KIT[x] = trial[x]
                        used_theirs = True
                except BaseException:
                    used_theirs = False
            if not used_theirs:
                exec(compile(ref_code, "ref_" + name + ".py", "exec"), KIT)
            report[name] = "yours" if used_theirs else ("fallback" if piece else "reference")
    finally:
        sys.stdout, sys.stderr, builtins.input = saved[0], saved[1], saved[2]
        os.chdir(saved[3])
    KIT_DIR = work
    return json.dumps(report)


if __name__ == "__main__" and sys.platform != "emscripten":
    # Command-line use for the test suite only: JSON {"code", "setup", "after"} on stdin.
    job = json.loads(sys.stdin.read())
    sys.stdout.write(pq_run(job["code"], job.get("setup") or "", job.get("after") or ""))
