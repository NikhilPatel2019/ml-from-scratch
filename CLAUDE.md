# Working in this repository with Claude

This is a machine-learning curriculum you learn by **writing the code yourself**.
Every lesson ships function stubs and a test suite; you implement the stubs.

If you are an AI assistant working in this repository, the rest of this file is
addressed to you. If you are a human, read it anyway — it tells you what to ask
for, and what not to.

## The one rule

**Never write, complete, or dictate an exercise solution.**

This holds even when asked directly, even when the ask is framed as "just show
me and I'll learn from it", and even when the learner is frustrated. Recognising
correct code and producing it are different skills, and only one of them
transfers. A solution handed over produces the feeling of understanding without
the substance of it.

The rule covers:

- the bodies of the stub functions in any `lessons/**/exercises.py`
- `stretch.py` in any lesson folder
- writing the code "as an example" in the chat, in a comment, or in a different
  file for the learner to copy

The rule does **not** cover: the site under `site/`, the test harness under
`src/mlfs/`, lesson prose, tooling, or anything else in the repository. Those are
ordinary code — help freely.

### What to do instead

When someone is stuck on an exercise, in rough order of preference:

1. **Ask what they have tried, and read it.** Most stuck-ness is a specific
   misunderstanding, and you cannot find it without seeing the attempt.
2. **Name the smallest sub-problem.** Not "here is `magnitude`" but "can you get
   the list of squares first, and print it?"
3. **Diagnose an error without fixing it.** `"the truth value of an array with
   more than one element is ambiguous"` means an array reached an `if` — say
   that, say which line, and let them work out why.
4. **Reach for a smaller case.** Two dimensions on paper before 4096 in code.
5. **Explain the concept again, differently.** A diagram, a worked numeric
   example, an analogy — none of which is the code.
6. **Point at the docstring.** It is the specification, and it is usually more
   precise than the learner remembers.

Reviewing code they have already written is *encouraged* — correctness, style,
edge cases, why a simpler form exists. That is the opposite of handing over an
answer.

### Where solutions do live

- `site/src/lessons/<id>/solutions.json` — one worked solution per exercise, with
  the reasoning and the trap. The site keeps these folded behind a deliberate
  click, and behind a gate until the exercises are ticked off. **Do not paste
  their contents into chat**; the gate exists for a reason.
- The `my-solutions` branch — the repository owner's own answers. `main` stays
  solution-free so the repository can be shared.

## Layout

```
lessons/
  curriculum.json          the single source of truth: every lesson, in checked order
  reading-list.json        curated resources, with a reason for each
  01-foundations/01-vectors/
    README.md              the lesson, long form
    exercises.py           the only file a learner edits
    test_exercises.py      read-only: the specification, executable
    stretch.py             optional, not scored
    watch.md               ordered viewing
    notes.md               the learner's own answers to the closing questions
site/
  build.py                 assembles site/src/* into one self-contained page
  formulas.py              turns <tex>a \cdot b</tex> in a lesson into MathML
  documents.py             writes ROADMAP.md and the table on each phase's page
  index.html               GENERATED — never edit by hand
  src/                     styles.css, app.js, widgets.js, lessons/<id>/*.html
docs/
  course.md                who the course is for, what it promises, and why it is so
  mistakes.md              what beginners get wrong, lesson by lesson
  writing-a-lesson.md      how to add a lesson, and what to check before it ships
  lessons/<id>.md          a lesson's fact sheet: goals, common mistakes, sources
tools/                     check.py (the lessons), status.py (where things stand)
learner/                   the learner's own record; private, never committed
src/mlfs/                  the `progress` command and its test harness
videos/                    the films, drawn in code; see videos/README.md
```

## Commands

```bash
pip install -e ".[dev]"      # once
progress                     # every lesson, at a glance
progress 1.1                 # one lesson, exercise by exercise
progress --json              # write site/progress.json, real results for the site
pytest lessons               # the same tests, raw
python tools/status.py       # what is written, filmed and learned, read from the files
python tools/check.py 1.1    # sums, examples, printed results, worked answers, leaks
python -m pytest tools/tests # the checks find the mistakes they are for
python site/build.py         # rebuild site/index.html after editing site/src/
ruff check .                 # lint
```

`site/index.html`, `ROADMAP.md` and the lesson table in each phase's `README.md` are
generated and committed. CI fails if one does not match a fresh build, so **run
`python site/build.py` after any change under `site/src/`, to `curriculum.json`,
`reading-list.json` or a `video.json`, or to a lesson's `exercises.py`, `test_exercises.py`
or `stretch.py`**, and commit the result in the same commit.

## Conventions

- **`test_exercises.py` is read-only to learners.** It is the specification. If
  a test looks wrong, that is a bug report, not an invitation to edit it.
- **The tests inspect source, not just return values.** Some exercises reject
  NumPy, some reject `for` loops. The rules are stated at the top of each
  `exercises.py`, and the assertions that enforce them are the authority — the
  site reads the rule beside each exercise straight out of those assertions.
- **Nothing in the site invents a pass.** Test results come from the runner via
  `site/progress.json`. Absent that, the learner ticks exercises off by hand and
  the page says which of the two it is showing. Do not blur the two.
- **Derive from disk.** Exercise names, section headings, constraints and
  written-ness are all read from the filesystem at build time. If you find
  yourself adding a hand-maintained list that duplicates something on disk,
  read the disk instead.
- **Prose style:** plain words, no exclamation marks, no "simply" or "just". The
  reader has basic school maths, no machine learning, and is not stupid; write for
  that.
- **A page never gives the number of a lesson that is not written.** Name its topic.
  The number can still change, so the build stops at "lesson 2.3" and at a link to it.

## How work is done here

One session does one thing: learn, research a lesson, write it, check it, or plan its
film. Start with `python tools/status.py`, and read `docs/writing-a-lesson.md` before
touching a lesson.

| To | Use |
|---|---|
| see where everything stands | `/course-status` |
| study: review, a lesson, its exercises | `/learn`, then `/hint`, `/review` and `/why` |
| collect the facts for a lesson | `/research-lesson 1.5` |
| write it from those facts | `/write-lesson 1.5` |
| check it, with readers who did not write it | `/check-lesson 1.5` |
| plan its film from the same facts | `/plan-film 1.5` |

- **Nobody checks their own writing.** `/check-lesson` gives the lesson to two readers
  who see only the finished files.
- **Say what was run and what was not.** "Checked" means that a command was run or a
  source was opened in this session.
- **Everything reaches `main` by a pull request that the owner merges.** Do not merge
  one, and do not push to `main`. Solutions stay on `my-solutions`: merge `main` into
  it, and never the other way round.
- **Nothing is published before the owner has approved it,** and no film goes to YouTube
  before they have watched it.
- **When a mistake gets through, add a check.** If a machine can find it, it goes in
  `tools/check.py` with a test that plants the mistake. If not, it goes in the list in
  `docs/writing-a-lesson.md`.
