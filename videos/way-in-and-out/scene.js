/* The first and last few seconds of every film, on their own, to look at and listen to. The
 * drawing is in kit.js and the tune is in theme/score.json. This is not a film to publish. */
var SCENE = (function () {
  "use strict";
  var K = KIT, W = 1920, H = 1080, IN = 0.2, OUT = 8.6;
  function draw(g, t) {
    g.fillStyle = K.C.bg; g.fillRect(0, 0, W, H);
    K.intro(g, t, IN, "What is a vector?");
    K.exit(g, t, OUT, "Now write it yourself.");
  }
  return { lines: [], cues: [[IN, "theme", "intro"], [OUT, "theme", "exit"]], shapes: { wide: { width: W, height: H } }, fps: 30, duration: 18, draw: draw,
           fonts: ["500 50px Newsreader", "600 128px Newsreader"] };
})();
