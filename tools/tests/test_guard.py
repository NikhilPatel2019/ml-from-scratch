"""The guard, run the way the hook runs it: JSON in, a decision out."""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HOOK = ROOT / ".claude" / "hooks" / "guard_exercises.py"

STUB = '''"""Lesson."""


def double(x):
    """Twice x."""
    raise NotImplementedError("exercise 1")


def _demo():
    print("ok")
'''
WRITTEN = STUB.replace('raise NotImplementedError("exercise 1")', "return x + x")


def decide(tmp_path, before, tool, name="exercises.py", **given):
    file = tmp_path / "lessons" / "01-foundations" / "01-x" / name
    file.parent.mkdir(parents=True, exist_ok=True)
    if before is not None:
        file.write_text(before, encoding="utf-8")
    call = {"tool_name": tool, "cwd": str(tmp_path), "tool_input": {"file_path": str(file), **given}}
    out = subprocess.run([sys.executable, str(HOOK)], input=json.dumps(call), capture_output=True,
                         text=True, check=True, encoding="utf-8").stdout
    return json.loads(out)["hookSpecificOutput"]["permissionDecision"] if out else "no opinion"


def test_a_stub_cannot_be_filled_in(tmp_path):
    assert decide(tmp_path, STUB, "Edit", old_string='raise NotImplementedError("exercise 1")',
                  new_string="return 2 * x") == "deny"
    assert decide(tmp_path, STUB, "Write", content=WRITTEN) == "deny"


def test_a_stretch_file_is_guarded_too(tmp_path):
    assert decide(tmp_path, STUB, "Write", name="stretch.py", content=WRITTEN) == "deny"


def test_a_half_answer_above_the_raise_is_refused(tmp_path):
    assert decide(tmp_path, STUB, "Edit", old_string="    raise", new_string="    y = x + x\n    raise") == "deny"


def test_the_learners_code_cannot_be_changed_or_deleted(tmp_path):
    assert decide(tmp_path, WRITTEN, "Edit", old_string="x + x", new_string="2 * x") == "deny"
    assert decide(tmp_path, WRITTEN, "Write", content=STUB) == "deny"


def test_a_docstring_can_be_corrected(tmp_path):
    for before in (STUB, WRITTEN):
        assert decide(tmp_path, before, "Edit", old_string="Twice x.", new_string="Two times x.") == "no opinion"


def test_a_new_lesson_can_be_written(tmp_path):
    assert decide(tmp_path, None, "Write", content=STUB) == "no opinion"


def test_a_new_lesson_cannot_arrive_solved(tmp_path):
    assert decide(tmp_path, None, "Write", content=WRITTEN) == "deny"


def test_helpers_that_ship_complete_can_change(tmp_path):
    assert decide(tmp_path, STUB, "Edit", old_string='print("ok")', new_string='print("done")') == "no opinion"


def test_other_files_are_left_alone(tmp_path):
    assert decide(tmp_path, STUB, "Write", name="test_exercises.py", content=WRITTEN) == "no opinion"


def test_a_file_the_guard_cannot_read_is_refused(tmp_path):
    file = tmp_path / "lessons" / "01-foundations" / "01-x" / "exercises.py"
    file.parent.mkdir(parents=True)
    file.write_bytes(b"\xff\xfe\x00")
    assert decide(tmp_path, None, "Edit", old_string="a", new_string="b") == "deny"


def test_the_settings_run_the_guard():
    """The command in settings.json is the one tested here."""
    hooks = json.loads((ROOT / ".claude" / "settings.json").read_text(encoding="utf-8"))["hooks"]["PreToolUse"]
    args = [a for h in hooks for x in h["hooks"] for a in x["args"]]
    assert [Path(a.replace("${CLAUDE_PROJECT_DIR}", str(ROOT))) for a in args] == [HOOK]
