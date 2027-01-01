"""Before a file is edited: refuse a change that writes the learner's code for them.

It reads the edit itself, so writing a new lesson is allowed (every exercise in it is a stub)
and so is correcting a docstring. What it refuses is a stub that stops being a stub, and a change
to code the learner has already written. In a file that exists it also refuses a new helper and a
new meaning for a name, because an answer can hide in either. Changing the tests of a published
lesson is for a person to decide, so that one is asked.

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

from stubs import functions, is_exercise, is_stub, same_code  # noqa: E402

GUARDED = re.compile(r"(^|/)lessons/.+/(exercises|stretch)\.py$")
TESTS = re.compile(r"(^|/)(lessons/.+/test_exercises\.py)$")


def after(tool: str, given: dict, before: str) -> str:
    """The file as it would be once the edit is made."""
    if tool == "Write":
        return given.get("content", "")
    old, new = given.get("old_string", ""), given.get("new_string", "")
    if not old:
        return before or new
    return before.replace(old, new, -1 if given.get("replace_all") else 1)


def other_ways(source: str) -> set[str]:
    """Names a file gives a meaning to without `def`: a class, an import, a lambda, or a plain
    assignment to a name that is also a function there."""
    tree = ast.parse(source)
    defs = {n for n in functions(source) if "." not in n}
    found = set()
    for node in tree.body:
        if isinstance(node, ast.ClassDef):
            found.add(node.name)
            continue
        names = {n.id for n in ast.walk(node) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
        if isinstance(node, ast.Import | ast.ImportFrom):
            found |= {a.asname or a.name for a in node.names} & defs
        elif isinstance(node, ast.Assign | ast.AnnAssign | ast.AugAssign | ast.If | ast.Try | ast.For | ast.With):
            has_lambda = any(isinstance(n, ast.Lambda) for n in ast.walk(node))
            found |= names if has_lambda else names & defs
    return found


def published(tests: str) -> bool:
    """Is this test file part of the course already, and not part of a lesson being written?"""
    return subprocess.run(["git", "cat-file", "-e", f"origin/main:{tests}"], cwd=ROOT,
                          capture_output=True).returncode == 0


def problem(before: str, new: str) -> str | None:
    """Why this edit is not allowed, or None."""
    try:
        now = functions(new)
    except SyntaxError as e:
        return f"the file would not be valid Python (line {e.lineno}), so the exercises cannot be checked"
    try:
        was = functions(before) if before.strip() else {}
    except SyntaxError:
        return "the learner is in the middle of an edit here, and the file is not valid Python yet. Tell them which line"
    if before.strip():
        new_names = sorted({n for n in now if n not in was and not is_exercise(n)}
                           | (other_ways(new) - other_ways(before)))
        if new_names:
            return f"this adds {', '.join(new_names)} beside the exercises, which is a place for an answer to hide"
    for name, fn in now.items():
        if not is_exercise(name) or is_stub(fn):
            continue
        if name not in was:
            return f"{name} would be added with its answer. A new exercise is a docstring and raise NotImplementedError"
        if is_stub(was[name]):
            return f"{name} is an exercise the learner has not written yet, and this writes it"
        if not same_code(was[name], fn):
            return f"{name} is the learner's own code, and this changes it"
    for name, fn in was.items():
        if is_exercise(name) and not is_stub(fn) and (name not in now or is_stub(now[name])):
            return f"this deletes {name}, which the learner has written"
    return None


def say(decision: str, why: str) -> None:
    print(json.dumps({"hookSpecificOutput": {
        "hookEventName": "PreToolUse",
        "permissionDecision": decision,
        "permissionDecisionReason": why,
    }}))


def main() -> int:
    call = json.load(sys.stdin)
    given = call.get("tool_input", {})
    path = str(given.get("file_path", "")).replace("\\", "/")
    tests = TESTS.search(path)
    if tests and published(tests[2]):
        say("ask", "These tests are the specification of a published lesson. Change them only if a test is wrong.")
        return 0
    if not GUARDED.search(path):
        return 0
    file = Path(path)
    if not file.is_absolute():
        file = Path(call.get("cwd", ".")) / file
    try:
        before = file.read_text(encoding="utf-8") if file.exists() else ""
        why = problem(before, after(call.get("tool_name", ""), given, before))
    except Exception as e:      # an edit nobody could check must not go through
        why = f"the guard could not read this edit ({type(e).__name__}: {e})"
    if why:
        say("deny", f"{why}. Give a hint or a review instead: see the rule in CLAUDE.md.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
