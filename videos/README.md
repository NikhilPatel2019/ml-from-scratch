# Videos

Films that explain one idea from a lesson, drawn in code.

| Folder | What it is |
|---|---|
| `start-here/` | The introduction to the course, for the home page. |
| `what-a-matrix-does/` | The full explanation behind lesson 1.4, for someone who has never met a matrix. |
| `two-arrows/` | Its trailer: 42 seconds, wide and tall, for people scrolling past. |

A film has the number of its lesson: `"lesson": "1.4"` in `video.json` makes it 1.4 on the site
and in the title that `render.mjs` writes for YouTube. `"lesson": "home"` is the introduction,
which has no number. The films are made in lesson order. Never say or show the number in the film.

A `scene.js` is a pure function of time: `draw(ctx, t)` paints one frame and remembers
nothing, so the preview and the finished file are the same picture. The longer films share
`kit.js`, and time themselves to the voice: change a line, and everything after it moves.

## Planning a film

Write the script before drawing anything, and check it against this list.

1. **One question.** Say it in the first ten seconds, and show why the answer is worth having.
2. **Nothing borrowed.** Every step uses only what the film has already shown. If it needs an
   idea from another film, name that film under `needs` in `video.json`.
3. **Picture, then number, then name.** The proper word comes after the thing it names.
4. **One worked example,** all the way through, with small whole numbers.
5. **One for the viewer.** Ask, leave time to think, then answer.
6. **What they were taught before.** Meet the usual method, and show why it agrees.
7. **What goes wrong.** Show the case where it breaks, with numbers.
8. **Why anyone uses it,** in one honest example.
9. **Three things to remember,** and a question to leave with.

Run every number before it is spoken. Say coordinates as movements, "two right, one up",
because "one, three" is heard as thirteen. Never show how an exercise is solved.

## Making one

- **Preview.** Open the folder's `index.html` in a browser. Space plays and pauses, and the
  slider scrubs. There is no sound here.
- **Voice.** `voice.py` speaks each line with Kokoro, an open model whose licence allows
  publishing. Its first lines say how to set it up. To use your own voice, record a line,
  save it as `voice/d8.m4a` under the line's name, and run `voice.py` again to measure it.
- **Render.** `node videos/render.mjs what-a-matrix-does` writes the film, its subtitles and
  its YouTube description, with chapters, to `videos/out/`. `--only flat,ml` redraws those
  chapters and keeps the rest. `--resume` carries on after an interruption, such as the
  computer going to sleep. `--sound` changes only the sound. `--stills 2,9,21` writes
  those seconds as pictures.

Rendering needs Node 22 or later, Chrome and ffmpeg, and nothing to install. The notes and
the hum underneath are arithmetic, in `sound.mjs`, so there is no music to license.

## Publishing

1. Watch the finished film with the sound on. Nothing is uploaded before it is approved.
2. Upload the wide file as an ordinary video and add it to its playlist. Upload a trailer as
   a Short that points to the film. The tags and playlist are in `video.json`, the title and
   description are in `videos/out/`, and the `.srt` is the subtitles. Name the lesson there
   and never in the film: a description can be edited after publishing and a film cannot.
   Answer Yes to YouTube's question about AI use, because the narrator is an AI voice. That
   answer adds YouTube's own label, so the description does not repeat it.
3. Put the 11-character id in `video.json` under `"youtube"`, run `python site/build.py`, and
   commit both. The lesson, or the home page, then plays the film. While the id is `null` it
   shows nothing. Save its thumbnail, 960 pixels wide, as `poster.webp` beside `video.json`:
   the page shows that picture and asks nothing of YouTube until play is pressed.
4. Name related films under `needs` and `next` in `video.json`. Once they are published,
   the next render writes their links into the description.

`channel/art.html` draws the channel's picture and banner.
