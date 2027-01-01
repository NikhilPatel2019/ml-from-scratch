---
name: write-lesson
description: Write one lesson of the ML course from its fact sheet - page, README, exercises and tests. Use only when docs/lessons/<id>.md exists.
argument-hint: "<lesson id>"
disable-model-invocation: true
---

Write lesson $ARGUMENTS. Stop if `docs/lessons/<id>.md` does not exist: `/research-lesson` comes
first.

1. Read `docs/writing-a-lesson.md` in full, the fact sheet, and lesson 1.1's page, which is the
   example for structure. Branch from `origin/main`.
2. **Exercises and tests first.** About seven functions, each tied to a goal. They go up in steps:
   by hand, then with the library, then used for something. The docstring says what goes in, what
   comes out and the rules, with an example whose numbers you have run.
3. Write a right answer for each in a file **outside the repository**, and run `python
   tools/check.py <id> --answers <that file>`. Then write two or three wrong answers a beginner
   would give, and see that the tests refuse each one with a message that says what was expected,
   what came, and which idea that points to, and never the line to write. Never show any of these in
   the chat: the owner has not done this lesson yet.
4. **Then the page.** Open with one question to guess, on the main idea. For each idea: a question
   or a case with small numbers, the definition and its signs one at a time, the same numbers
   through the formula, why it is true, a common mistake from the sheet, practice with other
   numbers. Proofs fold away. Nothing is used before it is introduced, and no line of the page is a
   line of an answer.
5. `python site/build.py`, `python tools/check.py <id> --answers <that file>`, `ruff check .`, and
   look at the page in a browser, wide and as narrow as a phone.
6. Open a pull request. Say what was run, what was not, and where you are least sure. Then stop:
   `/check-lesson` is for another session.

`solutions.json` waits until the owner has passed the exercises.
