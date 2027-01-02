# ML From Scratch

A free machine learning curriculum for anyone with basic maths and no machine learning experience. It starts with a straight line that learns from six points, and ends with a GPT you wrote yourself.

[![CI](https://github.com/NikhilPatel2019/ml-from-scratch/actions/workflows/ci.yml/badge.svg)](https://github.com/NikhilPatel2019/ml-from-scratch/actions/workflows/ci.yml)
![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-3776AB?logo=python&logoColor=white)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-green)](LICENSE)

**[Read the lessons](https://nikhilpatel2019.github.io/ml-from-scratch/)** · **[Watch the films](https://www.youtube.com/@mlfromscratch)** · **[See the roadmap](ROADMAP.md)**

## How it works

You build everything once by hand, and then learn the library that does it for you. Each lesson has three steps:

| Step | What you do | Where |
|---|---|---|
| **1. Read** | Learn one idea, with pictures and worked numbers | the website |
| **2. Implement** | Write about seven small functions until their tests pass | `exercises.py`, in your own editor |
| **3. Compare** | Check your code against ours, and explain the idea in your own words | the website, once your tests pass |

The tests check how you solved an exercise as well as the answer. Some do not allow NumPy, so that you build the idea yourself. Others do not allow loops, so that you learn to work with whole arrays.

You need basic school maths: negative numbers, fractions, simple algebra, and points on a grid. Everything past that is taught here. For the exercises you also need to have programmed a little, in any language. Lesson 1.0 shows the Python.

## Quick start

You need Python 3.11 or later and Git.

```bash
git clone https://github.com/NikhilPatel2019/ml-from-scratch.git
cd ml-from-scratch
python -m venv .venv
```

Activate the environment, with `.venv\Scripts\activate` on Windows or `source .venv/bin/activate` on macOS and Linux. Then install the tools and run the first lesson's tests:

```bash
pip install -e ".[dev]"
progress 1.0
```

Every test says `TODO`, because you have not written anything yet. Read [the first lesson](lessons/01-foundations/00-fit-a-line/README.md), open `lessons/01-foundations/00-fit-a-line/exercises.py`, write the first function, and run `progress 1.0` again. On its own, `progress` shows every lesson and what to do next.

## The curriculum

| Phase | Lessons | By the end, you have |
|---|---:|---|
| 1. [Foundations](lessons/01-foundations) | 16 | Found the lowest point of a function you have never seen, from scratch |
| 2. [Classical Machine Learning](lessons/02-classical-ml) | 15 | Taken a messy CSV to a model you can defend |
| 3. [Deep Learning](lessons/03-deep-learning) | 14 | Trained a network on an autograd engine you wrote |
| 4. [Transformers and LLMs](lessons/04-transformers) | 16 | Written a working GPT, line by line |
| 5. [Production and Specialisation](lessons/05-production) | 6 | Deployed and monitored a model |

The lessons are written in order, and each phase's page shows which are ready.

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
site/                       the website, built into one page by build.py
src/mlfs/                   the progress command
videos/                     the films, drawn in code
```

## Using an AI assistant

An assistant is a good tutor as long as you write the code. Ask it to explain an idea, to give a smaller step, or to review what you wrote. Do not ask it for the answer: reading a finished solution feels like understanding it, and a week later you cannot write it.

The repository carries this rule in a form that coding assistants read, along with three commands: `/hint` for the next small step, `/review` for code you have written, and `/why` for an idea explained from the beginning.

## Contributing

Corrections and clearer explanations are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, and do not send solutions to the exercises.

## Licence

[MIT](LICENSE)
