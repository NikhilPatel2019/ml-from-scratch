"""Plant one mistake in a copy of a lesson, and see that the right check finds it.

Most of these are mistakes that this repository has really had.
"""

import functools
import json
import shutil
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))

import check  # noqa: E402
from sums import find_sums  # noqa: E402

V = "lessons/01-foundations/01-vectors/"
G = "lessons/01-foundations/02-geometry/"
M = "lessons/01-foundations/03-matrices/"


@pytest.fixture
def repo(tmp_path, monkeypatch):
    for part in ("lessons", "site/src/lessons", "src"):
        shutil.copytree(ROOT / part, tmp_path / part, ignore=shutil.ignore_patterns("__pycache__", "*.egg-info"))
    monkeypatch.setattr(check, "ROOT", tmp_path)
    return tmp_path


def run(name, lesson):
    les = next(x for x in check.lessons() if x["id"] == lesson)
    return check.CHECKS[name](les, check.answers(les, None))


@functools.cache
def clean(name, lesson):
    """What the check says about the lesson as it is, worked out once."""
    return run(name, lesson)


def change(repo, path, old, new):
    file = repo / path
    text = file.read_text(encoding="utf-8")
    assert old in text, f"{path} no longer contains {old!r}"
    file.write_text(text.replace(old, new, 1), encoding="utf-8")


@pytest.mark.parametrize("name, lesson, path, old, new", [
    ("unsolved", "1.1", V + "exercises.py", 'raise NotImplementedError("exercise 2")', "return 0.0"),
    ("unsolved", "1.1", V + "stretch.py", 'raise NotImplementedError("stretch")', "return query"),
    ("sums", "1.1", V + "README.md", "32 + 18 = 50", "32 + 18 = 51"),
    ("sums", "1.1", V + "README.md", "56 ÷ 65 ≈ 0.86", "56 ÷ 65 ≈ 0.87"),
    ("tests", "1.3", M + "test_exercises.py", "== (2, 3)", "== (3, 2)"),
    ("tests", "1.1", V + "test_exercises.py", "def test_5_normalise", "def spare_5_normalise"),
    ("examples", "1.2", G + "exercises.py", "distance_loop([0, 0], [3, 4])  ->  5.0", "distance_loop([0, 0], [3, 4])  ->  7.0"),
    ("outputs", "1.1", V + "README.md", "# array([11, 22, 33])", "# array([11, 22, 34])"),
    ("outputs", "1.1", V + "README.md", "# 0.30000000000000004", "# 0.3"),
    ("outputs", "1.1", V + "README.md", "# 0.30000000000000004", "# 0.300000000000000047"),
    ("unsolved", "1.1", V + "exercises.py", "def benchmark", "dot_loop = sum\n\n\ndef benchmark"),
    ("words", "1.1", V + "README.md", "Use four for each level.", '"Well done!" Use four for each level.'),
    ("words", "1.1", V + "README.md", "Use four for each level.", "Simply use four for each level."),
])
def test_it_is_found(repo, name, lesson, path, old, new):
    assert clean(name, lesson) == []
    change(repo, path, old, new)
    assert run(name, lesson) != []


def test_a_docstring_that_names_the_banned_word(repo):
    """Lesson 1.2 once failed its own "no numpy" test on the words "no numpy"."""
    change(repo, M + "test_exercises.py", "node.body = node.body[1:]", "pass")
    assert any("numpy" in p for p in run("tests", "1.3"))


def test_an_answer_in_the_lesson(repo):
    path = repo / "site/src/lessons/1.3/solutions.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    first = next(s for s in data.get("solutions", data) if s["name"] == "centre")
    line = first["code"].strip().splitlines()[-1].split("return ")[-1]
    line = line.replace("X", "table")
    readme, stubs = M + "README.md", M + "exercises.py"
    for path, old, new in (
        (readme, "### Check yourself", f"```python\n{line}\n```\n\n### Check yourself"),
        (readme, "### Check yourself", f"> ~~~python\n> >>> {line}\n> ~~~\n\n### Check yourself"),
        (stubs, 'raise NotImplementedError("exercise 2', f'# {line}\n    raise NotImplementedError("exercise 2'),
        (stubs, 'raise NotImplementedError("exercise 2', f'raise NotImplementedError("{line} exercise 2'.replace(" exercise 2", "")),
        (stubs, '"""', f'"""Write `{line}` for it. '),
    ):
        before = (repo / path).read_text(encoding="utf-8")
        change(repo, path, old, new)
        assert any("centre" in p for p in run("leaks", "1.3")), new
        (repo / path).write_text(before, encoding="utf-8")


def test_a_missing_guard_is_found(repo):
    """Lesson 1.2, exercise 3: once, an answer with no guard against rounding passed its test."""
    path = repo / "site/src/lessons/1.2/solutions.json"
    text = path.read_text(encoding="utf-8")
    assert "np.clip(" in text
    path.write_text(text.replace("np.clip(", "(lambda x, low, high: x)("), encoding="utf-8")
    assert any("angle_between" in p and "nan" in p for p in run("tests", "1.2"))


def test_an_example_with_a_name_from_the_text(repo):
    """`M` is described in words. Such an example is left alone, also when `M` is inside a lambda."""
    known = "distance_loop([0, 0], [3, 4])  ->  5.0"
    for call in ("distance_loop(M, [3, 4])", "distance_loop((lambda v: M)(0), [3, 4])"):
        change(repo, G + "exercises.py", known, f"{known}\n        {call}  ->  7.0")
    assert run("examples", "1.2") == []
    # A name that the lambda brings along itself is no reason to leave it alone.
    change(repo, G + "exercises.py", known, f"{known}\n        distance_loop((lambda v: v)([0, 0]), [3, 4])  ->  7.0")
    assert len(run("examples", "1.2")) == 1


@pytest.mark.parametrize("text, found", [
    ("- 3 × [4, 3] = [12, 9]", 1),          # a bullet is not a minus
    ("| copy | 32 + 18 = **50** |", 1),     # the edge of a cell is not a length
    ("√34 ≈ 5.83", 1),
    ("2x + 3 = 7", 0),                      # needs algebra
    ("a = 5", 0),                           # says what a is
    ("cos 0 = 1", 0),
    (r"\frac{6}{4} = 1.5", 1),
    ("norm([3, 4]) × 2 = 10", 0),           # the bracket belongs to the function
    ("log2(8) + 1 = 4", 0),
    ("3 × 10<sup>4</sup> = 30000", 1),
    ("30000 = 3 × 10⁴", 1),
    ("3 × 10⁻² = 0.03", 1),
    ("so (3 × 4 = 12) here", 1),
    ("2 × (3 + 4 = 7)", 0),
])
def test_which_lines_are_sums(text, found):
    got = find_sums(text)
    assert len(got) == found
    assert all(s.ok for s in got)


def test_a_wrong_sum_in_brackets_is_found():
    assert [s.ok for s in find_sums("so (3 × 4 = 13) here")] == [False]


def test_a_factorial_is_not_an_exclamation_mark(repo):
    change(repo, V + "README.md", "Use four for each level.", "There are 5! ways, and n! in general.")
    assert run("words", "1.1") == []
