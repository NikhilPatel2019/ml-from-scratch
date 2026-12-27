# Videos

Short films cut from the lessons, each in two shapes from one scene: wide, 1920 by 1080, for
laptops and televisions, and tall, 1080 by 1920, for phones.

Each folder is one film. Its `scene.js` is a pure function of time: `draw(ctx, t,
shape)` paints one frame and remembers nothing, so the preview and the rendered file are the
same picture.

- **Preview.** Open `two-arrows/index.html` in a browser. Space plays and pauses, and
  the slider scrubs. The shape follows the window.
- **Change the words or the timing.** Edit `SCRIPT` at the top of `scene.js`.
- **Voice.** `voice.py` speaks each line of the script with Kokoro, an open model whose
  licence allows publishing. Its first lines say how to set it up. To use your own voice,
  record a line and save it as `two-arrows/voice/06.m4a`, using the line's number.
- **Render.** `node videos/render.mjs two-arrows` writes `two-arrows-wide.mp4`,
  `two-arrows-tall.mp4` and a subtitle file to `videos/out/`. `--wide` or `--tall` does one. `--sound` changes only the sound and takes seconds. `--stills 2,9,21`
  writes those seconds as pictures.

Rendering needs Node 22 or later, Chrome and ffmpeg, and nothing to install. The notes and
the hum underneath are arithmetic, in `sound.mjs`, so there is no music to license.

## Publishing

1. Watch the finished file with the sound on.
2. Upload the wide file as an ordinary video and add it to its playlist. Upload the tall one
   as a Short that points to it. The title, description, tags and playlist are in the
   film's `video.json`, and the `.srt` is the subtitles. Name the lesson there and never in
   the film: a description can be edited after publishing and a film cannot.
3. Put each 11-character id in `video.json` under `"youtube"`, run
   `python site/build.py`, and commit both. The lesson then plays the shape
   that fits the reader's screen. While both ids are `null` it shows nothing.

`channel/art.html` draws the channel's picture and banner.

Two rules carry over from the lessons. A film may show what an idea means, never how an
exercise is solved. Every number on screen comes from the same matrix that moves the
picture.
