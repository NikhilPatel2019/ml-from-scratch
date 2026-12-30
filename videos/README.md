# Videos

Films that explain one idea from a lesson, drawn in code.

| Folder | What it is |
|---|---|
| `start-here/` | The introduction to the course, for the home page. |
| `what-is-a-vector/` | The whole of lesson 1.1, from plain words to the maths, for someone who has never met a vector. |
| `seven-programs/` | The answers to lesson 1.1, one line at a time, for after the exercises. Unlisted, and behind the Compare step. |
| `what-a-matrix-does/` | The full explanation behind lesson 1.4, for someone who has never met a matrix. |
| `two-arrows/` | Its trailer: 42 seconds, wide and tall, for people scrolling past. |

A film has the number of its lesson: `"lesson": "1.4"` in `video.json` makes it 1.4 on the site
and in the title that `render.mjs` writes for YouTube. `"lesson": "home"` is the introduction,
which has no number. The films are made in lesson order. Never say or show the number in the film.

A `scene.js` is a pure function of time: `draw(ctx, t)` paints one frame and remembers
nothing, so the preview and the finished file are the same picture. The longer films share
`kit.js`, and time themselves to the voice: change a line, and everything after it moves.
A film of a whole lesson has its words in `script.js` and its later parts in another file, such
as `deeper.js`.

## Planning a film

A lesson's film teaches the whole lesson, the way a professor would, and takes as long as that
needs. The film and the lesson's page each stand on their own. The film is there to make the idea
clear, with one story in plain words and pictures. The page is there to work from and come back
to: definitions, proofs, common mistakes and practice, with examples of its own. Neither sends
people to the other for something they need. The film goes in this order:

1. **The idea in plain words.** Someone who stops here has understood it.
2. **The same idea in symbols,** one sign at a time, each standing for something already done.
   Every idea has a chapter of its own here and in part one, under the same name. Do not stop at
   plain words: later lessons need the maths, and there is no room to go back for it.
3. **What it is used for,** with one real use worked out by hand. When it touches something from a
   later lesson, say that it is coming, and that nobody needs it yet.
4. **A recap,** before the exercises: each idea with its question, its formula and one number.
5. **Your turn.** Every exercise in a few sentences: what goes in, what has to come out, the idea,
   and what to look out for. Never the code, and never the steps in order.

The Python a lesson needs is listed and not taught, and the links go in the description.

Say what the last film covered when this one leans on it, and end on the question that the next
one answers. Between parts, tell people it is a good place for a break.

Write the script before drawing anything, and check the plain-words part against this list.

1. **One question.** Say it in the first ten seconds, and show why the answer is worth having.
2. **Nothing borrowed.** Every step uses only what the film has already shown. If it needs an
   idea from another film, name that film under `needs` in `video.json`.
3. **Picture, then number, then name.** The proper word comes after the thing it names.
4. **One worked example,** all the way through, with small whole numbers. No number appears
   without the sum it came from: not "its length is 10", but 10 × 10 = 100, so 10.
5. **One for the viewer.** Ask, leave time to think, then answer.
6. **What they were taught before.** Meet the usual method, and show why it agrees.
7. **What goes wrong.** Show the case where it breaks, with numbers.
8. **Why anyone uses it,** in one honest example.
9. **Three things to remember,** and a question to leave with.

Run every number before it is spoken. Say coordinates as movements, "two right, one up",
because "one, three" is heard as thirteen. Never show how an exercise is solved: that is for the
film of the answers.

## A film of the answers

It is for people who have written their own, so nobody should come across it by accident. It is
unlisted on YouTube, it is in no playlist, and `"answers_for"` in `video.json` puts it in the
lesson's Compare step, behind the same gate as the written answers. It says so in its first line.

Every problem goes the same way: the sum by hand, the steps in words, a place to stop and try, the
code with the numbers moving through it, what goes wrong, and the tests. It uses the people and the
numbers of the lesson's film, and it does not teach the Python, which that film lists. The code is
the code in `solutions.json`, and `render.mjs` stops if they differ. Run every other right answer
and every mistake against the real tests before saying what happens. `stretch.py` is never explained.

The first line of each problem in `script.js` has `exercise: "dot_loop"`. `render.mjs` writes when
that part starts and ends into `video.json`, and the page plays it beside that function's answer.

## Making one

- **Preview.** Open the folder's `index.html` in a browser. Space plays and pauses, and the
  slider scrubs. There is no sound here.
- **Voice.** `voice.py` speaks each line with Kokoro, an open model whose licence allows
  publishing. Its first lines say how to set it up. To use your own voice, record a line,
  save it as `voice/d8.m4a` under the line's name, and run `voice.py` again to measure it.
- **Render.** `node videos/render.mjs what-a-matrix-does` writes the film, its subtitles and
  its YouTube description, with chapters, to `videos/out/`. `--only flat,ml` redraws those
  chapters and keeps the rest. `--resume` carries on after an interruption, such as the
  computer going to sleep. `--sound` changes only the sound, and `--words` writes the title,
  the description and the subtitles again. `--stills 2,9,21` writes those seconds as pictures.

Rendering needs Node 22 or later, Chrome and ffmpeg, and nothing to install. The music
is in `theme/`, already played, and `sound.mjs` puts it under the voice.

## Music

The course has one tune, and every film uses parts of it, so that it becomes familiar. It is in
raga Desh, with G as the home note, and it is played on recordings of real instruments.
`theme/whole-tune.flac` is all of it, from beginning to end. `theme/score.json` holds the notes,
and `music.py` plays them.

It is about the same thing as the course. A sitar and a flute are two arrows. They begin far
apart, answer each other, come nearer, and end on the same note. The drum joins when there are
several things to keep together, the way the lessons go from one number to a network.

In the score, `pieces` are the parts of the tune, `journey` says when each one begins in the whole
of it, and `portions` are a few bars of a piece, played on their own so that they ring out. A piece
with a `clock` follows a drummer's real performance beat by beat, so it is never quite even.

The intro is a breath of flute and then a *tihai*: a phrase the drum plays three times, so that
its last stroke lands on the home note. The arrow in the picture makes one try for each. The
phrase is a real performance, so its times are a player's own, and `kit.js` repeats them by
hand: change one and you have to change the other. Play it once in a film and nowhere else.

Use music only where it helps:

| Where | What |
|---|---|
| The start of every film, about seven seconds | `K.intro(g, t, 0.2, title)` with the cue `[0.2, "theme", "intro"]`, and `K.OPENING` as the last argument of `K.timeline`. The logo lands, then the title of the film stays while the music rings out, and the voice waits for both. |
| The way out | `K.exit(g, t, from, line)` with the cue `[from, "theme", "exit"]`. It ends on a still picture, with both sides clear for the links YouTube adds. |
| A pause where the viewer works something out | `"thinking"`, every time. Give the line `hold: 8`, or the piece does not fit. |
| Between the parts of a long film | A portion that has not been heard yet: `"part-2"`, `"part-3"`, `"climb"` and `"round"`, in that order, so the tune moves on as the film does. |
| An explanation | Nothing. A tune under a sum is one more thing to follow. |

A piece is never cut short: it rings out, or fades slowly, before anyone speaks. The title is the
one in `video.json`, with no number and no chapter name, and `render.mjs` stops if they differ.

No pitched note goes between E3 and C#4, because that is where the narrator speaks. To see and
hear the way in and the way out on their own, render `way-in-and-out`.

```bash
python videos/tabla.py          # once: cut the tabla recordings into strokes and phrases
python videos/music.py          # play every piece into theme/*.flac
python videos/music.py intro    # or one of them
python videos/music.py whole    # the whole tune
```

The recordings are about 680 MB and stay out of the repository, in `instruments/`.

| Recordings | From | Licence |
|---|---|---|
| Harp, strumstick, kalimba, cymbals, bells, frame drum, shaker | [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | CC0 |
| Flute, cello | [VS Chamber Orchestra: Community Edition](https://github.com/sgossner/VSCO-2-CE) | CC0 |
| Sitar | [Discord SFZ GM Bank](https://github.com/sfzinstruments/Discord-SFZ-GM-Bank), played by Dr. Narayan Bhagawan Raikar | CC0 |
| Tabla | [4-way Tabla Stroke Classification](https://zenodo.org/records/24908253), by Rohit M. A., Amitrajit Bhattacharjee and Preeti Rao | CC BY 4.0 |

The tabla has to be credited, so a film that uses it says so in its description.

## Publishing

1. Watch the finished film with the sound on. Nothing is uploaded before it is approved.
2. Upload the wide file as an ordinary video and add it to its playlist. Upload a tall one as
   a Short that points to the film, and add it to the Shorts playlist: the lesson playlists hold
   full films only. The tags and playlist are in `video.json`, the title and
   description are in `videos/out/`, and the `.srt` is the subtitles. Name the lesson there
   and never in the film: a description can be edited after publishing and a film cannot.
   Answer Yes to YouTube's question about AI use, because the narrator is an AI voice. That
   answer adds YouTube's own label, so the description does not repeat it. The chapters in
   the description become named sections in the player once the channel has YouTube's advanced
   features. Name them with words people search for: they are never shown in the film.
3. Put the 11-character id in `video.json` under `"youtube"`, run `python site/build.py`, and
   commit both. The lesson, or the home page, then plays the film. While the id is `null` it
   shows nothing. Save its thumbnail, 960 pixels wide, as `poster.webp` beside `video.json`:
   the page shows that picture and asks nothing of YouTube until play is pressed.
4. Name related films under `needs` and `next` in `video.json`. Once they are published,
   the next render writes their links into the description.

`channel/art.html` draws the channel's picture and banner.
