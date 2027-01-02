# Contributing

This repository exists to teach. A change is good when it helps someone understand an idea, or write the code themselves.

## What helps

- **Corrections.** Wrong maths, wrong code, or a claim that is out of date. These matter most.
- **Clearer explanations.** If you had to read a paragraph three times, rewrite it.
- **Better tests.** A test that catches a mistake the others miss.
- **Broken links**, and anything that does not work on macOS or Linux.

Please open an issue before you write a new lesson or change the order of the lessons. Each lesson assumes the ones before it and nothing else.

## What to leave out

- **Solutions in `lessons/`.** `exercises.py` and `stretch.py` are published empty and stay that way. Our answers are in `site/src/lessons/<id>/solutions.json`, and the website shows them only after the reader's own exercises are done.
- **Shorter versions that use a library.** In the first phases we use the library after building the thing by hand.

## Set up and check

```bash
pip install -e ".[dev]"
python site/build.py        # after any change to a source in the table below
python tools/check.py       # sums, examples, printed results and worked answers
python -m pytest tools/tests
ruff check .
progress                    # the dashboard still runs
```

`tools/check.py` works out every sum it can read in a lesson, runs the examples in the docstrings, and puts each worked answer through the lesson's own tests. It cannot tell whether an explanation is clear. That still needs a person.

`pytest` fails on a fresh copy, because the exercises are not written yet. The automatic checks look at everything around them instead: that the code compiles, that every lesson has its files, and that the built files match their source.

### Files that are built

Never edit these by hand. Change the source, run `python site/build.py`, and commit both together.

| Built file | Its source |
|---|---|
| `site/index.html` | `site/src/`, `lessons/curriculum.json`, `videos/*/video.json`, and each lesson's `exercises.py`, `stretch.py` and tests |
| `ROADMAP.md` | `lessons/curriculum.json` and `lessons/reading-list.json` |
| The table in `lessons/<phase>/README.md` | `lessons/curriculum.json` |

## Style

**Writing.** Write for someone who has not met the word you are about to use. Give an example with small numbers for every formula. Use plain words and short sentences.

**Code.** The standard library and NumPy in phase 1. Put type hints on every function. In an exercise, the docstring is the full description of what to write.

**Tests.** Each test is a function called `test_…`, and the first line of its docstring is the name that `progress` shows. When a test fails, its message says what was expected.

## A page on the website

Each lesson is a folder in `site/src/lessons/<id>/`:

| File | Where it appears |
|---|---|
| `brief.html` | The top of the lesson |
| `lesson.html` | Step 1, Read, divided into parts |
| `exercises.html` | Step 2, Implement: the introduction, and what the tests check for each function |
| `solutions.json`, `walkthrough.html` | Step 3, Compare: our answer to each function, and more about it |
| `closeout.html` | The end of step 3: questions to answer in your own words |
| `watch.json`, `resources.html` | What to watch and read |

The list of functions, their descriptions and their rules come from `exercises.py` and its tests, so there is nothing to copy. [The lesson checklist](docs/writing-a-lesson.md) has the details, and the mistakes to look for before a lesson is published.

To add something the reader can move, put `<div data-widget="name"></div>` in the lesson and add a builder to `BUILDERS` in `site/src/widgets.js`. It should show something that words cannot.

The films are described in [`videos/README.md`](videos/README.md).
