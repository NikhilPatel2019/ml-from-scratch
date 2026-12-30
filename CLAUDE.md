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
  curriculum.json          the single source of truth: 5 phases, 58 lessons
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
src/mlfs/                  the `progress` command and its test harness
videos/                    the films, drawn in code; see videos/README.md
```

## Commands

```bash
pip install -e ".[dev]"      # once
progress                     # every lesson, at a glance
progress 1.1                 # one lesson, exercise by exercise
progress 1.1 --json > site/progress.json   # feed real results to the site
pytest lessons               # the same tests, raw
python site/build.py         # rebuild site/index.html after editing site/src/
ruff check .                 # lint
```

`site/index.html`, `ROADMAP.md` and the lesson table in each phase's `README.md` are
generated and committed. CI fails if one does not match a fresh build, so **run
`python site/build.py` after any change under `site/src/`, to `curriculum.json` or to
`reading-list.json`**, and commit the result in the same commit.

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
  learner has no maths background and is not stupid; write for that.

## Adding a lesson

1. Set the lesson's `status` to `available` in `lessons/curriculum.json`.
2. Create `lessons/<phase>/<nn-slug>/` with `README.md`, `exercises.py`,
   `test_exercises.py`, `watch.md`, `notes.md`.
3. Create `site/src/lessons/<id>/` with `brief.html`, `lesson.html`,
   `exercises.html`, `walkthrough.html`, `closeout.html`, `resources.html`, plus
   optional `watch.json`. Implement and Compare are the same list, with one row for each
   function. A row on Implement is the function's docstring, so nothing is copied, and
   under it the lines of `exercises.html` that name it: `<li data-for="dot_loop">` in a
   `<ul hidden>`. `<p data-lead>` is the introduction above the list, and each `<h2>`
   becomes something to open below it. In `walkthrough.html` a heading starts with the
   number of its function, `<h2>3 — the angle</h2>`, or of two, `4 and 5 — projection`,
   and the text under it goes into that row on Compare, or into the second of the two.
   It adds to `solutions.json` and never says the same thing again. Maths goes in
   `<tex>…</tex>`, or `<tex block>…</tex>` for a line of its own; `site/formulas.py`
   lists the signs it knows, and the build stops at one it does not. `lesson.html`
   stands on its own: it starts at the first idea, and never sends anyone to the
   film. Divide it with `<div class="part">Name</div>` before the `<h2>` that opens
   each part: the page shows one part at a time and numbers them itself, and
   `<a href="#1.2/3">Part 3</a>` is a link to one (`#1.2/implement` and
   `#1.2/compare` are the other two steps). The left menu, the bar over the
   lesson and the Back button all follow the three steps, and the parts belong to Read. Practice is an `<ol class="practice">`, where each `<li>` carries its
   `data-answer` (and `data-choices`), a `<p data-if="…">` for each mistake worth
   answering, and the working in `<details>`; `practice()` in `widgets.js` says
   how. Use other numbers than the exercises do. A right answer is never recorded
   as an exercise passing.
   `solutions.json` comes later — see below.
4. `python site/build.py` — it will refuse if a lesson is advertised without
   content, and it derives everything else.

### Before a lesson ships

Every item here has already gone wrong once in this repository.

- **Test the tests against the file the learner gets.** Write a reference
  solution outside the repository, splice it into the shipped `exercises.py`
  with every docstring intact, and run the suite against that. A stripped-down
  reference hides exactly the bugs that matter: in 1.2 a docstring saying "no
  numpy" failed its own no-numpy check, and in 1.3 a test expected 5.0 where
  the docstring's own example gave √18.
- **Source checks go through `body()`.** Never search raw `inspect.getsource`
  for a banned word — the docstring that states the rule contains it. Copy
  `body()` from `lessons/01-foundations/03-matrices/test_exercises.py`.
- **Run every claim about library behaviour before writing it down.** "norm
  rescales to avoid overflow" and "np.array accepts ragged lists" both
  shipped, and both were false on the installed numpy. The same goes for any
  error message or printed value you quote.
- **Shape and type are part of the answer.** Assert output shapes. Wherever a
  transposed or mis-broadcast result would coincide with the right one on a
  square input, test a non-square input first. Check `isinstance(x, bool)`
  before `x is True`, so an `np.True_` gets a message instead of a bare
  assertion failure.
- **Work every formula with small numbers.** The learner has no maths
  background. A formula in `README.md` or `lesson.html` arrives with a worked
  example in concrete values, and a docstring is a specification, not a riddle.
- **Derive, never assemble.** Prose may build a formula up step by step, but no
  line in `README.md`, `lesson.html` or a docstring may map one-to-one onto a
  stub's body. That is a cheat sheet. Finished formulas belong behind the gate,
  in `solutions.json`.
- **`stretch.py`'s docstring is read by the site.** The card closing the
  Compare step is built from it: `build.py` drops the opening paragraph that
  names the lesson, keeps the paragraphs after it, and stops at the indented
  line that runs the file. So write that opening as prose someone reads on a
  page, and put anything only useful with the file already open below the run
  command. A lesson with no `stretch.py` gets no card. This one shipped wrong:
  a single hard-coded paragraph about 1.1's stretch appeared under every
  lesson, including two whose stretch asks for something else entirely.
- **`_demo()` checks before it runs.** It calls each function it needs, catches
  only `NotImplementedError`, and prints what is left to write plus
  `progress <id>`, instead of a traceback from three frames down.

### After the learner finishes

Write `solutions.json` once the learner's exercises pass, not before — its
`why` and `trap` are better for having real attempts to discuss. Each entry has
`n`, `name`, `headline`, `mechanism`, `code`, `why` and `trap`. Verify every
`code` the way you verify a reference solution, and run every claim in the
prose.

A diagram for a solution goes in `walkthrough.html` under that exercise's
heading, as `<figure class="diagram" data-solution="n">`. `app.js` moves it
into row *n* on Compare, so it is seen only once the gate opens. A film of the answers
is offered there too, and each row plays its own part of it: the parts come from
`exercise` in the film's `script.js`, by way of `render.mjs`. Every lesson shares one page, so SVG ids — arrow markers
especially — must be unique across all of them.
