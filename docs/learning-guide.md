# How to take this course

From an empty folder to a finished lesson. You can work alone, or with a tutor that runs in
[Claude Code](https://code.claude.com/docs/en/overview). The lessons, the exercises and the tests are the
same either way.

1. [Set up, once](#1-set-up-once)
2. [Take a lesson, from start to end](#2-take-a-lesson-from-start-to-end)
3. [Learn with a tutor](#3-learn-with-a-tutor)
4. [Learn without a tutor](#4-learn-without-a-tutor)
5. [Get new lessons later](#5-get-new-lessons-later)
6. [When something goes wrong](#6-when-something-goes-wrong)

## 1. Set up, once

You need [Python](https://www.python.org/downloads/) 3.11 or later, [Git](https://git-scm.com/downloads),
and a code editor. If you have none yet, [Visual Studio Code](https://code.visualstudio.com/) is free.

**Windows.** In File Explorer, open the folder where you keep your projects, type `cmd` in the address bar,
and press Enter. That opens Command Prompt in this folder. Then:

```bat
git clone https://github.com/NikhilPatel2019/ml-from-scratch.git
cd ml-from-scratch
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"
git switch -c my-answers
progress
```

**macOS and Linux.** Open a terminal and go to the folder where you keep your projects. On a Mac you can
type `cd` and a space, drag the folder into the window, and press Enter. Then:

```bash
git clone https://github.com/NikhilPatel2019/ml-from-scratch.git
cd ml-from-scratch
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
git switch -c my-answers
progress
```

What the less obvious lines do:

- `activate` switches this terminal to the course's own Python. The line you type on then starts with
  `(.venv)`. If it does not, stop there: `pip install` would go to the wrong place. PowerShell often refuses
  this line, and Command Prompt does not. **Activate again each time you open a new terminal.**
- `git switch -c my-answers` makes a branch, which is your own line of work in Git. Corrections to the course
  arrive on another one, called `main`, and your answers stay apart from them.
- `progress` lists every lesson. If the last lines look like this, you are ready:

```
  Next up: 1.0 — Fit a line by hand
           lessons/01-foundations/00-fit-a-line/README.md
```

If you have never used Git on this computer, tell it who you are. It writes this into everything you save,
and the first save fails without it:

```bash
git config --global user.name "Your name"
git config --global user.email "you@example.com"
```

Now open the whole `ml-from-scratch` folder in your editor.

## 2. Take a lesson, from start to end

This is lesson 1.0. Every other lesson works in the same way, with its own number.

### Read

Open [lesson 1.0 on the website](https://nikhilpatel2019.github.io/ml-from-scratch/#1.0). Guess before you
read on, move the pictures, and answer the practice questions. They tell you whether you are right, and
most wrong answers get a reason.

### Write the code

Open `lessons/01-foundations/00-fit-a-line/exercises.py`. It is the only file you have to edit. Each
function has a description of what goes in and what comes out, and then a line that says
`raise NotImplementedError`. Replace that line with your code.

Write **one** function, save the file, and run the tests:

```bash
progress 1.0
```

| It says | It means |
|---|---|
| `TODO` | You have not written this one yet |
| `FAIL` | Something is not right yet. The text after it says what was expected and what your code gave, or which error Python found |
| `PASS` | Done. Go on to the next one |

The last line counts them. At `7/7 passing`, the exercises are finished. If it says `could not load tests`,
nothing is lost: there is a typing mistake, and the message names the line.

### Compare

The third step on the website asks you to finish your exercises first, because finished code is easy to read
and hard to remember. There is a button to open it anyway. Write yours first.

The easiest way to tell the website that you are done is to **tick the exercises** on the Implement step. Or
let it use your real results, in one of two ways:

- **Paste them.** Run `progress --json`. It writes the file `site/progress.json`. Open that file in your
  editor, copy all of it, paste it on the website under Setup, "Paste results instead", and press "Load
  results". From then on the page uses these results and not your ticks, so paste again after each lesson.
- **Run the website on your own computer.** Open a second terminal in the folder, activate the environment,
  and run `python -m http.server 8000 --bind 127.0.0.1 --directory site`. Open <http://localhost:8000>. It
  reads the file by itself: run `progress --json` again after a change, and reload the page. Ctrl+C in the
  second terminal stops it.

Lessons 1.0 and 1.4 do not have our code yet. Their pages say so, and explain each function without it.

### Say it in your own words

`notes.md`, in the same folder, has the closing questions. Answer them without looking anything up. Where
you hesitate is the part to read again. `stretch.py` goes one step further, and is optional.

### Save your work

```bash
git add lessons
git commit -m "Lesson 1.0"
```

**A lesson is finished** when every test passes, and you can answer the questions in `notes.md` without
looking.

## 3. Learn with a tutor

The course brings its own tutor: a set of instructions in the `.claude` folder, which Claude Code reads when
you start it here. You need Claude Code itself, and no plug-in.

### Start

1. [Install Claude Code](https://code.claude.com/docs/en/setup). It needs a paid plan or an account that
   pays by use. That page lists which.
2. In a terminal, go to the `ml-from-scratch` folder and activate the environment, as in part 1.
3. Run `claude`. The first time, it asks you to sign in, and it may ask whether you trust this folder.
4. Type `/learn`. To choose the lesson yourself, type `/learn 1.0`.

Two small scripts of the course run by themselves. [One](../tools/status.py) tells the tutor which lesson
you are on. [The other](../.claude/hooks/guard_exercises.py) refuses an edit that would fill in an exercise
for you. Both are short, and you can read them first.

### What happens in a session

1. **Review.** Up to five short questions about lessons you have finished. If you have not finished one yet,
   there are none.
2. **One part of the lesson.** The tutor asks you to guess, works through an example with small numbers, and
   gives you one of the same kind.
3. **The exercises.** You write them in your editor and run `progress`. When you are stuck, you get one hint
   at a time.
4. **A look at your code,** once it passes.
5. **Notes.** The tutor writes down what was hard, and asks about it again: after 3 days, then 2 weeks later,
   then 6 weeks later.

Nothing reminds you: the questions wait until you start a session. Say how much time you have, and the tutor
fits the session to it.

### The commands

| Type | To get |
|---|---|
| `/learn` | A study session, from where you are now |
| `/hint` | The smallest next step on an exercise, for example `/hint predict_all` |
| `/why` | An idea explained from the beginning, for example `/why square the errors` |
| `/review` | A review of code you have written |
| `/course-status` | Where you are, and what comes next |

You can also ask in your own words, such as "teach me the next part" or "quiz me".

The other commands, such as `/write-lesson`, are for writing the course. You do not need them.

### What to expect of it

- **It is told not to write an exercise for you,** even when you ask, and the script refuses the usual edits
  that would. No script catches everything, so please do not ask it to. Questions about ideas get a full
  answer.
- **It can be wrong.** The tests decide whether your code works. If an explanation and the lesson disagree,
  trust neither, and work out a small example.
- **Your notes stay out of Git.** They are in `learner/record.md`, and you can read, change or delete them.
  What the tutor reads, your code and these notes included, is sent to the service behind it, like
  everything else in the conversation.

With a different assistant, ask it to read [`CLAUDE.md`](../CLAUDE.md) first. The rule about the exercises is
there, in plain text. The commands and the guard work in Claude Code only.

## 4. Learn without a tutor

Nothing in the course needs one. When you are stuck on an exercise, try these in order:

1. Read the message after `FAIL` again. It says what was expected.
2. Read the description of the function again, and work through its example on paper.
3. Make the problem smaller: two numbers in place of a table.
4. Print what you have so far, and compare it with your paper.
5. Read the part of the lesson about this idea again, and do its practice.
6. Stop for today. Many problems look different in the morning.

To review, come back to the questions in `notes.md` after a few days, and again after some weeks.

## 5. Get new lessons later

Save your work first, as in part 2. Then, on your own branch:

```bash
git fetch origin
git merge --no-edit origin/main
pip install -e ".[dev]"
```

Git may report a conflict, which means that you and the course changed the same lines, in an `exercises.py` or
a `notes.md`. In that file, Git shows both versions between lines that begin with `<<<<<<<`, `=======` and
`>>>>>>>`. Keep your own code and words, take the new text of the course, and delete those three lines. Run
`progress` for that lesson, and save as in part 2. `git merge --abort` takes you back to where you were.

## 6. When something goes wrong

| What you see | What to do |
|---|---|
| `python` is not recognised, or a shop window opens | Python is not installed, or the terminal cannot find it. Install it from [python.org](https://www.python.org/downloads/), and add it to PATH if the installer asks. Then open a new terminal |
| `progress` is not recognised, or not found | The environment is not active in this terminal. Run the `activate` line from part 1 |
| PowerShell refuses to run `activate` | Open Command Prompt in the same folder, and run the lines from `activate` on again, `pip install` included |
| Git says `Please tell me who you are` | Run the two `git config` lines from part 1, then save again |
| `could not load tests`, and `No module named 'numpy'` | Activate the environment, then run `pip install -e ".[dev]"` again |
| `could not load tests`, and `Python cannot read exercises.py, line 52` | There is a typing mistake in that line, or in the one before it |
| The tutor says that an edit was refused | If it was an exercise, this is the guard at work. If it is every file, leave with `/exit`, activate the environment, and start `claude` again from that terminal |
| `/learn` is not found | Claude Code was started in another folder. Start it in `ml-from-scratch` |
| A page is wrong or unclear | That is worth knowing. Please [open an issue](https://github.com/NikhilPatel2019/ml-from-scratch/issues) and say where you got stuck |
