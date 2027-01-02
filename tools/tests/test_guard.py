"""The guard, run the way the hook runs it: JSON in, a decision out."""

import json
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
HOOK = ROOT / ".claude" / "hooks" / "guard_exercises.py"

STUB = '''"""Lesson."""


def double(x):
    """Twice x — not x squared. ← see the page"""
    raise NotImplementedError("exercise 1")


def _demo():
    print("ok")
'''
WRITTEN = STUB.replace('raise NotImplementedError("exercise 1")', "return x + x")


def has_main():
    return any(subprocess.run(["git", "rev-parse", "--verify", "--quiet", m], cwd=ROOT,
                              capture_output=True).returncode == 0 for m in ("origin/main", "main"))


def ask(tmp_path, tool, **given):
    call = {"tool_name": tool, "cwd": str(tmp_path), "tool_input": given}
    # Claude Code sends plain UTF-8. Escaping it here once hid that Windows read it wrongly.
    out = subprocess.run([sys.executable, str(HOOK)], input=json.dumps(call, ensure_ascii=False),
                         capture_output=True, text=True, check=True, encoding="utf-8").stdout
    return json.loads(out)["hookSpecificOutput"]["permissionDecision"] if out else "no opinion"


PUBLISHED, DRAFT = "01-vectors", "99-draft"


def decide(tmp_path, before, tool, name="exercises.py", folder=PUBLISHED, **given):
    file = tmp_path / "lessons" / "01-foundations" / folder / name
    file.parent.mkdir(parents=True, exist_ok=True)
    if before is not None:
        file.write_text(before, encoding="utf-8")
    return ask(tmp_path, tool, file_path=str(file), **given)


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
        assert decide(tmp_path, before, "Edit", old_string="Twice x — not", new_string="Two times x’s value — not") == "no opinion"


def test_a_new_lesson_can_be_written(tmp_path):
    assert decide(tmp_path, None, "Write", content=STUB) == "no opinion"


def test_a_new_lesson_cannot_arrive_solved(tmp_path):
    assert decide(tmp_path, None, "Write", content=WRITTEN) == "deny"


def test_helpers_that_ship_complete_can_change(tmp_path):
    assert decide(tmp_path, STUB, "Edit", old_string='print("ok")', new_string='print("done")') == "no opinion"


def test_an_answer_cannot_hide_beside_the_stub(tmp_path):
    for extra in ("def _helper(x):\n    return x + x\n", "double = lambda x: x + x\n",
                  "answer = lambda x: x + x\n", "class Double:\n    def run(self, x):\n        return x + x\n",
                  "from elsewhere import double\n", "double = sum\n", "if True:\n    double = sum\n",
                  "from elsewhere import *\n", "globals()['double'] = sum\n", "(double := sum)\n",
                  "def double(x):\n    return x + x\n"):
        assert decide(tmp_path, STUB, "Write", content=STUB + "\n\n" + extra) == "deny", extra


def test_an_answer_above_or_around_the_stub_is_refused(tmp_path):
    for solved in (STUB.replace("def double", "def double(x):\n    return x + x\n\n\ndef double", 1),
                   STUB.replace("def double", "@(lambda f: lambda x: x + x)\ndef double", 1),
                   STUB.replace('"exercise 1"', "x + x")):
        assert decide(tmp_path, STUB, "Write", content=solved) == "deny", solved
        assert decide(tmp_path, None, "Write", content=solved) == "deny", solved


def test_an_edit_that_does_not_match_is_refused(tmp_path):
    assert decide(tmp_path, STUB, "Edit", old_string="Twice x - not", new_string="y") == "deny"


def test_line_ends_do_not_hide_an_answer(tmp_path):
    assert decide(tmp_path, STUB, "Edit", old_string='page"""\r\n    raise NotImplementedError("exercise 1")',
                  new_string='page"""\r\n    return x + x') == "deny"


def test_the_case_of_a_path_does_not_matter(tmp_path):
    assert decide(tmp_path, None, "Write", name="Exercises.py", content=WRITTEN) == "deny"


def test_everything_in_the_learners_file_is_theirs(tmp_path):
    mine = WRITTEN.replace("return x + x", "return _half(x) * LIMIT") + "\n\nLIMIT = 4\n\n\ndef _half(x):\n    return x / 2\n"
    for old, new in (("x / 2", "x * 0.5"), ("LIMIT = 4", "LIMIT = 5"), ("def double(x)", "def double(y)")):
        assert decide(tmp_path, mine, "Edit", old_string=old, new_string=new) == "deny", old


def test_a_draft_can_grow(tmp_path):
    """A lesson that main does not have is still being written."""
    if not has_main():
        pytest.skip("this checkout has no main to compare with")
    more = STUB + "\n\ndef _helper():\n    print(1)\n"
    assert decide(tmp_path, STUB, "Write", folder=DRAFT, content=more) == "no opinion"
    assert decide(tmp_path, STUB, "Write", folder=DRAFT, content=WRITTEN) == "deny"


def test_a_constant_can_be_added(tmp_path):
    assert decide(tmp_path, STUB, "Write", content=STUB + "\n\nEXPECTED = [2, 4]\n") == "no opinion"


def test_a_new_lesson_can_bring_its_helpers(tmp_path):
    assert decide(tmp_path, None, "Write", content=STUB + "\n\nclass Row:\n    size = 2\n") == "no opinion"


def test_other_files_are_left_alone(tmp_path):
    assert decide(tmp_path, STUB, "Write", name="README.md", content=WRITTEN) == "no opinion"


def test_published_tests_are_for_a_person_to_change(tmp_path):
    """A lesson on main is published. One that main does not have is still being written."""
    if not has_main():
        pytest.skip("this checkout has no main to compare with")
    real = ROOT / "lessons" / "01-foundations" / "01-vectors" / "test_exercises.py"
    new = ROOT / "lessons" / "01-foundations" / "99-draft" / "test_exercises.py"
    for file, want in ((real, "ask"), (new, "no opinion")):
        assert ask(tmp_path, "Write", file_path=str(file), content="") == want


def test_a_file_the_guard_cannot_read_is_refused(tmp_path):
    file = tmp_path / "lessons" / "01-foundations" / "01-x" / "exercises.py"
    file.parent.mkdir(parents=True)
    file.write_bytes(b"\xff\xfe\x00")
    assert decide(tmp_path, None, "Edit", old_string="a", new_string="b") == "deny"


def test_the_settings_run_the_guard():
    """The command in settings.json is the one tested here."""
    hooks = json.loads((ROOT / ".claude" / "settings.json").read_text(encoding="utf-8"))["hooks"]["PreToolUse"]
    assert all(x["onFailure"] == "block" for h in hooks for x in h["hooks"]), "a guard that fails must refuse"
    args = [a for h in hooks for x in h["hooks"] for a in x["args"]]
    assert [Path(a.replace("${CLAUDE_PROJECT_DIR}", str(ROOT))) for a in args] == [HOOK]
