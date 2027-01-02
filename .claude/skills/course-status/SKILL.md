---
name: course-status
description: Say where the ML course stands - lessons written, films, pull requests, and the learner's progress. Use at the start of a session here, or when asked what to do next.
---

1. Run `python tools/status.py`. It reads the files and runs the learner's tests. Trust it over any
   note or memory that says something else.
2. Run `gh pr list` and `git worktree list`. Another session may have work in progress. Do not touch
   a folder or a branch that this session did not make.
3. If `learner/record.md` exists in the checkout that has the branch `my-solutions`, count the
   reviews that are due today.

Answer in at most ten lines: where the learner is, what is being written, what waits for the owner
(pull requests, films to approve), and one suggestion for what to do next. Learning comes before
writing when both are open, because the owner learns each lesson before it is called finished.

Change nothing.
