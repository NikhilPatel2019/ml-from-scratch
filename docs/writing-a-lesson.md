# Writing a lesson

The steps, and the mistakes to look for before a lesson is published. The skills `research-lesson`,
`write-lesson` and `check-lesson` follow this file.

## Before the first line

A lesson starts from `docs/lessons/<id>.md`, its fact sheet: what the learner will be able to do, the
mistakes beginners make, and where each claim comes from. The page, the exercises and the film are
each written from that sheet, on their own. The page is never the film written down, and the film
never reads out the page. What they share is the facts, so a correction to a fact is made in the
sheet first and then in each place that uses it.

`lessons/curriculum.json` has the lesson's goals, what it teaches and what it needs. Use nothing that
is not in `needs` or earlier in the course. If the lesson turns out to need more, change the
curriculum and say so, because the build checks the order.

## The steps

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
5. `python tools/check.py <id> --answers <file outside the repository>`. It does the parts of the
   list below that a machine can do: the worked answers, the sums, the docstring examples, the
   printed results, and answers that leaked into a page.

## Before a lesson ships

Every item here has already gone wrong once in this repository.

- **Test the tests against the file the learner gets.** Write a reference
  solution outside the repository, splice it into the shipped `exercises.py`
  with every docstring intact, and run the suite against that. A stripped-down
  reference hides exactly the bugs that matter: in 1.2 a docstring saying "no
  numpy" failed its own no-numpy check, and in 1.3 a test expected 5.0 where
  the docstring's own example gave √18.
- **Source checks go through `body()`.** Never search raw `inspect.getsource`
  for a banned word — the docstring that states the rule contains it. Copy
  `body()` from `lessons/01-foundations/00-fit-a-line/test_exercises.py`. It also
  looks at the helpers and imports that an exercise uses, so `from numpy import
  mean` at the top of the file is found.
- **Choose numbers that tell two mistakes apart.** In 1.0 the first tests used
  whole numbers only, no x twice, no search that went below zero, and one step
  size in one direction. About 50 of 174 wrong answers passed them. For each
  exercise have a fraction, a repeated value, a negative number, and a case from
  each side, and check that no two likely mistakes give the same result.
- **Call every exercise through one helper.** `call()` in 1.0 hands over a copy of
  the lists, says so when an exercise changes them, and stops a loop that never
  ends. Without it, an `errors` that overwrote its input passed its own test, and
  the right code in the four exercises after it was marked wrong.
- **Run every claim about library behaviour before writing it down.** "norm
  rescales to avoid overflow" and "np.array accepts ragged lists" both
  shipped, and both were false on the installed numpy. The same goes for any
  error message or printed value you quote.
- **Shape and type are part of the answer.** Assert output shapes. Wherever a
  transposed or mis-broadcast result would coincide with the right one on a
  square input, test a non-square input first. Check `isinstance(x, bool)`
  before `x is True`, so an `np.True_` gets a message instead of a bare
  assertion failure.
- **Work every formula with small numbers.** The learner has basic
  school maths and no more. A formula in `README.md` or `lesson.html` arrives with a worked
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
- **Write failure messages that teach.** A test says what it expected, what it got, and which idea that
  points to. It never says what to write.
- **Keep every promise in the text.** "The two tools" has to name two, and "the rule, and then the
  reason" has to give the reason. Lesson 1.3 shipped with both, and two readers stopped at both.
- **Look for the first use of each word and sign,** in the page and in the docstrings. In 1.3, `@`,
  "matmul", "reduction" and "rank" were all used before anyone had said what they mean.
- **Read the rules at the top of `exercises.py` against the tests.** They said that exercise 7 may not
  loop, and its own docstring asked for a comprehension.

## After the learner finishes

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
