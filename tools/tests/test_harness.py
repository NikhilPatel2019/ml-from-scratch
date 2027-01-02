"""What the runner says when an exercise cannot be tested yet."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "src"))

from mlfs.harness import FAIL, PASS, TODO, run_lesson  # noqa: E402

TESTS = """
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import exercises as ex
def test_1_one():
    assert ex.one() == 1
def test_2_two():
    assert ex.two() == 2
"""
STUB = 'def one():\n    raise NotImplementedError("exercise 1")\n\n\n'
TWO = "def two():\n    return one() + 1\n"


@pytest.fixture
def results(tmp_path):
    def of(source):
        lesson = tmp_path / "phase" / "lesson"
        lesson.mkdir(parents=True)
        (lesson / "test_exercises.py").write_text(TESTS, encoding="utf-8")
        (lesson / "exercises.py").write_text(source, encoding="utf-8")
        return [(r.status, r.message) for r in run_lesson(lesson)]
    return of


def test_a_written_exercise_that_calls_a_stub_is_waiting_for_it(results):
    assert results(STUB + TWO) == [(TODO, "not written yet"),
                                   (TODO, "waiting for exercise 1, which is not written yet")]


def test_written_exercises_pass(results):
    assert results("def one():\n    return 1\n\n\n" + TWO) == [(PASS, ""), (PASS, "")]


def test_a_call_at_the_end_that_stops_is_named_with_its_line(results):
    assert results(STUB + TWO + "\n\nprint(one())\n") == [
        (FAIL, "exercises.py stops at line 9, before any test can run: NotImplementedError: exercise 1")]


def test_code_that_python_cannot_read_is_named_with_its_line(results):
    [(status, message)] = results(STUB + "def two()\n    return 2\n")
    assert status == FAIL and message.startswith("Python cannot read exercises.py, line 5: ")
