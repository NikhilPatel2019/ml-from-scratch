"""Before a file is edited: refuse a change that writes the learner's code for them.

It reads the edit itself, so writing a new lesson is allowed (every exercise in it is a stub)
and so is correcting a docstring. What it refuses is a stub that stops being a stub, and a change
to code the learner has already written.

It sees the Edit and Write tools and nothing else. A shell command can still change a file, so
this supports the rule in CLAUDE.md and does not replace it.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))

from stubs import functions, is_exercise, is_stub, same_code  # noqa: E402

GUARDED = re.compile(r"(^|/)lessons/.+/(exercises|stretch)\.py$")


def after(tool: str, given: dict, before: str) -> str:
    """The file as it would be once the edit is made."""
    if tool == "Write":
        return given.get("content", "")
    old, new = given.get("old_string", ""), given.get("new_string", "")
    if not old:
        return before or new
    return before.replace(old, new, -1 if given.get("replace_all") else 1)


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


def main() -> int:
    call = json.load(sys.stdin)
    given = call.get("tool_input", {})
    path = str(given.get("file_path", "")).replace("\\", "/")
    if not GUARDED.search(path):
        return 0
    file = Path(path)
    if not file.is_absolute():
        file = Path(call.get("cwd", ".")) / file
    try:
        before = file.read_text(encoding="utf-8") if file.exists() else ""
        why = problem(before, after(call.get("tool_name", ""), given, before))
    except Exception as e:      # a hook that crashes lets the edit through, so this one must not
        why = f"the guard could not read this edit ({type(e).__name__}: {e})"
    if why:
        print(json.dumps({"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": f"{why}. Give a hint or a review instead: see the rule in CLAUDE.md.",
        }}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
