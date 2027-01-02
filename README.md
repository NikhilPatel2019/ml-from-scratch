# ML From Scratch

A free machine learning curriculum for anyone with basic maths and no machine learning experience. It starts with a straight line that learns from six points, and ends with a GPT you wrote yourself.

**5 of 67 lessons are ready**, all in the first phase. The others are written in order, and the [roadmap](ROADMAP.md) shows which.

[![CI](https://github.com/NikhilPatel2019/ml-from-scratch/actions/workflows/ci.yml/badge.svg)](https://github.com/NikhilPatel2019/ml-from-scratch/actions/workflows/ci.yml)
![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-3776AB?logo=python&logoColor=white)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-green)](LICENSE)

**[Read the lessons](https://nikhilpatel2019.github.io/ml-from-scratch/)** · **[How to take the course](docs/learning-guide.md)** · **[Watch the films](https://www.youtube.com/@mlfromscratch)** · **[See the roadmap](ROADMAP.md)**

## How it works

You build everything once by hand, and then learn the library that does it for you. Each lesson has three steps:

| Step | What you do | Where |
|---|---|---|
| **1. Read** | Learn one idea, with pictures and worked numbers | the website |
| **2. Implement** | Write about seven small functions until their tests pass | `exercises.py`, in your own editor |
| **3. Compare** | Check your reasoning against ours, and explain the idea in your own words | the website, once your exercises are done |

The tests check how you solved an exercise as well as the answer. Some do not allow NumPy, so that you build the idea yourself. Others do not allow loops, so that you learn to work with whole arrays.

You need basic school maths: negative numbers, fractions, simple algebra, and points on a grid. Everything past that is taught here. For the exercises you also need to have programmed a little, in any language. Lesson 1.0 shows the Python.

## Quick start

You need Python 3.11 or later and Git.

```bash
git clone https://github.com/NikhilPatel2019/ml-from-scratch.git
cd ml-from-scratch
python -m venv .venv        # python3 on macOS and Linux
```

Activate the environment, with `.venv\Scripts\activate` on Windows or `source .venv/bin/activate` on macOS and Linux. Then install the tools, make a branch for your answers, and run the first lesson's tests:

```bash
pip install -e ".[dev]"
git switch -c my-answers
progress 1.0
```

Every test says `TODO`, because you have not written anything yet. Read [the first lesson](lessons/01-foundations/00-fit-a-line/README.md), open `lessons/01-foundations/00-fit-a-line/exercises.py`, write the first function, and run `progress 1.0` again. On its own, `progress` shows every lesson and what to do next.

The [learning guide](docs/learning-guide.md) goes through a whole lesson step by step, and says what to do when something goes wrong.

## Learn with a tutor

You can take the course alone, or with a tutor that comes with the repository. It runs in [Claude Code](https://code.claude.com/docs/en/overview), in the folder you cloned. With the environment active, run `claude`, and when it has started, type `/learn`.

In each session the tutor asks review questions from earlier lessons, teaches one part with small numbers, and helps while you write the exercises. Between sessions it remembers what was hard for you, in a file on your computer that does not go to GitHub.

| Command | What you get |
|---|---|
| `/learn` | A study session, from where you are now |
| `/hint` | The smallest next step on an exercise |
| `/why` | An idea explained from the beginning |
| `/review` | A review of code you have written |
| `/course-status` | Where you are, and what comes next |

**The tutor does not write the exercises for you.** Reading a finished solution feels like understanding it, and a week later you cannot write it. So [`CLAUDE.md`](CLAUDE.md) tells it not to, and a small script refuses the usual edits that would fill one in. No script catches everything, so please do not ask it to.

The tutor is optional: the lessons, exercises and tests work without it. Claude Code is a separate product with its own account and price, and what the tutor reads, your code and its notes included, is sent to the service behind it. With another assistant, ask it to read `CLAUDE.md` first: the rule is there in plain text, and the commands are not.

## The curriculum

| Phase | Lessons | By the end, you have |
|---|---:|---|
| 1. [Foundations](lessons/01-foundations) | 16 | Found the lowest point of a function you have never seen, from scratch |
| 2. [Classical Machine Learning](lessons/02-classical-ml) | 15 | Taken a messy CSV to a model you can defend |
| 3. [Deep Learning](lessons/03-deep-learning) | 14 | Trained a network on an autograd engine you wrote |
| 4. [Transformers and LLMs](lessons/04-transformers) | 16 | Written a working GPT, line by line |
| 5. [Production and Specialisation](lessons/05-production) | 6 | Deployed and monitored a model |

Each phase's page lists its lessons.

## What is in the repository

```
lessons/                    the curriculum
  curriculum.json           every phase and lesson, in one file
  01-foundations/
    00-fit-a-line/
      README.md             the lesson in full
      exercises.py          the functions you write
      test_exercises.py     the tests
      stretch.py            one step further, optional
      watch.md              what to watch and read, and when
      notes.md              questions to answer in your own words
docs/                       the learning guide, and how the course is made
site/                       the website, built into one page by build.py
src/mlfs/                   the progress command
tools/                      the checks that every lesson has to pass
videos/                     the films, drawn in code
.claude/                    the tutor: its commands, and the guard on the exercises
```

## Contributing

Corrections and clearer explanations are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, and do not send solutions to the exercises.

## Licence

[MIT](LICENSE)
