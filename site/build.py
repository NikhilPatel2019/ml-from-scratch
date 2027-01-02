#!/usr/bin/env python3
"""Assemble site/src/* into the single self-contained page at site/index.html.

The published page must be one file with no runtime build step, but a single
2000-line file is not something anyone should have to edit. So the source lives
split by concern under site/src/ and this script concatenates it.

Lessons are authored as a directory of sections:

    site/src/lessons/1.1/brief.html        header, shown on every step
    site/src/lessons/1.1/lesson.html       step 1, Read
    site/src/lessons/1.1/exercises.html    step 2, Implement
    site/src/lessons/1.1/walkthrough.html  step 3, Compare
    site/src/lessons/1.1/closeout.html     the end of step 3
    site/src/lessons/1.1/resources.html    links to read next

Only the sections that exist are emitted, so a lesson with no stretch material
simply has no Compare step.

Curriculum data is read from lessons/curriculum.json — the same file the
progress command uses — so the site and the dashboard can never disagree about
what lessons exist.

Maths is written as LaTeX in <tex> and set by formulas.py. The documents that repeat the
curriculum, ROADMAP.md and the table on each phase's page, are written by documents.py.

    python site/build.py
"""

from __future__ import annotations

import ast
import base64
import html
import json
import re
import sys
import textwrap
from pathlib import Path

from documents import write_documents
from formulas import set_formulas

SITE = Path(__file__).resolve().parent
ROOT = SITE.parent
SRC = SITE / "src"
OUT = SITE / "index.html"

# Canonical order. "lesson", "exercises", "walkthrough" and "closeout" are the
# four steps of the stepper, in that order; "brief" is the lesson header and
# "resources" the footer. A lesson may omit any of them.
SECTIONS = ["brief", "lesson", "exercises", "walkthrough", "closeout", "resources"]

# Deliberately ASCII-only: this comment precedes the <meta charset> in the
# output, and non-ASCII bytes ahead of the encoding declaration are exactly the
# thing that makes a parser guess wrong.
BANNER = """<!--
  GENERATED FILE - do not edit.

  Source:  site/src/          (styles.css, app.js, widgets.js, lessons/<id>/*.html)
  Data:    lessons/curriculum.json
  Rebuild: python site/build.py
-->
"""


def read(*parts: str) -> str:
    path = SRC.joinpath(*parts)
    if not path.exists():
        sys.exit(f"missing source file: {path}")
    return path.read_text(encoding="utf-8").strip()


def lesson_sort_key(name: str) -> list[int]:
    return [int(part) for part in name.split(".") if part.isdigit()]


def lesson_templates() -> tuple[str, dict[str, list[str]]]:
    """One <template> per lesson section, plus a map of lesson id -> sections."""
    folder = SRC / "lessons"
    blocks: list[str] = []
    sections: dict[str, list[str]] = {}

    for lesson_dir in sorted(
        (p for p in folder.iterdir() if p.is_dir()),
        key=lambda p: lesson_sort_key(p.name),
    ):
        stray = sorted(p.stem for p in lesson_dir.glob("*.html") if p.stem not in SECTIONS)
        if stray:
            sys.exit(
                f"{lesson_dir.name}: unrecognised section file(s) {stray}. "
                f"Valid sections: {SECTIONS}"
            )

        found = []
        for name in SECTIONS:
            path = lesson_dir / f"{name}.html"
            if not path.exists():
                continue
            found.append(name)
            blocks.append(
                f'<template id="lesson-{lesson_dir.name}-{name}">\n'
                f'{set_formulas(path.read_text(encoding="utf-8").strip())}\n'
                f"</template>"
            )

        if not found:
            sys.exit(f"{lesson_dir.name}: directory contains no section files")
        sections[lesson_dir.name] = found

    # "#1.2/3" is the third part of the reading in 1.2, so there has to be one.
    for target, part in re.findall(r'href="#(\d+\.\d+)/(\d+)"', "".join(blocks)):
        lesson = folder / target / "lesson.html"
        parts = lesson.read_text(encoding="utf-8").count('<div class="part">') if lesson.exists() else 0
        if int(part) > parts:
            sys.exit(f"a link goes to part {part} of {target}, which has {parts}")

    return "\n\n".join(blocks), sections


def section_headings(lesson_dir: Path, sections: list[str]) -> list[dict]:
    """Every <h2> in a lesson, tagged with the step it lives in.

    Search has to answer "where did the chain rule bit live", which means it
    needs headings, not just lesson titles. Scraped from the section files at
    build time so nobody maintains a second list.
    """
    out = []
    for name in sections:
        path = lesson_dir / f"{name}.html"
        if not path.exists():
            continue
        for text in re.findall(r"<h2[^>]*>(.*?)</h2>", path.read_text(encoding="utf-8"), re.S):
            clean = re.sub(r"<[^>]+>", "", text)
            clean = html.unescape(clean).strip()
            if clean:
                out.append({"step": name, "text": clean})
    return out


def test_constraints(lesson_dir: Path) -> dict[str, list[str]]:
    """What each exercise forbids, read from the test that enforces it.

    These tests check your source, not only your return value: exercise 1 fails
    if "np." appears in it, exercise 2 fails if "for " does. Practice shows that
    as a column, and the only honest source for it is the assertion itself — a
    hand-kept list would drift the moment a test changed.
    """
    path = lesson_dir / "test_exercises.py"
    if not path.exists():
        return {}
    text = path.read_text(encoding="utf-8")
    try:
        tree = ast.parse(text)
    except SyntaxError:
        return {}

    # Two spellings of the same assertion. The early lessons write it inline;
    # from 1.3 it moved into a `no_loops()` helper, and a test that allows a
    # comprehension is not banning loops, so that call must not count.
    bans = [(r'"(?:np\.|numpy)" not in', "no numpy"),
            (r'"for " not in', "no loops"),
            (r'no_loops\((?![^)]*allow_comprehension\s*=\s*True)', "no loops"),
            (r'"sum\(" not in', "no sum()")]
    out: dict[str, list[str]] = {}
    for node in tree.body:
        if not isinstance(node, ast.FunctionDef) or not node.name.startswith("test_"):
            continue
        body = ast.get_source_segment(text, node) or ""
        found = list(dict.fromkeys(
            label for pattern, label in bans if re.search(pattern, body)))
        if found:
            # test_6_cosine_similarity -> cosine_similarity
            out[re.sub(r"^test_\d+_", "", node.name)] = found
    return out


def lesson_exercises(lesson_dir: Path) -> list[dict]:
    """Function name + one-line summary for each exercise, read from the repo.

    Practice needs to list every exercise across every lesson, and the authority
    on what the exercises are is exercises.py itself — not a list anyone has to
    keep in step with it. Parsed with ast rather than imported, so the build
    never executes lesson code.
    """
    path = lesson_dir / "exercises.py"
    if not path.exists():
        return []
    try:
        tree = ast.parse(path.read_text(encoding="utf-8"))
    except SyntaxError:
        return []                      # a half-written solution must not break the build

    bans = test_constraints(lesson_dir)
    # "5  normalise — same direction, unit length" -> what the test says it is for
    tests = (lesson_dir / "test_exercises.py").read_text(encoding="utf-8")
    told = dict(re.findall(r'"""\d+\s+(\w+)\s+—\s+(.+?)"""', tests))
    out = []
    for node in tree.body:
        if not isinstance(node, ast.FunctionDef) or node.name.startswith("_"):
            continue
        doc = ast.get_docstring(node) or ""
        first = doc.strip().splitlines()[0] if doc.strip() else node.name
        # "EXERCISE 1 — the dot product, by hand." -> "the dot product, by hand"
        summary = re.sub(r"^EXERCISE\s+\d+\s*[—-]\s*", "", first).rstrip(".")
        if summary.replace(" ", "_").lower() == node.name:
            summary = told.get(node.name, summary)
        optional = node.name == "benchmark" or "stretch" in doc.lower()[:80]
        out.append({"name": node.name, "summary": summary, "optional": optional,
                    "forbids": bans.get(node.name, []), "doc": description(doc)})
    return [e for e in out if e["name"] != "benchmark"]


def description(doc: str) -> list[dict]:
    """What a function must do: its docstring after the first line, which is its summary.

    Indented lines are examples and keep their layout. Everything else is prose, in the shape
    app.js's `sentence()` takes.
    """
    out: list[dict] = []
    for block in re.split(r"\n[ \t]*\n", "\n".join(doc.strip().splitlines()[1:]).strip("\n")):
        lines = [line for line in block.splitlines() if line.strip()]
        if not lines:
            continue
        if all(line.startswith(" ") for line in lines):
            code = textwrap.dedent("\n".join(lines))
            if out and "code" in out[-1]:
                out[-1]["code"] += "\n\n" + code
            else:
                out.append({"code": code})
        else:
            out.append({"text": code_spans(" ".join(" ".join(lines).split()))})
    return out


def stretch_note(lesson_dir: Path, run_dir: str) -> dict | None:
    """The opening of stretch.py's module docstring, for the card in Compare.

    That card used to be one hard-coded paragraph describing lesson 1.1's
    stretch, shown at the end of every lesson. Only a lesson's own stretch.py
    knows what it asks for, so the card is read out of it.

    The docstring is read as: a first paragraph naming the lesson, which the
    card's own heading already says and so is dropped; the paragraphs after it,
    which are the card; and an indented line that runs the file, which ends it.
    Anything past that line is for someone with the file already open. The
    command is built from the lesson's directory rather than copied out of the
    prose, so a path that goes stale in a docstring cannot reach the page.

    Paragraphs come back in the shape app.js's `sentence()` takes - plain
    strings and {"code": ...} spans - so nothing parses markup in the browser.
    """
    path = lesson_dir / "stretch.py"
    if not path.exists():
        return None
    try:
        doc = ast.get_docstring(ast.parse(path.read_text(encoding="utf-8"))) or ""
    except SyntaxError:
        return None

    blocks = [b for b in re.split(r"\n[ \t]*\n", doc.strip()) if b.strip()]
    if blocks and re.match(r"Lesson\s+[\d.]+\b", blocks[0]):
        blocks.pop(0)

    paras: list[str] = []
    for block in blocks:
        if all(line.startswith(" ") for line in block.splitlines()):
            # The indented command. The sentence introducing it - "Run:", "Run
            # it on its own:" - has nothing left to introduce here.
            if paras:
                paras[-1] = re.sub(r"\s*[^.!?]*:$", "", paras[-1]).strip()
                if not paras[-1]:
                    paras.pop()
            break
        text = " ".join(block.split())
        paras.append(re.sub(r"\*(\S[^*]*?)\*", r"\1", text))   # *emphasis* reads plain

    if not paras:
        return None
    return {"blurb": [code_spans(t) for t in paras],
            "command": f"python {run_dir}/stretch.py"}


def code_spans(text: str) -> list:
    """A paragraph split on backticks into plain strings and `code` spans."""
    out: list = []
    for i, chunk in enumerate(re.split(r"`([^`]+)`", text)):
        if chunk:
            out.append({"code": chunk} if i % 2 else chunk)
    return out


def published_videos(answers: bool = False) -> dict[str, dict]:
    """Lesson id, or "home" -> its own video, for every video that is on YouTube.

    Each folder in videos/ says which lesson it belongs to. A video exists in two
    shapes, wide and tall, and each has a YouTube id once it is published and null
    until then. A lesson with neither shows nothing: the page never offers a video
    that is not there.

    A film that goes through the answers names the lesson's film in "answers_for". Those come
    back only when they are asked for, because the page keeps them behind the Compare step.
    """
    out: dict[str, dict] = {}
    for path in sorted((ROOT / "videos").glob("*/video.json")):
        video = json.loads(path.read_text(encoding="utf-8"))
        ids = {shape: vid for shape, vid in video["youtube"].items() if vid}
        for shape, vid in ids.items():
            if shape not in ("wide", "tall") or not re.fullmatch(r"[\w-]{11}", vid):
                sys.exit(f"{path}: {shape}: {vid!r} is not a YouTube video id (11 characters)")
        if not ids or "trailer_for" in video:       # a trailer is for YouTube; the lesson gets the film
            continue
        if ("answers_for" in video) != answers:
            continue
        if video["lesson"] in out:
            sys.exit(f"{path}: lesson {video['lesson']} already has a video")
        film = {**{k: video[k] for k in ("title", "why", "seconds", "parts") if k in video}, "youtube": ids}
        # Its picture travels inside the page, so opening a lesson asks nothing of YouTube.
        poster = path.with_name("poster.webp")
        if poster.exists():
            film["poster"] = "data:image/webp;base64," + base64.b64encode(poster.read_bytes()).decode("ascii")
        out[video["lesson"]] = film
    return out


def check_names(les: dict, folder: Path) -> None:
    """A test note or a part of a film that names an exercise has to name one that exists."""
    known = {e["name"] for e in les.get("exercises", [])}
    page = folder / "exercises.html"
    said = re.findall(r'data-for="([^"]*)"', page.read_text(encoding="utf-8")) if page.exists() else []
    used = {name for names in said for name in names.split()}
    used |= {p["exercise"] for p in les.get("answers", {}).get("parts", [])}
    if used - known:
        sys.exit(f"{les['id']}: no exercise called {sorted(used - known)}")


def out_of_order(curriculum: dict) -> list[str]:
    """Lessons that need an idea no earlier lesson has taught.

    Every lesson lists what it teaches and what it needs. The learner brings arithmetic, simple
    algebra, points on a grid and some programming, and everything else has to come from here.
    """
    problems, taught = [], {}
    for les in (les for p in curriculum["phases"] for les in p["lessons"]):
        problems += [f"{les['id']} needs {idea!r}, and no lesson before it teaches that"
                     for idea in les["needs"] if idea not in taught]
        for idea in les["teaches"]:
            if idea in taught:
                problems.append(f"{idea!r} is taught in {taught[idea]} and again in {les['id']}")
            taught[idea] = les["id"]
    return problems


def unwritten_numbers(curriculum: dict, root: Path = ROOT) -> list[str]:
    """Pages that give the number of a lesson that is not written, and so can still move."""
    lessons = [les for p in curriculum["phases"] for les in p["lessons"]]
    planned = {les["id"] for les in lessons if les["status"] != "available"}
    # "in 2.3 seconds" is a number, so only words that can be about nothing else count.
    said = re.compile(r"(?i)(?:\b(?:lessons?|progress|see)\s+|href=\"#)([1-9]\.\d{1,2}(?:(?:\s*,\s*|\s+(?:and|or|to)\s+)[1-9]\.\d{1,2})*)")
    out = []
    for les in lessons:
        if les["status"] != "available":
            continue
        for path in sorted([*(root / les["dir"]).glob("*.*"), *(root / "site/src/lessons" / les["id"]).glob("*.*")]):
            if path.suffix in (".md", ".html", ".json", ".py"):
                for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
                    named = {x for m in said.finditer(line) for x in re.findall(r"\d\.\d+", m[1])}
                    out += [f"{path.relative_to(root).as_posix()}:{n}: names lesson {x}, which is not written. "
                            "Name its topic" for x in sorted(named & planned)]
    return out


def main() -> int:
    curriculum = json.loads(
        (ROOT / "lessons" / "curriculum.json").read_text(encoding="utf-8")
    )

    problems = out_of_order(curriculum) + unwritten_numbers(curriculum)
    if problems:
        sys.exit("\n".join(problems))

    # Read the disk first: whether a lesson is written is a fact about what
    # exists under site/src/lessons/, not a flag anyone should maintain by hand.
    templates, sections = lesson_templates()

    # The page needs only what it renders; repo-only fields are dropped here and
    # `dir` is added back below, for written lessons only, where Setup names the
    # file you edit.
    trimmed = {
        "phases": [
            {
                "id": p["id"], "number": p["number"], "title": p["title"],
                "subtitle": p["subtitle"], "blurb": p["blurb"], "milestone": p["milestone"],
                "lessons": [
                    {"id": les["id"], "title": les["title"], "summary": les["summary"],
                     "status": les.get("status", "planned"),
                     "written": les["id"] in sections}
                    for les in p["lessons"]
                ],
            }
            for p in curriculum["phases"]
        ]
    }

    videos, answers = published_videos(), published_videos(answers=True)
    if "home" in videos:
        trimmed["video"] = videos.pop("home")

    # Practice lists exercises from every written lesson, so they travel with the
    # curriculum data rather than being restated in the page.
    for phase, raw_phase in zip(trimmed["phases"], curriculum["phases"], strict=True):
        for les, raw in zip(phase["lessons"], raw_phase["lessons"], strict=True):
            if "dir" in raw:
                ex = lesson_exercises(ROOT / raw["dir"])
                if ex:
                    les["exercises"] = ex
            if les["id"] in sections:
                les["dir"] = raw.get("dir", "")
                # Side data a lesson can carry: the ordered viewing list, and one
                # worked solution per exercise. Both optional, both read from disk.
                for key, name in (("watch", "watch.json"), ("solutions", "solutions.json")):
                    side = SRC / "lessons" / les["id"] / name
                    if side.exists():
                        loaded = json.loads(side.read_text(encoding="utf-8"))
                        les[key] = loaded.get(key, loaded)
                if les["id"] in videos:
                    les["video"] = videos[les["id"]]
                if les["id"] in answers:
                    les["answers"] = answers[les["id"]]
                check_names(les, SRC / "lessons" / les["id"])
                # The Compare step closes by pointing at the lesson's own
                # stretch file. No stretch.py, no card.
                if les["dir"]:
                    note = stretch_note(ROOT / les["dir"], les["dir"])
                    if note:
                        les["stretch"] = note
                heads = section_headings(SRC / "lessons" / les["id"], sections[les["id"]])
                if heads:
                    les["headings"] = heads

    trimmed["sections"] = sections
    total = sum(len(p["lessons"]) for p in trimmed["phases"])
    known = {les["id"] for p in trimmed["phases"] for les in p["lessons"]}

    # Every lesson marked available must have content, or the page shows a
    # "ready" badge over a placeholder.
    advertised = {
        les["id"] for p in trimmed["phases"] for les in p["lessons"]
        if les["status"] == "available"
    }
    missing = advertised - set(sections)
    if missing:
        sys.exit(f"lessons marked available with no content: {sorted(missing)}")

    unplaced = (set(videos) | set(answers)) - set(sections)
    if unplaced:
        sys.exit(f"videos for lessons with no content: {sorted(unplaced)}")

    orphans = set(sections) - known
    if orphans:
        sys.exit(f"content for lessons not in curriculum.json: {sorted(orphans)}")

    parts = [
        BANNER,
        read("head.html"),
        "<style>\n" + read("styles.css") + "\n</style>",
        read("shell.html"),
        '<script type="application/json" id="curriculum-data">',
        json.dumps(trimmed, ensure_ascii=False, separators=(",", ":")),
        "</script>",
        templates,
        "<script>\n" + read("widgets.js") + "\n</script>",
        "<script>\n" + read("app.js") + "\n</script>",
    ]

    OUT.write_text("\n\n".join(parts) + "\n", encoding="utf-8", newline="\n")

    reading = json.loads((ROOT / "lessons" / "reading-list.json").read_text(encoding="utf-8"))["items"]
    write_documents(ROOT, curriculum, reading)

    print(f"built {OUT.relative_to(ROOT)}")
    print(f"  {total} lessons, {len(sections)} with content")
    for lid, names in sections.items():
        print(f"    {lid}: {', '.join(names)}")
    print(f"  {OUT.stat().st_size / 1024:.0f} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
