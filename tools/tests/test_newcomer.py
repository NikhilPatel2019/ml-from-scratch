"""What somebody sees who cloned the course and is not its author."""

import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
LEAVE_OUT = shutil.ignore_patterns("__pycache__", "*.egg-info", "node_modules", "progress.json")


@pytest.fixture(scope="module")
def copy(tmp_path_factory):
    """The course in a repository of its own, on `main`, with no other branch."""
    root = tmp_path_factory.mktemp("course")
    for part in ("lessons", "src", "tools"):
        shutil.copytree(ROOT / part, root / part, ignore=LEAVE_OUT)
    shutil.copy(ROOT / "pyproject.toml", root)
    (root / "site").mkdir()
    subprocess.run(["git", "init", "-q", "-b", "main"], cwd=root, check=True)
    return root


def ask(copy, *args):
    done = subprocess.run([sys.executable, *args], cwd=copy, capture_output=True, text=True, encoding="utf-8",
                          env={**os.environ, "PYTHONPATH": str(copy / "src"), "PYTHONIOENCODING": "utf-8"})
    assert done.returncode == 0, done.stderr
    return done.stdout


def test_a_newcomer_is_told_what_comes_next(copy):
    said = ask(copy, "tools/status.py")
    assert "Next for the learner: 1.0," in said
    assert f"The learner's answers are in {copy}" in said


def test_a_newcomer_does_not_see_the_authors_list(copy):
    assert "for the author" not in ask(copy, "tools/status.py")


@pytest.mark.parametrize("order", [["--json"], ["1.0", "--json"]])
def test_json_writes_results_for_the_site(copy, order):
    printed = json.loads(ask(copy, "-m", "mlfs.cli", *order))
    written = json.loads((copy / "site/progress.json").read_text(encoding="utf-8"))
    assert printed["lessons"]["1.0"]["tests_passed"] == 0
    assert written == printed


def test_a_folder_with_an_older_course_is_named(copy):
    spec = importlib.util.spec_from_file_location("status", ROOT / "tools/status.py")
    status = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(status)
    assert status.learned(copy, {"dir": "lessons/no-such-lesson"}) == "not there yet"


def test_the_readme_says_how_many_lessons_are_ready():
    phases = json.loads((ROOT / "lessons/curriculum.json").read_text(encoding="utf-8"))["phases"]
    lessons = [les for phase in phases for les in phase["lessons"]]
    ready = sum(les["status"] == "available" for les in lessons)
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    assert f"**{ready} of {len(lessons)} lessons are ready**" in readme


def test_the_guide_names_files_and_commands_that_exist():
    guide = (ROOT / "docs/learning-guide.md").read_text(encoding="utf-8")
    here = {"exit"}         # a command of the program itself
    here |= {p.stem for p in (ROOT / ".claude/commands").glob("*.md")}
    here |= {p.parent.name for p in (ROOT / ".claude/skills").glob("*/SKILL.md")}
    for name in re.findall(r"`/([a-z-]+)", guide):
        assert name in here, f"the guide names /{name}, and there is no such command"
    for target in re.findall(r"\]\((?!https?:|#)([^)#]+)", guide):
        assert (ROOT / "docs" / target).exists(), f"the guide links to {target}, and it does not exist"


def test_the_guide_says_which_lessons_have_no_answers_yet():
    phases = json.loads((ROOT / "lessons/curriculum.json").read_text(encoding="utf-8"))["phases"]
    without = [les["id"] for phase in phases for les in phase["lessons"] if les["status"] == "available"
               and not (ROOT / "site/src/lessons" / les["id"] / "solutions.json").exists()]
    said = re.search(r"^Lessons? (.*?) do(?:es)? not have our code yet", (ROOT / "docs/learning-guide.md").read_text(encoding="utf-8"), re.M)
    assert re.findall(r"\d+\.\d+", said[1] if said else "") == without
