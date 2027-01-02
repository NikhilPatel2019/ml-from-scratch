"""Before a file is edited: refuse a change that writes the learner's code for them.

It reads the edit itself, so writing a new lesson is allowed (every exercise in it is a stub)
and so is correcting a docstring. Once the learner has written something in a file, its docstrings
are the only part that can change. What it refuses is a stub that stops being a stub, and, in a
published file, anything new beside the stubs, because an answer can hide there. Changing the tests
of a published lesson is for a person to decide, so that one is asked.

It sees the Edit and Write tools and nothing else. A shell command can still change a file, so
this supports the rule in CLAUDE.md and does not replace it.
"""

from __future__ import annotations

import ast
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))

from stubs import functions, given_twice, is_exercise, is_stub, without_docstrings  # noqa: E402

GUARDED = re.compile(r"(?:^|/)(lessons/.+/(?:exercises|stretch)\.py)$", re.I)
TESTS = re.compile(r"(?:^|/)(lessons/.+/test_exercises\.py)$", re.I)
SHIPPED = {"_demo", "benchmark", "main"}


class NotFound(Exception):
    """The text to replace is not in the file."""


def after(tool: str, given: dict, before: str) -> str:
    """The file as it would be once the edit is made."""
    if tool == "Write":
        return given.get("content", "")
    old, new = (given.get(k, "").replace("\r\n", "\n") for k in ("old_string", "new_string"))
    if not before and not old:
        return new
    if not old or old not in before:
        raise NotFound
    return before.replace(old, new, -1 if given.get("replace_all") else 1)


def beside(source: str) -> set[str]:
    """What a file holds beside its exercises: helpers, classes, and statements that do something.

    A plain constant, an ordinary import and the helpers that ship with a lesson are left out.
    """
    found = {f"{n}()" for n in functions(source) if not is_exercise(n) and n.split(".")[0] not in SHIPPED}
    for s in ast.parse(source).body:
        if isinstance(s, ast.FunctionDef | ast.AsyncFunctionDef):
            continue
        if isinstance(s, ast.Import | ast.ImportFrom) and not any(a.name == "*" for a in s.names):
            continue
        if isinstance(s, ast.Expr | ast.Assign | ast.AnnAssign) and not any(
                isinstance(n, ast.Call | ast.Lambda | ast.NamedExpr | ast.Attribute) for n in ast.walk(s)):
            continue
        found.add(ast.unparse(s).split("\n")[0])
    return found


def published(path: str) -> bool:
    """Is this file on main already, and not part of a lesson being written? If nobody can tell, yes."""
    def git(*args: str) -> bool:
        return subprocess.run(["git", *args], cwd=ROOT, capture_output=True).returncode == 0

    for main in ("origin/main", "main"):
        if git("rev-parse", "--verify", "--quiet", main):
            return git("cat-file", "-e", f"{main}:{path.lower()}")
    return True


def problem(before: str, new: str, is_published: bool = True) -> str | None:
    """Why this edit is not allowed, or None."""
    try:
        now = functions(new)
    except SyntaxError as e:
        return f"the file would not be valid Python (line {e.lineno}), so the exercises cannot be checked"
    try:
        was = functions(before)
    except SyntaxError:
        return "the learner is in the middle of an edit here, and the file is not valid Python yet. Tell them which line"
    if twice := given_twice(new):
        return f"{', '.join(twice)} would have two meanings in this file, and one of them could be the answer"
    for name, fn in now.items():
        if is_exercise(name) and not is_stub(fn):
            if name not in was:
                return f"{name} would be added with its answer. A new exercise is a docstring and raise NotImplementedError"
            if is_stub(was[name]):
                return f"{name} is an exercise the learner has not written yet, and this writes it"
    if any(is_exercise(n) and not is_stub(fn) for n, fn in was.items()):
        if without_docstrings(before) != without_docstrings(new):
            return "the learner has written code in this file, and this changes more than its docstrings"
    elif before.strip() and is_published and (extra := sorted(beside(new) - beside(before))):
        return f"this adds `{extra[0]}` beside the exercises, which is a place for an answer to hide"
    return None


def say(decision: str, why: str) -> None:
    print(json.dumps({"hookSpecificOutput": {
        "hookEventName": "PreToolUse",
        "permissionDecision": decision,
        "permissionDecisionReason": why,
    }}))


def main() -> int:
    call = json.loads(sys.stdin.buffer.read().decode("utf-8"))      # Windows would read it as cp1252
    given = call.get("tool_input", {})
    path = str(given.get("file_path", "")).replace("\\", "/")
    tests, guarded = TESTS.search(path), GUARDED.search(path)
    if tests and published(tests[1]):
        say("ask", "These tests are the specification of a published lesson. Change them only if a test is wrong.")
        return 0
    if not guarded:
        return 0
    file = Path(path)
    if not file.is_absolute():
        file = Path(call.get("cwd", ".")) / file
    try:
        before = file.read_text(encoding="utf-8") if file.exists() else ""
        why = problem(before, after(call.get("tool_name", ""), given, before), published(guarded[1]))
    except NotFound:
        why = "the text to replace is not in the file, so nobody can tell what this edit would do. Read the file again"
    except Exception as e:      # an edit nobody could check must not go through
        why = f"the guard could not read this edit ({type(e).__name__}: {e})"
    if why:
        say("deny", f"{why}. Give a hint or a review instead: see the rule in CLAUDE.md.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
