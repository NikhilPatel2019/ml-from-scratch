"""Where the course stands: what is written, what is filmed, and how far the learner has got.

    python tools/status.py

Nothing here is kept by hand. What is written is read from the files, what is published from each
film's video.json, and what is learned by running the tests against the learner's own branch.
"""

from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "src")]

from mlfs.harness import PASS, TODO, run_lesson  # noqa: E402

LEARNER = "my-solutions"
CAN_RUN = importlib.util.find_spec("numpy") is not None


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout


def learner_folder() -> Path | None:
    """Where the answers are: the checkout of the learner's branch, or this copy if it has no such branch.

    Only the author has that branch. Somebody who cloned the course works in the copy itself.
    """
    for block in git("worktree", "list", "--porcelain").split("\n\n"):
        fields = dict(line.partition(" ")[::2] for line in block.splitlines())
        if fields.get("branch") == f"refs/heads/{LEARNER}":
            folder = Path(fields["worktree"])
            return folder if folder.exists() else None
    return None if is_author() else ROOT


def is_author() -> bool:
    return bool(git("branch", "--list", LEARNER).strip())


def films() -> dict[str, list[tuple[str, bool]]]:
    """Lesson id -> its films, and whether each one is on YouTube."""
    out: dict[str, list[tuple[str, bool]]] = {}
    for path in sorted((ROOT / "videos").glob("*/video.json")):
        film = json.loads(path.read_text(encoding="utf-8"))
        if "trailer_for" not in film:
            out.setdefault(film["lesson"], []).append((path.parent.name, any(film["youtube"].values())))
    return out


def learned(folder: Path | None, les: dict) -> str:
    if folder is None or not CAN_RUN:
        return "?"
    if not (folder / les["dir"]).is_dir():
        return "not there yet"
    got = [r.status for r in run_lesson(folder / les["dir"])]
    if not got or all(s == TODO for s in got):
        return "not started"
    return "done" if all(s == PASS for s in got) else f"{got.count(PASS)} of {len(got)}"


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    phases = json.loads((ROOT / "lessons/curriculum.json").read_text(encoding="utf-8"))["phases"]
    all_lessons = [les for p in phases for les in p["lessons"]]
    written = [les for les in all_lessons if les["status"] == "available"]
    folder, film = learner_folder(), films()

    print(f"{len(written)} of {len(all_lessons)} lessons are written.\n")
    print(f"{'':6}{'Lesson':36}{'Answers':10}{'Film':14}{'Learner'}")
    todo, upcoming = [], None
    for les in written:
        has_answers = (ROOT / "site/src/lessons" / les["id"] / "solutions.json").exists()
        mine = film.get(les["id"], [])
        state = "none" if not mine else "on YouTube" if any(up for _, up in mine) else "not public"
        how = learned(folder, les)
        print(f"{les['id']:6}{les['title'][:34]:36}{'written' if has_answers else 'none':10}{state:14}{how}")
        if how != "done" and upcoming is None:
            upcoming = f"{les['id']}, {les['title']} ({how})"
        if how == "done" and not has_answers:
            todo.append(f"{les['id']}: the learner has finished, so its worked answers can be written")
        if state != "on YouTube":
            todo.append(f"{les['id']}: {'a film is made and waits for approval' if mine else 'no film yet'}")
    if not CAN_RUN:
        print("\nThis Python has no NumPy, so the exercises cannot run and the last column is unknown."
              "\nActivate the environment first: see part 1 of docs/learning-guide.md.")
    elif folder is None:
        print(f"\nNo checkout here has the branch {LEARNER}, so the last column is unknown.")
    else:
        print(f"\nThe learner's answers are in {folder}")
        print(f"Next for the learner: {upcoming or 'nothing, every written lesson is done'}")
    if not is_author():
        return 0

    planned = next((les for les in all_lessons if les["status"] != "available"), None)
    print("\nOpen, for the author:")
    for line in todo:
        print(f"  {line}")
    if planned:
        print(f"  {planned['id']}: {planned['title']} is the next lesson to write")
    for name, where in (("changes that are not committed", git("status", "--porcelain")),
                        ("commits that are not on GitHub", git("log", "--oneline", "@{u}.."))):
        if where.strip():
            print(f"  {len(where.strip().splitlines())} {name}, on {git('branch', '--show-current').strip()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
