/* "A matrix is two arrows" — the idea in lesson 1.4.
 *
 * Everything on screen is a function of t, in seconds. draw(ctx, t, shape) paints one
 * frame and remembers nothing, so the browser preview and the rendered file
 * cannot differ. To change the wording or the timing, edit SCRIPT.
 *
 * The numbers are lesson 1.4's own: M = [[2, -1], [0, 3]], and M @ [1, 1] = [1, 3].
 */
var SCENE = (function () {
  "use strict";

  var FPS = 30;
  /* The same film in two shapes: wide for laptops and televisions, tall for phones. Only
     where things sit differs. The Shorts app covers the bottom fifth of a tall video with
     its own buttons, so nothing that has to be read goes below y = 1500 there. */
  var SHAPES = {
    wide: {
      width: 1920, height: 1080,
      caption: { x: 120, y: 340, lead: 80, size: 64, align: "left" },
      flat: { U: 190, x: 1310, y: 800, k: 1.4, box: [960, 0, 960, 1080], fade: 200 },
      solid: { U: 300, x: 1090, y: 760, k: 1.3, box: [960, 0, 960, 1080], fade: 200 },
      open: { x: 1400, y: 540, size: 190 }, two: { x: 270, y: 620, size: 78 }, three: { x: 345, y: 650, size: 64 },
      sum: { x: 120, y: 600, size: 44, align: "left" },
      close: { x: 1400, y: 540, size: 170 }, brand: { x: 120, y: 620, size: 52, align: "left" }
    },
    tall: {
      width: 1080, height: 1920,
      caption: { x: 540, y: 330, lead: 88, size: 74, align: "center" },
      flat: { U: 118, x: 500, y: 1030, k: 1, box: [60, 560, 960, 720], fade: 0 },
      solid: { U: 225, x: 385, y: 1100, k: 1, box: [60, 540, 960, 800], fade: 0 },
      open: { x: 540, y: 1000, size: 150 }, two: { x: 500, y: 1430, size: 62 }, three: { x: 500, y: 1440, size: 50 },
      sum: { x: 500, y: 1360, size: 42, align: "center" },
      close: { x: 540, y: 900, size: 130 }, brand: { x: 540, y: 1270, size: 58, align: "center" }
    }
  };
  /* Each line: from, to, the caption, and what the voice says. Coordinates are shown and not
     spoken: "one, three" is heard as thirteen. */
  var SCRIPT = [
    [0.0, 3.4, ["A matrix is not", "a block of numbers."],
     "A matrix is not a block of numbers."],
    [3.4, 7.0, ["Start with two arrows:", "one step right, one step up."],
     "Start with two arrows. One step right, one step up."],
    [7.0, 10.6, ["The first column says where", "the first arrow lands."],
     "The first column says where the first arrow lands."],
    [10.6, 14.2, ["The second column,", "the second arrow."],
     "The second column does the same for the second arrow."],
    [14.2, 18.0, ["And the whole grid", "goes with them."],
     "And the whole grid goes with them."],
    [18.0, 23.4, ["Where does [1, 1] go?", "One of each arrow."],
     "So where does this corner go? One of the first arrow, plus one of the second."],
    [23.4, 28.6, ["Three arrows work", "the same way."],
     "Three arrows work the same way, with a third column."],
    [28.6, 33.4, ["Drop the third arrow", "onto the floor…"],
     "Drop the third arrow onto the floor, and the cube goes with it."],
    [33.4, 38.0, ["…and all the height is gone.", "No matrix can bring it back."],
     "All the height is gone, and no matrix can bring it back."],
    [38.0, 42.5, ["The columns are", "where the arrows land."],
     "The columns are where the arrows land."]
  ];
  var DURATION = SCRIPT[SCRIPT.length - 1][1];

  /* When each thing moves. The drawing and the sound both read these. */
  var BEAT = { first: [7.7, 9.2], second: [11.3, 12.8], grid: [14.7, 16.9], walk: [19.4, 20.8],
               tall: [24.6, 26.4], drop: [29.6, 31.6], level: [33.9, 36.6], close: 38.4 };

  var C = { bg: "#10171E", ink: "#E4EAEE", ink2: "#A2B2BE", ink3: "#8598A2", rule: "#26333E",
            a: "#4FC3D4", b: "#D9A040", c: "#5CB884" };
  var ARROW = [C.a, C.b, C.c];
  var DISPLAY = '"Newsreader", Georgia, serif', MONO = '"IBM Plex Mono", Consolas, monospace';
  var M = [[2, 0], [-1, 3]];                          // as columns
  var I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  var TALL = [[1.4, 0, 0], [0, 1, 0], [0, 0, 1.7]];
  var FLAT = [[1.4, 0, 0], [0, 1, 0], [0.6, 0.5, 0]];

  /* ---------- time ---------- */
  function clamp(u) { return Math.max(0, Math.min(1, u)); }
  function ease(t, from, to) { var u = clamp((t - from) / (to - from)); return u * u * u * (u * (6 * u - 15) + 10); }
  function over(t, beat) { return ease(t, beat[0], beat[1]); }
  function shown(t, from, to) { return Math.min(ease(t, from, from + 0.45), 1 - ease(t, to - 0.35, to)); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function mixAll(a, b, u) { return a.map(function (col, k) { return col.map(function (n, r) { return mix(n, b[k][r], u); }); }); }

  /* ---------- drawing ---------- */
  function segment(g, p, q, color, width, alpha) {
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = "round";
    g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
    g.globalAlpha = 1;
  }
  function arrow(g, p, q, color, width, alpha) {
    var dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy);
    if (m < 3) return;
    var ux = dx / m, uy = dy / m, s = Math.min(width * 3.4, m), w = s * 0.46;
    segment(g, p, [q[0] - ux * s * 0.8, q[1] - uy * s * 0.8], color, width, alpha);
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.fillStyle = color;
    g.beginPath(); g.moveTo(q[0], q[1]);
    g.lineTo(q[0] - ux * s - uy * w, q[1] - uy * s + ux * w);
    g.lineTo(q[0] - ux * s + uy * w, q[1] - uy * s - ux * w);
    g.closePath(); g.fill();
    g.globalAlpha = 1;
  }
  function polygon(g, pts, color, fill, line) {
    g.beginPath();
    pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.closePath();
    g.globalAlpha = fill; g.fillStyle = color; g.fill();
    g.globalAlpha = line; g.strokeStyle = color; g.lineWidth = 3; g.lineJoin = "round"; g.stroke();
    g.globalAlpha = 1;
  }
  function text(g, s, x, y, font, color, align, alpha) {
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.font = font; g.fillStyle = color; g.textAlign = align || "center"; g.textBaseline = "alphabetic";
    g.fillText(s, x, y);
    g.globalAlpha = 1;
  }
  function tidy(n) {
    var v = Math.round(n * 10) / 10;
    return String(Object.is(v, -0) ? 0 : v).replace("-", "−");
  }

  /* The matrix, each column in its arrow's colour. lit[k] runs 0..1. */
  function matrix(g, cols, x, y, size, lit, alpha) {
    var rows = cols[0].length, cw = size * (cols.length > 2 ? 2.25 : 1.75), rh = size * 1.32;
    var w = cw * cols.length, h = rh * rows, left = x - w / 2, top = y - h / 2;
    g.globalAlpha = alpha; g.strokeStyle = C.ink3; g.lineWidth = 5; g.lineCap = "butt";
    [[left - 8, 1], [left + w + 8, -1]].forEach(function (s) {
      g.beginPath();
      g.moveTo(s[0] + 20 * s[1], top); g.lineTo(s[0], top); g.lineTo(s[0], top + h); g.lineTo(s[0] + 20 * s[1], top + h);
      g.stroke();
    });
    cols.forEach(function (col, k) {
      var cx = left + cw * (k + 0.5);
      if (lit[k] > 0) {
        g.globalAlpha = alpha * lit[k] * 0.16; g.fillStyle = ARROW[k];
        g.beginPath(); g.roundRect(cx - cw * 0.44, top + 6, cw * 0.88, h - 12, 16); g.fill();
      }
      col.forEach(function (n, r) {
        text(g, tidy(n), cx, top + rh * (r + 0.5) + size * 0.34, "600 " + size + "px " + MONO, ARROW[k], "center", alpha);
      });
    });
    g.globalAlpha = 1;
  }

  /* The part of the frame the picture may use. In the wide shape it runs off three edges of
     the screen, and on the fourth the grid fades out before it reaches the words. */
  function openWindow(g, area) {
    g.save();
    g.beginPath(); g.rect.apply(g, area.box); g.clip();
  }
  function fadeGrid(g, area) {
    if (!area.fade) return;
    var x = area.box[0], veil = g.createLinearGradient(x, 0, x + area.fade, 0);
    veil.addColorStop(0, C.bg); veil.addColorStop(1, C.bg + "00");
    g.fillStyle = veil; g.fillRect(x, area.box[1], area.fade, area.box[3]);
  }

  /* ---------- the flat half: 3.4 s to 23.4 s ---------- */
  function flat(g, t, alpha, L) {
    var U = L.flat.U, ox = L.flat.x, oy = L.flat.y, k0 = L.flat.k;
    function at(p, cols) {
      return [ox + (p[0] * cols[0][0] + p[1] * cols[1][0]) * U, oy - (p[0] * cols[0][1] + p[1] * cols[1][1]) * U];
    }
    var I = [[1, 0], [0, 1]];
    var arms = [mixAll([I[0]], [M[0]], over(t, BEAT.first))[0], mixAll([I[1]], [M[1]], over(t, BEAT.second))[0]];
    var grid = mixAll(I, M, over(t, BEAT.grid));

    openWindow(g, L.flat);
    var i, k;
    for (i = -9; i <= 9; i++) for (k = 0; k < 2; k++) {
      var p = k ? [-30, i] : [i, -30], q = k ? [30, i] : [i, 30];
      segment(g, at(p, I), at(q, I), C.rule, 2, alpha);
      segment(g, at(p, grid), at(q, grid), C.a, i ? 2 : 3.5, alpha * (i ? 0.42 : 0.7));
    }
    fadeGrid(g, L.flat);
    polygon(g, [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (c) { return at(c, grid); }), C.a, 0.16 * alpha, 0.8 * alpha);
    g.restore();

    var o = [ox, oy], tips = arms.map(function (c) { return [ox + c[0] * U, oy - c[1] * U]; });
    /* One of each arrow, laid end to end, lands on [1, 3]. */
    var walk = over(t, BEAT.walk), land = ease(t, BEAT.walk[1], BEAT.walk[1] + 0.5);
    if (walk > 0) {
      var end = [tips[0][0] + (tips[1][0] - ox) * walk, tips[0][1] + (tips[1][1] - oy) * walk];
      g.setLineDash([2, 18 * k0]);
      segment(g, tips[0], end, C.b, 9 * k0, alpha);
      g.setLineDash([]);
    }
    arrow(g, o, tips[0], C.a, 12 * k0, alpha);
    arrow(g, o, tips[1], C.b, 12 * k0, alpha);
    if (land > 0) {
      var d = at([1, 1], M);
      g.globalAlpha = alpha * land; g.fillStyle = C.ink;
      g.beginPath(); g.arc(d[0], d[1], 15 * k0 * land, 0, 7); g.fill(); g.globalAlpha = 1;
      text(g, "[1, 3]", d[0] + 34, d[1] + 14, "600 50px " + MONO, C.ink, "left", alpha * land);
      text(g, "[2, 0] + [−1, 3] = [1, 3]", L.sum.x, L.sum.y, "500 " + L.sum.size + "px " + MONO, C.ink2, L.sum.align, alpha * land);
    }
  }

  /* ---------- the 3-D half: 23.4 s to 38 s ---------- */
  function solid(g, t, alpha, L) {
    var cols = mixAll(mixAll(I3, TALL, over(t, BEAT.tall)), FLAT, over(t, BEAT.drop));
    /* The camera ends at floor level. From above, a flattened cube can pass for a low box;
       from the side it is one line, and nobody has to take the caption's word for it. */
    var yaw = -0.95 + (t - 23.4) * 0.07, tilt = mix(0.44, 0, over(t, BEAT.level));
    var U = L.solid.U, cx = L.solid.x, cy = L.solid.y;
    var cyaw = Math.cos(yaw), syaw = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    /* z up and right-handed, matching the site's space lab. Third number: larger is nearer. */
    function eye(p) {
      var x = p[0] * cyaw - p[1] * syaw, y = p[0] * syaw + p[1] * cyaw;
      return [cx + x * U, cy - (y * st + p[2] * ct) * U, p[2] * st - y * ct];
    }
    function move(p) { return [0, 1, 2].map(function (r) { return p[0] * cols[0][r] + p[1] * cols[1][r] + p[2] * cols[2][r]; }); }

    openWindow(g, L.solid);
    for (var i = -4; i <= 5; i++) {
      segment(g, eye([-4, i, 0]), eye([5, i, 0]), C.a, 2, alpha * 0.2);
      segment(g, eye([i, -4, 0]), eye([i, 5, 0]), C.a, 2, alpha * 0.2);
    }
    fadeGrid(g, L.solid);
    var items = [];
    [0, 1, 2].forEach(function (axis) {
      [0, 1].forEach(function (side) {
        var o = [0, 1, 2].filter(function (n) { return n !== axis; });
        var q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (c) {
          var p = [0, 0, 0]; p[axis] = side; p[o[0]] = c[0]; p[o[1]] = c[1];
          return eye(move(p));
        });
        items.push([q.reduce(function (s, p) { return s + p[2]; }, 0) / 4, function () { polygon(g, q, C.a, 0.11 * alpha, 0.75 * alpha); }]);
      });
    });
    var zero = eye([0, 0, 0]);
    cols.forEach(function (c, k) {
      var tip = eye(c);
      items.push([(zero[2] + tip[2]) / 2 + 0.05, function () { arrow(g, zero, tip, ARROW[k], 13 * L.solid.k, alpha); }]);
    });
    items.sort(function (p, q) { return p[0] - q[0]; }).forEach(function (it) { it[1](); });
    g.restore();
    matrix(g, cols, L.three.x, L.three.y, L.three.size, [0, 0, shown(t, 28.8, 38)], alpha);
  }

  function draw(g, t, shape) {
    var L = SHAPES[shape];
    g.fillStyle = C.bg;
    g.fillRect(0, 0, L.width, L.height);

    var two = shown(t, 3.4, 23.4), three = shown(t, 23.4, 38);
    if (two > 0) flat(g, t, two, L);
    if (three > 0) solid(g, t, three, L);

    /* The matrix opens large, then steps aside for the picture. */
    var down = ease(t, 3.1, 4.3), gone = 1 - ease(t, 18.0, 18.5), back = ease(t, BEAT.close, BEAT.close + 0.8);
    if (t < 18.6) {
      matrix(g, M, mix(L.open.x, L.two.x, down), mix(L.open.y, L.two.y, down), mix(L.open.size, L.two.size, down),
        [shown(t, 7, 10.8), shown(t, 10.6, 14.4)], Math.min(ease(t, 0.15, 0.8), gone));
    }
    if (back > 0) {
      matrix(g, M, L.close.x, L.close.y, L.close.size, [1, 1], back);
      /* The channel's name and nothing more. Which lesson this belongs to is the job of the
         title, the description and the playlist, which can change without a new upload. */
      text(g, "ML From Scratch", L.brand.x, L.brand.y, "600 " + L.brand.size + "px " + DISPLAY, C.ink2, L.brand.align, back);
    }

    SCRIPT.forEach(function (line) {
      var a = line[1] === DURATION ? ease(t, line[0], line[0] + 0.45) : shown(t, line[0], line[1]);
      if (a <= 0) return;
      line[2].forEach(function (s, i) {
        text(g, s, L.caption.x, L.caption.y + i * L.caption.lead + (1 - a) * 14, "500 " + L.caption.size + "px " + DISPLAY, C.ink, L.caption.align, a);
      });
    });
  }

  /* Each arrow has a note, a G major chord between them. The chord underneath turns minor
     while the cube is flat, and comes home at the end. */
  var G4 = 392, B4 = 493.9, D5 = 587.3;
  var CUES = [
    [0, "pad", 29.2, [98, 146.8, 246.9]],
    [3.7, "note", G4, 0.25], [4.1, "note", B4, -0.25],
    [BEAT.first[0], "slide", BEAT.first[1], G4 / 2, G4, 0.3], [BEAT.first[1], "note", G4, 0.3],
    [BEAT.second[0], "slide", BEAT.second[1], B4 / 2, B4, -0.3], [BEAT.second[1], "note", B4, -0.3],
    [BEAT.grid[0], "slide", BEAT.grid[1], 98, 196, 0], [BEAT.grid[1], "note", G4 / 2, 0],
    [BEAT.walk[0], "note", G4, 0.3], [BEAT.walk[1], "note", B4, 0.1], [BEAT.walk[1] + 0.16, "note", D5, 0.1],
    [23.8, "note", G4, 0.3], [24.0, "note", B4, 0], [24.2, "note", D5, -0.3],
    [BEAT.tall[0], "slide", BEAT.tall[1], D5 / 2, D5, 0],
    [28.4, "pad", 38.6, [82.4, 123.5, 196]],
    [BEAT.drop[0], "slide", BEAT.drop[1], D5, D5 / 4, 0], [BEAT.drop[1] - 0.25, "thud"],
    [BEAT.level[0], "slide", BEAT.level[1], 164.8, 82.4, 0],
    [37.8, "pad", DURATION, [98, 146.8, 246.9]],
    [BEAT.close, "note", G4, 0.3], [BEAT.close + 0.18, "note", B4, -0.3], [BEAT.close + 0.36, "note", D5, 0]
  ];

  return { script: SCRIPT, cues: CUES, shapes: SHAPES, fps: FPS, duration: DURATION, draw: draw,
           fonts: ["500 74px Newsreader", "600 58px Newsreader", '500 42px "IBM Plex Mono"', '600 62px "IBM Plex Mono"'] };
})();
