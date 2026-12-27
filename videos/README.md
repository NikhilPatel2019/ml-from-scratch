# Shorts

Vertical videos cut from the lessons, 1080 by 1920.

Each folder is one short. Its `scene.js` is a pure function of time: `draw(ctx, t)`
paints one frame and remembers nothing, so the preview and the rendered file are the
same picture.

- **Preview.** Open `two-arrows/index.html` in a browser. Space plays and pauses, and
  the slider scrubs.
- **Change the words or the timing.** Edit `SCRIPT` at the top of `scene.js`.
- **Render.** `node videos/render.mjs two-arrows` writes `videos/out/two-arrows.mp4`,
  which is not committed. `--stills 2,9,21` writes those seconds as pictures instead.

It needs Node 22 or later, Chrome and ffmpeg. There is nothing to install.

Two rules carry over from the lessons. A short may show what an idea means, never how an
exercise is solved. Every number on screen comes from the same matrix that moves the
picture.
