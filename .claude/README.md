# `.claude/` — how AI help is configured here

These files are checked in on purpose. They make an AI assistant behave as a
mentor in this repository rather than as a solution vending machine, and they do
it the same way for everyone who clones it. How a learner uses them is in
[the learning guide](../docs/learning-guide.md).

| File | What it does |
|---|---|
| `../CLAUDE.md` | Loaded automatically. Carries the one rule — never write an exercise solution — and the repository's layout, commands and conventions. |
| `settings.json` | Allows the safe commands you run constantly without a prompt each time, and denies edits to `site/index.html`, which is generated. |
| `hooks/guard_exercises.py` | Runs before every edit to an `exercises.py` or `stretch.py`, and refuses one that fills in a stub or changes code the learner wrote. |
| `skills/` | One for each kind of work: `/course-status`, `/learn`, `/research-lesson`, `/write-lesson`, `/check-lesson`, `/plan-film`. The last four run only when you type them. |
| `agents/` | The two readers that `/check-lesson` starts: one reads as a beginner, one tries to prove the lesson wrong. |
| `commands/hint.md` | `/hint` — the smallest next step on an exercise, never the answer. |
| `commands/review.md` | `/review` — review what you already wrote, without rewriting it. |
| `commands/why.md` | `/why` — explain an idea from first principles, for someone with basic school maths. |

## Why there is no deny rule on the exercise files

There used to be. `settings.json` denied edits to `exercises.py`, `stretch.py`
and `test_exercises.py`, on the theory that prose is a request and a deny rule
is a wall.

It was removed, for two reasons that are worth writing down.

**It blocked the wrong people.** Writing a new lesson means writing a stub file
and a test file. Both are denied by that rule, and it cannot tell authoring from
solving — a file full of `raise NotImplementedError` is not an answer to
anything. Every new lesson hit the wall.

**And it was not a wall.** It blocked `Write` and it blocked `cp`, but a Python
one-liner that opens the file and writes to it went straight through. So the
rule stopped the direct route and not the indirect one, which is the wrong way
round: it inconvenienced honest work while stopping nothing determined. A
control that only looks like protection is worse than none, because you rely on
it.

There is also a mechanical trap here. Permission rules are evaluated
**deny, then ask, then allow**, across every settings file — so a deny in
`settings.json` cannot be relaxed by an allow in `settings.local.json`. A deny
rule carries no exceptions. If you add one, it is absolute.

## What holds the line now

`CLAUDE.md`, and a hook that supports it. `hooks/guard_exercises.py` sees the actual edit, so it
can do what a path rule cannot:

| The edit | What happens |
|---|---|
| A stub gets a body, or part of one | refused |
| A file the learner has written in is changed, apart from its docstrings | refused |
| Anything new appears beside the exercises of a published lesson | refused |
| The tests of a published lesson are changed | you are asked |
| A docstring is corrected | allowed |
| A new lesson arrives with every exercise a stub | allowed |
| A new lesson arrives with an answer in it | refused |

It does not see shell commands, so the one-liner above would still get through. Nor can it see an
answer written in a comment, in a docstring or in some other file. It needs `python` on the path: if
it cannot run, every edit is refused (`onFailure`, from Claude Code 2.1.295), so start from a shell
where the project's environment is active. `CLAUDE.md` is still the rule. The hook is
there for the ordinary slip, and it says why it refused, so the assistant gives a hint instead.

`tools/check.py` is the second line: it fails if an answer is published in an exercise file on
`main`, whoever wrote it and however it got there.

## If you use a different assistant

The content that matters is `CLAUDE.md` at the repository root, and it is plain
Markdown. Point whatever you use at it. The three commands are short prompts;
they will read as instructions to anything that can follow instructions.
