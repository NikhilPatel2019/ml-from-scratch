"""The two documents that repeat the curriculum: the table on each phase's page, and ROADMAP.md.

Both are written from lessons/curriculum.json and lessons/reading-list.json by site/build.py,
so a lesson that becomes ready is ready everywhere. Edit those two files, not the documents.
"""

from __future__ import annotations

import re
from pathlib import Path

GENERATED = "<!-- Written by site/build.py. Edit lessons/{source} instead. -->"
KINDS = {
    "video": "To watch", "book": "Books", "article": "Articles and blogs",
    "interactive": "Interactive", "repo": "Code to read", "course": "Courses",
}


def phase_table(phase: dict) -> str:
    rows = ["| | Lesson | What it covers | |", "|---:|---|---|---|"]
    for les in phase["lessons"]:
        ready = les["status"] == "available"
        title = f"**[{les['title']}]({Path(les['dir']).name}/)**" if ready else les["title"]
        rows.append(f"| `{les['id']}` | {title} | {les['summary']} | {'ready' if ready else 'planned'} |")
    return "\n".join(rows)


def roadmap(curriculum: dict, reading: list[dict]) -> str:
    phases = curriculum["phases"]
    lessons = [les for p in phases for les in p["lessons"]]
    ready = sum(les["status"] == "available" for les in lessons)
    out = [
        "# Roadmap",
        GENERATED.format(source="curriculum.json and lessons/reading-list.json"),
        f"{len(lessons)} lessons in {len(phases)} phases. {ready} are ready, and the rest are written in order. "
        "Each lesson assumes the ones before it and nothing else.",
    ]
    for p in phases:
        out += [f"## Phase {p['number']}: [{p['title']}]({p['dir']})", p["blurb"], phase_list(p),
                f"**By the end:** {p['milestone']}"]
    out += ["## Reading and watching",
            "Companions, not the curriculum. A second explanation in another voice helps most on the day "
            "you meet the topic. Each lesson's `watch.md` says which of these to use, and when."]
    for kind in dict.fromkeys(r["kind"] for r in reading):
        out += [f"### {KINDS.get(kind, kind.capitalize())}",
                "\n".join(resource(r) for r in reading if r["kind"] == kind)]
    return "\n\n".join(out) + "\n"


def phase_list(phase: dict) -> str:
    return "\n".join(f"- **{les['id']} {les['title']}.** {les['summary']}" for les in phase["lessons"])


def resource(r: dict) -> str:
    title = f"[{r['title']}]({r['url']})" if r.get("url") else r["title"]
    by = r.get("by", "")
    credited = not by or any(name in r["title"] for name in re.findall(r"\w+", by))
    return f"- {title}{'' if credited else f', {by}'}. {r['note']}"


def write_documents(root: Path, curriculum: dict, reading: list[dict]) -> None:
    for phase in curriculum["phases"]:
        page = root / phase["dir"] / "README.md"
        text = page.read_text(encoding="utf-8")
        new, found = re.subn(r"(?<=## Lessons\n\n).*?(?=\n\n---)", lambda _, p=phase: phase_table(p), text,
                             count=1, flags=re.S)
        if not found:
            raise SystemExit(f"{page.relative_to(root)}: no lesson table under '## Lessons'")
        save(page, new)
    save(root / "ROADMAP.md", roadmap(curriculum, reading))


def save(path: Path, text: str) -> None:
    """Only when it changed, so a build leaves the files it agrees with alone."""
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        path.write_text(text, encoding="utf-8", newline="\n")
