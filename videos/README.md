# Shorts

Vertical videos cut from the lessons, 1080 by 1920.

Each folder is one short. Its `scene.js` is a pure function of time: `draw(ctx, t)`
paints one frame and remembers nothing, so the preview and the rendered file are the
same picture.

- **Preview.** Open `two-arrows/index.html` in a browser. Space plays and pauses, and
  the slider scrubs.
- **Change the words or the timing.** Edit `SCRIPT` at the top of `scene.js`.
- **Voice.** `voice.py` speaks each line of the script with Kokoro, an open model whose
  licence allows publishing. Its first lines say how to set it up. To use your own voice,
  record a line and save it as `two-arrows/voice/06.m4a`, using the line's number.
- **Render.** `node videos/render.mjs two-arrows` writes `videos/out/two-arrows.mp4` and a
  subtitle file. `--sound` changes only the sound and takes seconds. `--stills 2,9,21`
  writes those seconds as pictures.

Rendering needs Node 22 or later, Chrome and ffmpeg, and nothing to install. The notes and
the hum underneath are arithmetic, in `sound.mjs`, so there is no music to license.

## Publishing

1. Watch the finished file with the sound on.
2. Upload it with the title, description and tags in the short's `video.json`, and add the
   `.srt` as subtitles.
3. Put the video's 11-character id in `video.json` as `"youtube"`, run
   `python site/build.py`, and commit both. The lesson shows the video from then on. While
   the id is `null` the lesson shows nothing.

`channel/art.html` draws the channel's picture and banner.

Two rules carry over from the lessons. A short may show what an idea means, never how an
exercise is solved. Every number on screen comes from the same matrix that moves the
picture.
