---
name: check-lesson
description: Check a lesson of the ML course with the scripts and with two readers who did not write it. Use on a lesson's pull request, or on a published lesson.
argument-hint: "<lesson id>"
disable-model-invocation: true
---

Check lesson $ARGUMENTS.

1. Run `python tools/check.py <id>`. If a check says "not checked", say so in the report.
2. Start two subagents at the same time, `first-time-reader` and `fact-checker`. Give each the
   lesson's id and the paths of its files, and nothing else: not who wrote it, not what you think of
   it, not what the other one found.
3. Run `git status`: a reader changes nothing, and one of them could have. Then look at each finding
   yourself before believing it. Open the line. Work out the number. A finding you cannot confirm is
   listed as not confirmed, and is not a reason to change anything.
4. Report in three lists: **wrong** (must change), **unclear** (a reader got stuck, with the place),
   **opinion** (the owner decides). No scores. An empty list is a fine result.
5. Fix what is wrong only if the owner asks. For each thing in the first list, ask whether a machine
   could have found it. If so, add it to `tools/check.py` with a test that plants the mistake. If
   not, add one line to the list in `docs/writing-a-lesson.md`.

If this session wrote the lesson, say so, and suggest a fresh one. The readers are separate, but the
judgement in step 3 is not.
