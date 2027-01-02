"""The build refuses a curriculum in the wrong order, and a page that numbers an unwritten lesson."""

import copy
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "site"))

from build import out_of_order, unwritten_numbers  # noqa: E402

CURRICULUM = json.loads((ROOT / "lessons" / "curriculum.json").read_text(encoding="utf-8"))


def lesson(data, name):
    return next(les for p in data["phases"] for les in p["lessons"] if les["id"] == name)


def test_the_curriculum_is_in_order():
    assert out_of_order(CURRICULUM) == []


def test_an_idea_used_too_early_is_found():
    """The old plan explained squared error by the normal distribution one lesson before teaching it."""
    data = copy.deepcopy(CURRICULUM)
    lesson(data, "1.12")["needs"].append("normal distribution")
    assert out_of_order(data) == ["1.12 needs 'normal distribution', and no lesson before it teaches that"]


def test_the_readme_counts_the_lessons():
    text = (ROOT / "README.md").read_text(encoding="utf-8")
    counts = [int(n) for n in re.findall(r"^\| \d\. \[.*?\| (\d+) \|", text, re.M)]
    assert counts == [len(p["lessons"]) for p in CURRICULUM["phases"]]


def test_every_lesson_says_what_it_is_for():
    for les in (les for p in CURRICULUM["phases"] for les in p["lessons"]):
        assert 2 <= len(les["goals"]) <= 4, les["id"]
        assert les["used_for"], les["id"]


def test_the_reading_list_points_at_lessons_that_exist():
    ids = {les["id"] for p in CURRICULUM["phases"] for les in p["lessons"]}
    items = json.loads((ROOT / "lessons" / "reading-list.json").read_text(encoding="utf-8"))["items"]
    assert {i for item in items for i in item["lessons"]} <= ids


def test_the_number_of_an_unwritten_lesson_is_found(tmp_path):
    data = copy.deepcopy(CURRICULUM)
    les = lesson(data, "1.1")
    data["phases"] = [{"lessons": [les, lesson(data, "2.3")]}]
    for folder in (les["dir"], "site/src/lessons/1.1"):
        (tmp_path / folder).mkdir(parents=True)
    page = tmp_path / les["dir"] / "README.md"
    for text in ("It grows in 2.3 seconds. See 1.1.", "It falls by 2.3, from 2.3 to 1.5.", "A later lesson does it."):
        page.write_text(text, encoding="utf-8")
        assert unwritten_numbers(data, tmp_path) == [], text
    for text in ("Lesson 2.3 does it.", "Lessons 1.1 and 2.3 do it.", "See 2.3.", '<a href="#2.3/1">here</a>'):
        page.write_text(text, encoding="utf-8")
        assert len(unwritten_numbers(data, tmp_path)) == 1, text
