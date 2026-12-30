/* "The seven programs, step by step" — the answers to the exercises of lesson 1.1, for after
 * they have been tried. script.js is what is said, and the film times itself to the voice.
 *
 * Every problem has the same three screens: the sum by hand, the steps in words, and then the code
 * with the numbers underneath it. A name has one colour in the picture, the sum and the code: you
 * are blue, Maya is green. The code is the same as in the lesson's solutions.json, and render.mjs
 * stops if the two differ.
 */
var SCENE = (function () {
  "use strict";
  var K = KIT, C = K.C, ease = K.ease, during = K.during;
  var FPS = 30, W = 1920, H = 1080, LEFT = 110, TITLE = "The seven programs, step by step";
  var TL = K.timeline(SCRIPT, typeof TIMING === "undefined" ? {} : TIMING, FPS, K.OPENING), end = TL.end;
  var ink = C.ink, dim = C.ink2, faint = C.ink3, blue = C.a, orange = C.b, green = C.c, red = C.d, violet = "#B39DE6";
  var SAID = {};
  SCRIPT.forEach(function (l) { SAID[l.id] = l.say; });

  /* at("a2", "six") is about when the voice gets to that word. A third argument starts the search
     after another word. Drawing to words, and not to fractions, survives a change of script. */
  function at(id, word, after) {
    if (!word) return TL.at(id);
    var i = SAID[id].indexOf(word, after ? SAID[id].indexOf(after) + after.length : 0);
    if (i < 0) throw new Error("no \"" + word + "\" in " + id);
    return TL.at(id, i / SAID[id].length);
  }
  function serif(size, weight) { return (weight || 500) + " " + size + "px " + K.DISPLAY; }
  function mono(size, weight) { return (weight || 600) + " " + size + "px " + K.MONO; }
  function wide(size, s) { return s.length * size * 0.6; }

  /* ---------- the same few things, in every problem ---------- */
  function panel(g, x, y, w, h, a, line) {
    if (a <= 0) return;
    g.globalAlpha = a; g.fillStyle = C.panel; g.strokeStyle = line || C.rule; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); g.stroke(); g.globalAlpha = 1;
  }
  function band(g, x, y, w, h, color, a) {
    if (a <= 0) return;
    g.globalAlpha = a; g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.globalAlpha = 1;
  }
  function tick(g, x, y, size, color, a) {
    if (a <= 0) return;
    K.segment(g, [x, y], [x + size * 0.35, y + size * 0.36], color, size * 0.17, a);
    K.segment(g, [x + size * 0.35, y + size * 0.36], [x + size, y - size * 0.44], color, size * 0.17, a);
  }
  function say(g, s, x, y, size, color, align, a, weight) { if (a > 0) K.text(g, s, x, y, serif(size, weight), color, align, a); }

  /* What goes in and what comes out, over every screen of a problem. */
  function heading(g, t, ch, n, name, what) {
    var a = ease(t, ch.from + 0.1, 0.5);
    K.dot(g, [134, 78], 36, C.panel, a);
    K.text(g, n, 134, 92, serif(44, 600), orange, "center", a);
    K.text(g, name, 194, 94, mono(48), ink, "left", a);
    K.text(g, what, 1810, 92, serif(42), dim, "right", a);
  }

  /* The steps in words, one as each is said, and then the invitation to stop. */
  function steps(g, t, id, rows, lead) {
    var a = during(t, at(id), end(id) + 2.5, 0.4);
    if (a <= 0) return;
    say(g, lead || "The steps, in words", LEFT, 235, 56, dim, "left", a);
    rows.forEach(function (r, i) {
      var y = 375 + i * 150, b = a * ease(t, at(id, r[0]), 0.45), soon = a * ease(t, at(id) + 0.2 * i, 0.45);
      K.dot(g, [LEFT + 45, y - 18], 42, C.panel, soon); K.text(g, r[3] || String(i + 1), LEFT + 45, y + 1, serif(54, 600), orange, "center", Math.max(b, 0.4 * soon));
      say(g, r[1], LEFT + 135, y, 72, ink, "left", lead ? Math.max(b, 0.4 * soon) : b);
      if (r[2]) K.text(g, r[2], 1810, y, mono(48), dim, "right", b);
    });
    var stop = a * ease(t, at(id, "If you have not"), 0.45);
    if (stop > 0) {
      panel(g, LEFT, 830, 1700, 140, stop, C.rule);
      band(g, LEFT + 46, 868, 18, 64, orange, stop); band(g, LEFT + 78, 868, 18, 64, orange, stop);
      say(g, "Not written yet? Stop here, and try it first.", LEFT + 140, 918, 58, ink, "left", stop);
    }
  }

  /* ---------- code ---------- */
  var WORDS = /^(def|return|for|in|if|or|raise|import)$/;
  function pieces(line, names) {
    return (line.match(/"[^"]*"|[A-Za-z_][\w.]*|\d+(?:\.\d+)?|\s+|./g) || []).map(function (p) {
      var color = p[0] === "\"" ? dim : WORDS.test(p) ? violet : names[p] || (/^[A-Za-z_]/.test(p) ? ink : /^\d/.test(p) ? ink : dim);
      return [p, color];
    });
  }
  /* o: { lines, names, top, size, late: {line: when it appears}, lit: [[line, from, to, part of it]],
     fade: [[line, from, to]] }. A line that comes late pushes the ones below it down.
     Gives back where the panel ends, and where a part of a line is. */
  function code(g, t, a, o) {
    var top = o.top || 140, longest = Math.max.apply(null, o.lines.map(function (l) { return l.length; }));
    var size = Math.min(o.size || 40, Math.floor(1650 / (longest * 0.6))), step = Math.round(size * 1.52), y = top + 34, spots = [], focus = 0;
    function late(i) { return o.late && o.late[i] != null ? ease(t, o.late[i], 0.7) : 1; }
    (o.lit || []).forEach(function (l) { focus = Math.max(focus, during(t, l[1], l[2], 0.3)); });
    var rows = o.lines.map(function (s, i) { var r = { y: y, here: late(i) }; y += step * r.here; return r; });
    var bottom = y + 26;
    if (a <= 0) return { bottom: bottom, step: step, size: size };
    panel(g, 90, top, 1740, bottom - top, a);
    o.lines.forEach(function (s, i) {
      var r = rows[i], base = r.y + step * 0.68, on = 0, gone = 0;
      (o.lit || []).forEach(function (l) {
        if (l[0] !== i) return;
        var u = during(t, l[1], l[2], 0.3); on = Math.max(on, u);
        if (u <= 0) return;
        if (l[3]) {
          var from = s.indexOf(l[3]); if (from < 0) throw new Error("no " + l[3] + " in line " + i);
          band(g, 130 + wide(size, s.slice(0, from)) - 7, r.y + 1, wide(size, l[3]) + 14, step - 4, l[4] || orange, a * u * 0.26);
        } else band(g, 104, r.y + 1, 1712, step - 4, ink, a * u * 0.09);
      });
      (o.fade || []).forEach(function (l) { if (l[0] === i) gone = Math.max(gone, during(t, l[1], l[2], 0.4)); });
      var x = 130, b = a * ease(r.here, 0.45, 0.55) * (1 - 0.55 * focus * (1 - on)) * (1 - 0.8 * gone);
      if (b > 0) pieces(s, o.names).forEach(function (p) { K.text(g, p[0], x, base, mono(size, 500), p[1], "left", b); x += wide(size, p[0]); });
    });
    return { bottom: bottom, step: step, size: size };
  }
  /* A few lines of other code, under the real ones: another right answer, or a wrong one. */
  function aside(g, a, y, o) {
    if (a <= 0) return;
    var color = o.wrong ? red : green, size = o.size || 38, step = size * 1.5, h = Math.max(o.lines.length * step + 58, 170), w = o.w || 1130;
    say(g, o.title, 96, y - 22, 46, color, "left", a, 600);
    panel(g, 90, y, w, h, a, color);
    o.lines.forEach(function (s, i) {
      var x = 128, base = y + (h - o.lines.length * step) / 2 + step * (i + 0.7);
      pieces(s, o.names).forEach(function (p) { K.text(g, p[0], x, base, mono(size, 500), p[1], "left", a); x += wide(size, p[0]); });
    });
    var mid = (90 + w + 1830) / 2, b = a * (o.show == null ? 1 : o.show);
    K.arrow(g, [90 + w + 24, y + h / 2], [90 + w + 104, y + h / 2], faint, 8, b);
    K.text(g, o.out, mid + 40, y + h / 2 + (o.note ? 8 : 24), mono(o.big || 76), color, "center", b);
    if (o.note) say(g, o.note, mid + 40, y + h / 2 + 74, 42, dim, "center", b);
  }
  /* The tests, one tick at a time. rows: [word, what goes in, what comes out]. */
  function tests(g, t, id, y, rows) {
    var a = ease(t, at(id) - 0.1, 0.4), n = rows.length, h = 92;
    if (a <= 0) return;
    say(g, "The tests", 96, y - 72, 46, green, "left", a, 600);
    rows.forEach(function (r, i) {
      var b = a * ease(t, at(id, r[0], r[3]), 0.35), base = y + i * h;
      tick(g, 120, base - 16, 40, green, b);
      K.text(g, r[1], 200, base, mono(42, 500), ink, "left", b);
      if (r[2]) K.text(g, r[2], 1290, base, mono(46), green, "right", b);
    });
    var done = a * ease(t, at(id, "It passes"), 0.35), mid = y + (n - 1) * h / 2 - 12;
    panel(g, 1390, mid - 85, 440, 170, done, green);
    tick(g, 1440, mid + 4, 56, green, done); say(g, "It passes", 1522, mid + 20, 60, green, "left", done, 600);
  }

  /* ---------- numbers ---------- */
  /* A list lying down, with its addresses under it if they are asked for. */
  function row(g, v, x, y, o) {
    var w = o.w || 100, h = o.h || 88, a = o.a == null ? 1 : o.a;
    if (a <= 0) return w * v.length;
    if (o.name) K.text(g, o.name, x - 34, y + 16, o.serif ? serif(46, 600) : mono(46), o.color, "right", a);
    K.segment(g, [x, y - h / 2], [x, y + h / 2], faint, 5, a); K.segment(g, [x + w * v.length, y - h / 2], [x + w * v.length, y + h / 2], faint, 5, a);
    [[x, 1], [x + w * v.length, -1]].forEach(function (s) { [-1, 1].forEach(function (d) { K.segment(g, [s[0], y + d * h / 2], [s[0] + 13 * s[1], y + d * h / 2], faint, 5, a); }); });
    v.forEach(function (n, i) {
      var lit = o.lit ? o.lit[i] : 0;
      if (lit > 0) band(g, x + w * i + 10, y - h / 2 + 7, w - 20, h - 14, o.color, a * lit * 0.24);
      K.text(g, String(n).replace("-", "−"), x + w * (i + 0.5), y + 18, mono(o.size || 52), o.color, "center", a);
      if (o.index) K.text(g, String(o.index[i]), x + w * (i + 0.5), y + h / 2 + 42, mono(32, 500), lit > 0.5 ? ink : dim, "center", a * (o.shown == null ? 1 : o.shown));
    });
    return w * v.length;
  }
  /* One thing the computer keeps, and what it holds now: values are [when, what]. */
  function keeps(g, t, name, x, y, w, values, color, a) {
    if (a <= 0) return;
    var now = null, since = 9;
    values.forEach(function (v) { if (t >= v[0]) { now = v[1]; since = t - v[0]; } });
    K.text(g, name, x + w / 2, y - 82, mono(38, 500), dim, "center", a);
    panel(g, x, y - 60, w, 120, a, now === null ? C.rule : color);
    if (now === null) return;
    band(g, x + 8, y - 52, w - 16, 104, color, a * 0.34 * Math.exp(-2.4 * since));
    K.text(g, now, x + w / 2, y + 22, mono(62), color, "center", a * ease(since, 0, 0.25));
  }
  /* Numbers on their way through: each stop is [when, a list or a word, colour, what was done]. */
  function chain(g, t, y, stops, a, size) {
    if (a <= 0) return;
    var gap = 270, cells = stops.map(function (s) { return Array.isArray(s[1]) && String(s[1][0]).length > 2 ? 150 : 104; });
    var widths = stops.map(function (s, i) { return Array.isArray(s[1]) ? cells[i] * s[1].length : wide(size || 68, s[1]); });
    var x = 960 - (widths.reduce(function (n, m) { return n + m; }, 0) + gap * (stops.length - 1)) / 2;
    stops.forEach(function (s, i) {
      var b = a * ease(t, s[0], 0.4);
      if (i) {
        K.arrow(g, [x - gap + 36, y], [x - gap + 36 + (gap - 72) * ease(t, s[0] - 0.25, 0.45), y], faint, 8, a * ease(t, s[0] - 0.25, 0.3));
        say(g, s[3], x - gap / 2, y - 34, 44, dim, "center", b);
      }
      if (Array.isArray(s[1])) row(g, s[1], x, y, { a: b, color: s[2], w: cells[i] });
      else K.text(g, s[1], x, y + 24, mono(size || 68), s[2], "left", b);
      x += widths[i] + gap;
    });
  }
  function lines(g, t, rows, x, y, step, size, a) {
    rows.forEach(function (r, i) { K.rich(g, r[1], x, y + i * step, mono(size), a * ease(t, r[0], 0.4)); });
  }

  /* ---------- pictures ---------- */
  var FLAT = K.sheet(120, 1270, 800), CORNER = K.sheet(150, 1190, 880);
  function picture(g, S, a, arrows) {
    if (a <= 0) return;
    K.grid(g, S, a);
    arrows.forEach(function (r) {
      var tip = S.at(r.v), u = r.grow == null ? 1 : r.grow, zero = S.at([0, 0]);
      K.arrow(g, zero, [K.mix(zero[0], tip[0], u), K.mix(zero[1], tip[1], u)], r.color, r.width || 14, a);
      if (r.name) say(g, r.name, tip[0] + r.tag[0], tip[1] + r.tag[1], 46, r.color, r.tag[2] || "left", a * K.clamp(3 * u - 2), 600);
    });
    K.dot(g, S.at([0, 0]), 10, ink, a);
  }
  /* The heading stays readable over the squared paper. */
  function lid(g, a) {
    if (a <= 0) return;
    var v = g.createLinearGradient(0, 118, 0, 165); v.addColorStop(0, C.bg); v.addColorStop(1, C.bg + "00");
    g.globalAlpha = a; g.fillStyle = C.bg; g.fillRect(0, 0, W, 118); g.fillStyle = v; g.fillRect(0, 118, W, 47); g.globalAlpha = 1;
  }
  function sides(g, S, v, a, u1, u2) {
    if (a <= 0) return;
    var z = S.at([0, 0]), c = S.at([v[0], 0]), p = S.at(v);
    K.segment(g, z, [K.mix(z[0], c[0], u1), z[1]], orange, 8, a * (u1 > 0 ? 1 : 0)); K.segment(g, c, [c[0], K.mix(c[1], p[1], u2)], orange, 8, a * (u2 > 0 ? 1 : 0));
    K.label(g, String(v[0]), (z[0] + c[0]) / 2, z[1] + 62, orange, a * u1, "center", 46); K.label(g, String(v[1]), c[0] + 34, (c[1] + p[1]) / 2 + 14, orange, a * u2, "left", 46);
  }
  function fraction(g, x, y, top, below, a, b, size) {
    if (a <= 0) return;
    var w = Math.max(wide(size, top.map(function (p) { return p[0]; }).join("")), wide(size, below.map(function (p) { return p[0]; }).join(""))) + 30;
    [[top, y - size * 0.45, a], [below, y + size * 1.12, b]].forEach(function (r) {
      K.rich(g, r[0], x - wide(size, r[0].map(function (p) { return p[0]; }).join("")) / 2, r[1], mono(size), r[2]);
    });
    K.segment(g, [x - w / 2, y], [x + w / 2, y], dim, 6, Math.max(a, b));
    return w;
  }

  /* ---------- the code, as it is in solutions.json ---------- */
  var CODE = {
    dot_loop: ["def dot_loop(a: list[float], b: list[float]) -> float:", "    if len(a) != len(b):", "        raise ValueError(\"The lengths of the two lists must be equal.\")", "",
      "    total = 0.0", "    for i in range(len(a)):", "        total += a[i] * b[i]", "    return total"],
    dot_numpy: ["def dot_numpy(a: np.ndarray, b: np.ndarray) -> float:", "    return float(np.dot(a, b))"],
    magnitude_loop: ["import math", "", "def magnitude_loop(v: list[float]) -> float:", "    squared = [x ** 2 for x in v]", "    return math.sqrt(sum(squared))"],
    magnitude: ["def magnitude(v: np.ndarray) -> float:", "    return float(np.sqrt(np.sum(np.square(v))))"],
    normalise: ["def normalise(v: np.ndarray) -> np.ndarray:", "    length = magnitude(v)", "    if length == 0:", "        raise ValueError(\"Cannot normalise a zero vector.\")", "    return v / length"],
    cosine_similarity: ["def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:", "    a_magnitude = magnitude(a)", "    b_magnitude = magnitude(b)", "    if a_magnitude == 0 or b_magnitude == 0:",
      "        raise ValueError(", "            \"Cannot compute cosine similarity with a zero vector.\")", "    return float(np.dot(a, b) / (a_magnitude * b_magnitude))"],
    most_similar: ["def most_similar(query: np.ndarray, library: dict[str, np.ndarray]) -> str:", "    scores = {name: cosine_similarity(query, vector)", "              for name, vector in library.items()}", "    return max(scores, key=scores.get)"]
  };
  var AB = { a: blue, b: green, total: orange }, V = { v: blue, x: blue, squared: orange };
  var OWN = { a: blue, b: green, v: blue, a_magnitude: blue, b_magnitude: green, length: orange, magnitude: violet, normalise: violet };
  var FIND = { query: blue, scores: orange, score: orange, high: orange, cosine_similarity: violet, name: green, best: green, vector: ink };

  /* ---------- 1 ---------- */
  function sigma(g, x, y, a, on) {
    if (a <= 0) return;
    K.text(g, "Σ", x, y + 50, "500 190px Georgia, serif", orange, "center", a * on[2]);
    K.text(g, "n", x, y - 118, mono(46), dim, "center", a * on[0]); K.text(g, "i = 1", x, y + 130, mono(46), dim, "center", a * on[0]);
    [["a", blue, 130], ["b", green, 310]].forEach(function (s) { K.text(g, s[0], x + s[2], y + 28, mono(108), s[1], "left", a * on[1]); K.text(g, "i", x + s[2] + 68, y + 58, mono(52), s[1], "left", a * on[1]); });
    K.text(g, "·", x + 262, y + 24, mono(90), dim, "center", a * on[1]);
  }
  function pairs(g, t, a) {
    var first = at("a7", "place zero"), second = at("a7", "place one"), over = at("a7", "And seven"), y1 = 670, y2 = 830;
    var u = during(t, first, second, 0.3), v = during(t, second, over, 0.3), b = at("a6", "eigh zero");
    row(g, [2, 1], 330, y1, { a: a, name: "a", color: blue, lit: [u, v] }); row(g, [3, 1], 330, y2, { a: a, name: "b", color: green, lit: [u, v] });
    say(g, "You", 110, y1 + 16, 42, blue, "left", a, 600); say(g, "Maya", 110, y2 + 16, 42, green, "left", a, 600);
    /* From the book's addresses to Python's. */
    var book = a * during(t, at("a6", "In a book"), at("a6", "In Python"), 0.3), py = a * ease(t, at("a6", "In Python") + 0.1, 0.4);
    [["1", "2", book], ["0", "1", py]].forEach(function (r) { [0, 1].forEach(function (i) { K.text(g, r[i], 380 + 100 * i, 924, mono(42), orange, "center", r[2]); }); });
    say(g, "in a book", 580, 922, 44, dim, "left", book); say(g, "in Python", 580, 922, 44, dim, "left", py * (1 - ease(t, at("a7"), 0.4)));
    var same = a * during(t, at("a6", "So eigh one"), at("a7"), 0.4);
    K.rich(g, [["a₁", blue], [" is ", dim], ["a[0]", blue], [" is ", dim], ["2", blue]], 800, 770, mono(76), same);
    [[first, second, "2 × 3 = ", "6"], [second, over, "1 × 1 = ", "1"]].forEach(function (r) {
      K.rich(g, [[r[2], dim], [r[3], ink]], 680, 770, mono(76), a * during(t, r[0] + 0.3, r[1], 0.3));
    });
    var holds = a * ease(t, at("a7") - 0.3, 0.4);
    keeps(g, t, "i", 1190, 760, 150, [[first, "0"], [second, "1"]], ink, holds);
    keeps(g, t, "total", 1430, 760, 330, [[at("a7"), "0.0"], [at("a7", "so the total is six"), "6.0"], [at("a7", "so the total is seven"), "7.0"]], orange, holds);
    say(g, "comes back", 1595, 885, 46, orange, "center", holds * ease(t, over, 0.4), 600);
  }

  var SCREEN = {
    start: function (g, t) {
      var a = during(t, at("s1"), at("s2") - 0.1, 0.4);
      ["dot_loop", "dot_numpy", "magnitude_loop", "magnitude", "normalise", "cosine_similarity", "most_similar"].forEach(function (n, i) {
        var b = ease(t, at("s1") + 0.25 * i, 0.4) * (1 - ease(t, at("s2") - 0.3, 0.4)), y = 215 + i * 112;
        K.dot(g, [LEFT + 50, y - 16], 36, C.panel, b); K.text(g, String(i + 1), LEFT + 50, y, serif(46, 600), orange, "center", b); K.text(g, n, LEFT + 120, y, mono(52), ink, "left", b);
      });
      say(g, "This video", 1050, 420, 80, ink, "left", a * ease(t, at("s1", "shows"), 0.4)); say(g, "shows the answers.", 1050, 520, 80, ink, "left", a * ease(t, at("s1", "answers"), 0.4), 600);
      say(g, "Have you tried first?", 1050, 670, 64, orange, "left", a * ease(t, at("s1", "Have you"), 0.4));
      var b = during(t, at("s2"), at("s3") - 0.1, 0.4);
      [["Yours", 130, blue, 0.2], ["Ours", 1000, green, 0.6]].forEach(function (s, n) {
        var c = b * ease(t, at("s2") + s[3], 0.45); panel(g, s[1], 270, 790, 420, c, s[2]); say(g, s[0], s[1] + 44, 350, 60, s[2], "left", c, 600);
        [560, 380, 620, 300].forEach(function (w, k) { band(g, s[1] + 44 + (k && k < 3 ? 60 : 0), 400 + k * 62, n ? w : [500, 610, 330, 420][k], 26, s[2], c * 0.42); });
      });
      say(g, "Different can still be right.", 960, 850, 84, ink, "center", b * ease(t, at("s2", "Yours may"), 0.5));
      var c = during(t, at("s3"), at("s4") - 0.1, 0.4), key = ["by hand", "in words", "the code"], when = [at("s3", "sum by hand"), at("s3", "before there"), at("s3", "any code")];
      say(g, "Stuck on one? Go to its chapter.", LEFT, 250, 80, ink, "left", c);
      key.forEach(function (s, i) {
        var u = c * Math.max(0.35 * ease(t, at("s3") + 0.5 + 0.25 * i, 0.4), ease(t, when[i], 0.4)), x = 110 + i * 590; panel(g, x, 400, 500, 220, u, i ? C.rule : green); say(g, s, x + 250, 530, 68, i ? dim : green, "center", u, 600);
        if (i) K.arrow(g, [x - 78, 510], [x - 12, 510], faint, 8, u);
      });
      say(g, "Watch this, then stop and try again.", LEFT, 760, 64, green, "left", c * ease(t, at("s3", "Watch that"), 0.4));
      var d = during(t, at("s4") - 0.1, end("s4") + 1.4, 0.3), over = ease(t, at("s4", "one turns"), 0.6);
      panel(g, 130, 330, 720, 330, d * Math.max(0.4, ease(t, at("s4", "the maths"), 0.4)), blue); K.text(g, "a · b", 490, 530, mono(120), blue, "center", d * ease(t, at("s4", "the maths"), 0.4));
      panel(g, 1070, 330, 720, 330, d * Math.max(0.4, ease(t, at("s4", "the Python"), 0.4)), violet); K.text(g, "def dot(a, b):", 1430, 515, mono(66), violet, "center", d * ease(t, at("s4", "the Python"), 0.4));
      K.arrow(g, [872, 495], [872 + 176 * over, 495], orange, 14, d * over); say(g, "How does one turn into the other?", 960, 850, 80, ink, "center", d * over);
    },

    p1: function (g, t, ch) {
      var a = during(t, ch.from, at("a4") - 0.1, 0.4), slow = ease(t, at("a3"), 0.5), one = at("a3", "At the first"), two = at("a3", "At the second"), stop = at("a3", "No places");
      picture(g, FLAT, a, [{ v: [2, 1], color: blue, name: "You", tag: [-34, -34, "center"], grow: ease(t, at("a1", "You, two"), 0.8) }, { v: [3, 1], color: green, name: "Maya", tag: [24, 16], grow: ease(t, at("a1", "And Maya"), 0.8) }]);
      lid(g, a); heading(g, t, ch, "1", "dot_loop", "two lists in, one number out");
      if (a > 0) {
        K.rich(g, [["You", blue], [" and ", dim], ["Maya", green]], LEFT, 270, serif(64, 600), a * ease(t, at("a1", "You, two"), 0.4));
        [[["2", " × ", "3", " = ", "6"], "two times three", "is six", one, two], [["1", " × ", "1", " = ", "1"], "One times one", "is one", two, stop]].forEach(function (r, i) {
          var y = 400 + i * 110, lit = during(t, r[3], r[4], 0.3);
          band(g, LEFT - 20, y - 72, 760, 98, ink, a * lit * 0.09); say(g, ["comedy", "horror"][i], LEFT, y, 50, dim, "left", a * ease(t, at("a2", r[1]), 0.4));
          K.rich(g, [[r[0][0], blue], [r[0][1], dim], [r[0][2], green], [r[0][3], dim]], 340, y, mono(64), a * ease(t, at("a2", r[1]), 0.4)); K.text(g, r[0][4], 340 + wide(64, "2 × 3 = "), y, mono(64), ink, "left", a * ease(t, at("a2", r[2]), 0.3));
        });
        K.segment(g, [LEFT, 565], [780, 565], C.rule, 4, a * ease(t, at("a2", "And six"), 0.4)); K.text(g, "7", 340 + wide(64, "2 × 3 = "), 655, mono(80), orange, "left", a * ease(t, at("a2", "seven"), 0.3));
        keeps(g, t, "total", LEFT, 880, 330, [[at("a3", "zero"), "0"], [at("a3", "six"), "6"], [at("a3", "becomes seven"), "7"]], orange, a * slow);
        say(g, "Read it out.", LEFT + 380, 898, 60, orange, "left", a * ease(t, stop, 0.4));
      }
      steps(g, t, "a4", [["Start the", "Start the total at zero"], ["At every", "At every place, multiply and add"], ["And at the end", "Give the total back"]]);

      var c = ease(t, at("a5") - 0.1, 0.5), check = at("a9", "So the lengths"), quiet = [at("a10"), end("a11") + 0.5];
      if (c <= 0) return;
      var box = code(g, t, c, { lines: CODE.dot_loop, names: AB, late: { 1: check, 2: check + 0.1, 3: check + 0.2 }, fade: [[1].concat(quiet), [2].concat(quiet)],
        lit: [[4, at("a5", "The total"), at("a5", "The loop")], [5, at("a5", "The loop"), at("a5", "And at")], [6, at("a5", "The loop"), at("a5", "And at")], [7, at("a5", "And at"), end("a5") + 0.4],
              [5, at("a6", "In Python"), end("a6"), "range(len(a))"], [4, at("a7"), at("a7", "place zero")], [6, at("a7", "place zero"), at("a7", "And seven")], [7, at("a7", "And seven"), end("a7") + 0.4],
              [5, at("a8", "Which places"), at("a8", "what to add")], [6, at("a8", "what to add"), at("a8", "and one total")], [4, at("a8", "and one total"), end("a8")], [7, at("a8", "and one total"), end("a8")],
              [1, check + 0.6, end("a9") + 0.4], [2, at("a9", "And if they"), end("a9") + 0.4]] });
      pairs(g, t, c * during(t, at("a5") + 0.3, at("a8") - 0.1, 0.4));
      var s = c * during(t, at("a8"), at("a9") - 0.1, 0.4);
      sigma(g, 760, 800, s, [ease(t, at("a8", "Which places"), 0.4), ease(t, at("a8", "what to add"), 0.4), 1]);
      say(g, "A sigma is a loop.", 1230, 830, 66, ink, "left", s * ease(t, at("a8", "A sigma"), 0.4));
      var m = c * during(t, at("a9"), at("a10") - 0.1, 0.4), lone = ease(t, at("a9", "that number"), 0.4);
      row(g, [1, 2], 330, 790, { a: m, name: "a", color: blue, w: 120 }); row(g, [1, 2, 3], 330, 940, { a: m, name: "b", color: green, w: 120, lit: [0, 0, lone] });
      band(g, 590, 746, 100, 88, red, m * lone * 0.3); K.text(g, "?", 640, 808, mono(56), red, "center", m * lone);
      say(g, "No partner, so no answer.", 860, 830, 64, red, "left", m * lone); say(g, "Compare the lengths before any sum.", 860, 930, 56, ink, "left", m * ease(t, check, 0.4));
      aside(g, c * during(t, at("a10"), at("a11") - 0.1, 0.4), 770, { wrong: true, title: "Without the check", lines: ["dot_loop([1, 2], [1, 2, 3])"], names: AB, w: 900, out: "5.0", note: "The 3 was never used.", show: ease(t, at("a10", "five"), 0.3) });
      aside(g, c * during(t, at("a11"), at("a12") - 0.1, 0.4), 770, { wrong: true, title: "The return is too far in", lines: ["    for i in range(len(a)):", "        total += a[i] * b[i]", "        return total"], names: AB, w: 900, out: "6.0", note: "It stops after one place.", show: ease(t, at("a11", "six"), 0.3) });
      tests(g, t, "a12", box.bottom + 130, [["one, two, three", "dot_loop([1, 2, 3], [4, 5, 6])", "32"], ["that do not match", "dot_loop([1, 2], [1, 2, 3])", "error"]]);
    },

    p2: function (g, t, ch) {
      heading(g, t, ch, "2", "dot_numpy", "two arrays in, one number out");
      var a = during(t, ch.from + 0.2, end("b2") + 2.5, 0.4), up = ease(t, at("b1", "Multiply"), 0.4), sum = ease(t, at("b1", "and then add"), 0.4);
      if (a > 0) {
        row(g, [2, 1], 400, 290, { a: a, name: "a", color: blue, w: 150, h: 104, size: 62 }); row(g, [3, 1], 400, 440, { a: a, name: "b", color: green, w: 150, h: 104, size: 62 });
        [["1", "Multiply place by place", up, 340], ["2", "Add it all up", sum, 600]].forEach(function (s) { K.dot(g, [1010, s[3] - 18], 42, C.panel, a * s[2]); K.text(g, s[0], 1010, s[3] + 1, serif(54, 600), orange, "center", a * s[2]); say(g, s[1], 1090, s[3], 66, ink, "left", a * s[2]); });
        var six = a * ease(t, at("b2", "Six"), 0.35); K.segment(g, [400, 520], [700, 520], faint, 5, six); row(g, [6, 1], 400, 600, { a: six, name: "a * b", color: ink, w: 150, h: 104, size: 62 });
        K.text(g, "7", 550, 770, mono(96), orange, "center", a * ease(t, at("b2", "seven"), 0.35));
        var stop = a * ease(t, at("b2", "If you have not"), 0.45);
        panel(g, LEFT, 860, 1700, 140, stop); band(g, LEFT + 46, 898, 18, 64, orange, stop); band(g, LEFT + 78, 898, 18, 64, orange, stop); say(g, "Not written yet? Stop here, and look for both halves in one.", LEFT + 140, 948, 58, ink, "left", stop);
      }
      var c = ease(t, at("b3") - 0.1, 0.5);
      if (c <= 0) return;
      code(g, t, c, { lines: CODE.dot_numpy, names: AB, size: 46, top: 160, lit: [[1, at("b3", "it is called"), at("b3", "The float"), "np.dot(a, b)"], [1, at("b3", "The float"), end("b3") + 0.3, "float", violet]] });
      chain(g, t, 620, [[at("b3", "Num pie"), [2, 1], blue], [at("b3", "Num pie") + 0.5, [3, 1], green, "with"], [at("b3", "seven"), "7.0", orange, "np.dot"]], c * during(t, at("b3"), at("b4") - 0.1, 0.4));
      var o = c * during(t, at("b4"), at("b5") - 0.1, 0.4);
      say(g, "Also right", 96, 480, 52, green, "left", o, 600);
      [["np.dot(a, b)", "It is"], ["np.sum(a * b)", "You can multiply"], ["a @ b", "Or you can"]].forEach(function (r, i) {
        var u = o * ease(t, at("b4", r[1]), 0.4), y = 590 + i * 130; panel(g, 90, y - 72, 900, 108, u, green); var x = 130; pieces(r[0], AB).forEach(function (p) { K.text(g, p[0], x, y, mono(50, 500), p[1], "left", u); x += wide(50, p[0]); });
        K.arrow(g, [1020, y - 18], [1110, y - 18], faint, 8, u); K.text(g, "7", 1180, y + 2, mono(66), orange, "center", o * ease(t, at("b4", "All three"), 0.4));
      });
      aside(g, c * during(t, at("b5"), at("b6") - 0.1, 0.4), 560, { wrong: true, title: "Only the first half", lines: ["a * b"], names: AB, w: 700, size: 54, out: "[6, 1]", note: "A list, so there is still adding to do.", show: ease(t, at("b5", "Six"), 0.3) });
      var f = c * during(t, at("b6"), at("b7") - 0.1, 0.4), race = ease(t, at("b6", "only much"), 0.5);
      say(g, "dot_loop", LEFT, 545, 56, dim, "left", f, 600); band(g, LEFT + 330, 502, 1250 * ease(t, at("b6", "only much"), 2.6), 56, faint, f); say(g, "dot_numpy", LEFT, 665, 56, orange, "left", f, 600); band(g, LEFT + 330, 622, 12 * race, 56, orange, f * race);
      say(g, "Two million numbers: usually more than 100 times faster", 960, 860, 62, ink, "center", f * ease(t, at("b6", "With two"), 0.4));
      tests(g, t, "b7", 540, [["thirty-two", "[1, 2, 3]  with  [4, 5, 6]", "32"], ["a hundred random", "100 random numbers", "same"], ["did not write", "no loop in the code", ""]]);
    },

    p3: function (g, t, ch) {
      var a = during(t, ch.from, at("c3") - 0.1, 0.4), u1 = ease(t, at("c1", "three across"), 0.6), u2 = ease(t, at("c1", "four up"), 0.6);
      picture(g, CORNER, a, [{ v: [3, 4], color: blue, grow: ease(t, at("c1", "Take the"), 0.9) }]); sides(g, CORNER, [3, 4], a, u1, u2);
      lid(g, a); heading(g, t, ch, "3", "magnitude_loop", "one list in, one number out");
      if (a > 0) {
        say(g, "How long is this arrow?", LEFT, 270, 64, ink, "left", a);
        lines(g, t, [[at("c2"), [["3 × 3 = ", dim], ["9", ink]]], [at("c2", "Four times"), [["4 × 4 = ", dim], ["16", ink]]], [at("c2", "Together"), [["9 + 16 = ", dim], ["25", ink]]], [at("c2", "And five"), [["√25 = ", dim], ["5", orange]]]], LEFT, 420, 120, 72, a);
        K.label(g, "5", CORNER.at([1.5, 2])[0] - 50, CORNER.at([1.5, 2])[1] - 16, orange, a * ease(t, at("c2", "so this"), 0.4), "center", 60);
      }
      steps(g, t, "c3", [["Square every", "Square every number", "9 and 16"], ["Add the", "Add the squares up", "25"], ["And take", "Take the square root", "5"]]);
      var c = ease(t, at("c4") - 0.1, 0.5);
      if (c <= 0) return;
      var hint = [at("c5"), end("c5")];
      var box = code(g, t, c, { lines: CODE.magnitude_loop, names: V, size: 46, fade: [[3].concat(hint), [4].concat(hint)],
        lit: [[3, at("c4", "First"), at("c4", "Then")], [4, at("c4", "Then"), at("c4", "And then"), "sum(squared)"], [4, at("c4", "And then"), end("c4") + 0.3, "math.sqrt"], [0, at("c4", "which comes"), end("c4") + 0.3], [4, at("c6", "forget"), at("c6", "But look"), "math.sqrt", red]] });
      chain(g, t, 790, [[at("c4"), [3, 4], blue], [at("c4", "Nine"), [9, 16], orange, "square"], [at("c4", "Twenty-five"), "25", orange, "sum"], [at("c4", "Five"), "5.0", green, "root"]], c * during(t, at("c4"), at("c5") - 0.1, 0.4));
      var d = c * during(t, at("c5"), at("c6") - 0.1, 0.4);
      K.text(g, "[3, 4] · [3, 4]", LEFT, 645, mono(56), blue, "left", d * ease(t, at("c5") + 0.5, 0.4));
      K.rich(g, [[" = 9 + 16 = ", dim], ["25", orange]], LEFT + wide(56, "[3, 4] · [3, 4]"), 645, mono(56), d * ease(t, at("c5", "every number"), 0.4));
      aside(g, d * ease(t, at("c5", "So give"), 0.4), 780, { title: "Also right", lines: ["return math.sqrt(dot_loop(v, v))"], names: { v: blue, dot_loop: violet }, w: 1130, size: 46, out: "5.0", show: ease(t, at("c5", "take the root"), 0.4) });
      var e = c * during(t, at("c6"), at("c8") - 0.1, 0.4);
      aside(g, e, 680, { wrong: true, title: "No root", lines: ["return sum(squared)"], names: V, w: 780, size: 46, out: "25", show: ease(t, at("c6", "twenty-five"), 0.3) });
      say(g, "Three across and four up is never 25 long.", LEFT, 980, 62, ink, "left", e * ease(t, at("c6", "It goes three"), 0.4));
      tests(g, t, "c8", box.bottom + 120, [["three and four", "[3, 4]", "5"], ["Three zeros", "[0, 0, 0]", "0"], ["And four ones", "[1, 1, 1, 1]", "2"]]);
    },

    p4: function (g, t, ch) {
      heading(g, t, ch, "4", "magnitude", "one array in, one number out");
      steps(g, t, "d1", [["Square", "Square the whole array", "[9, 16]"], ["add", "Add it up", "25"], ["and take", "Take the square root", "5"]], "The same steps as before, on a whole array");
      var c = during(t, at("d2") - 0.1, at("d7") - 0.2, 0.4);
      if (c > 0) {
        code(g, t, c, { lines: CODE.magnitude, names: V, size: 46, top: 160, lit: [[1, at("d2", "In the middle"), at("d2", "Around them"), "np.square(v)"], [1, at("d2", "Around them"), at("d2", "And around"), "np.sum(np.square(v))"], [1, at("d2", "And around"), end("d2") + 0.3, "np.sqrt(np.sum(np.square(v)))"]] });
        chain(g, t, 640, [[at("d2"), [3, 4], blue], [at("d2", "Nine"), [9, 16], orange, "square"], [at("d2", "Twenty-five"), "25", orange, "sum"], [at("d2", "Five"), "5.0", green, "root"]], c * during(t, at("d2"), at("d3") - 0.1, 0.4));
        var d = c * during(t, at("d3"), at("d4") - 0.1, 0.4), S = K.sheet(105, 1370, 960, [1180, 400, 740, 680]);
        if (d > 0) {
          chain(g, t, 560, [], 0);
          say(g, "The root first, and then the sum", 96, 480, 52, red, "left", d, 600);
          lines(g, t, [[at("d3", "nine goes"), [["√9 = ", dim], ["3", ink]]], [at("d3", "sixteen goes"), [["√16 = ", dim], ["4", ink]]], [at("d3", "And three"), [["3 + 4 = ", dim], ["7", red]]]], LEFT, 620, 120, 72, d);
          K.clip(g, S, function () { for (var i = -2; i <= 6; i++) { K.segment(g, S.at([i, -2]), S.at([i, 6]), C.paper, 2, d); K.segment(g, S.at([-2, i]), S.at([6, i]), C.paper, 2, d); } });
          K.arrow(g, S.at([0, 0]), S.at([3, 4]), blue, 12, d); var go = ease(t, at("d3", "That is the walk"), 1.4);
          K.segment(g, S.at([0, 0]), S.at([3 * Math.min(1, go * 2), 0]), red, 10, d * (go > 0 ? 1 : 0)); if (go > 0.5) K.segment(g, S.at([3, 0]), S.at([3, 4 * (go * 2 - 1)]), red, 10, d);
          K.label(g, "5", S.at([1.5, 2])[0] - 44, S.at([1.5, 2])[1] - 10, blue, d, "center", 52); K.label(g, "7", S.at([3, 2])[0] + 34, S.at([3, 2])[1], red, d * ease(t, at("d3", "sides"), 0.4), "left", 46);
        }
        aside(g, c * during(t, at("d4"), at("d5") - 0.1, 0.4), 520, { title: "The same work, one step at a time", lines: ["squares = np.square(v)", "total = np.sum(squares)", "return float(np.sqrt(total))"], names: { v: blue, squares: orange, total: orange }, w: 1000, size: 46, out: "5.0" });
        aside(g, c * during(t, at("d5"), at("d6") - 0.1, 0.4), 560, { title: "In your own work", lines: ["np.linalg.norm(v)"], names: V, w: 860, size: 54, out: "5.0", note: "norm is another word for length" });
        var e = c * ease(t, at("d6"), 0.4);
        if (e > 0) {
          [["magnitude_loop([2, 1])", "test that"], ["magnitude([2, 1])", "Give the same"]].forEach(function (r, i) { var y = 570 + i * 130, u = e * ease(t, at("d6", r[1]), 0.4); K.text(g, r[0], LEFT + 20, y, mono(54, 500), ink, "left", u); K.arrow(g, [900, y - 18], [990, y - 18], faint, 8, u); K.text(g, "2.236…", 1040, y, mono(62), green, "left", e * ease(t, at("d6", "about two"), 0.4)); });
          var ok = e * ease(t, at("d6", "They agree"), 0.35); panel(g, 1390, 530, 440, 170, ok, green); tick(g, 1440, 620, 56, green, ok); say(g, "They agree", 1518, 634, 52, green, "left", ok, 600);
        }
      }
      var f = during(t, at("d7"), ch.to, 0.5);
      if (f > 0) {
        [["The dot product", "dot_loop", "dot_numpy", 110, blue, "two programs"], ["The length", "magnitude_loop", "magnitude", 1000, orange, "and two for"]].forEach(function (s) {
          var u = f * ease(t, at("d7", s[5]), 0.4); panel(g, s[3], 190, 810, 330, u, s[4]); say(g, s[0], s[3] + 48, 275, 62, s[4], "left", u, 600); K.text(g, s[1], s[3] + 48, 370, mono(50, 500), ink, "left", u); K.text(g, s[2], s[3] + 48, 455, mono(50, 500), ink, "left", u);
        });
        ["normalise", "cosine_similarity", "most_similar"].forEach(function (s, i) { var u = f * ease(t, at("d7", "The last three") + 0.3 * i, 0.4), x = 110 + i * 580; panel(g, x, 610, 540, 120, u); K.text(g, s, x + 270, 686, mono(44, 500), dim, "center", u); });
        say(g, "A good place for a break.", 960, 910, 78, ink, "center", f * ease(t, at("d7", "So this"), 0.5));
        var left = f * during(t, end("d7") + 0.8, end("d7") + 9.6, 0.4); K.segment(g, [660, 975], [1260, 975], C.rule, 8, left); K.segment(g, [660, 975], [660 + 600 * K.clamp((t - end("d7") - 0.8) / 8.8), 975], green, 8, left);
      }
    },

    p5: function (g, t, ch) {
      var a = during(t, ch.from, at("e3") - 0.1, 0.4), S = CORNER, shrink = ease(t, at("e2", "Divide"), 1.4), v = [K.mix(3, 0.6, shrink), K.mix(4, 0.8, shrink)];
      picture(g, S, a, [{ v: v, color: shrink > 0.5 ? orange : blue, grow: ease(t, ch.from + 0.4, 0.8) }]);
      if (a > 0) {
        K.dashed(g, S.at([0, 0]), S.at([3, 4]), blue, 6, a * ease(t, at("e2"), 0.5), [2, 15]);
        K.clip(g, S, function () { g.globalAlpha = a * ease(t, at("e1", "one long"), 0.6); g.strokeStyle = green; g.lineWidth = 5; g.setLineDash([3, 13]); g.lineCap = "round"; g.beginPath(); g.arc(S.x, S.y, S.U, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; });
        K.label(g, "one long", S.x + S.U + 22, S.y - 26, green, a * ease(t, at("e1", "one long"), 0.5), "left", 40);
      }
      lid(g, a); heading(g, t, ch, "5", "normalise", "an arrow in, an arrow out");
      if (a > 0) {
        var both = 1 - ease(t, at("e2") - 0.2, 0.4);
        say(g, "The same way,", LEFT, 400, 76, ink, "left", a * both * ease(t, at("e1", "It points"), 0.4)); say(g, "but one long.", LEFT, 500, 76, green, "left", a * both * ease(t, at("e1", "and it is"), 0.4));
        row(g, [3, 4], 240, 300, { a: a * ease(t, at("e2"), 0.4), color: blue, name: "v", w: 130, h: 100, size: 62 });
        lines(g, t, [[at("e2", "The length"), [["length = ", dim], ["5", orange]]], [at("e2", "Divide"), [["3 ÷ 5 = ", dim], ["0.6", ink]]], [at("e2", "and zero point"), [["4 ÷ 5 = ", dim], ["0.8", ink]]]], LEFT, 480, 125, 72, a);
      }
      steps(g, t, "e3", [["Find the", "Find the length", "5"], ["Then divide", "Divide by it", "[0.6, 0.8]"], ["an arrow with", "What if there is no length?", "[0, 0]", "?"]]);
      var c = ease(t, at("e4") - 0.1, 0.5), ask = at("e6", "Is the");
      if (c <= 0) return;
      var hold = [at("e7"), at("e9") - 0.1], box = code(g, t, c, { lines: CODE.normalise, names: OWN, size: 42, late: { 2: at("e6"), 3: at("e6") + 0.1 }, fade: [[2].concat(hold), [3].concat(hold)],
        lit: [[1, at("e4", "The fourth"), at("e4", "You could"), "magnitude(v)", violet], [4, at("e5"), at("e5", "That new")], [2, ask, end("e6") + 0.3], [3, at("e6", "and the program"), end("e6") + 0.3]] });
      var b = c * during(t, at("e4"), at("e6") - 0.1, 0.4), twice = ease(t, at("e4", "You could"), 0.4) * (1 - ease(t, at("e5") - 0.2, 0.3));
      chain(g, t, 610, [[at("e4"), [3, 4], blue], [at("e4", "Five"), "5.0", orange, "magnitude"]], b * (1 - ease(t, at("e4", "You could") - 0.1, 0.3)));
      say(g, "One copy to look after, and not two.", 960, 640, 68, ink, "center", b * twice); say(g, "Write it once, then call it by name.", 960, 740, 60, dim, "center", b * twice * ease(t, at("e4", "there would"), 0.4));
      chain(g, t, 640, [[at("e5"), [3, 4], blue], [at("e5", "Three becomes"), ["0.6", "0.8"], green, "÷ 5"]], b * ease(t, at("e5") - 0.1, 0.3));
      var z = c * during(t, at("e6"), at("e7") - 0.1, 0.4), S0 = [1300, 800];
      row(g, [0, 0], 330, 790, { a: z, color: ink, name: "v", w: 130, h: 104, size: 62 }); K.rich(g, [["length = ", dim], ["0", red]], 700, 812, mono(68), z * ease(t, ask, 0.4)); say(g, "No length, so no direction.", 330, 950, 62, red, "left", z * ease(t, at("e6", "Then there"), 0.4));
      aside(g, c * during(t, at("e7"), at("e9") - 0.1, 0.4), 700, { wrong: true, title: "Without the question", lines: ["np.zeros(3) / 0.0"], names: {}, w: 760, size: 50, out: "[nan nan nan]", big: 64, note: "“not a number”, and only a warning", show: ease(t, at("e7", "In every"), 0.4) });
      say(g, "And later:  nan + 1 = nan", 96, 985, 56, dim, "left", c * during(t, at("e7", "And whatever"), at("e9") - 0.1, 0.4));
      tests(g, t, "e9", box.bottom + 130, [["zero point six", "normalise([3, 4])", "[0.6, 0.8]"], ["normalises a longer", "the length of the answer", "1"], ["three zeros", "normalise([0, 0, 0])", "error"]]);
    },

    p6: function (g, t, ch) {
      var a = during(t, ch.from, at("f3") - 0.1, 0.4);
      picture(g, FLAT, a, [{ v: [2, 1], color: blue, name: "You", tag: [-34, -34, "center"], grow: ease(t, ch.from + 0.4, 0.8) }, { v: [3, 1], color: green, name: "Maya", tag: [24, 16], grow: ease(t, ch.from + 0.7, 0.8) }]);
      lid(g, a); heading(g, t, ch, "6", "cosine_similarity", "two arrays in, one number out");
      if (a > 0) {
        say(g, "The fair score", LEFT, 270, 64, ink, "left", a);
        lines(g, t, [[at("f2", "The dot"), [["dot product  ", dim], ["7", ink]]], [at("f2", "two point"), [["your length  ", dim], ["2.24", blue]]], [at("f2", "three point"), [["Maya's       ", dim], ["3.16", green]]]], LEFT, 410, 100, 56, a);
        fraction(g, 330, 800, [["7", ink]], [["2.24", blue], [" × ", dim], ["3.16", green]], a * ease(t, at("f2", "Seven"), 0.4), a * ease(t, at("f2", "divided"), 0.4), 56); K.rich(g, [["= ", dim], ["0.99", orange]], 580, 820, mono(72), a * ease(t, at("f2", "is zero"), 0.4));
      }
      steps(g, t, "f3", [["Find both", "Find both lengths", "magnitude"], ["Take the", "Take the dot product", "np.dot"], ["And divide", "Divide by the two lengths, multiplied"]]);
      var c = ease(t, at("f4") - 0.1, 0.5), ask = at("f8");
      if (c <= 0) return;
      var gone = [at("f9"), at("f11") - 0.1], box = code(g, t, c, { lines: CODE.cosine_similarity, names: OWN, late: { 3: ask, 4: ask + 0.1, 5: ask + 0.2 }, fade: [[1].concat([at("f9"), at("f10")]), [2].concat([at("f9"), at("f10")]), [3].concat(gone), [4].concat(gone), [5].concat(gone), [6].concat([at("f9"), at("f10")])],
        lit: [[1, at("f4", "One for"), end("f4") + 0.2], [2, at("f4", "One for") + 0.4, end("f4") + 0.2], [6, at("f5", "Above"), at("f5", "Below"), "np.dot(a, b)"], [6, at("f5", "Below"), end("f5") + 0.3, "(a_magnitude * b_magnitude)"], [6, at("f7"), end("f7"), "(a_magnitude * b_magnitude)"], [3, ask + 0.5, end("f8")], [4, at("f8", "so raise"), end("f8")], [5, at("f8", "so raise"), end("f8")], [1, at("f10", "If you call"), end("f10"), "magnitude(a)"], [2, at("f10", "If you call"), end("f10"), "magnitude(b)"]] });
      var b = c * during(t, at("f4"), at("f5") - 0.1, 0.4);
      [["You", blue, "2.236…", 330], ["Maya", green, "3.162…", 1130]].forEach(function (s, i) { var u = b * ease(t, at("f4", "One for") + 0.4 * i, 0.4); say(g, s[0], s[3], 640, 66, s[1], "left", b, 600); K.text(g, s[2], s[3], 750, mono(78), s[1], "left", u); });
      var d = c * during(t, at("f5"), at("f6") - 0.1, 0.4);
      fraction(g, 620, 740, [["a", blue], [" · ", dim], ["b", green]], [["|a|", blue], [" × ", dim], ["|b|", green]], d * ease(t, at("f5", "Above"), 0.4), d * ease(t, at("f5", "Below"), 0.4), 88);
      say(g, "the dot product", 1010, 690, 60, dim, "left", d * ease(t, at("f5", "Above"), 0.4)); say(g, "the two lengths", 1010, 850, 60, dim, "left", d * ease(t, at("f5", "Below"), 0.4));
      var e = c * during(t, at("f6"), at("f6b") - 0.1, 0.4);
      [["Maya", green, "7", "7.07", "0.99", "For you and Maya", "Zero point nine", 420], ["Zara", orange, "9", "12.04", "0.75", "For you and Zara", "Zero point seven", 1310]].forEach(function (s) {
        var u = e * ease(t, at("f6", s[5]), 0.4); say(g, "You and " + s[0], s[7], 610, 58, s[1], "center", u, 600); fraction(g, s[7] - 125, 770, [[s[2], ink]], [[s[3], ink]], u, u, 68); K.rich(g, [["= ", dim], [s[4], s[1]]], s[7] + 45, 794, mono(76), e * ease(t, at("f6", s[6]), 0.4));
      });
      say(g, "Maya wins, as before.", 960, 985, 62, green, "center", e * ease(t, at("f6", "So Maya"), 0.4));
      var r = c * during(t, at("f6b"), at("f7") - 0.1, 0.4);
      K.rich(g, [["2.24 × 3.16 = ", dim], ["7.08", ink]], LEFT, 640, mono(66), r); say(g, "rounded first", 1810, 640, 56, dim, "right", r);
      K.rich(g, [["2.23606… × 3.16227… = ", dim], ["7.07", green]], LEFT, 790, mono(66), r * ease(t, at("f6b", "The computer"), 0.4)); say(g, "rounded last", 1810, 790, 56, green, "right", r * ease(t, at("f6b", "until"), 0.4));
      aside(g, c * during(t, at("f7"), at("f8") - 0.1, 0.4), 640, { wrong: true, title: "Without the brackets", lines: ["np.dot(a, b) / a_magnitude * b_magnitude"], names: OWN, w: 1130, size: 42, out: "9.9", note: "It should never be above 1.", show: ease(t, at("f7", "nine point"), 0.3) });
      K.rich(g, [["7", ink], [" ÷ ", dim], ["2.24", blue], [" × ", dim], ["3.16", green], [" = ", dim], ["9.9", red]], 96, 945, mono(56), c * during(t, at("f7", "It divides"), at("f8") - 0.1, 0.4));
      var z = c * during(t, at("f8") + 0.4, at("f9") - 0.1, 0.4);
      row(g, [0, 0], 250, 790, { a: z, color: red, w: 120, name: "a" }); row(g, [3, 1], 700, 800, { a: z, color: green, w: 120, name: "b" }); say(g, "Which way does this point?", 1020, 818, 60, red, "left", z * ease(t, at("f8", "An arrow"), 0.4)); say(g, "Nothing to compare, so raise an error.", LEFT, 960, 60, ink, "left", z * ease(t, at("f8", "so raise"), 0.4));
      aside(g, c * during(t, at("f9"), at("f10") - 0.1, 0.4), 720, { title: "Also right", lines: ["return float(np.dot(normalise(a),", "                    normalise(b)))"], names: OWN, w: 1130, size: 44, out: "0.99", show: ease(t, at("f9", "take the"), 0.4) });
      var m = c * during(t, at("f10"), at("f11") - 0.1, 0.4);
      [["normalise(a)", "[0.89, 0.45]", "an arrow", red, "If you call", 760], ["magnitude(a)", "2.236…", "a number", green, "where you meant", 900]].forEach(function (s) { var u = m * ease(t, at("f10", s[4]), 0.4); K.text(g, s[0], LEFT, s[5], mono(56), violet, "left", u); K.arrow(g, [590, s[5] - 18], [680, s[5] - 18], faint, 8, u); K.text(g, s[1], 730, s[5], mono(58), s[3], "left", u); say(g, s[2], 1290, s[5], 60, s[3], "left", u); });
      say(g, "“The truth value of an array … is ambiguous”", LEFT, 1015, 50, dim, "left", m * ease(t, at("f10", "Python then"), 0.4));
      tests(g, t, "f11", box.bottom + 122, [["The same", "same direction", "1"], ["A corner", "a corner", "0"], ["Opposite", "opposite", "-1".replace("-", "−")], ["And halfway", "halfway to the corner", "0.7071"]]);
    },

    p7: function (g, t, ch) {
      heading(g, t, ch, "7", "most_similar", "a search and pages in, one name out");
      var a = during(t, ch.from + 0.2, at("g4") - 0.1, 0.4), q = ease(t, at("g2", "Fix a"), 0.4);
      if (a > 0) {
        ["bicycles", "repairing", "baking"].forEach(function (s, i) { say(g, s, 1005 + 160 * i, 225, 36, dim, "center", a); });
        say(g, "Search: “fix a flat tyre”", LEFT, 320, 60, blue, "left", a, 600); row(g, [4, 3, 0], 925, 300, { a: a * q, color: blue, w: 160 });
        K.segment(g, [LEFT, 385], [1810, 385], C.rule, 4, a);
        PAGES.forEach(function (p, i) {
          var y = 480 + i * 125, u = a * ease(t, at("g2", "every page") + 0.18 * i, 0.4), win = i === 0 ? ease(t, at("g3", "Then you"), 0.4) : 0, s = a * ease(t, at("g3", p[3]), 0.35);
          band(g, LEFT - 20, y - 62, 1740, 106, green, a * win * 0.16); say(g, p[0], LEFT, y + 6, 56, win > 0.5 ? green : ink, "left", a * ease(t, ch.from + 0.4 + 0.15 * i, 0.4)); row(g, p[1], 925, y - 10, { a: u, color: ink, w: 160, h: 80, size: 46 }); K.text(g, p[2], 1800, y + 8, mono(62), i ? orange : green, "right", s);
        });
        say(g, "fair score", 1810, 320, 44, orange, "right", a * ease(t, at("g3"), 0.4));
        say(g, "Read out the name beside the highest score.", LEFT, 1010, 56, green, "left", a * ease(t, at("g3", "and read"), 0.4));
      }
      steps(g, t, "g4", [["Score every", "Score every page", "cosine_similarity"], ["Then give", "Give back the name with the best score", "max"]]);
      var c = ease(t, at("g5") - 0.1, 0.5);
      if (c <= 0) return;
      var quiet = [at("g8"), at("g9") - 0.1], box = code(g, t, c * (1 - during(t, quiet[0], quiet[1], 0.4)), { lines: CODE.most_similar, names: FIND,
        lit: [[2, at("g5", "goes through"), at("g5", "and calls")], [1, at("g5", "and calls"), at("g5", "Every score"), "cosine_similarity(query, vector)", violet], [1, at("g5", "Every score"), end("g5") + 0.2, "name", green], [3, at("g6"), at("g6", "That is what")], [3, at("g6", "That is what"), end("g6") + 0.4, "key=scores.get"], [3, at("g7", "And what"), end("g7") + 0.4]] });
      var b = c * during(t, at("g5"), at("g8") - 0.1, 0.4), by = ease(t, at("g6", "It compares"), 0.4), name = ease(t, at("g6", "what it gives"), 0.4);
      if (b > 0) {
        K.text(g, "scores", LEFT, 505, mono(48), orange, "left", b);
        PAGES.forEach(function (p, i) {
          var y = 595 + i * 98, u = b * ease(t, at("g5", "Every score") + 0.55 * i, 0.35), named = b * ease(t, at("g5") + 0.4 + 0.2 * i, 0.35), win = i ? 0 : ease(t, at("g7"), 0.4); band(g, LEFT - 20, y - 62, 1180, 90, green, b * win * 0.16);
          band(g, 950, y - 56, 290, 78, orange, b * by * (1 - win) * 0.2); K.text(g, "\"" + p[0] + "\"", LEFT, y, mono(44, 500), i || !win ? ink : green, "left", named); K.text(g, p[2], 1200, y, mono(54), orange, "right", u);
        });
        say(g, "compared", 1330, 640, 56, orange, "left", b * by); say(g, "by score", 1330, 705, 56, orange, "left", b * by); say(g, "gives back", 1330, 815, 56, green, "left", b * name); say(g, "the name", 1330, 880, 56, green, "left", b * name);
      }
      var l = c * during(t, at("g8"), at("g9") - 0.1, 0.4);
      aside(g, l, 260, { title: "Also right", lines: ["best, high = None, -2", "for name, vector in library.items():", "    score = cosine_similarity(query, vector)", "    if score > high:", "        best, high = name, score", "return best"], names: FIND, w: 1180, size: 42, out: "a name", big: 60 });
      say(g, "-2 is lower than any real score, so the first page always gets in.".replace("-", "−"), 96, 790, 54, dim, "left", l * ease(t, at("g8", "Start with"), 0.4));
      say(g, "A higher score takes its place.", 96, 880, 54, dim, "left", l * ease(t, at("g8", "whenever"), 0.4));
      aside(g, c * during(t, at("g9"), at("g10") - 0.1, 0.4), 620, { wrong: true, title: "Only the biggest score", lines: ["max(scores.values())"], names: FIND, w: 860, size: 50, out: "0.96", note: "But whose is it?", show: ease(t, at("g9", "zero point"), 0.3) });
      var d = c * during(t, at("g10"), at("g11") - 0.1, 0.4);
      say(g, "With the dot product", 96, 510, 52, red, "left", d, 600); say(g, "The tests do not catch this one.", 1810, 510, 48, dim, "right", d * ease(t, at("g10", "Be careful"), 0.4));
      PAGES.forEach(function (p, i) { var y = 610 + i * 100, u = d * ease(t, at("g10") + 0.3 + 0.2 * i, 0.4), win = i === 1 ? ease(t, at("g10", "wins"), 0.4) : 0; band(g, LEFT - 20, y - 62, 1740, 90, red, d * win * 0.18); say(g, p[0], LEFT, y, 52, win > 0.5 ? red : ink, "left", u); band(g, 900, y - 40, 14 * p[4], 44, win > 0.5 ? red : faint, u * 0.7); K.text(g, String(p[4]), 1800, y, mono(54), win > 0.5 ? red : dim, "right", u); });
      tests(g, t, "g11", box.bottom + 150, [["close to food", "a search about food", "cooking or baking"], ["close to Python", "a search about Python", "python"]]);
      ["python", "rust", "cooking", "baking"].forEach(function (s, i) { K.text(g, s, 130 + 330 * i, box.bottom + 400, mono(48, 500), dim, "left", ease(t, at("g11", ["Python", "rust", "cooking", "baking"][i]), 0.35)); });
    },

    fit: function (g, t) {
      var a = during(t, at("z1"), at("z2") - 0.1, 0.4);
      function box(name, x, y, color, u) { panel(g, x, y, 480, 120, a * u, color); K.text(g, name, x + 240, y + 76, mono(name.length > 14 ? 40 : 44, 500), color, "center", a * u); }
      if (a > 0) {
        var n = ease(t, at("z1", "The length is"), 0.4), f = ease(t, at("z1", "The dot product"), 0.4), s = ease(t, at("z1", "And the fair"), 0.4);
        say(g, "Each one is built from the ones before", 960, 160, 68, ink, "center", a);
        box("dot product", 120, 300, blue, 1); box("magnitude", 120, 640, orange, 1); box("normalise", 720, 790, orange, Math.max(0.25, n)); box("cosine_similarity", 720, 450, green, Math.max(0.25, f)); box("most_similar", 1320, 450, violet, Math.max(0.25, s));
        K.arrow(g, [608, 715], [712, 840], orange, 9, a * n); K.arrow(g, [608, 375], [712, 480], blue, 9, a * f); K.arrow(g, [608, 680], [712, 545], orange, 9, a * f); K.arrow(g, [1208, 510], [1312, 510], green, 9, a * s);
        say(g, "Small programs, each doing one thing.", 960, 1030, 56, dim, "center", a * ease(t, at("z1", "Small"), 0.4));
      }
      var b = during(t, at("z2"), at("z3") - 0.1, 0.4);
      [["Yours", 130, blue, 0.1], ["Ours", 1000, green, 0.5]].forEach(function (s, n) {
        var c = b * ease(t, at("z2") + s[3], 0.45); panel(g, s[1], 210, 790, 420, c, s[2]); say(g, s[0], s[1] + 44, 290, 60, s[2], "left", c, 600);
        [560, 380, 620, 300].forEach(function (w, k) { var odd = k === 2 ? ease(t, at("z2", "one thing"), 0.4) : 0; band(g, s[1] + 44 + (k && k < 3 ? 60 : 0), 340 + k * 62, n ? w : [560, 380, 420, 300][k], 26, odd > 0.5 ? orange : s[2], c * (0.42 + 0.5 * odd)); });
      });
      say(g, "Find one thing that is different.", 960, 780, 76, ink, "center", b * ease(t, at("z2", "find one"), 0.4)); say(g, "Can you say what every line does?", 960, 900, 64, orange, "center", b * ease(t, at("z2", "What matters"), 0.4));
      var c = during(t, at("z3"), at("z4") - 0.1, 0.4), blink = Math.floor(t * 1.6) % 2 ? 1 : 0;
      say(g, "Tomorrow", LEFT, 230, 84, orange, "left", c, 600); panel(g, LEFT, 320, 1700, 330, c); K.segment(g, [LEFT + 50, 380], [LEFT + 50, 436], ink, 6, c * blink);
      say(g, "An empty file, and one of the seven, without looking.", LEFT, 780, 66, ink, "left", c * ease(t, at("z3", "Open an"), 0.4)); say(g, "If it does not come, watch its chapter again.", LEFT, 890, 58, dim, "left", c * ease(t, at("z3", "If it does not"), 0.4));
      var d = during(t, at("z4"), at("z5") - 0.1, 0.4);
      panel(g, 560, 350, 800, 220, d, violet); K.text(g, "stretch.py", 960, 488, mono(88), violet, "center", d); say(g, "This one is yours to find out.", 960, 740, 76, ink, "center", d * ease(t, at("z4", "I am not"), 0.4));
      var e = during(t, at("z5"), end("z5") + 0.5, 0.4), S = K.sheet(150, 700, 780, [0, 0, 1920, 1080]);
      if (e > 0) {
        var gap = ease(t, at("z5", "how far"), 0.8), p = S.at([2, 1]), r = S.at([1, 2.6]);
        K.arrow(g, S.at([0, 0]), p, blue, 15, e); K.arrow(g, S.at([0, 0]), r, green, 15, e); K.dot(g, S.at([0, 0]), 11, ink, e); K.dashed(g, p, [K.mix(p[0], r[0], gap), K.mix(p[1], r[1], gap)], orange, 9, e * (gap > 0 ? 1 : 0), [2, 18]);
        say(g, "Next: how far apart are they?", 960, 950, 76, ink, "center", e * ease(t, at("z5", "we will"), 0.5));
      }
      K.exit(g, t, end("z5") + 0.5, "See you in the next one.");
    }
  };
  /* A page, its three numbers, its fair score, the words that say it, and its dot product. */
  var PAGES = [["Repairing punctures", [3, 4, 0], "0.96", "Zero point nine", 24], ["A history of the bicycle", [10, 0, 0], "0.80", "Zero point eight", 40], ["Mend your oven", [0, 3, 4], "0.36", "Zero point three", 9], ["Easy bread", [0, 0, 5], "0.00", "And zero", 0]];

  function draw(g, t) {
    g.globalAlpha = 1; g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    var ch = TL.chapters.filter(function (c) { return t >= c.from; }).pop() || TL.chapters[0], last = ch === TL.chapters[TL.chapters.length - 1];
    if (ch === TL.chapters[0]) K.intro(g, t, 0.2, TITLE);
    SCREEN[ch.key](g, t, ch);
    var veil = 1 - Math.min(ease(t, ch.from, 0.5), last ? 1 - ease(t, ch.to - 0.8, 0.8) : 1 - ease(t, ch.to - 0.45, 0.45));
    if (veil > 0) { g.globalAlpha = veil; g.fillStyle = C.bg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  /* ---------- sound ----------
     The way in and the way out, the tune at the break, a chord each time the tests pass, and a
     harp string when an answer lands. Nothing under an explanation. */
  var CUES = [[0.2, "theme", "intro"], [end("d7") + 0.75, "theme", "part-2"], [end("z5") + 0.5, "theme", "exit"]];
  ["a12", "b7", "c8", "e9", "f11", "g11"].forEach(function (id) { CUES.push([at(id, "It passes") + 0.25, "theme", "answer"]); });
  CUES.push([at("d6", "They agree") + 0.25, "theme", "answer"]);
  [["a2", "seven", "d5"], ["a4", "If you have", "g4"], ["a7", "And seven", "d5"], ["a10", "five", "d4"], ["a11", "six", "d4"], ["b2", "seven", "d5"], ["b2", "If you have", "g4"], ["b3", "seven", "d5"], ["c2", "so this", "d5"], ["c3", "If you have", "g4"], ["c4", "Five", "d5"], ["c6", "twenty-five", "d4"],
   ["d1", "If you have", "g4"], ["d2", "Five", "d5"], ["d3", "make seven", "d4"], ["e2", "and zero point", "d5"], ["e3", "If you have", "g4"], ["e5", "and four", "d5"], ["e7", "In every", "d4"], ["f2", "is zero", "d5"], ["f3", "If you have", "g4"], ["f6", "Zero point nine", "d5"], ["f6", "Zero point seven", "b4"], ["f7", "nine point", "d4"],
   ["g3", "Then you", "d5"], ["g4", "If you have", "g4"], ["g7", "repairing", "d5"], ["g9", "zero point", "d4"], ["g10", "wins", "d4"]
  ].forEach(function (p) { CUES.push([at(p[0], p[1]) + 0.2, "theme", "pluck-" + p[2], 0.6]); });

  return { lines: TL.lines, chapters: TL.chapters, cues: CUES, shapes: { wide: { width: W, height: H } }, fps: FPS, duration: TL.duration, draw: draw, title: TITLE,
           code: CODE, fonts: ["500 56px Newsreader", "600 96px Newsreader", '500 46px "IBM Plex Mono"', '600 66px "IBM Plex Mono"'] };
})();
