/* The drawings for everything after the plain words in "What is a vector?". scene.js draws part one, and
 * hands over its own tools (X), so that both halves use the same people, colours and sheet.
 */
var DEEPER = function (X) {
  "use strict";
  var K = KIT, C = K.C, ease = K.ease, at = X.at, end = X.end, note = X.note, panel = X.panel, WHO = X.WHO;
  var ink = C.ink, dim = C.ink2, faint = C.ink3, blue = C.a, orange = C.b, green = C.c, red = C.d, violet = "#B39DE6", LEFT = 110, MID = 960;
  var mono = function (n) { return "600 " + n + "px " + K.MONO; }, serif = function (n, w) { return (w || 500) + " " + n + "px " + K.DISPLAY; };

  /* ---------- small tools ---------- */
  function on(id, f, s) { return ease(X.now, at(id, f), s || 0.45); }
  function till(id, f, s) { return 1 - ease(X.now, at(id, f), s || 0.45); }
  function say(g, s, x, y, size, color, align, a, weight) { if (a > 0) K.text(g, s, x, y, serif(size, weight), color || ink, align || "left", a); }
  function num(g, s, x, y, size, color, align, a) { if (a > 0) K.text(g, typeof s === "number" ? K.tidy(s) : s, x, y, mono(size), color || ink, align || "center", a); }
  function wide(g, s, size) { g.font = mono(size); return g.measureText(s).width; }
  /* A sum in the middle of the screen: its parts keep their own colours. */
  function sums(g, parts, x, y, size, a) {
    if (a <= 0) return;
    var w = wide(g, parts.map(function (p) { return p[0]; }).join(""), size);
    K.rich(g, parts, x - w / 2, y, mono(size), a);
  }
  /* A letter with a small number beside it. It answers with where it ends. */
  function letter(g, s, i, x, y, size, color, a) {
    var w = K.text(g, s, x, y, "italic " + serif(size, 600), color, "left", a);
    if (i !== "") w += 3 + K.text(g, i, x + w + 3, y + size * 0.2, serif(size * 0.55, 600), color, "left", a);
    return x + w;
  }
  /* a₁ × b₁ + a₂ × b₂, piece by piece, from the left. */
  function spell(g, parts, x, y, size, a) {
    parts.forEach(function (p) {
      if (p.length > 2) x = letter(g, p[0], p[1], x, y, size, p[2], a);
      else x += K.text(g, p[0], x, y, serif(size), p[1], "left", a);
    });
    return x;
  }
  function spelled(g, parts, size) {
    return parts.reduce(function (w, p) {
      g.font = "italic " + serif(size, 600);
      if (p.length < 3) { g.font = serif(size); return w + g.measureText(p[0]).width; }
      w += g.measureText(p[0]).width;
      if (p[1] !== "") { g.font = serif(size * 0.55, 600); w += 3 + g.measureText(p[1]).width; }
      return w;
    }, 0);
  }
  function middle(g, parts, x, y, size, a) { if (a > 0) spell(g, parts, x - spelled(g, parts, size) / 2, y, size, a); }
  function pairs(n) {
    var out = [];
    for (var i = 1; i <= n; i++) { if (i > 1) out.push(["  +  ", faint]); out.push(["a", String(i), blue], ["  ×  ", faint], ["b", String(i), green]); }
    return out;
  }
  function sigma(g, x, y, size, color, a) { if (a > 0) K.text(g, "Σ", x, y, "500 " + size + "px Georgia, serif", color, "center", a); }
  /* A part of a sum is [text, colour], or [letter, small number, colour], and a fourth item is the
     small two up high. root() puts a square root over the parts it is given. */
  function formula(g, parts, x, y, size, a) {
    parts.forEach(function (p) {
      var from = x;
      if (p.length < 3) { x += K.text(g, p[0], x, y, serif(size), p[1], "left", a); return; }
      x = letter(g, p[0], p[1], x, y, size, p[2], a);
      if (p[3] === "2") x = Math.max(x, from + spelled(g, [[p[0], "", p[2]]], size) + 3 + K.text(g, "2", from + spelled(g, [[p[0], "", p[2]]], size) + 3, y - size * 0.42, serif(size * 0.5, 600), p[2], "left", a));
      if (p[3] === "hat") { var w = spelled(g, [[p[0], "", p[2]]], size), m = from + w * 0.56, h = y - size * (p[0] === "b" ? 0.84 : 0.62); K.segment(g, [m - size * 0.17, h], [m, h - size * 0.15], p[2], size * 0.055, a); K.segment(g, [m, h - size * 0.15], [m + size * 0.17, h], p[2], size * 0.055, a); }
    });
    return x;
  }
  function root(g, parts, x, y, size, a, color) {
    if (a <= 0) return x;
    var start = x + size * 0.62, stop = formula(g, parts, start, y, size, a), top = y - size * 0.92, w = size * 0.06;
    K.segment(g, [x, y - size * 0.3], [x + size * 0.14, y - size * 0.36], color || ink, w, a); K.segment(g, [x + size * 0.14, y - size * 0.36], [x + size * 0.32, y + size * 0.16], color || ink, w * 1.5, a);
    K.segment(g, [x + size * 0.32, y + size * 0.16], [x + size * 0.52, top], color || ink, w, a); K.segment(g, [x + size * 0.52, top], [stop + size * 0.12, top], color || ink, w, a);
    return stop + size * 0.12;
  }
  var DOT = [["a", "", blue], [" \u00b7 ", ink], ["b", "", green]], ASIZE = [["|", ink], ["a", "", blue], ["|", ink]], SIZES = [["|", ink], ["a", "", blue], ["|  |", ink], ["b", "", green], ["|", ink]];
  /* One thing over another. It answers with where it ends. */
  function over(g, top, under, x, y, size, a) {
    var u = spelled(g, top, size), v = spelled(g, under, size), w = Math.max(u, v) + size * 0.3;
    formula(g, top, x + (w - u) / 2, y - size * 0.42, size, a); formula(g, under, x + (w - v) / 2, y + size * 0.98, size, a);
    K.segment(g, [x, y], [x + w, y], ink, size * 0.05, a);
    return x + w;
  }
  /* The Greek S with its two ends, and what is added beside it. */
  function adding(g, x, y, size, parts, a) {
    if (a <= 0) return x;
    K.text(g, "\u03a3", x + size * 0.5, y + size * 0.14, "500 " + size * 1.35 + "px Georgia, serif", ink, "center", a);
    K.text(g, "n", x + size * 0.5, y - size * 1.02, "italic " + serif(size * 0.42, 600), dim, "center", a); K.text(g, "i = 1", x + size * 0.5, y + size * 0.6, "italic " + serif(size * 0.42, 600), dim, "center", a);
    return formula(g, parts, x + size * 1.08, y, size, a);
  }
  /* A line of working: what it is, and then the sum, with its answer in colour. */
  function working(g, name, sum, answer, y, color, a, size) {
    say(g, name, LEFT, y, 44, dim, "left", a); K.rich(g, [[sum + " ", faint], [answer, color || ink]], LEFT + 290, y, mono(size || 44), a);
  }
  /* A column of numbers, with its places marked down the side. */
  function column(g, v, x, y, size, color, a, name) {
    if (a <= 0) return null;
    if (name) letter(g, name, "", x - size * 0.2, y - size * 1.34 * v.length / 2 - size * 0.45, size * 1.05, Array.isArray(color) ? color[0] : color, a);
    return K.vector(g, v, x, y, size, color, a, 1.5);
  }
  function box(g, s, x, y, w, h, color, a, size, line) {
    if (a <= 0) return;
    panel(g, x - w / 2, y - h / 2, w, h, a, line);
    K.text(g, s, x, y + (size || 46) * 0.35, mono(size || 46), color, "center", a);
  }
  /* ---------- the way through the film ----------
     Five stops on a path that climbs. The arrow goes on to the next one while the music plays. */
  var STOPS = [["plain words", 250, 800], ["the maths", 610, 700], ["uses", 960, 560], ["recap", 1310, 400], ["your turn", 1650, 210]];
  function along(u) {
    var i = Math.min(3, Math.floor(u)), f = u - i, p = STOPS[i], q = STOPS[i + 1], e = f * f * (3 - 2 * f);
    return [K.mix(p[1], q[1], f), K.mix(p[2], q[2], e)];
  }
  function journey(g, a, where, reached) {
    if (a <= 0) return;
    for (var i = 0; i < 160; i++) {
      var p = along(i / 40), q = along(Math.min(4, (i + 0.6) / 40));
      K.segment(g, p, q, i / 40 < where ? blue : C.paper, i / 40 < where ? 7 : 5, a);
    }
    STOPS.forEach(function (s, i) {
      var b = a * (reached == null ? 1 : ease(reached, i, 0.5)), past = where >= i - 0.02;
      K.dot(g, [s[1], s[2]], 24, C.bg, b); K.dot(g, [s[1], s[2]], past ? 17 : 12, past ? blue : C.axis, b);
      K.text(g, s[0], s[1], s[2] + 78, serif(48, past && where < i + 0.5 ? 600 : 500), past && where < i + 0.5 ? ink : dim, "center", b);
    });
    var z = along(where), w = along(Math.min(4, where + 0.05)), y = along(Math.max(0, where - 0.05)), r = Math.atan2(w[1] - y[1], w[0] - y[0]);
    K.arrow(g, [z[0] - 52 * Math.cos(r), z[1] - 52 * Math.sin(r) - 46], [z[0] + 52 * Math.cos(r), z[1] + 52 * Math.sin(r) - 46], orange, 13, a);
  }
  /* Between two parts, after the last line of the one before. */
  function onward(g, last, stop) {
    var from = end(last) + 0.7, t = X.now;
    journey(g, ease(t, from, 0.7), stop - 1 + ease(t, from + 1.6, 3.6));
  }

  var SIZE = 3;                       // how large the people are drawn when they stand on the right
  var S = X.FLAT;

  /* ---------- part two: the same idea in symbols ---------- */
  function sym(g, t) {
    var a, b, i, x, y;
    /* s1: the two of you, who are not in any book. Then signs, scattered. */
    a = on("s1", 0) * till("s1", 0.2, 0.6);
    if (a > 0) { column(g, [2, 1], 720, 560, 130, blue, a); column(g, [3, 1], 1200, 560, 130, green, a); say(g, "You", 720, 330, 64, blue, "center", a); say(g, "Maya", 1200, 330, 64, green, "center", a); }
    a = on("s1", 0.24) * till("s2", 0);
    if (a > 0) [["Σ", 420, 330, 190], ["a · b", 960, 300, 110], ["|a|", 1480, 380, 130], ["√", 1010, 600, 170], ["cos θ", 1420, 700, 110], ["i = 1", 800, 860, 80]].forEach(function (s, k) {
      var v = a * ease(t, at("s1", 0.24) + k * 0.28, 0.5), calm = on("s1", 0.72, 1);
      K.text(g, s[0], s[1], s[2] + 6 * Math.sin(t * 0.9 + k * 2), "500 " + s[3] + "px Georgia, serif", calm > 0.5 ? blue : faint, "center", v);
    });
    if (a > 0) { b = on("s1", 0.72, 1) > 0.5 ? blue : faint; middle(g, [["a", "1", b], ["b", "1", b], ["  +  ", b], ["a", "2", b], ["b", "2", b]], 560, 640, 100, a * ease(t, at("s1", 0.24) + 0.84, 0.5)); }
    /* s2, s3: a letter for the list, and an address in it. */
    say(g, "One letter for a whole list", MID, 130, 76, ink, "center", on("s2", 0.03) * till("s3", 0));
    a = on("s2", 0.12) * till("s5", 0);
    if (a > 0) {
      var many = on("s4", 0.42), u = 1 - ease(t, at("s4", 0.4), 0.5), ad = on("s3", 0.02);
      b = column(g, [2, 1], K.mix(620, 420, ad), 560, 130, blue, a * u * on("s2", 0.3), "a");
      column(g, [3, 1], K.mix(1300, 1560, ad), 560, 130, green, a * u * on("s2", 0.44), "b");
      say(g, "you", K.mix(620, 420, ad), 820, 52, dim, "center", a * u * on("s2", 0.34)); say(g, "Maya", K.mix(1300, 1560, ad), 820, 52, dim, "center", a * u * on("s2", 0.48));
      say(g, "all of the numbers, in order", MID, 960, 60, ink, "center", a * on("s2", 0.72) * till("s3", 0));
      if (b) [["1", 0.24, 0.42], ["2", 0.52, 0.62]].forEach(function (k, n) {
        var v = a * u * on("s3", k[1]); y = b.row(n);
        if (v <= 0) return;
        K.arrow(g, [790, y], [560, y], faint, 7, v);
        letter(g, "a", k[0], 830, y + 30, 100, blue, v); num(g, "=", 975, y + 28, 70, faint, "center", v); num(g, [2, 1][n], 1060, y + 30, 90, blue, "center", a * u * on("s3", k[2]));
      });
      say(g, "the small number is an address", MID, 960, 60, ink, "center", a * on("s3", 0.84) * till("s4", 0.02));
      /* s4: a longer list is only longer. */
      say(g, "2 places: 2 dimensions", MID, 960, 64, ink, "center", a * on("s4", 0.2) * u);
      if (many > 0) {
        for (i = 0; i < 700; i++) {
          var v = a * ease(t, at("s4", 0.42) + i * 0.0016, 0.25);
          if (v > 0) { x = 960 + (i % 50 - 24.5) * 32; y = 300 + Math.floor(i / 50) * 36; g.globalAlpha = v * (0.3 + 0.7 * Math.abs(X.NOISE[i % 384])); g.fillStyle = X.NOISE[(i * 7) % 384] > 0 ? blue : orange; g.fillRect(x - 14, y - 15, 28, 30); g.globalAlpha = 1; }
        }
        say(g, "700 places: 700 dimensions", MID, 220, 64, ink, "center", a * many);
        say(g, "It only means a longer list.", MID, 920, 60, dim, "center", a * on("s4", 0.86));
      }
    }
    /* s5: the sum you already did, spelled out. It stays at the top for the shorter ways. */
    a = on("s5", 0.02) * till("s8b", 0);
    if (a > 0) {
      var up = on("s6", 0, 0.7), last = on("s8", 0, 0.7); y = K.mix(K.mix(430, 190, up), 330, last);
      middle(g, pairs(2), MID, y, K.mix(120, 84, up), a * on("s5", 0.18));
      sums(g, [["2", blue], [" × ", faint], ["3", green], ["  +  ", faint], ["1", blue], [" × ", faint], ["1", green]], MID, 620, 84, a * on("s5", 0.62) * (1 - up));
      sums(g, [["= 7", ink]], MID, 780, 110, a * on("s5", 0.88) * (1 - up));
      /* s6: sigma, and its three parts. */
      var sg = a * on("s6", 0.24), sx = K.mix(700, 800, last), sy = K.mix(640, 575, last), sz = K.mix(330, 130, last);
      sigma(g, sx, sy, sz, on("s6", 0.3) > 0.5 ? ink : blue, sg);
      if (last < 0.5) {
        var f = 1 - 2 * last, step = K.clamp((t - at("s7", 0.1)) / 1), run = on("s7", 0.02);
        var where = step < 1 && run < 1 ? 1 : t < at("s7", 0.24) ? 1 : 2;
        K.text(g, "i = 1", 700, 750, serif(64, 600), on("s6", 0.52) * till("s6", 0.66) > 0.5 ? orange : dim, "center", a * f * on("s6", 0.5));
        K.text(g, "2", 700, 345, serif(64, 600), on("s6", 0.66) * till("s6", 0.76) > 0.5 ? orange : dim, "center", a * f * on("s6", 0.64));
        spell(g, [["a", "i", blue], ["  ×  ", faint], ["b", "i", green]], 890, 610, 130, a * f * on("s6", 0.78));
        [["start here", 0.52, 750, 640], ["stop here", 0.66, 345, 640], ["add this each time", 0.8, 745, 1380]].forEach(function (s) { say(g, s[0], s[3] === 640 ? 590 : 1085, s[2], 46, orange, s[3] === 640 ? "right" : "center", a * f * on("s6", s[1]) * till("s7", 0)); });
        if (run > 0) {
          num(g, "i = " + where, 380, 960, 64, orange, "center", a * f * run);
          K.rich(g, [[["2", blue], [" × ", faint], ["3", green], [" = 6", ink]], [["1", blue], [" × ", faint], ["1", green], [" = 1", ink]]][where - 1], 600, 960, mono(64), a * f * on("s7", 0.36));
          num(g, "so far: " + (where === 1 ? 6 : 7), 1420, 960, 64, ink, "center", a * f * on("s7", 0.62));
        }
      } else {
        spell(g, [["a", "i", blue], ["  ×  ", faint], ["b", "i", green]], 880, 560, 84, a * (2 * last - 1));
        K.text(g, "i = 1", 800, 625, serif(34, 600), dim, "center", a * (2 * last - 1)); K.text(g, "2", 800, 455, serif(34, 600), dim, "center", a * (2 * last - 1));
      }
      middle(g, [["a", "", blue], [" · ", ink], ["b", "", green]], MID, 780, 130, a * on("s8", 0.2));
      say(g, "three ways of writing one sum", MID, 960, 60, dim, "center", a * on("s8", 0.66));
    }
    /* s8b: all of it on one line, for a list of any length. */
    a = on("s8b", 0) * till("s9", 0);
    if (a > 0) {
      x = formula(g, DOT.concat([["  =  ", faint]]), 470, 520, 170, a); adding(g, x, 520, 170, [["a", "i", blue], ["b", "i", green]], a * on("s8b", 0.26));
      say(g, "n: however many places there are", MID, 800, 60, orange, "center", a * on("s8b", 0.62)); say(g, "two letters side by side are multiplied", MID, 890, 50, dim, "center", a * on("s8b", 0.42));
    }
    /* s9, s10: three places. */
    a = on("s9", 0) * till("s11", 0);
    if (a > 0) {
      column(g, [1, 0, 4], 480, 520, 110, blue, a * on("s9", 0.26), "a"); num(g, "·", 680, 545, 110, faint, "center", a * on("s9", 0.5)); column(g, [3, 5, 2], 880, 520, 110, green, a * on("s9", 0.52), "b");
      num(g, "= ?", 1090, 555, 100, ink, "left", a * on("s9", 0.8) * till("s10", 0));
      K.thinking(g, t, end("s9") + 0.4, 7.4, 650, 860, 620);
      [["1 × 3 =", 3, 0.04, 0.14], ["0 × 5 =", 0, 0.2, 0.3], ["4 × 2 =", 8, 0.36, 0.44]].forEach(function (r, n) {
        y = 520 + (n - 1) * 110 * 1.34 + 28;
        num(g, r[0], 1390, y, 76, dim, "right", a * on("s10", r[2])); num(g, r[1], 1520, y, 84, n === 1 && t > at("s10", 0.62) ? orange : ink, "right", a * on("s10", r[3]));
      });
      K.segment(g, [1400, 750], [1530, 750], faint, 4, a * on("s10", 0.5)); num(g, 11, 1524, 850, 110, green, "right", a * on("s10", 0.52));
      say(g, "A zero adds nothing.", MID, 990, 60, orange, "center", a * on("s10", 0.86));
    }
    /* s11: no partner. */
    a = on("s11", 0.02);
    if (a > 0) {
      column(g, [1, 0, 4], 720, 520, 120, blue, a, "a"); column(g, [3, 5], 1200, 440, 120, green, a, "b");
      var miss = a * on("s11", 0.4);
      g.setLineDash([12, 14]); g.globalAlpha = miss; g.strokeStyle = red; g.lineWidth = 5; g.strokeRect(1120, 610, 160, 130); g.setLineDash([]); g.globalAlpha = 1;
      num(g, "?", 1200, 712, 100, red, "center", miss); K.dashed(g, [830, 680], [1100, 680], red, 6, miss, [2, 16]);
      say(g, "No partner, so no answer.", MID, 920, 68, ink, "center", a * on("s11", 0.56));
      say(g, "Stop, and say so.", MID, 1005, 52, dim, "center", a * on("s11", 0.82));
    }
  }

  /* Tiles leave the two small squares and fill the large one. */
  var T = { x: 1090, y: 616, u: 84 };
  function tiles(g, t, a, go) {
    var u = T.u, r = -Math.atan2(3, 4), n = 0, i, j;
    function tile(cx, cy, turn, color, v) {
      g.save(); g.translate(cx, cy); g.rotate(turn); g.globalAlpha = v * 0.34; g.fillStyle = color; g.fillRect(-u / 2 + 3, -u / 2 + 3, u - 6, u - 6);
      g.globalAlpha = v; g.strokeStyle = color; g.lineWidth = 3; g.strokeRect(-u / 2 + 3, -u / 2 + 3, u - 6, u - 6); g.restore(); g.globalAlpha = 1;
    }
    /* Where tile n ends: along the arrow, and up from it. */
    function home(n) {
      var p = (n % 5 + 0.5) * u, q = (Math.floor(n / 5) + 0.5) * u;
      return [T.x + p * Math.cos(r) + q * Math.sin(r), T.y + p * Math.sin(r) - q * Math.cos(r)];
    }
    var from = [];
    for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) from.push([T.x + (4.5 + i) * u, T.y - (2.5 - j) * u, orange, at("l2", 0.12) + from.length * 0.05]);
    for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) from.push([T.x + (0.5 + i) * u, T.y + (0.5 + j) * u, green, at("l2", 0.3) + (from.length - 9) * 0.04]);
    from.forEach(function (p, k) {
      var v = a * ease(t, p[3], 0.3), m = ease(t, go + k * 0.09, 0.95), h = home(k), lift = Math.sin(Math.PI * m) * 40;
      tile(p[0], p[1], 0, p[2], v * 0.28 * m); tile(K.mix(p[0], h[0], m), K.mix(p[1], h[1], m) - lift, r * m, p[2], v);
    });
  }
  function corner(g, a) {
    var u = T.u, z = [T.x, T.y], b = [T.x + 4 * u, T.y], c = [T.x + 4 * u, T.y - 3 * u];
    K.segment(g, z, b, dim, 7, a); K.segment(g, b, c, dim, 7, a);
    K.segment(g, [b[0] - 26, b[1]], [b[0] - 26, b[1] - 26], faint, 4, a); K.segment(g, [b[0] - 26, b[1] - 26], [b[0], b[1] - 26], faint, 4, a);
    K.arrow(g, z, c, ink, 14, a); K.dot(g, z, 10, ink, a);
  }
  function len(g, t) {
    var a, b, i;
    a = on("l1", 0) * till("l3", 0);
    if (a > 0) {
      tiles(g, t, a, at("l2", 0.56)); corner(g, a);
      var q = till("l2", 0);
      num(g, "4", T.x + 2 * T.u, T.y + 62, 56, ink, "center", a * q); num(g, "3", T.x + 4 * T.u + 42, T.y - 1.5 * T.u + 18, 56, ink, "center", a * q); num(g, "5?", T.x + 1.5 * T.u, T.y - 1.5 * T.u - 34, 56, orange, "center", a * q);
      say(g, "Why is this arrow 5 long?", LEFT, 330, 64, ink, "left", a * q);
      K.rich(g, [["3 × 3 =  ", faint], ["9", orange]], LEFT, 330, mono(68), a * on("l2", 0.16)); K.rich(g, [["4 × 4 = ", faint], ["16", green]], LEFT, 440, mono(68), a * on("l2", 0.36));
      K.rich(g, [["together ", faint], ["25", ink]], LEFT, 570, mono(68), a * on("l2", 0.58)); K.rich(g, [["5 × 5 = ", faint], ["25", ink]], LEFT, 680, mono(68), a * on("l2", 0.88));
      say(g, "So the arrow is 5 long.", LEFT, 840, 62, green, "left", a * on("l2", 0.93));
    }
    /* l3: every arrow has such a corner under it. */
    a = on("l3", 0) * till("l4", 0);
    if (a > 0) {
      K.grid(g, S, a);
      [["Zara", 0.5], ["You", 0.6], ["Leo", 0.7], ["Omar", 0.8]].forEach(function (p) {
        var v = WHO[p[0]].v, w = a * ease(t, at("l3", p[1]), 0.5), k = ease(t, at("l3", p[1]) + 0.35, 0.9), f = S.at([v[0], 0]), s = Math.sign(v[0]) * 20, d = Math.sign(v[1]) * 20;
        X.person(g, S, p[0], w, { mute: 1 }); X.walk(g, S, v, k, WHO[p[0]].color, w);
        if (k > 0.9) { K.segment(g, [f[0] - s, f[1]], [f[0] - s, f[1] - d], faint, 3, w); K.segment(g, [f[0] - s, f[1] - d], [f[0], f[1] - d], faint, 3, w); }
      });
      K.dot(g, S.at([0, 0]), 10, ink, a);
      say(g, "Pythagoras", LEFT, 330, 92, ink, "left", a * on("l3", 0.34), 600);
      say(g, "Every arrow goes some way", LEFT, 520, 58, dim, "left", a * on("l3", 0.6)); say(g, "across, and some way up.", LEFT, 595, 58, dim, "left", a * on("l3", 0.72));
    }
    /* l4, l5: the rule, and its signs. */
    a = on("l4", 0) * till("l5b", 0);
    if (a > 0) {
      var up = on("l5", 0, 0.7);
      [["1", "Multiply each number by itself.", 0.14], ["2", "Add those up.", 0.31], ["3", "Which number, times itself, gives that?", 0.43]].forEach(function (s, k) {
        var v = a * on("l4", s[2]) * (1 - up), y = 270 + k * 150;
        num(g, s[0], 330, y, 66, orange, "center", v); say(g, s[1], 410, y, 70, ink, "left", v);
      });
      var sign = a * on("l4", 0.72) * (1 - up);
      sums(g, [["√", orange], ["25", ink], [" = 5", green]], MID, 800, 130, sign); say(g, "the square root", MID, 910, 56, dim, "center", sign);
      middle(g, [["|", ink], ["a", "", blue], ["|", ink]], MID, 520, 260, a * up);
      say(g, "the length of a", MID, 690, 64, ink, "center", a * on("l5", 0.3)); say(g, "magnitude", 640, 850, 72, dim, "center", a * on("l5", 0.56)); say(g, "norm", 1280, 850, 72, dim, "center", a * on("l5", 0.76));
    }
    /* l5b: the rule in signs, then with numbers in it, then for any list. */
    a = on("l5b", 0) * till("l6", 0);
    if (a > 0) {
      var lx = formula(g, ASIZE.concat([["  =  ", faint]]), 470, 300, 150, a * on("l5b", 0.08));
      root(g, [["a", "1", blue, "2"], ["  +  ", faint], ["a", "2", blue, "2"]], lx, 300, 150, a * on("l5b", 0.14));
      say(g, "the small 2 up high: times itself", MID, 435, 50, orange, "center", a * on("l5b", 0.36) * till("l5b", 0.86));
      K.rich(g, [["[4, 3]", blue], ["   16 + 9 = ", faint], ["25", ink]], 330, 590, mono(66), a * on("l5b", 0.56)); K.rich(g, [["\u221a25 = ", faint], ["5", green]], 1290, 590, mono(66), a * on("l5b", 0.74));
      b = a * on("l5b", 0.86); lx = formula(g, ASIZE.concat([["  =  ", faint]]), 610, 860, 120, b);
      if (b > 0) { adding(g, lx + 84, 860, 120, [["a", "i", blue, "2"]], b); K.segment(g, [lx, 832], [lx + 16, 824], ink, 7, b); K.segment(g, [lx + 16, 824], [lx + 42, 925], ink, 11, b); K.segment(g, [lx + 42, 925], [lx + 72, 700], ink, 7, b); K.segment(g, [lx + 72, 700], [lx + 330, 700], ink, 7, b); }
      say(g, "a list of any length", MID, 1010, 50, dim, "center", b);
    }
    /* l6: yours. */
    a = on("l6", 0) * till("l6b", 0);
    if (a > 0) {
      K.grid(g, S, a); X.names(g, S, a); X.walk(g, S, [2, 1], K.clamp((t - at("l6", 0.05)) / 1.4), blue, a); X.person(g, S, "You", a); K.dot(g, S.at([0, 0]), 10, ink, a);
      K.rich(g, [["2 × 2 = ", faint], ["4", ink]], LEFT, 290, mono(66), a * on("l6", 0.2)); K.rich(g, [["1 × 1 = ", faint], ["1", ink]], LEFT, 395, mono(66), a * on("l6", 0.32)); K.rich(g, [["add them ", faint], ["5", ink]], LEFT, 520, mono(66), a * on("l6", 0.42));
      K.rich(g, [["√5 ≈ ", faint], ["2.24", green]], LEFT, 680, mono(84), a * on("l6", 0.68)); K.label(g, "2.24", S.at([1, 0])[0] + 6, S.at([0, 1])[1] - 18, green, a * on("l6", 0.72), "center", 46);
      say(g, "Untidy, and that is fine.", LEFT, 830, 58, dim, "left", a * on("l6", 0.88));
    }
    /* l6b: the two that will be needed later. */
    a = on("l6b", 0) * till("l7", 0);
    if (a > 0) {
      K.grid(g, S, a); X.names(g, S, a); X.person(g, S, "You", a); X.person(g, S, "Maya", a * on("l6b", 0.18)); X.person(g, S, "Zara", a * on("l6b", 0.54)); K.dot(g, S.at([0, 0]), 10, ink, a);
      [["You", blue, "2×2 + 1×1 = 5", "\u221a5 \u2248 ", "2.24", 0, 0], ["Maya", green, "3×3 + 1×1 = 10", "\u221a10 \u2248 ", "3.16", 0.24, 0.42], ["Zara", orange, "2×2 + 5×5 = 29", "\u221a29 \u2248 ", "5.39", 0.64, 0.92]].forEach(function (r, n) {
        var y = 270 + n * 230; say(g, r[0], LEFT, y, 58, r[1], "left", a * (n ? on("l6b", r[5] - 0.06) : 1), 600);
        num(g, r[2], LEFT + 210, y, 54, faint, "left", a * on("l6b", r[5])); K.rich(g, [[r[3], faint], [r[4], ink]], LEFT + 210, y + 84, mono(68), a * on("l6b", r[6]));
      });
      say(g, "Remember these three. They come back.", LEFT, 960, 50, dim, "left", a * on("l6b", 0.96));
    }
    /* l7: out in the room. */
    a = on("l7", 0) * till("l8", 0);
    if (a > 0) {
      var eye = K.space(170, 1180, 790, -0.32 + 0.22 * Math.sin((t - at("l7")) * 0.25), 0.4), z = eye([0, 0, 0]), p = [1, 2, 2], g3 = ease(t, at("l7", 0.12), 1.2);
      for (i = 0; i <= 3; i++) { K.segment(g, eye([0, i, 0]), eye([3, i, 0]), C.paper, 3, a); K.segment(g, eye([i, 0, 0]), eye([i, 3, 0]), C.paper, 3, a); }
      K.segment(g, z, eye([0, 0, 3]), C.axis, 4, a);
      K.dashed(g, z, eye([1, 0, 0]), orange, 7, a, [2, 14]); K.dashed(g, eye([1, 0, 0]), eye([1, 2, 0]), green, 7, a, [2, 14]); K.dashed(g, eye([1, 2, 0]), eye([1, 2, 2 * g3]), violet, 7, a, [2, 14]);
      K.arrow(g, z, eye([1, 2, 2 * g3]), ink, 14, a); K.dot(g, z, 10, ink, a);
      [["1 × 1 = ", "1", orange, 0.2], ["2 × 2 = ", "4", green, 0.27], ["2 × 2 = ", "4", violet, 0.33]].forEach(function (s, k) { K.rich(g, [[s[0], faint], [s[1], s[2]]], LEFT, 290 + k * 105, mono(66), a * on("l7", s[3])); });
      K.rich(g, [["add them ", faint], ["9", ink]], LEFT, 625, mono(66), a * on("l7", 0.4)); K.rich(g, [["√9 = ", faint], ["3", green]], LEFT, 770, mono(84), a * on("l7", 0.52));
      say(g, "The same rule, however long the list.", LEFT, 930, 54, dim, "left", a * on("l7", 0.74));
    }
    a = on("l8", 0);
    if (a > 0) {
      var told = on("l9", 0);
      middle(g, [["a", "", blue], [" \u00b7 ", ink], ["a", "", blue], ["  =  ", ink], [told > 0.5 ? "5" : "?", told > 0.5 ? green : ink]], MID, 400, 190, a * on("l8", 0.22)); K.rich(g, [["a = ", faint], ["[2, 1]", blue]], 800, 560, mono(64), a * on("l8", 0.8));
      K.thinking(g, t, end("l8") + 0.4, 7.4, 650, 820, 620);
      sums(g, [["2", blue], [" \u00d7 ", faint], ["2", blue], ["  +  ", faint], ["1", blue], [" \u00d7 ", faint], ["1", blue], ["  =  ", faint], ["5", green]], MID, 720, 80, a * on("l9", 0.04)); say(g, "Where have you seen that 5 before?", MID, 900, 66, orange, "center", a * on("l9", 0.4));
    }
  }

  /* ---------- normalise ---------- */
  function unit(g, t) {
    var a, b, x;
    a = on("u1", 0) * till("u2", 0);
    if (a > 0) {
      say(g, "Normalise", MID, 180, 100, ink, "center", a * on("u1", 0.03), 600);
      x = formula(g, [["a", "", green, "hat"], ["  =  ", faint]], 640, 520, 210, a * on("u1", 0.44)); over(g, [["a", "", blue]], ASIZE, x + 20, 455, 170, a * on("u1", 0.24));
      say(g, "the arrow", 1330, 400, 56, dim, "left", a * on("u1", 0.28)); say(g, "its own length", 1330, 600, 56, dim, "left", a * on("u1", 0.32)); say(g, "the hat means: 1 long", MID, 880, 64, orange, "center", a * on("u1", 0.72));
    }
    a = on("u2", 0) * till("u4", 0);
    if (a > 0) {
      var R = 330, ox = 1290, oy = 660, short = ease(t, at("u2", 0.5), 1.6), k = K.mix(1.72, 1, short), check = on("u3", 0);
      g.globalAlpha = a; g.strokeStyle = C.axis; g.lineWidth = 4; g.beginPath(); g.arc(ox, oy, R, 0, 7); g.stroke(); g.globalAlpha = 1;
      K.segment(g, [ox - R - 60, oy], [ox + R + 60, oy], C.rule, 4, a); K.segment(g, [ox, oy - R - 60], [ox, oy + R + 60], C.rule, 4, a);
      K.dashed(g, [ox, oy], [ox + 0.8 * R * k, oy - 0.6 * R * k], faint, 5, a, [2, 14]); K.arrow(g, [ox, oy], [ox + 0.8 * R * k, oy - 0.6 * R * k], short > 0.95 ? green : blue, 16, a); K.dot(g, [ox, oy], 12, ink, a);
      K.label(g, short > 0.95 ? "1 long" : "5 long", ox + 0.4 * R * k + 34, oy - 0.3 * R * k + 62, short > 0.95 ? green : blue, a, "left", 50);
      b = a * (1 - check); say(g, "Divide every place", LEFT, 250, 72, ink, "left", b); K.rich(g, [["[4, 3]", blue], ["  length ", faint], ["5", ink]], LEFT, 390, mono(58), b * on("u2", 0.34));
      K.rich(g, [["4 \u00f7 5 = ", faint], ["0.8", green]], LEFT, 560, mono(76), b * on("u2", 0.64)); K.rich(g, [["3 \u00f7 5 = ", faint], ["0.6", green]], LEFT, 680, mono(76), b * on("u2", 0.9));
      b = a * check; say(g, "Is it really 1 long?", LEFT, 250, 72, ink, "left", b);
      K.rich(g, [["0.8 \u00d7 0.8 = ", faint], ["0.64", ink]], LEFT, 400, mono(58), b * on("u3", 0.14)); K.rich(g, [["0.6 \u00d7 0.6 = ", faint], ["0.36", ink]], LEFT, 500, mono(58), b * on("u3", 0.36));
      K.rich(g, [["together    ", faint], ["1", ink]], LEFT, 620, mono(58), b * on("u3", 0.58)); K.rich(g, [["\u221a1 = ", faint], ["1", green]], LEFT, 750, mono(84), b * on("u3", 0.68)); say(g, "a unit vector", LEFT, 940, 84, green, "left", b * on("u3", 0.9), 600);
    }
    /* u4: nothing to divide by. */
    a = on("u4", 0);
    if (a > 0) {
      K.grid(g, S, a); X.names(g, S, a); K.dot(g, S.at([0, 0]), 13, red, a);
      var w = (t * 0.7) % 1; g.globalAlpha = a * (1 - w) * 0.7; g.strokeStyle = red; g.lineWidth = 4; g.beginPath(); g.arc(S.x, S.y, 16 + 80 * w, 0, 7); g.stroke(); g.globalAlpha = 1;
      column(g, [0, 0], 260, 330, 100, red, a * on("u4", 0.18)); say(g, "no length", 430, 300, 60, ink, "left", a * on("u4", 0.4)); say(g, "no direction", 430, 400, 60, ink, "left", a * on("u4", 0.52));
      K.rich(g, [["0 \u00f7 0 = ", faint], ["?", red]], LEFT, 640, mono(84), a * on("u4", 0.66)); say(g, "Stop, and say so.", LEFT, 830, 64, ink, "left", a * on("u4", 0.86));
    }
  }

  /* One arrow lies flat. A light above it throws the shadow of the other one onto it. */
  function light(g, a, angle, o) {
    var R = 330, x = o.x || 1270, y = o.y || 600, r = angle * Math.PI / 180, tip = [x + R * Math.cos(r), y - R * Math.sin(r)], foot = [tip[0], y], c = Math.cos(r), tone = Math.abs(c) < 0.02 ? ink : c > 0 ? green : red;
    g.globalAlpha = a; g.strokeStyle = C.rule; g.lineWidth = 4; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); g.globalAlpha = 1;
    K.segment(g, [x - R - 60, y], [x + R + 60, y], C.axis, 4, a);
    for (var i = -3; i <= 3; i++) { var lx = tip[0] + i * 34; K.segment(g, [lx, Math.max(70, tip[1] - 210 - 6 * Math.abs(i))], [lx, tip[1] - 90], orange, 4, a * o.light * (0.85 - 0.14 * Math.abs(i))); }
    K.dashed(g, tip, foot, orange, 6, a * o.light, [2, 14]);
    K.arrow(g, [x, y], [x + R, y], green, 13, a * (o.flat == null ? 1 : o.flat));
    if (Math.abs(foot[0] - x) > 4) K.segment(g, [x, y + 30], [foot[0], y + 30], tone, 20, a * o.light);
    K.arrow(g, [x, y], tip, blue, 15, a); K.dot(g, [x, y], 12, ink, a);
    if (o.read) { var n = Math.round(c * 100) / 100; num(g, (Math.abs(n) === 1 ? String(n) : n.toFixed(2)).replace("-", "−").replace("−0.00", "0.00"), x, y + 190, 100, tone, "center", a * o.read); }
  }
  /* Two cards that stay where they are while what is on them changes. */
  function compare(g, a) {
    var L = 90, R = 980, wide = 850, top = 200, tall = 660, l = L + 45, r = R + 45, lm = L + wide / 2, rm = R + wide / 2;
    var sums1 = a * till("o3e", 0.46), why = a * on("o3e", 0.5) * till("o3f", 0), use = a * on("o3f", 0.02);
    say(g, "Two ways, side by side", MID, 130, 80, ink, "center", a * on("o3b", 0.04) * till("o3e", 0), 600);
    say(g, "Why do they agree?", MID, 130, 80, ink, "center", a * on("o3e", 0.02) * till("o3f", 0), 600);
    say(g, "Which one should you use?", MID, 130, 80, ink, "center", use, 600);
    var first = on("o3f", 0.42) > 0.5, second = on("o3f", 0.11) > 0.5 && !first;
    panel(g, L, top, wide, tall, a * on("o3b", 0.42), first ? orange : null); panel(g, R, top, wide, tall, a * on("o3b", 0.42), second ? orange : null);
    say(g, "1. Make both 1 long, then sum", l, 290, 54, ink, "left", a * on("o3b", 0.5), 600); say(g, "2. Sum first, then divide", r, 290, 54, ink, "left", a * on("o3b", 0.5), 600);
    /* The sums, for you and Maya. Every division is orange. */
    [["You", blue, "[2, 1]", " \u00f7 2.24", "[0.89, 0.45]", 0.13, 0.22], ["Maya", green, "[3, 1]", " \u00f7 3.16", "[0.95, 0.32]", 0.38, 0.45]].forEach(function (p, n) {
      var y = 395 + n * 80, v = sums1 * on("o3c", p[5]);
      say(g, p[0], l, y, 44, p[1], "left", v, 600); K.rich(g, [[p[2], dim], [p[3], orange]], l + 138, y, mono(37), v); K.rich(g, [["= ", faint], [p[4], ink]], l + 138 + 14 * 22.2, y, mono(37), sums1 * on("o3c", p[6]));
    });
    K.rich(g, [["0.89", blue], [" \u00d7 ", faint], ["0.95", green], [" + ", faint], ["0.45", blue], [" \u00d7 ", faint], ["0.32", green]], l, 590, mono(42), sums1 * on("o3c", 0.66));
    K.rich(g, [["\u2248 ", faint], ["0.85", ink]], l, 670, mono(42), sums1 * on("o3c", 0.75)); K.rich(g, [["+ ", faint], ["0.14", ink]], l + 7 * 25.2, 670, mono(42), sums1 * on("o3c", 0.84));
    num(g, "\u2248 0.99", l, 805, 84, green, "left", sums1 * on("o3c", 0.93));
    say(g, "the sum", r, 395, 44, dim, "left", sums1 * on("o3d", 0.18)); K.rich(g, [["2\u00d73 + 1\u00d71 = ", faint], ["7", ink]], r + 220, 395, mono(42), sums1 * on("o3d", 0.24));
    say(g, "both lengths", r, 475, 44, dim, "left", sums1 * on("o3d", 0.38)); K.rich(g, [["2.24 \u00d7 3.16 \u2248 ", faint], ["7.08", ink]], r + 280, 475, mono(42), sums1 * on("o3d", 0.5));
    K.rich(g, [["7", ink], [" \u00f7 7.08", orange]], r, 630, mono(54), sums1 * on("o3d", 0.73)); num(g, "\u2248 0.99", r, 805, 84, green, "left", sums1 * on("o3d", 0.84));
    var when = a * till("o3f", 0); say(g, "divides at the start", lm, 945, 54, orange, "center", when * on("o3e", 0.23)); say(g, "divides at the end", rm, 945, 54, orange, "center", when * on("o3e", 0.32));
    /* The same thing with two numbers and a half. */
    K.rich(g, [["6", ink], [" \u00f7 2", orange], [" + ", faint], ["4", ink], [" \u00f7 2", orange]], l, 450, mono(66), why * on("o3e", 0.56)); K.rich(g, [["= ", faint], ["3 + 2", ink]], l, 590, mono(66), why * on("o3e", 0.71)); K.rich(g, [["= ", faint], ["5", green]], l, 760, mono(96), why * on("o3e", 0.77));
    K.rich(g, [["(6 + 4)", ink], [" \u00f7 2", orange]], r, 450, mono(66), why * on("o3e", 0.81)); K.rich(g, [["= ", faint], ["10", ink], [" \u00f7 2", orange]], r, 590, mono(66), why * on("o3e", 0.87)); K.rich(g, [["= ", faint], ["5", green]], r, 760, mono(96), why * on("o3e", 0.94));
    /* Two arrows as they are, or one against many that were all made 1 long. */
    var two = use * on("o3f", 0.11), many = use * on("o3f", 0.42), one = ease(X.now, at("o3f", 0.62), 1.6), i, w, z = [lm, 690], q = [rm - 150, 760];
    say(g, "best for two lists", r, 385, 56, green, "left", two); say(g, "You divide only once.", r, 460, 50, dim, "left", use * on("o3f", 0.27));
    K.arrow(g, q, [q[0] + 170, q[1] - 85], blue, 13, two); K.arrow(g, q, [q[0] + 330, q[1] - 110], green, 13, two); K.dot(g, q, 10, ink, two);
    say(g, "best for one list against thousands", l, 385, 50, green, "left", many); say(g, "Make each one 1 long, and keep it.", l, 460, 50, dim, "left", use * on("o3f", 0.62));
    for (i = 0; i < 36; i++) { w = i * 0.1745 + 0.06; K.arrow(g, z, [z[0] + 135 * K.mix(0.45 + 0.75 * Math.abs(X.NOISE[i * 3]), 1, one) * Math.cos(w), z[1] - 135 * K.mix(0.45 + 0.75 * Math.abs(X.NOISE[i * 3]), 1, one) * Math.sin(w)], faint, 4, many * 0.6); }
    K.arrow(g, z, [z[0] + 135 * Math.cos(0.62), z[1] - 135 * Math.sin(0.62)], blue, 11, many); K.dot(g, z, 9, ink, many);
    say(g, "Then every score is only the sum.", lm, 945, 54, ink, "center", use * on("o3f", 0.88));
  }
  function shadow(g, t) {
    var a, b;
    /* o1: two ways round. */
    a = on("o1", 0) * till("o2", 0);
    say(g, "Two ways, one answer", MID, 160, 88, ink, "center", a * on("o1", 0.03), 600);
    if (a > 0) [["make both 1 long", "do the sum", 0.16, 0.36, 330], ["do the sum", "divide by both lengths", 0.66, 0.84, 660]].forEach(function (w, k) {
      [[w[0], 500, w[2]], [w[1], 1130, w[3]]].forEach(function (s, n) { b = a * on("o1", s[2]); panel(g, s[1] - 270, w[4] - 80, 540, 140, b, k ? blue : null); say(g, s[0], s[1], w[4] + 8, 50, ink, "center", b); if (n) K.arrow(g, [785, w[4] - 10], [845, w[4] - 10], faint, 8, b); });
      b = a * on("o1", k ? 0.92 : 0.5); K.arrow(g, [1415, w[4] - 10], [1500, w[4] - 10], faint, 8, b); num(g, "0.99", 1630, w[4] + 14, 70, green, "center", b);
    });
    /* o2, o3: with the numbers. */
    a = on("o2", 0) * till("o3b", 0);
    if (a > 0) {
      var z = on("o3", 0, 0.6);
      K.grid(g, S, a); X.names(g, S, a); X.person(g, S, "Maya", a * (1 - 0.75 * z)); X.person(g, S, "Zara", a * z); X.person(g, S, "You", a); K.dot(g, S.at([0, 0]), 10, ink, a);
      [[["the sum", "2\u00d73 + 1\u00d71 =", "7", 0.12], ["your length", "\u221a(4 + 1) = \u221a5 \u2248", "2.24", 0.36], ["Maya\u2019s length", "\u221a(9 + 1) = \u221a10 \u2248", "3.16", 0.53], ["multiplied", "2.24 \u00d7 3.16 \u2248", "7.08", 0.72], ["the score", "7 \u00f7 7.08 \u2248", "0.99", 0.9]], [["the sum", "2\u00d72 + 1\u00d75 =", "9", 0.06], ["your length", "\u221a(4 + 1) = \u221a5 \u2248", "2.24", 0.1], ["Zara\u2019s length", "\u221a(4 + 25) = \u221a29 \u2248", "5.39", 0.34], ["multiplied", "2.24 \u00d7 5.39 \u2248", "12.07", 0.58], ["the score", "9 \u00f7 12.07 \u2248", "0.75", 0.76]]].forEach(function (rows, k) {
        rows.forEach(function (r, n) { working(g, r[0], r[1], r[2], 230 + n * 135 + (n === 4 ? 25 : 0), n === 4 ? (k ? orange : green) : ink, a * (k ? z : 1 - z) * on(k ? "o3" : "o2", r[3]), n === 4 ? 56 : 44); });
      });
      say(g, "A long arrow pays for its length.", LEFT, 960, 54, dim, "left", a * on("o3", 0.88));
    }
    /* o3b to o3f: the two ways next to each other, why they agree, and when to use which. */
    a = on("o3b", 0) * till("o4", 0);
    if (a > 0) compare(g, a);
    /* o4b: the first way in signs, and the two of them equal. */
    a = on("o4b", 0) * till("o5", 0);
    if (a > 0) {
      b = formula(g, [["a", "", blue, "hat"], [" \u00b7 ", ink], ["b", "", green, "hat"]], 470, 540, 190, a * on("o4b", 0.17));
      b = formula(g, [["  =  ", orange]], b, 540, 190, a * on("o4b", 0.76)); over(g, DOT, SIZES, b, 480, 150, a);
      say(g, "both already 1 long", 640, 720, 54, dim, "center", a * on("o4b", 0.36)); say(g, "divided by both lengths", 1340, 720, 54, dim, "center", a * on("o4b", 0.57));
      say(g, "Two ways to write one score.", MID, 920, 66, ink, "center", a * on("o4b", 0.8));
    }
    /* o4: the same thing in signs. */
    a = on("o4", 0.04) * till("o4b", 0);
    if (a > 0) {
      over(g, DOT, SIZES, 560, 500, 170, a * on("o4", 0.06)); say(g, "the sum:", 1130, 390, 58, orange, "left", a * on("o4", 0.28)); say(g, "how much they agree", 1130, 460, 58, orange, "left", a * on("o4", 0.28));
      say(g, "both lengths, multiplied:", 1130, 610, 58, orange, "left", a * on("o4", 0.5)); say(g, "takes the loudness out", 1130, 680, 58, orange, "left", a * on("o4", 0.58));
      say(g, "You can read every part of this now.", MID, 900, 62, dim, "center", a * on("o4", 0.84));
    }
    /* o5 to o7: the shadow. */
    a = on("o5", 0.1) * till("o7b", 0);
    if (a > 0) {
      var turn = 48;
      if (t > at("o6")) turn = [[0.02, 0], [0.3, 52], [0.42, 90], [0.6, 132], [0.86, 180]].reduce(function (v, k) { return K.mix(v, k[1], ease(t, at("o6", k[0]), 1.5)); }, 48);
      if (t > at("o7")) turn = 90 + 90 * Math.cos((t - at("o7")) * 0.55);
      light(g, a, turn, { light: on("o5", 0.62), flat: on("o5", 0.4), read: on("o5", 0.86) });
      say(g, "How long is the shadow?", LEFT, 300, 64, ink, "left", a * on("o5", 0.68) * till("o6", 0));
      [[0.12, 0.28, "the same way: 1", green], [0.32, 0.4, "it gets shorter", dim], [0.42, 0.56, "a corner: 0", ink], [0.6, 0.82, "below zero", red], [0.88, 1.1, "opposite: −1", red]].forEach(function (s) { note(g, t, at("o6", s[0]), at("o6", s[1]), s[2], 420, { size: 76, color: s[3] }); });
      say(g, "It is never longer", LEFT, 300, 64, ink, "left", a * on("o7", 0.08)); say(g, "than the arrow.", LEFT, 380, 64, ink, "left", a * on("o7", 0.14));
      say(g, "between −1 and 1", LEFT, 540, 60, green, "left", a * on("o7", 0.38)); say(g, "cosine", LEFT, 760, 110, ink, "left", a * on("o7", 0.76), 600);
      say(g, "the length of this shadow", LEFT, 840, 48, dim, "left", a * on("o7", 0.8));
    }
    /* o7b: the whole line, and three angles to read it with. */
    a = on("o7b", 0) * till("o7c", 0);
    if (a > 0) {
      var who = on("o7b", 0.4);
      b = formula(g, [["cos ", ink], ["\u03b8", orange], ["  =  ", faint]], LEFT, 270, 104, a * on("o7b", 0.14)); over(g, DOT, SIZES, b, 236, 92, a * on("o7b", 0.22));
      K.grid(g, S, a); X.names(g, S, a); X.wedge(g, S, [2, 1], [3, 1], 330, green, a * who); X.wedge(g, S, [2, 1], [2, 5], 230, orange, a * on("o7b", 0.62)); X.person(g, S, "Zara", a * on("o7b", 0.6)); X.person(g, S, "Maya", a * who); X.person(g, S, "You", a); X.person(g, S, "Leo", a * on("o7b", 0.88)); K.dot(g, S.at([0, 0]), 10, ink, a);
      say(g, "\u03b8 is the angle between them", LEFT, 480, 50, orange, "left", a * on("o7b", 0.06));
      [["Maya", "8\u00b0", "0.99", green, 0.4, 0.5], ["Zara", "42\u00b0", "0.75", orange, 0.64, 0.76], ["Leo", "90\u00b0", "0", ink, 0.88, 0.95]].forEach(function (r, n) {
        var y = 630 + n * 130; say(g, r[0], LEFT, y, 58, r[3], "left", a * on("o7b", r[4]), 600); num(g, r[1], 460, y, 64, ink, "right", a * on("o7b", r[4])); K.arrow(g, [510, y - 20], [600, y - 20], faint, 7, a * on("o7b", r[5])); num(g, r[2], 650, y, 72, r[3], "left", a * on("o7b", r[5]));
      });
    }
    /* o7c: what the dot product was made of. */
    a = on("o7c", 0) * till("o9", 0);
    if (a > 0) {
      b = formula(g, DOT.concat([["  =  ", faint]]), 380, 330, 140, a); formula(g, SIZES.concat([["  cos ", ink], ["\u03b8", orange]]), b, 330, 140, a * on("o7c", 0.14));
      [["one length", 700, 0.4], ["the other", 1020, 0.48], ["how well they line up", 1440, 0.56]].forEach(function (r) { say(g, r[0], r[1], 540, 50, dim, "center", a * on("o7c", r[2])); });
      [["Maya", "7", "2.24", "3.16", "0.99", green, 0.42], ["Zara", "9", "2.24", "5.39", "0.75", orange, 0.68]].forEach(function (r, n) {
        var y = 670 + n * 140, v = a * on("o7c", r[6]); say(g, r[0], 250, y, 64, r[5], "left", v, 600); num(g, r[1], 480, y, 72, ink, "center", v); num(g, "\u2248", 575, y, 60, faint, "center", v);
        num(g, r[2], 700, y, 68, dim, "center", v); num(g, "\u00d7", 860, y, 60, faint, "center", v); num(g, r[3], 1020, y, 68, n ? orange : dim, "center", v); num(g, "\u00d7", 1200, y, 60, faint, "center", v); num(g, r[4], 1440, y, 68, n ? dim : green, "center", v);
      });
      say(g, "Zara won with length, and not with direction.", MID, 970, 58, orange, "center", a * on("o7c", 0.76));
    }
    /* o9, o10: yours to try. */
    a = on("o9", 0) * till("o10", 1.02, 0.6);
    if (a > 0) {
      column(g, [3, 4], 400, 480, 120, blue, a * on("o9", 0.2), "a"); column(g, [4, 3], 760, 480, 120, green, a * on("o9", 0.46), "b");
      say(g, "What is the fair score?", 960, 420, 66, ink, "left", a * on("o9", 0.7) * till("o10", 0)); K.thinking(g, t, end("o9") + 0.4, 8.4, 960, 540, 620);
      [["3×4 + 4×3 = ", "24", 0.18], ["√(9 + 16) = ", "5", 0.42], ["√(16 + 9) = ", "5", 0.5], ["5 × 5 = ", "25", 0.62], ["24 ÷ 25 = ", "0.96", 0.76]].forEach(function (r, n) { K.rich(g, [[r[0], faint], [r[1], n === 4 ? green : ink]], 1160, 290 + n * 115 + (n === 4 ? 20 : 0), mono(n === 4 ? 76 : 56), a * on("o10", r[2])); if (n < 4) say(g, ["the sum", "a is", "b is", "both"][n], 1110, 290 + n * 115, 48, dim, "right", a * on("o10", r[2])); });
      say(g, "Nearly the same direction.", 960, 920, 60, dim, "left", a * on("o10", 0.9));
    }
    onward(g, "o10", 2);
  }

  /* ---------- part three: what it is used for ---------- */
  function house(g, x, y, s, color, a) {
    if (a <= 0) return;
    K.polygon(g, [[x - 90 * s, y], [x - 90 * s, y - 95 * s], [x + 90 * s, y - 95 * s], [x + 90 * s, y]], color, 0.16 * a, a, 5);
    K.polygon(g, [[x - 112 * s, y - 95 * s], [x, y - 178 * s], [x + 112 * s, y - 95 * s]], color, 0.28 * a, a, 5);
    K.polygon(g, [[x - 20 * s, y], [x - 20 * s, y - 54 * s], [x + 20 * s, y - 54 * s], [x + 20 * s, y]], color, 0.4 * a, a, 4);
  }
  var SEVEN = ["........", ".######.", ".######.", "....##..", "...##...", "...##...", "..##....", "..##...."];
  function any(g, t) {
    var a, b, i;
    a = on("n1", 0) * till("n2", 0);
    if (a > 0) { column(g, [2, 1], 640, 520, 130, blue, a); say(g, "films", 640, 790, 60, dim, "center", a); K.arrow(g, [830, 520], [1000, 520], faint, 9, a * on("n1", 0.6)); say(g, "?", 1220, 590, 240, orange, "center", a * on("n1", 0.72), 600); }
    a = on("n2", 0) * till("n3", 0);
    if (a > 0) {
      house(g, 520, 700, 2, blue, a); b = K.vector(g, [1500, 3, 12], 1090, 540, 104, [blue, blue, blue], a * on("n2", 0.1), 3);
      ["square feet", "bedrooms", "years old"].forEach(function (s, k) { say(g, s, 1290, b.row(k) + 18, 56, dim, "left", a * on("n2", 0.1 + k * 0.13)); });
      say(g, "The same places, in the same order.", MID, 930, 60, ink, "center", a * on("n2", 0.74));
    }
    /* n3: a picture, read off row by row. */
    a = on("n3", 0) * till("n4", 0);
    if (a > 0) {
      for (i = 0; i < 64; i++) {
        var r = Math.floor(i / 8), c = i % 8, m = ease(t, at("n3", 0.6) + i * 0.045, 0.8), lit = SEVEN[r][c] === "#" ? 0.9 - 0.1 * ((i * 5) % 3) : 0.1, s = K.mix(74, 24, m);
        g.globalAlpha = a * K.mix(1, 1, m); g.fillStyle = "rgb(" + [228, 234, 238].map(function (n) { return Math.round(n * lit + 20); }).join() + ")";
        var x = K.mix(960 + (c - 3.5) * 78, 960 + (i - 31.5) * 27, m), y = K.mix(200 + r * 78, 880, m); g.fillRect(x - s / 2, y - s / 2, s, s); g.globalAlpha = 1;
        b = a * on("n3", 0.34) * (1 - m); if (b > 0) num(g, (Math.round(lit * 10) / 10).toFixed(1).slice(1), x, y + 11, 30, lit > 0.5 ? C.bg : dim, "center", b);
      }
      say(g, "64 squares, 64 numbers", MID, 980, 56, ink, "center", a * on("n3", 0.92));
    }
    /* n4: words that are used alike point alike. */
    a = on("n4", 0) * till("n5", 0);
    if (a > 0) {
      var z = [960, 800];
      [["bread", 24, 0.1], ["cake", 31, 0.16], ["train", 78, 0.22], ["bus", 86, 0.28], ["happy", 141, 0.34], ["glad", 149, 0.4]].forEach(function (w, k) {
        var e = ease(t, at("n4", w[2]), 0.6), wild = [160, 70, 20, 130, 60, 100][k], u = on("n4", 0.5, 1.8), q = K.mix(wild, w[1], u) * Math.PI / 180, L = 520 * e, color = [orange, blue, green][k >> 1];
        K.arrow(g, z, [z[0] + L * Math.cos(q), z[1] - L * Math.sin(q)], color, 11, a * e);
        say(g, w[0], z[0] + (L + 22) * Math.cos(q), z[1] - (L + 34) * Math.sin(q) + 12, 50, color, q < 1.2 ? "left" : q > 1.9 ? "right" : k === 2 ? "left" : "right", a * e);
      });
      K.dot(g, z, 12, ink, a); say(g, "an embedding: a list that was learned", MID, 960, 62, ink, "center", a * on("n4", 0.86));
    }
    /* n5, n6: one place that shouts. */
    a = on("n5", 0) * till("n6", 0);
    if (a > 0) [[480, [1500, 3, 12], blue, 0.18, 1.5], [1440, [1400, 1, 60], orange, 0.4, 1.3]].forEach(function (h, k) {
      b = a * on("n5", h[3]); house(g, h[0], 420, h[4], h[2], a * on("n5", 0.02 + k * 0.08)); K.vector(g, h[1], h[0], 640, 76, h[2], b, 3);
      if (!k) ["square feet", "bedrooms", "years old"].forEach(function (s, n) { say(g, s, MID, 640 + (n - 1) * 102 + 14, 48, dim, "center", a * on("n5", 0.2)); });
    });
    if (a > 0) { say(g, "fair score", 850, 960, 60, dim, "right", a * on("n5", 0.8)); num(g, "0.999", 900, 965, 100, green, "left", a * on("n5", 0.86)); }
    a = on("n6", 0);
    if (a > 0) {
      [["square feet", "1500 × 1400", 2100000], ["bedrooms", "3 × 1", 3], ["years old", "12 × 60", 720]].forEach(function (s, k) {
        var y = 260 + k * 150, u = on("n6", 0.06 + k * 0.08, 0.9);
        say(g, s[0], LEFT, y, 54, dim, "left", a * u); num(g, s[1], 760, y, 50, faint, "right", a * u);
        g.globalAlpha = a; g.fillStyle = k ? orange : blue; g.fillRect(800, y - 44, Math.max(3, 780 * s[2] / 2100000) * u, 58); g.globalAlpha = 1;
        num(g, s[2].toLocaleString("en-US"), k ? 830 : 1600, y, 50, ink, "left", a * u);
      });
      say(g, "One place does all the talking.", LEFT, 740, 62, ink, "left", a * on("n6", 0.3)); say(g, "The cure: put every place on the same scale.", LEFT, 840, 56, dim, "left", a * on("n6", 0.54));
      say(g, "The sum believes whatever you give it.", LEFT, 960, 62, orange, "left", a * on("n6", 0.88));
    }
  }

  /* One neuron. film: its two numbers. The dot runs down the wires as each step is said. */
  function cell(g, a, film, step, colors) {
    var xi = 330, xs = 860, xb = 1210, xo = 1560, ys = [390, 690], y = 540, W = [2, 1], total = film[0] * W[0] + film[1] * W[1], left = total - 5, out = Math.max(0, left);
    ["funny", "scary"].forEach(function (s, k) {
      K.segment(g, [xi + 74, ys[k]], [xs - 92, y + (k ? 26 : -26)], k ? green : blue, 5 + 5 * W[k], a * step.weights);
      say(g, s, xi - 100, ys[k] + 16, 52, dim, "right", a); box(g, K.tidy(film[k]), xi, ys[k], 130, 116, orange, a, 66);
      var mx = (xi + xs) / 2 - 10, my = (ys[k] + y) / 2 + (k ? 12 : -12); K.dot(g, [mx, my], 44, C.bg, a * step.weights); num(g, "×" + W[k], mx, my + 18, 52, k ? green : blue, "center", a * step.weights);
    });
    K.dot(g, [xs, y], 94, C.panel, a * step.sum); g.globalAlpha = a * step.sum; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(xs, y, 94, 0, 7); g.stroke(); g.globalAlpha = 1;
    num(g, total, xs, y + 28, 84, ink, "center", a * step.sum); say(g, "add", xs, y + 158, 48, dim, "center", a * step.sum);
    K.arrow(g, [xs + 104, y], [xb - 92, y], faint, 8, a * step.bias); box(g, "−5", xb, y, 160, 130, violet, a * step.bias, 66); say(g, "bias", xb, y + 158, 48, dim, "center", a * step.bias);
    K.arrow(g, [xb + 90, y], [xo - 128, y], faint, 8, a * step.left); num(g, left, (xb + xo) / 2 - 18, y - 44, 60, left < 0 ? red : ink, "center", a * step.left);
    panel(g, xo - 118, y - 100, 236, 200, a * step.rule);
    K.segment(g, [xo - 80, y + 46], [xo, y + 46], left < 0 ? red : faint, 8, a * step.rule); K.segment(g, [xo, y + 46], [xo + 72, y - 56], left < 0 ? faint : green, 8, a * step.rule); say(g, "the rule", xo, y + 158, 48, dim, "center", a * step.rule);
    if (step.out > 0) { num(g, "= " + out, xo + 140, y + 26, 76, out ? green : red, "left", a * step.out); }
  }
  function neuron(g, t) {
    var a, b, i, k;
    a = on("r1", 0) * till("r2", 0);
    if (a > 0) { for (i = 0; i < 3; i++) { K.segment(g, [560, 340 + i * 180], [960, 520], C.paper, 6, a); } K.segment(g, [960, 520], [1360, 520], C.paper, 6, a); K.dot(g, [960, 520], 120 + 5 * Math.sin(t * 2), C.panel, a); K.dot(g, [960, 520], 60, blue, a * (0.5 + 0.3 * Math.sin(t * 2))); say(g, "a neuron", MID, 850, 84, ink, "center", a * on("r1", 0.3), 600); }
    a = on("r2", 0.14) * till("r7", 0);
    if (a > 0) {
      var second = on("r6", 0.02, 0.6), one = { weights: on("r3", 0.24), sum: on("r3", 0.92), bias: on("r4", 0.08), left: on("r4", 0.86), rule: on("r5", 0.04), out: on("r5", 0.7) };
      var two = { weights: 1, sum: on("r6", 0.5), bias: 1, left: on("r6", 0.62), rule: 1, out: on("r6", 0.86) };
      cell(g, a * (1 - second), [3, 1], one); cell(g, a * second, [0, 3], two);
      say(g, "Go to the cinema tonight?", MID, 190, 68, ink, "center", a); say(g, "weights: how much each one matters", 640, 910, 50, dim, "center", a * on("r3", 0.5) * till("r4", 0));
      say(g, "how hard it is to get off the sofa", 1210, 910, 50, dim, "center", a * on("r4", 0.3) * till("r5", 0)); say(g, "below zero? say zero", 1450, 910, 50, dim, "center", a * on("r5", 0.2) * till("r5", 0.66));
      say(g, "Go and see it.", MID, 960, 76, green, "center", a * on("r5", 0.86) * till("r6", 0)); say(g, "Stay at home.", MID, 960, 76, red, "center", a * on("r6", 0.93));
    }
    a = on("r7", 0) * till("r8", 0);
    if (a > 0) {
      [["a dot product", 0.18, 330], ["one number added", 0.3, 460], ["one simple rule", 0.4, 590]].forEach(function (s, n) { b = a * on("r7", s[1]); K.dot(g, [640, s[2] - 20], 15, [blue, violet, green][n], b); say(g, s[0], 700, s[2], 78, ink, "left", b); });
      say(g, "How much does this agree with what I am looking for?", MID, 860, 62, orange, "center", a * on("r7", 0.62));
    }
    /* r8: weights are the numbers that learning turns. */
    a = on("r8", 0) * till("r9", 0);
    if (a > 0) {
      var net = on("r8", 0.7, 0.8), turn = [0.6 + 0.9 * Math.sin((t - at("r8")) * 1.1) * Math.exp(-(t - at("r8")) * 0.16), -0.4 + 1.1 * Math.cos((t - at("r8")) * 0.9) * Math.exp(-(t - at("r8")) * 0.16)];
      [0, 1].forEach(function (n) {
        var x = 660 + n * 600, y = 480, r = turn[n] * 1.5 - Math.PI / 2; b = a * (1 - net) * on("r8", 0.12);
        g.globalAlpha = b; g.strokeStyle = C.axis; g.lineWidth = 10; g.beginPath(); g.arc(x, y, 150, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); g.globalAlpha = 1;
        K.arrow(g, [x, y], [x + 128 * Math.cos(r), y + 128 * Math.sin(r)], n ? green : blue, 15, b); K.dot(g, [x, y], 14, ink, b); num(g, (2 + turn[n] - (n ? 1 : 0)).toFixed(1).replace("-", "−"), x, y + 160, 80, n ? green : blue, "center", b); say(g, n ? "scary" : "funny", x, y + 230, 50, dim, "center", b);
      });
      say(g, "Learning means turning the weights.", MID, 900, 66, ink, "center", a * on("r8", 0.48) * (1 - net));
      if (net > 0) {
        var X1 = 420, X2 = 960, X3 = 1500, seek = ["funny?", "scary?", "short?", "sad?"];
        for (i = 0; i < 3; i++) for (k = 0; k < 4; k++) K.segment(g, [X1, 330 + i * 200], [X2, 230 + k * 200], X.NOISE[i * 4 + k] > 0 ? blue : orange, 2 + 5 * Math.abs(X.NOISE[i * 4 + k]), a * net * 0.55);
        for (k = 0; k < 4; k++) { K.segment(g, [X2, 230 + k * 200], [X3, 530], C.axis, 4, a * net * 0.7); K.dot(g, [X2, 230 + k * 200], 52, C.panel, a * net); K.dot(g, [X2, 230 + k * 200], 20 + 8 * Math.sin(t * 2 + k * 1.7), [blue, green, orange, violet][k], a * net); say(g, seek[k], X2 + 78, 230 + k * 200 - 30, 42, dim, "left", a * net); }
        for (i = 0; i < 3; i++) K.dot(g, [X1, 330 + i * 200], 30, ink, a * net); K.dot(g, [X3, 530], 40, ink, a * net);
      }
      say(g, "the last video: How does a machine learn?", MID, 1010, 44, faint, "center", a * on("r8", 0.06) * (1 - net));
    }
    /* r10: where this goes, and that none of it is needed yet. */
    a = on("r10", 0);
    if (a > 0) {
      say(g, "You do not need this yet.", MID, 230, 84, ink, "center", a * on("r10", 0.08), 600);
      [["the dot product", "today", blue, 0.02, 390], ["a neuron", "later, from nothing", dim, 0.4, 960], ["a network", "one step at a time", dim, 0.5, 1530]].forEach(function (r, n) {
        b = a * on("r10", r[3]); panel(g, r[4] - 230, 420, 460, 190, b, n ? null : blue); say(g, r[0], r[4], 510, 54, n ? ink : blue, "center", b, 600); say(g, r[1], r[4], 574, 44, dim, "center", b); if (n) K.arrow(g, [r[4] - 325, 515], [r[4] - 245, 515], faint, 9, b);
      });
      b = a * on("r10", 0.76); say(g, "In the middle of all of it:", MID, 780, 58, dim, "center", b); middle(g, DOT, MID, 930, 130, b);
    }
    a = on("r9", 0) * till("r10", 0);
    if (a > 0) {
      for (i = 0; i < 24 * 12; i++) { var pulse = Math.max(0, Math.sin(t * 2.2 - (i % 24) * 0.45 + Math.floor(i / 24) * 0.3)); K.dot(g, [270 + (i % 24) * 60, 170 + Math.floor(i / 24) * 58], 9 + 9 * pulse, X.NOISE[i] > 0 ? blue : orange, a * (0.25 + 0.75 * pulse)); }
      say(g, "billions of weights, and one sum", MID, 960, 68, ink, "center", a * on("r9", 0.2));
    }
  }

  /* A search engine with four pages. */
  var SEEK = [4, 3, 0], SHELF = [["Repairing punctures", [3, 4, 0], 24, 5, 0.96], ["A history of the bicycle", [10, 0, 0], 40, 10, 0.8], ["Mend your oven", [0, 3, 4], 9, 5, 0.36], ["Easy bread", [0, 0, 5], 0, 5, 0]];
  /* What is worked out, when each piece appears, and which page it belongs to. */
  var STEPS = [
    ["q5", 0.34, "q5b", 0, 0, [["4", blue, 0.36], [" × 3", ink, 0.38], ["  +  ", null, 0.52], ["3", blue, 0.52], [" × 4", ink, 0.54], ["  +  ", null, 0.7], ["0", blue, 0.7], [" × 0", ink, 0.72], ["  =  12 + 12 + 0  =  ", null, 0.84], ["24", green, 0.92]]],
    ["q5b", 0, "q5b", 0.5, 1, [["4", blue, 0.18], [" × 10", ink, 0.2], ["  +  ", null, 0.32], ["3", blue, 0.32], [" × 0", ink, 0.33], ["  +  ", null, 0.36], ["0", blue, 0.36], [" × 0", ink, 0.37], ["  =  ", null, 0.44], ["40", orange, 0.44]]],
    ["q5b", 0.52, "q5b", 0.88, 2, [["4", blue, 0.55], [" × 0", ink, 0.55], ["  +  ", null, 0.6], ["3", blue, 0.6], [" × 3", ink, 0.62], ["  +  ", null, 0.68], ["0", blue, 0.68], [" × 4", ink, 0.69], ["  =  ", null, 0.8], ["9", ink, 0.82]]],
    ["q5b", 0.89, "q5c", 0, 3, [["4", blue, 0.89], [" × 0", ink, 0.89], ["  +  ", null, 0.9], ["3", blue, 0.9], [" × 0", ink, 0.9], ["  +  ", null, 0.92], ["0", blue, 0.92], [" × 5", ink, 0.92], ["  =  ", null, 0.96], ["0", ink, 0.96]]],
    ["q6", 0.14, "q6", 0.44, -1, [["√(16 + 9 + 0)", blue, 0.26], ["  =  √25  =  ", null, 0.32], ["5", blue, 0.4]]],
    ["q6", 0.45, "q6", 0.76, 1, [["√(100 + 0 + 0)", ink, 0.58], ["  =  √100  =  ", null, 0.64], ["10", orange, 0.72]]],
    ["q6b", 0.02, "q6c", 0, 0, [["24", ink, 0.44], [" ÷ (", null, 0.55], ["5", blue, 0.55], [" × ", null, 0.6], ["5", ink, 0.6], [")  =  24 ÷ 25  =  ", null, 0.72], ["0.96", green, 0.92]]],
    ["q6c", 0, "q6c", 0.72, 1, [["40", ink, 0.1], [" ÷ (", null, 0.2], ["5", blue, 0.2], [" × ", null, 0.32], ["10", orange, 0.32], [")  =  40 ÷ 50  =  ", null, 0.5], ["0.8", ink, 0.64]]]
  ];
  function engine(g, t) {
    var a, b, X0 = [850, 1010, 1170], XD = 1370, XL = 1550, XF = 1740;
    a = on("q1", 0) * till("q8", 0);
    if (a > 0) {
      var head = on("q2", 0, 0.7), y = K.mix(520, 215, head), sorted = on("q7", 0.02, 0.8), step = STEPS.filter(function (s) { return t >= at(s[0], s[1]) && t < at(s[2], s[3]); })[0];
      panel(g, LEFT - 20, y - 74, 620, 104, a, blue); say(g, "fix a flat tyre", LEFT + 20, y, 58, blue, "left", a, 600);
      ["bicycles", "repairing", "baking"].forEach(function (s, k) { b = a * on("q2", 0.3 + k * 0.24); say(g, s, X0[k] + [-12, 0, 6][k], 135, 37, dim, "center", b); num(g, SEEK[k], X0[k], y, 64, blue, "center", a * on("q3", 0.62 + k * 0.12)); });
      K.segment(g, [LEFT, 275], [1810, 275], C.rule, 4, a * head);
      say(g, "the sum", XD, 135, 42, dim, "center", a * on("q5", 0.06)); say(g, "length", XL, 135, 42, dim, "center", a * on("q6", 0.1)); say(g, "fair score", XF, 135, 42, dim, "center", a * on("q6b", 0.02));
      num(g, 5, XL, y, 64, blue, "center", a * on("q6", 0.42));
      if (step && step[4] >= 0) { b = a * ease(t, at(step[0], step[1]), 0.3); g.globalAlpha = 0.13 * b; g.fillStyle = blue; g.beginPath(); g.roundRect(LEFT - 30, 318 + step[4] * 135, 1760, 112, 18); g.fill(); g.globalAlpha = 1; }
      SHELF.forEach(function (p, n) {
        var q = 390 + n * 135, won = n === 1 && t > at("q5c", 0.1) && t < at("q6"), best = n === 0 && t > at("q7");
        b = a * on("q4", [0.1, 0.28, 0.66, 0.84][n]) * (best || t < at("q7") ? 1 : 1 - 0.6 * sorted);
        if (best) { g.globalAlpha = 0.16 * sorted * a; g.fillStyle = green; g.beginPath(); g.roundRect(LEFT - 30, 318, 1760, 112, 18); g.fill(); g.globalAlpha = 1; }
        say(g, p[0], LEFT, q, 58, best ? green : won ? orange : ink, "left", b); p[1].forEach(function (v, k) { num(g, v, X0[k], q, 60, v ? ink : faint, "center", b); });
        num(g, p[2], XD, q, 66, won ? orange : ink, "center", b * [on("q5", 0.94), on("q5b", 0.48), on("q5b", 0.86), on("q5b", 0.98)][n]);
        num(g, p[3], XL, q, 60, n === 1 ? orange : ink, "center", b * [on("q6", 0.88), on("q6", 0.74), on("q6", 0.92), on("q6", 0.96)][n]);
        num(g, p[4] ? p[4].toFixed(2).replace(/0$/, "") : "0", XF, q, 66, best ? green : ink, "center", b * [on("q6b", 0.94), on("q6c", 0.68), on("q6c", 0.84), on("q6c", 0.96)][n]);
      });
      /* The working for the line that is lit. */
      if (step) {
        var show = a * ease(t, at(step[0], step[1]), 0.3), w = wide(g, step[5].map(function (r) { return r[0]; }).join(""), 58), x = MID - w / 2;
        step[5].forEach(function (r) { x += K.text(g, r[0], x, 952, mono(58), r[1] || faint, "left", show * on(step[0], r[2], 0.25)); });
        say(g, step[4] < 0 ? "the search" : SHELF[step[4]][0], MID, 880, 44, step[4] < 0 ? blue : dim, "center", show);
      }
      say(g, "the sum ÷ (the length of the search × the length of the page)", MID, 1022, 46, orange, "center", a * on("q6b", 0.08) * till("q6c", 0.72));
      say(g, "It won because it is long.", MID, 985, 66, orange, "center", a * on("q5c", 0.72) * till("q6", 0)); say(g, "Not one word is the same.", MID, 985, 66, green, "center", a * on("q7", 0.4));
    }
    a = on("q8", 0) * till("q9", 0);
    if (a > 0) {
      [["Turn everything into lists.", 0.1], ["Score each one.", 0.2], ["Keep the best.", 0.3]].forEach(function (s, n) { b = a * on("q8", s[1]); num(g, n + 1, 470, 300 + n * 140, 76, orange, "center", b); say(g, s[0], 550, 300 + n * 140, 80, ink, "left", b); });
      say(g, "In a real one: hundreds of numbers, millions of pages, learned.", MID, 800, 54, dim, "center", a * on("q8", 0.44)); say(g, "And the same sum.", MID, 900, 64, blue, "center", a * on("q8", 0.86));
    }
    a = on("q9", 0) * till("q9", 1.02, 0.6);
    if (a > 0) {
      [["People who liked this", "also liked that", 480, 0.06, orange], ["Look it up in my documents,", "then answer", 1400, 0.36, violet]].forEach(function (s) { b = a * on("q9", s[3]); panel(g, s[2] - 370, 300, 740, 240, b, s[4]); say(g, s[0], s[2], 405, 54, ink, "center", b); say(g, s[1], s[2], 480, 54, ink, "center", b); K.arrow(g, [s[2], 560], [K.mix(s[2], MID, 0.72), 740], faint, 7, a * on("q9", 0.8)); });
      middle(g, [["a", "", blue], [" · ", ink], ["b", "", green]], MID, 850, 120, a * on("q9", 0.82));
    }
    onward(g, "q9", 3);
  }

  /* ---------- part four: the four ideas, once more ---------- */
  function recap(g, t) {
    var a = on("z0", 0) * till("z5", 1.02, 0.6);
    if (a > 0) [["z1", "The dot product", "How much do two lists agree?", "7", blue, "2×3 + 1×1"], ["z2", "The length", "How long is the arrow?", "2.24", orange, "√(4 + 1)"], ["z3", "Normalise", "Keep the direction, make it 1 long", "[0.89, 0.45]", violet, "[2, 1] ÷ 2.24"], ["z4", "Cosine similarity", "Do they point the same way?", "0.99", green, "7 ÷ 7.08"]].forEach(function (r, n) {
      var y = 150 + n * 215, v = a * on(r[0], 0), now = t >= at(r[0]) && t < (n < 3 ? at("z" + (n + 2)) : end("z4")), f = a * on(r[0], 0.42), mid = 850;
      num(g, n + 1, 130, y + 22, 76, r[4], "center", a * on("z0", 0.5 + n * 0.08)); if (n < 3) K.segment(g, [130, y + 58], [130, y + 145], C.axis, 5, a * on("z0", 0.55 + n * 0.08));
      if (v <= 0) return;
      panel(g, 200, y - 92, 1640, 196, v, now ? r[4] : null); say(g, r[1], 240, y - 6, 62, r[4], "left", v, 600); say(g, r[2], 240, y + 62, 42, dim, "left", a * on(r[0], 0.18));
      if (n === 0) { var x = formula(g, DOT.concat([["  =  ", faint]]), mid + 70, y + 26, 84, f); adding(g, x, y + 26, 84, [["a", "i", blue], ["b", "i", green]], f); }
      if (n === 1) root(g, [["a", "1", blue, "2"], ["  +  ", faint], ["a", "2", blue, "2"]], formula(g, ASIZE.concat([["  =  ", faint]]), mid + 70, y + 26, 84, f), y + 26, 84, f);
      if (n === 2) over(g, [["a", "", blue]], ASIZE, formula(g, [["a", "", blue, "hat"], ["  =  ", faint]], mid + 70, y + 26, 84, f), y + 2, 74, f);
      if (n === 3) over(g, DOT, SIZES, formula(g, [["cos ", ink], ["\u03b8", orange], ["  =  ", faint]], mid + 70, y + 26, 84, f), y + 2, 74, f);
      num(g, r[3], 1800, y + 14, n === 2 ? 48 : 68, ink, "right", a * on(r[0], 0.84)); num(g, r[5], 1800, y + 72, 34, dim, "right", a * on(r[0], 0.8));
    });
    var open = a * on("z0", 0.06) * till("z1", 0); say(g, "Four ideas", 1000, 480, 130, ink, "center", open, 600); say(g, "each one uses the ones before it", 1000, 600, 62, dim, "center", open * on("z0", 0.4));
    say(g, "Not sure of one? Every chapter has a name, so you can jump back.", MID, 1010, 50, dim, "center", a * on("z5", 0.2));
    onward(g, "z5", 4);
  }

  /* ---------- part five: what to know first, and then the exercises, as questions ---------- */
  function py(g, t) {
    var a = on("y1", 0) * till("y2", 0);
    if (a > 0) { say(g, "The Python you need", MID, 470, 110, ink, "center", a * on("y1", 0.08), 600); say(g, "a list to check yourself against", MID, 600, 62, dim, "center", a * on("y1", 0.7)); }
    a = on("y2", 0);
    if (a <= 0) return;
    [["Python", 230, green, [["lists, and their places", "y2", 0.02], ["loops", "y2", 0.24], ["functions", "y2", 0.32], ["raising an error", "y2", 0.6], ["dictionaries", "y2", 0.8]]], ["NumPy", 1060, blue, [["making an array", "y3", 0.32], ["sums with a whole array", "y3", 0.52], ["the shape of an array", "y3", 0.78]]]].forEach(function (c, k) {
      say(g, c[0], c[1], 230, 84, c[2], "left", a * (k ? on("y3", 0.06) : 1), 600);
      c[3].forEach(function (s, n) { var b = a * on(s[1], s[2]), y = 370 + n * 110; g.globalAlpha = b; g.strokeStyle = faint; g.lineWidth = 5; g.beginPath(); g.roundRect(c[1], y - 42, 48, 48, 8); g.stroke(); g.globalAlpha = 1; say(g, s[0], c[1] + 80, y, 62, ink, "left", b); });
    });
    say(g, "A link for each one is below the video.", MID, 1000, 58, orange, "center", a * on("y4", 0.04));
  }

  /* id, name, how, what goes in, what comes out, the idea, and what to look out for. */
  var WORK = [
    ["w2", "The dot product, by hand", "plain Python, with a loop", ["[1, 2, 3]", "[4, 5, 6]"], ["32"], "Multiply place by place, and add.", "Different lengths? Raise an error.", 0.12, 0.38, 0.48, 0.74],
    ["w3", "The dot product, with NumPy", "whole arrays, no loop", ["two arrays"], ["the same number"], "There is more than one way. Find one.", "Then race it against your loop.", 0.24, 0.34, 0.42, 0.6],
    ["w4", "The length, by hand", "plain Python", ["[3, 4]"], ["5"], "Pythagoras, for a list of any size.", "You have already written most of it.", 0.16, 0.44, 0.58, 0.84],
    ["w5", "The length, with NumPy", "whole arrays, no loop", ["an array"], ["the same number"], "It should always agree with number 3.", "If they disagree, one of them is wrong.", 0.14, 0.32, 0.36, 0.56],
    ["w6", "Normalise", "whole arrays, no loop", ["[3, 4]"], ["[0.6, 0.8]"], "The same direction, and 1 long.", "All zeros? Raise an error.", 0.14, 0.54, 0.34, 0.76],
    ["w7", "Cosine similarity", "whole arrays, no loop", ["two arrays"], ["\u22121 to 1"], "Do they point the same way?", "Test it: 1, a corner is 0, opposite is \u22121.", 0.14, 0.26, 0.4, 0.56],
    ["w8", "The search engine", "use what you have written", ["a search", "pages, by name"], ["the best name"], "Which page points most nearly the same way?", "The best fair score, not the biggest sum.", 0.14, 0.4, 0.54, 0.76]];
  function work(g, t) {
    var a = on("w1", 0) * till("w2", 0), b;
    if (a > 0) { say(g, "Seven programs, and they are yours.", MID, 400, 92, ink, "center", a * on("w1", 0.02), 600); say(g, "what goes in", 560, 620, 66, orange, "center", a * on("w1", 0.36)); K.arrow(g, [790, 600], [1100, 600], faint, 9, a * on("w1", 0.42)); say(g, "what comes out", 1360, 620, 66, green, "center", a * on("w1", 0.44)); say(g, "your part", 945, 540, 50, blue, "center", a * on("w1", 0.72)); }
    WORK.forEach(function (w, n) {
      var next = n < 6 ? WORK[n + 1][0] : "w9"; b = on(w[0], 0) * till(next, 0); if (b <= 0) return;
      num(g, n + 1, 175, 255, 170, blue, "center", b); say(g, w[1], 300, 205, 84, ink, "left", b, 600); say(g, w[2], 300, 285, 50, dim, "left", b * on(w[0], 0.08));
      [[w[3], 480, orange, "goes in", w[7]], [w[4], 1440, green, "comes out", w[8]]].forEach(function (c) {
        var v = b * on(w[0], c[4]); panel(g, c[1] - 330, 410, 660, 250, v, c[2]); say(g, c[3], c[1], 388, 46, c[2], "center", v);
        c[0].forEach(function (s, k) { var code = /[\[0-9]/.test(s), y = 560 + (k - (c[0].length - 1) / 2) * 96; if (code) num(g, s, c[1], y, 72, ink, "center", v); else say(g, s, c[1], y, 70, ink, "center", v); });
      });
      K.arrow(g, [840, 535], [1080, 535], faint, 11, b * on(w[0], w[8])); say(g, "your part", 960, 490, 46, blue, "center", b * on(w[0], w[8]));
      say(g, w[5], MID, 785, 64, ink, "center", b * on(w[0], w[9])); say(g, w[6], MID, 885, 56, orange, "center", b * on(w[0], w[10]));
      for (var i = 0; i < 7; i++) K.dot(g, [780 + i * 60, 1005], i === n ? 15 : 9, i <= n ? blue : C.axis, b);
    });
    a = on("w9", 0) * till("w10", 0);
    if (a > 0) { say(g, "Stuck? Make it smaller.", MID, 300, 96, ink, "center", a * on("w9", 0.04), 600); [["two numbers, on paper", 0.18], ["what should the answer be?", 0.32], ["where does your program disagree?", 0.46]].forEach(function (s, n) { b = a * on("w9", s[1]); num(g, n + 1, 520, 500 + n * 120, 60, orange, "center", b); say(g, s[0], 590, 500 + n * 120, 64, dim, "left", b); }); say(g, "This is the part where you are learning.", MID, 940, 60, green, "center", a * on("w9", 0.86)); }
    a = on("w10", 0);
    if (a > 0) {
      for (var i = 0; i < 7; i++) { b = a * on("w10", 0.04); K.dot(g, [600 + i * 120, 330], 38, C.panel, b); var ok = ease(t, at("w10", 0.12) + i * 0.16, 0.3) * b; K.segment(g, [584 + i * 120, 332], [596 + i * 120, 346], green, 8, ok); K.segment(g, [596 + i * 120, 346], [618 + i * 120, 314], green, 8, ok); }
      say(g, "The tests tell you when it is right.", MID, 520, 68, ink, "center", a * on("w10", 0.12)); say(g, "ML From Scratch: Vectors and the dot product", MID, 700, 54, dim, "center", a * on("w10", 0.34)); say(g, "the link is below", MID, 780, 54, blue, "center", a * on("w10", 0.5)); say(g, "Then open the walkthrough, and compare.", MID, 930, 60, ink, "center", a * on("w10", 0.76));
    }
  }

  return { now: function (t) { X.now = t; }, journey: journey, onward: onward, sym: sym, len: len, unit: unit, shadow: shadow, any: any, neuron: neuron, engine: engine, recap: recap, py: py, work: work };
};
