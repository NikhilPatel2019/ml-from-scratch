/* "What is a vector?" — the full lesson behind 1.1, for someone who has never met one.
 *
 * script.js is what is said, in order, and the film times itself to the voice. This file draws
 * the plain-words part, and deeper.js draws the rest. One example carries the first half: friends
 * who score comedy and horror films, so every vector is two small whole numbers and every sum can
 * be checked. Numbers are said as movements, "two across, one up".
 */
var SCENE = (function () {
  "use strict";
  var K = KIT, C = K.C, ease = K.ease;
  var FPS = 30, W = 1920, H = 1080, LEFT = 110, TITLE = "What is a vector?";


  var TL = K.timeline(SCRIPT, typeof TIMING === "undefined" ? {} : TIMING, FPS, K.OPENING), at = TL.at, end = TL.end;
  var ink = C.ink, dim = C.ink2, blue = C.a, orange = C.b, green = C.c, red = C.d, violet = "#B39DE6";
  var WHO = {
    You: { v: [2, 1], color: blue, tag: [-8, -30, "center"] }, Maya: { v: [3, 1], color: green, tag: [24, 14, "left"] },
    Leo: { v: [-1, 2], color: ink, tag: [0, -28, "center"] }, Sam: { v: [-2, -1], color: red, tag: [-6, 58, "center"] },
    Omar: { v: [3, -2], color: violet, tag: [24, 24, "left"] }, Zara: { v: [2, 5], color: orange, tag: [28, 22, "left"] }
  };
  var PLACE = ["comedy", "horror", "romance"];
  /* How far through its line each of the five parts is named. */
  var way = [0.04, 0.27, 0.5, 0.62, 0.74];

  /* ---------- words ---------- */
  function shownAt(t, from, to) { return to == null ? ease(t, from, 0.5) : K.during(t, from, to, 0.35); }
  function note(g, t, from, to, s, y, o) {
    o = o || {};
    var a = shownAt(t, from, to);
    if (a > 0) K.text(g, s, o.x == null ? LEFT : o.x, y + (1 - a) * 10, (o.weight || 500) + " " + (o.size || 56) + "px " + (o.font || K.DISPLAY), o.color || ink, o.align, a);
  }
  function panel(g, x, y, w, h, alpha, line) {
    if (alpha <= 0) return;
    g.globalAlpha = alpha; g.fillStyle = C.panel; g.strokeStyle = line || C.rule; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); g.stroke(); g.globalAlpha = 1;
  }

  /* ---------- the sheet: comedy across, horror up ---------- */
  var FLAT = K.sheet(120, 1270, 760);
  function names(g, S, alpha, across, up) {
    if (alpha <= 0) return;
    K.label(g, "comedy", 1890, S.y + 48, dim, alpha * (across == null ? 1 : across), "right", 34);
    K.label(g, "horror", S.x - 22, 58, dim, alpha * (up == null ? 1 : up), "right", 34);
  }
  function person(g, S, name, alpha, o) {
    o = o || {};
    if (alpha <= 0) return;
    var p = WHO[name], tip = S.at(o.v || p.v), grow = o.grow == null ? 1 : o.grow, zero = S.at([0, 0]), tag = o.tag || p.tag;
    K.arrow(g, zero, [K.mix(zero[0], tip[0], grow), K.mix(zero[1], tip[1], grow)], p.color, o.width || 13, alpha);
    if (!o.mute) K.text(g, name, tip[0] + tag[0], tip[1] + tag[1], "600 44px " + K.DISPLAY, p.color, tag[2], alpha * K.clamp(grow * 3 - 2));
  }
  /* The list as a walk: first across, then up. */
  function walk(g, S, v, u, color, alpha) {
    var a = S.at([0, 0]), b = S.at([v[0] * K.clamp(u * 2), 0]), c = S.at([v[0], v[1] * K.clamp(u * 2 - 1)]);
    if (u <= 0 || alpha <= 0) return;
    K.dashed(g, a, b, color, 7, alpha, [2, 16]);
    if (u > 0.5) K.dashed(g, S.at([v[0], 0]), c, color, 7, alpha, [2, 16]);
  }
  /* The gap between two directions. */
  function wedge(g, S, v, w, r, color, alpha) {
    if (alpha <= 0) return;
    var a = -Math.atan2(v[1], v[0]), b = -Math.atan2(w[1], w[0]), z = S.at([0, 0]);
    g.globalAlpha = alpha * 0.3; g.fillStyle = color; g.beginPath(); g.moveTo(z[0], z[1]);
    g.arc(z[0], z[1], r, Math.max(a, b), Math.min(a, b), true); g.closePath(); g.fill(); g.globalAlpha = 1;
  }

  /* The sum, one row for each place. when: the moments each row is written, then each answer. */
  function sum(g, t, name, when, answers, total, alpha, top) {
    if (alpha <= 0) return;
    var you = when.you || WHO.You.v, them = when.v || WHO[name].v, color = WHO[name].color, font = "600 60px " + K.MONO, y0 = top || 330, all = 0;
    K.rich(g, [["You", blue], [" and ", dim], [name, color]], LEFT, y0 - 105, "600 58px " + K.DISPLAY, alpha * (when.named ? ease(t, when.named, 0.4) : 1));
    you.forEach(function (n, i) {
      var y = y0 + i * 100, a = alpha * ease(t, when[i], 0.4), b = alpha * ease(t, answers[i], 0.35);
      all += n * them[i];
      K.text(g, PLACE[i], LEFT, y, "500 48px " + K.DISPLAY, dim, "left", a);
      K.text(g, K.tidy(n), LEFT + 310, y, font, blue, "right", a); K.text(g, "×", LEFT + 370, y, font, C.ink3, "center", a);
      K.text(g, K.tidy(them[i]), LEFT + 500, y, font, color, "right", a); K.text(g, "=", LEFT + 565, y, font, C.ink3, "center", b);
      K.text(g, K.tidy(n * them[i]), LEFT + 720, y, font, ink, "right", b);
    });
    var c = alpha * ease(t, total, 0.4), y1 = y0 + you.length * 100;
    K.segment(g, [LEFT + 610, y1 - 62], [LEFT + 730, y1 - 62], C.ink3, 4, c);
    K.text(g, "add them up", LEFT, y1 + 18, "500 48px " + K.DISPLAY, dim, "left", c);
    K.text(g, K.tidy(all), LEFT + 724, y1 + 24, "600 84px " + K.MONO, all > 0 ? green : all < 0 ? red : ink, "right", c);
  }

  var SEARCH = [0.7, -0.2, 0.5, 0.1], PAGE = [0.6, -0.3, 0.4, 0.2];

  var CHAPTER = {
    hook: function (g, t) {
      K.intro(g, t, 0.2, TITLE);
      var a = ease(t, at("h1") - 0.5, 0.6) * (1 - ease(t, at("h3", 0.01), 0.5)), typed = "fix a flat tyre";
      if (a > 0) {
        panel(g, 430, 210, 1060, 130, a);
        g.globalAlpha = a; g.strokeStyle = C.ink3; g.lineWidth = 7; g.beginPath(); g.arc(500, 270, 22, 0, 7); g.stroke(); g.globalAlpha = 1;
        K.segment(g, [517, 287], [534, 304], C.ink3, 7, a);
        var w = K.text(g, typed.slice(0, Math.floor(K.clamp((t - at("h1", 0.1)) / 1.5) * typed.length)), 570, 297, "500 62px " + K.DISPLAY, blue, "left", a);
        if (Math.floor(t * 1.8) % 2 === 0) K.segment(g, [578 + w, 244], [578 + w, 304], ink, 4, a);
        var r = a * ease(t, at("h1", 0.42), 0.5);
        panel(g, 430, 390, 1060, 260, r);
        K.text(g, "Repairing punctures", 490, 482, "600 62px " + K.DISPLAY, orange, "left", r);
        [0.92, 0.78].forEach(function (f, i) { K.segment(g, [494, 545 + i * 48], [494 + 930 * f, 545 + i * 48], C.axis, 12, r * 0.8); });
      }
      note(g, t, at("h1", 0.78), at("h2", 0.02), "Not one word is the same.", 820, { x: 960, align: "center", size: 72 });
      note(g, t, at("h2", 0.05), at("h3", 0.01), "How does it know?", 820, { x: 960, align: "center", size: 84 });

      var b = ease(t, at("h3", 0.03), 0.5) * (1 - ease(t, at("h4", 0.02), 0.5));
      if (b > 0) {
        [["fix a flat tyre", SEARCH, blue, 400], ["repairing punctures", PAGE, orange, 1520]].forEach(function (s, i) {
          var v = b * ease(t, at("h3", 0.1) + i * 0.35, 0.5);
          K.text(g, s[0], s[3], 230, "500 54px " + K.DISPLAY, s[2], "center", b);
          K.vector(g, s[1], s[3], 500, 62, s[2], v, 3);
          K.text(g, "and more", s[3], 760, "500 40px " + K.DISPLAY, C.ink3, "center", v);
          var u = ease(t, at("h3", 0.42) + i * 0.3, 0.9), tip = i ? [470, -318] : [430, -372];
          K.arrow(g, [730, 660], [730 + tip[0] * u, 660 + tip[1] * u], s[2], 16, b);
        });
        K.dot(g, [730, 660], 12, ink, b * ease(t, at("h3", 0.42), 0.4));
      }
      note(g, t, at("h3", 0.74), at("h4", 0.02), "Do they point the same way?", 900, { x: 960, align: "center", size: 76 });
      /* What the last film did, and what this one is for. */
      var c = K.during(t, at("h4", 0.04), at("h5", 0), 0.5), today = ease(t, at("h4", 0.5), 0.6);
      if (c > 0) {
        var x = 960, off = c * (1 - today), n = 1 + 2 * ease(t, at("h4", 0.16), 0.5) - ease(t, at("h4", 0.28), 0.5) + ease(t, at("h4", 0.38), 0.5);
        K.text(g, "The last video: How does a machine learn?", x, 250, "500 60px " + K.DISPLAY, dim, "center", off);
        g.globalAlpha = off; g.strokeStyle = C.axis; g.lineWidth = 12; g.beginPath(); g.arc(x, 580, 190, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); g.globalAlpha = 1;
        var r = Math.PI * (0.8 + 1.4 * (n - 0.5) / 4);
        K.arrow(g, [x, 580], [x + 165 * Math.cos(r), 580 + 165 * Math.sin(r)], orange, 17, off); K.dot(g, [x, 580], 17, ink, off);
        K.text(g, String(Math.round(n)), x, 850, "600 100px " + K.MONO, orange, "center", off);
        [["a sentence", 330], ["a person", 610]].forEach(function (w, i) {
          var v = c * today * ease(t, at("h4", 0.55 + i * 0.07), 0.5);
          K.text(g, w[0], 640, w[1], "500 92px " + K.DISPLAY, ink, "right", v); K.arrow(g, [720, w[1] - 26], [980, w[1] - 26], C.ink3, 10, v);
        });
        K.vector(g, [2, 1, 4], 1250, 450, 96, blue, c * ease(t, at("h4", 0.68), 0.6), 1.6); K.text(g, "?", 1500, 505, "600 170px " + K.DISPLAY, orange, "center", c * ease(t, at("h4", 0.76), 0.5));
        K.text(g, "How does a thing become numbers?", x, 920, "500 72px " + K.DISPLAY, ink, "center", c * ease(t, at("h4", 0.84), 0.5));
      }
      /* The way through this film. */
      var stops = way.map(function (f) { return at("h5", f); }), i = stops.filter(function (m) { return t >= m; }).length - 1;
      if (i >= 0) MORE.journey(g, ease(t, at("h5", 0), 0.5), i ? i - 1 + ease(t, stops[i], 1) : 0, i + ease(t, stops[i], 0.6));
    },

    list: function (g, t) {
      var ends = 1 - ease(t, at("a5", 0.02), 0.5);
      note(g, t, at("a1", 0.55), at("a5", 0.02), "Your taste in films", 200, { size: 80 });
      var lines = [
        ["comedy", 440, at("a2", 0.02), [[5, at("a2", 0.17)], [0, at("a2", 0.36)], [-5, at("a2", 0.58)], [2, at("a2", 0.88)]]],
        ["horror", 730, at("a3", 0.1), [[1, at("a3", 0.82)]]]
      ];
      lines.forEach(function (l) {
        var a = ease(t, l[2], 0.5) * ends, X = function (n) { return 620 + n * 88; }, v = 0;
        if (a <= 0) return;
        l[3].forEach(function (k) { v = K.mix(v, k[0], ease(t, k[1], 0.7)); });
        K.text(g, l[0], X(-5), l[1] - 112, "500 54px " + K.DISPLAY, ink, "left", a);
        K.segment(g, [X(-5), l[1]], [X(5), l[1]], C.axis, 6, a);
        [-5, 0, 5].forEach(function (n) { K.segment(g, [X(n), l[1] - 14], [X(n), l[1] + 14], C.axis, 6, a); K.text(g, K.tidy(n), X(n), l[1] + 62, "500 36px " + K.MONO, C.ink3, "center", a); });
        K.dot(g, [X(v), l[1]], 30, C.bg, a); K.dot(g, [X(v), l[1]], 22, blue, a);
        K.text(g, K.tidy(Math.round(v)), X(v), l[1] - 42, "600 50px " + K.MONO, blue, "center", a);
      });
      [["love them", 5, 0.1, 0.3], ["do not mind", 0, 0.32, 0.5], ["cannot stand them", -5, 0.54, 0.78]].forEach(function (s) {
        note(g, t, at("a2", s[2]), at("a2", s[3]), s[0], 560, { x: 620 + s[1] * 88, align: s[1] === 5 ? "right" : s[1] ? "left" : "center", size: 42, color: dim });
      });

      /* Your list on the right. The places keep their names. */
      var a = ease(t, at("a4", 0.1), 0.5), off = ease(t, at("a6", 0.02), 0.7), x = K.mix(1430, 420, off), size = 130;
      if (a > 0) {
        var box = K.vector(g, [2, 1], x, 560, size, [blue, blue], a, 1.5);
        ["comedy", "horror"].forEach(function (s, i) { K.text(g, s, x + 140, box.row(i) + 16, "500 50px " + K.DISPLAY, dim, "left", a * ease(t, at("a4", 0.3 + i * 0.16), 0.4)); });
        K.text(g, "You", x, 340, "600 58px " + K.DISPLAY, blue, "center", a);
      }
      var f = K.during(t, at("a5", 0.5), at("a6", 0.02), 0.5);
      if (f > 0) {
        box = K.vector(g, [1, 2], 420, 560, size, red, f, 1.5);
        ["horror", "comedy"].forEach(function (s, i) { K.text(g, s, 560, box.row(i) + 16, "500 50px " + K.DISPLAY, red, "left", f); });
        K.text(g, "A friend", 420, 340, "600 58px " + K.DISPLAY, red, "center", f);
        note(g, t, at("a5", 0.74), at("a6", 0.02), "The places do not match.", 880, { x: 960, align: "center", size: 64 });
      }
      note(g, t, at("a6", 0.28), null, "Every place has a fixed meaning.", 520, { x: 900, size: 60 });
      note(g, t, at("a6", 0.5), null, "This is a vector.", 640, { x: 900, size: 92, weight: 600 });
    },

    arrow: function (g, t) {
      var school = ease(t, at("b1", 0.2), 0.5) * (1 - ease(t, at("b2", 0), 0.5)), u = ease(t, at("b1", 0.24), 1);
      if (school > 0) {
        K.arrow(g, [640, 720], [640 + 620 * u, 720 - 340 * u], blue, 20, school); K.dot(g, [640, 720], 15, ink, school);
        K.text(g, "a length", 890, 500, "500 56px " + K.DISPLAY, dim, "right", school * ease(t, at("b1", 0.48), 0.4));
        K.text(g, "a direction", 1300, 372, "500 56px " + K.DISPLAY, dim, "left", school * ease(t, at("b1", 0.6), 0.4));
      }
      var page = ease(t, at("b2", 0), 0.6), S = FLAT;
      if (page <= 0) return;
      K.grid(g, S, page); names(g, S, page, ease(t, at("b2", 0.08), 0.4), ease(t, at("b2", 0.2), 0.4));
      var cast = [["You", at("b2", 0.36), at("b2", 0.44), at("b2", 0.76)], ["Maya", at("b3", 0.02), at("b3", 0.62), at("b3", 0.82)],
                  ["Leo", at("b4", 0.02), at("b4", 0.68), at("b4", 0.84)], ["Sam", at("b5", 0.02), at("b5", 0.48), at("b5", 0.8)]];
      ["comedy", "horror"].forEach(function (s, i) { K.text(g, s, LEFT + 380 + i * 220, 190, "500 42px " + K.DISPLAY, dim, "center", ease(t, cast[0][1], 0.4)); });
      cast.forEach(function (c, i) {
        var p = WHO[c[0]], a = ease(t, c[1], 0.4), y = 290 + i * 110, pick = ease(t, at("b7", 0.02), 0.5), keep = i < 2 ? 1 : 1 - 0.75 * pick;
        K.text(g, c[0], LEFT, y, "600 58px " + K.DISPLAY, p.color, "left", a * keep);
        p.v.forEach(function (n, k) { K.text(g, K.tidy(n), LEFT + 380 + k * 220, y, "600 62px " + K.MONO, p.color, "center", a * keep); });
        walk(g, S, p.v, K.clamp((t - c[2]) / 1.5), p.color, page * (1 - ease(t, c[3] + 1.4, 0.6)));
        person(g, S, c[0], keep, { grow: ease(t, c[3], 0.7) });
      });
      K.dot(g, S.at([0, 0]), 10, ink, page);
      note(g, t, at("b6", 0.45), at("b7", 0.02), "Who would you ask?", 850, { size: 76 });
      wedge(g, S, WHO.You.v, WHO.Maya.v, 330, green, ease(t, at("b7", 0.12), 0.5));
      note(g, t, at("b7", 0.08), at("b7", 0.6), "Nearly the same direction.", 850, { size: 60 });
      note(g, t, at("b7", 0.62), null, "A computer needs a sum.", 850, { size: 60 });
    },

    agree: function (g, t) {
      var S = FLAT, off = 1 - ease(t, at("c7", 0), 0.5);
      if (off > 0) {
        K.grid(g, S, off); names(g, S, off);
        var one = 1 - ease(t, at("c4", 0), 0.5), two = K.during(t, at("c4", 0), at("c5", 0), 0.5), three = K.during(t, at("c5", 0), at("c7", 0), 0.5);
        person(g, S, "Maya", one); person(g, S, "Sam", two); person(g, S, "Leo", three); person(g, S, "You", off);
        var corner = three * ease(t, at("c6", 0.16), 0.5), q = 0.32;
        K.segment(g, S.at([2 * q, q]), S.at([q, 3 * q]), ink, 6, corner); K.segment(g, S.at([-q, 2 * q]), S.at([q, 3 * q]), ink, 6, corner);
        K.dot(g, S.at([0, 0]), 10, ink, off);
        sum(g, t, "Maya", [at("c1", 0.42), at("c2", 0.02)], [at("c1", 0.9), at("c2", 0.36)], at("c2", 0.8), one);
        sum(g, t, "Sam", [at("c4", 0.08), at("c4", 0.36)], [at("c4", 0.26), at("c4", 0.52)], at("c4", 0.68), two);
        sum(g, t, "Leo", [at("c5", 0.08), at("c5", 0.42)], [at("c5", 0.3), at("c5", 0.58)], at("c5", 0.88), three);
        note(g, t, at("c3", 0.04), at("c4", 0), "How much you agree", 790, { size: 64 });
        note(g, t, at("c4", 0.78), at("c5", 0), "Below zero: you disagree", 790, { size: 64 });
        note(g, t, at("c6", 0.18), at("c7", 0), "A corner makes zero", 790, { size: 64 });
        note(g, t, at("c6", 0.62), at("c7", 0), "Neither for nor against", 870, { size: 48, color: dim });
      }
      note(g, t, at("c7", 0.08), at("c8", 0), "Two people who both dislike it", 380, { x: 960, align: "center", size: 72 });
      var m = K.during(t, at("c7", 0.3), at("c8", 0), 0.4);
      if (m > 0) {
        g.font = "600 110px " + K.MONO;
        K.rich(g, [["−2", ink], [" × ", C.ink3], ["−3", ink], [" = ", C.ink3], ["6", green]], 960 - g.measureText("−2 × −3 = 6").width / 2, 590, "600 110px " + K.MONO, m);
      }
      note(g, t, at("c7", 0.62), at("c8", 0), "That is agreement too.", 760, { x: 960, align: "center", size: 60, color: dim });
      var y = 380;
      note(g, t, at("c8", 0.02), null, "Multiply place by place, then add.", y, { x: 960, align: "center", size: 72 });
      var d = ease(t, at("c8", 0.2), 0.5);
      if (d > 0) {
        g.font = "600 70px " + K.MONO;
        K.rich(g, [["2", blue], [" × ", C.ink3], ["3", green], ["  +  ", C.ink3], ["1", blue], [" × ", C.ink3], ["1", green], ["  =  ", C.ink3], ["7", ink]], 960 - g.measureText("2 × 3  +  1 × 1  =  7").width / 2, 560, "600 70px " + K.MONO, d);
      }
      note(g, t, at("c8", 0.55), null, "The dot product", 760, { x: 960, align: "center", size: 104, weight: 600 });
    },

    turn: function (g, t) {
      var S = FLAT, on = ease(t, at("d1", 0), 0.5);
      K.grid(g, S, on); names(g, S, on);
      walk(g, S, WHO.Omar.v, K.clamp((t - at("d1", 0.32)) / 1.5), violet, 1 - ease(t, at("d1", 0.62) + 1.2, 0.5));
      person(g, S, "Omar", 1, { grow: ease(t, at("d1", 0.6), 0.7) }); person(g, S, "You", on); K.dot(g, S.at([0, 0]), 10, ink, on);
      sum(g, t, "Omar", [at("d1", 0.34), at("d1", 0.5)], [at("d2", 0.12), at("d2", 0.36)], at("d2", 0.56), on);
      note(g, t, at("d1", 0.72), at("d2", 0), "How much do you agree?", 660, { size: 60 });
      K.thinking(g, t, end("d1") + 0.4, 7.4, LEFT, 780, 620);
      note(g, t, at("d2", 0.74), null, "Above zero: you mostly agree", 790, { size: 60 });
    },

    loud: function (g, t) {
      var S = FLAT, on = ease(t, at("e1", 0), 0.5), look = ease(t, at("e3", 0.02), 0.5);
      K.grid(g, S, on); names(g, S, on);
      wedge(g, S, WHO.You.v, WHO.Zara.v, 250, orange, ease(t, at("e3", 0.14), 0.5));
      wedge(g, S, WHO.You.v, WHO.Maya.v, 330, green, ease(t, at("e3", 0.78), 0.5));
      walk(g, S, WHO.Zara.v, K.clamp((t - at("e1", 0.66)) / 1.5), orange, 1 - ease(t, at("e1", 0.86) + 1.2, 0.5));
      person(g, S, "Maya", ease(t, at("e2", 0.56), 0.5) * on);
      person(g, S, "Zara", 1, { grow: ease(t, at("e1", 0.84), 0.8), width: 13 + 11 * K.during(t, at("e4", 0.12), at("e4", 0.8), 0.6) });
      person(g, S, "You", on); K.dot(g, S.at([0, 0]), 10, ink, on);
      var rows = [at("e1", 0.68), at("e1", 0.82)]; rows.named = at("e1", 0.56);
      sum(g, t, "Zara", rows, [at("e2", 0.12), at("e2", 0.3)], at("e2", 0.42), on * (1 - look));
      note(g, t, at("e1", 0.02), at("e1", 0.5), "The sum has a weakness.", 330, { size: 64 });
      var s = ease(t, at("e2", 0.54), 0.5);
      if (s > 0) {
        var y = K.mix(800, 330, look);
        K.rich(g, [["Zara  ", orange], ["9", ink]], LEFT, y, "600 72px " + K.MONO, s);
        K.rich(g, [["Maya  ", green], ["7", ink]], LEFT, y + 105, "600 72px " + K.MONO, s);
        K.text(g, "the sum says Zara", LEFT + 440, y, "500 46px " + K.DISPLAY, dim, "left", s * ease(t, at("e2", 0.84), 0.4) * (1 - look));
      }
      note(g, t, at("e3", 0.6), at("e4", 0.02), "Maya points your way.", 640, { size: 64 });
      note(g, t, at("e4", 0.04), null, "A long arrow can win the sum", 640, { size: 60 });
      note(g, t, at("e4", 0.68), null, "without pointing your way.", 715, { size: 60 });
    },

    fair: function (g, t) {
      /* The page closes in as the arrows shrink to one, so that one is large enough to see. */
      var one = ease(t, at("f3", 0.3), 2.2), zoom = Math.max(one * (1 - ease(t, at("f4a", 0), 0.7)), ease(t, at("f4", 0.54), 1.9)), last = ease(t, at("f6", 0), 0.6), on = ease(t, at("f1", 0), 0.5) * (1 - last);
      var S = K.sheet(K.mix(120, 360, zoom), K.mix(1270, 1400, zoom), K.mix(760, 620, zoom));
      function unit(v) { var m = Math.hypot.apply(null, v); return v.map(function (n) { return n / m; }); }
      function part(v, u) { var w = unit(v); return v.map(function (n, i) { return K.mix(n, w[i], u); }); }
      if (on > 0) {
        K.grid(g, S, on);
        names(g, S, on * (1 - zoom));
        var opening = on * (1 - ease(t, at("f2", 0.1), 0.5));
        ["Zara", "Maya", "You"].forEach(function (n) { person(g, S, n, opening); });
        note(g, t, at("f1", 0.18), at("f2", 0.1), "Keep the direction.", 480, { size: 72 });
        note(g, t, at("f1", 0.58), at("f2", 0.1), "Make the lengths equal.", 580, { size: 72 });

        /* Four across, three up, five long. */
        var tri = ease(t, at("f2", 0.2), 0.5) * on * (1 - ease(t, at("f4a", 0), 0.5)), v = part([4, 3], one), legs = tri * (1 - one);
        if (tri > 0) {
          walk(g, S, [4, 3], K.clamp((t - at("f2", 0.22)) / 1.5), dim, legs);
          K.arrow(g, S.at([0, 0]), S.at(v.map(function (n) { return n * ease(t, at("f2", 0.34), 0.7); })), ink, 14, tri);
          K.label(g, "4", S.at([2, 0])[0], S.y + 58, ink, legs * ease(t, at("f2", 0.26), 0.4), "center", 52);
          K.label(g, "3", S.at([4, 0])[0] + 30, S.at([4, 1.5])[1] + 16, ink, legs * ease(t, at("f2", 0.33), 0.4), "left", 52);
          K.label(g, one > 0.5 ? "1 long" : "5 long", S.at([v[0] / 2, 0])[0] + 44, S.at([0, v[1] / 2])[1] + 76, green, tri * (one > 0.5 ? ease(one, 0.8, 0.2) : ease(t, at("f2", 0.92), 0.4) * (1 - ease(one, 0, 0.2))), "left", 50);
        }
        var work = K.during(t, at("f2", 0.38), at("f3", 0.02), 0.4), M = "600 62px " + K.MONO;
        K.text(g, "How long is it?", LEFT, 225, "600 60px " + K.DISPLAY, ink, "left", K.during(t, at("f2", 0.04), at("f3", 0.02), 0.4));
        K.rich(g, [["4 × 4 = ", C.ink3], ["16", ink]], LEFT, 380, M, work * ease(t, at("f2", 0.4), 0.4));
        K.rich(g, [["3 × 3 =  ", C.ink3], ["9", ink]], LEFT, 480, M, work * ease(t, at("f2", 0.54), 0.4));
        K.rich(g, [["add them ", C.ink3], ["25", ink]], LEFT, 600, M, work * ease(t, at("f2", 0.68), 0.4));
        K.rich(g, [["5 × 5 = ", C.ink3], ["25", green]], LEFT, 700, M, work * ease(t, at("f2", 0.78), 0.4));
        note(g, t, at("f2", 0.92), at("f3", 0.02), "So it is 5 long.", 830, { size: 60 });
        note(g, t, at("f2b", 0.02), at("f3", 0.02), "This is the length of a vector.", 960, { size: 54, color: green });

        var cut = K.during(t, at("f3", 0.04), at("f4a", 0), 0.4);
        K.text(g, "Divide both by its length", LEFT, 225, "600 60px " + K.DISPLAY, ink, "left", cut);
        K.rich(g, [["4 ÷ 5 = ", C.ink3], ["0.8", ink]], LEFT, 400, M, cut * ease(t, at("f3", 0.3), 0.4));
        K.rich(g, [["3 ÷ 5 = ", C.ink3], ["0.6", ink]], LEFT, 505, M, cut * ease(t, at("f3", 0.44), 0.4));
        note(g, t, at("f3", 0.62), at("f4a", 0), "Same direction, 1 long.", 680, { size: 60 });
        note(g, t, at("f3b", 0.18), at("f4a", 0), "Normalise", 850, { size: 84, weight: 600, color: green });
        note(g, t, at("f3b", 0.5), at("f4a", 0), "divide by its own length", 925, { size: 50, color: dim });

        /* Three people, one circle. Each keeps its direction while its length goes to one. */
        var cast = ease(t, at("f4a", 0) + 0.6, 0.4) * on, ring = cast * ease(t, at("f4", 0.68), 0.8);
        if (ring > 0) { g.globalAlpha = ring; g.strokeStyle = C.ink3; g.lineWidth = 5; g.beginPath(); g.arc(S.x, S.y, S.U, 0, 7); g.stroke(); g.globalAlpha = 1; }
        [["Zara", 0.38, [10, -30, "left"]], ["Maya", 0.26, [26, 22, "left"]], ["You", 0.17, [16, -26, "left"]]].forEach(function (c) {
          person(g, S, c[0], cast, { v: part(WHO[c[0]].v, ease(t, at("f4", c[1]), 1.1)), tag: c[2] });
        });
        K.dot(g, S.at([0, 0]), 11, ink, on);
        /* Where each length comes from, and then what is left when you divide by it. */
        var small = "600 44px " + K.MONO, lens = K.during(t, at("f4a", 0.02), at("f4b", 0), 0.4), news = K.during(t, at("f4b", 0), at("f5a", 0), 0.4);
        K.text(g, t < at("f4", 0) ? "How long is each one?" : "Now make each one 1 long", LEFT, 225, "600 60px " + K.DISPLAY, ink, "left", lens);
        K.text(g, "Divided by their lengths", LEFT, 225, "600 60px " + K.DISPLAY, ink, "left", news);
        [["You", blue, "2×2 + 1×1 = 5", "\u221a5", "\u2248 2.24", "[2, 1] \u00f7 2.24", "[0.89, 0.45]", at("f4a", 0.2), at("f4a", 0.4), at("f4r", 0.05), at("f4r", 0.88), 0.24],
         ["Maya", green, "3×3 + 1×1 = 10", "\u221a10", "\u2248 3.16", "[3, 1] \u00f7 3.16", "[0.95, 0.32]", at("f4t", 0), at("f4t", 0.09), at("f4t", 0.24), at("f4t", 0.38), 0.54],
         ["Zara", orange, "2×2 + 5×5 = 29", "\u221a29", "\u2248 5.39", "[2, 5] \u00f7 5.39", "[0.37, 0.93]", at("f4t", 0.46), at("f4t", 0.54), at("f4t", 0.7), at("f4t", 0.88), 0.78]].forEach(function (r, n) {
          var y = 390 + n * 190, big = "600 54px " + K.MONO, x = LEFT + 190, wide = 54 * 0.6;
          K.text(g, r[0], LEFT, y, "600 54px " + K.DISPLAY, r[1], "left", lens * ease(t, r[7], 0.4) + news);
          K.text(g, r[2], x, y, small, C.ink3, "left", lens * ease(t, r[8], 0.4));
          K.rich(g, [["length ", C.ink3], [r[3], ink]], x, y + 68, big, lens * ease(t, r[9], 0.4));
          K.text(g, r[4], x + wide * (8 + r[3].length), y + 68, big, ink, "left", lens * ease(t, r[10], 0.4));
          K.text(g, r[5], x, y, small, C.ink3, "left", news * ease(t, at("f4b", n ? r[11] - 0.12 : 0.05), 0.4));
          K.text(g, r[6], x, y + 68, big, ink, "left", news * ease(t, at("f4b", n ? r[11] : 0.4), 0.4));
        });
        /* The square root of 5, found by trying. Why it gives the length comes in part two. */
        var tried = K.during(t, at("f4a", 0.76), at("f4t", 0), 0.4) * on;
        note(g, t, at("f4a", 0.76), at("f4r", 0.02), "Which number, times itself, makes 5?", 600, { size: 52, color: dim });
        note(g, t, at("f4r", 0.05), at("f4t", 0), "\u221a5 is the square root of 5", 600, { size: 56 });
        [["2 \u00d7 2 = ", "4", "too small", at("f4r", 0.28), at("f4r", 0.42)], ["3 \u00d7 3 = ", "9", "too big", at("f4r", 0.52), at("f4r", 0.62)]].forEach(function (r, n) {
          K.rich(g, [[r[0], C.ink3], [r[1], ink]], LEFT, 695 + n * 75, small, tried * ease(t, r[3], 0.4)); K.text(g, r[2], LEFT + 330, 695 + n * 75, "500 48px " + K.DISPLAY, dim, "left", tried * ease(t, r[4], 0.4));
        });
        K.rich(g, [["2.24 \u00d7 2.24 \u2248 ", C.ink3], ["5.02", green]], LEFT, 855, small, tried * ease(t, at("f4s", 0.1), 0.4));
        note(g, t, at("f4s", 0.42), at("f4t", 0), "The next part shows why this works.", 965, { size: 50, color: dim });
        note(g, t, at("f4", 0.5), at("f4b", 0), "All the same length.", 960, { size: 60 });
        /* The same sum as before, with the new numbers. */
        var score = ease(t, at("f5a", 0), 0.4) * on;
        K.text(g, "The same sum, new numbers", LEFT, 225, "600 60px " + K.DISPLAY, ink, "left", score);
        [["Maya", green, "0.89 \u00d7 0.95", "+ 0.45 \u00d7 0.32", "0.99", at("f5a", 0.24), at("f5a", 0.4), at("f5a", 0.62), at("f5a", 0.88)], ["Zara", orange, "0.89 \u00d7 0.37", "+ 0.45 \u00d7 0.93", "0.75", at("f5", 0.06), at("f5", 0.14), at("f5", 0.22), at("f5", 0.42)]].forEach(function (r, n) {
          var y = 370 + n * 290;
          K.rich(g, [["You", blue], [" and ", dim], [r[0], r[1]]], LEFT, y, "600 50px " + K.DISPLAY, score * ease(t, r[5], 0.4));
          K.text(g, r[2], LEFT + 60, y + 80, small, dim, "left", score * ease(t, r[6], 0.4)); K.text(g, r[3], LEFT + 8, y + 145, small, dim, "left", score * ease(t, r[7], 0.4));
          K.rich(g, [["= ", C.ink3], [r[4], r[1]]], LEFT + 500, y + 118, "600 84px " + K.MONO, score * ease(t, r[8], 0.4));
        });
        note(g, t, at("f5", 0.68), at("f6", 0), "Now Maya wins.", 960, { size: 68, color: green });
      }
      /* What the answer means, from one end to the other. */
      if (last > 0) {
        K.segment(g, [340, 640], [1580, 640], C.axis, 8, last);
        [["1", 1580, [1, 0.12], [1, 0.42], "same direction", 0.26, green], ["0", 960, [1, 0], [0, 1], "a corner", 0.46, ink], ["−1", 340, [1, 0.35], [-1, -0.35], "opposite", 0.6, red]].forEach(function (s, i) {
          var a = last * ease(t, at("f6", s[5]), 0.5), z = [s[1] - (i === 0 ? 100 : i === 1 ? 70 : 0), i === 2 ? 400 : 470];
          if (a <= 0) return;
          var p = i ? s[2] : [1, 0.5], q = i ? s[3] : [1, 0.5], m = Math.hypot(p[0], p[1]), n = Math.hypot(q[0], q[1]), L = i === 2 ? 130 : 190;
          K.arrow(g, [z[0], z[1]], [z[0] + p[0] / m * L, z[1] - p[1] / m * L], blue, 13, a);
          K.arrow(g, [z[0], z[1] - (i ? 0 : 42)], [z[0] + q[0] / n * L, z[1] - (i ? 0 : 42) - q[1] / n * L], s[6], 13, a);
          K.dot(g, [s[1], 640], 24, C.bg, a); K.dot(g, [s[1], 640], 16, s[6], a);
          K.text(g, s[0], s[1], 750, "600 84px " + K.MONO, s[6], "center", a);
          K.text(g, s[4], s[1], 820, "500 48px " + K.DISPLAY, dim, "center", a);
        });
        note(g, t, at("f6", 0.8), null, "Cosine similarity", 980, { x: 960, align: "center", size: 84, weight: 600 });
      }
    },

    many: function (g, t) {
      var room = ease(t, at("g1", 0.3), 0.7) * (1 - ease(t, at("g3", 0.02), 0.6));
      if (room > 0) {
        var eye = K.space(104, 1340, 800, 0.5 + 0.3 * Math.sin((t - at("g1")) * 0.22), 0.42), zero = eye([0, 0, 0]);
        for (var i = 0; i <= 4; i++) { K.segment(g, eye([0, i, 0]), eye([4, i, 0]), C.paper, 3, room); K.segment(g, eye([i, 0, 0]), eye([i, 4, 0]), C.paper, 3, room); }
        [[4.6, 0, 0], [0, 4.6, 0], [0, 0, 5]].forEach(function (p, k) {
          var tip = eye(p), up = k === 2 ? ease(t, at("g1", 0.42), 0.8) : 1;
          K.segment(g, zero, [K.mix(zero[0], tip[0], up), K.mix(zero[1], tip[1], up)], C.axis, 5, room);
          K.label(g, PLACE[k], tip[0] - (k === 2 ? 22 : 0), tip[1] + (k === 2 ? 12 : 44), dim, room * up, k === 2 ? "right" : "center", 34);
        });
        [["Maya", [3, 1, 2]], ["You", [2, 1, 4]]].forEach(function (p) {
          var lift = ease(t, at("g1", 0.62), 1.2), foot = eye([p[1][0], p[1][1], 0]), tip = eye([p[1][0], p[1][1], p[1][2] * lift]), c = WHO[p[0]].color;
          K.dashed(g, foot, tip, c, 5, room * 0.7, [2, 14]);
          K.arrow(g, zero, tip, c, 14, room);
          K.text(g, p[0], tip[0], tip[1] - 26, "600 44px " + K.DISPLAY, c, "center", room);
        });
        K.dot(g, zero, 10, ink, room);
      }
      note(g, t, at("g1", 0.04), at("g2", 0), "Add a third number", 330, { size: 72 });
      note(g, t, at("g1", 0.34), at("g2", 0), "comedy, horror, romance", 420, { size: 52, color: dim });
      var when = [at("g2", 0), at("g2", 0) + 0.2, at("g2", 0.1)]; when.you = [2, 1, 4]; when.v = [3, 1, 2];
      sum(g, t, "Maya", when, [at("g2", 0.56), at("g2", 0.66), at("g2", 0.78)], at("g2", 0.9), room * ease(t, at("g2", 0), 0.4));

      /* Too many places to draw, and the same sum: two long lists, matched up place by place. */
      var long = K.during(t, at("g3", 0.06), at("g4", 0.02), 0.5);
      if (long > 0) {
        note(g, t, at("g3", 0.06), at("g3", 0.52), "Nobody can draw this one.", 250, { x: 960, align: "center", size: 72 });
        note(g, t, at("g3", 0.56), at("g4", 0.02), "Multiply place by place, and add.", 250, { x: 960, align: "center", size: 72 });
        for (i = 0; i < 12; i++) {
          var x = 960 + (i - 5.5) * 138, a = long * ease(t, at("g3", 0.06) + i * 0.09, 0.4), hit = ease(t, at("g3", 0.62) + i * 0.14, 0.3);
          [[LONG[0][i], 440, blue], [LONG[1][i], 660, green]].forEach(function (r) { panel(g, x - 58, r[1] - 60, 116, 92, a); K.text(g, K.tidy(r[0]), x, r[1] + 4, "600 46px " + K.MONO, r[2], "center", a); });
          K.segment(g, [x, 486], [x, 486 + 100 * hit], C.ink3, 5, a * hit);
          if (hit > 0) K.dot(g, [x, 800], 13 * hit, ink, a);
          if (i) K.segment(g, [x - 138, 800], [K.mix(x - 138, x, hit), 800], ink, 5, a * hit);
        }
        K.text(g, "one number", 960, 890, "500 52px " + K.DISPLAY, dim, "center", long * ease(t, at("g3", 0.62) + 12 * 0.14, 0.4));
      }

      /* The search from the beginning, as a long strip of numbers. */
      var words = K.during(t, at("g4", 0.02), at("g5", 0), 0.5);
      if (words > 0) {
        K.text(g, "fix a flat tyre", 960, 250, "500 80px " + K.DISPLAY, blue, "center", words);
        for (var r = 0; r < 12; r++) for (var c = 0; c < 32; c++) {
          var n = NOISE[r * 32 + c], k = words * ease(t, at("g4", 0.24) + (r * 32 + c) * 0.005, 0.3);
          if (k > 0) { g.globalAlpha = k * (0.25 + 0.75 * Math.abs(n)); g.fillStyle = n > 0 ? blue : orange; g.beginPath(); g.roundRect(960 - 16 * 44 + c * 44 + 3, 330 + r * 38 + 3, 38, 32, 6); g.fill(); g.globalAlpha = 1; }
        }
        note(g, t, at("g4", 0.36), at("g4", 0.58), "hundreds of numbers", 890, { x: 960, align: "center", size: 60, color: dim });
        note(g, t, at("g4", 0.6), at("g5", 0), "learned, and not chosen by hand", 890, { x: 960, align: "center", size: 60, color: dim });
      }

      /* Every page is an arrow, and the ones that point the way your search does light up. */
      var fan = ease(t, at("g5", 0), 0.6);
      if (fan > 0) {
        var z = [960, 850], mine = 0.8, sweep = ease(t, at("g5", 0.36), 1.6);
        PAGES.forEach(function (p, i) {
          var near = Math.abs(p[0] - mine) < 0.2, a = fan * ease(t, at("g5", 0.04) + i * 0.08, 0.4), lit = near ? sweep : 0;
          var tip = [z[0] + Math.cos(p[0]) * 470, z[1] - Math.sin(p[0]) * 470], right = Math.cos(p[0]) > 0;
          K.arrow(g, z, tip, near && lit > 0.5 ? orange : C.axis, 9, a * (near ? 1 : 1 - 0.45 * sweep));
          K.text(g, p[1], tip[0] + (p[2] ? 14 : right ? 24 : -24), tip[1] + (p[2] ? -22 : 8), "500 42px " + K.DISPLAY, near && lit > 0.5 ? orange : dim, right && !p[2] ? "left" : "right", a * (near ? 1 : 1 - 0.55 * sweep));
        });
        var u = ease(t, at("g5", 0.3), 0.8);
        K.arrow(g, z, [z[0] + Math.cos(mine) * 640 * u, z[1] - Math.sin(mine) * 640 * u], blue, 17, fan);
        K.text(g, "fix a flat tyre", z[0] + Math.cos(mine) * 640 + 26, z[1] - Math.sin(mine) * 640 - 8, "600 50px " + K.DISPLAY, blue, "left", fan * ease(u, 0.7, 0.3));
        K.dot(g, z, 13, ink, fan);
        note(g, t, at("g5", 0.48), at("g5", 0.68), "These point your way.", 1000, { x: 960, align: "center", size: 64 });
        note(g, t, at("g5", 0.72), null, "One clue among several.", 1000, { x: 960, align: "center", size: 64, color: dim });
      }
    },

    half: function (g, t) {
      var four = 1 - ease(t, at("m1", 0.15), 0.5);
      [["k1", "A vector", "Every place has a fixed meaning."], ["k2", "The dot product", "Multiply place by place, and add."], ["k2b", "Normalise", "Divide by the length. Keep the direction."], ["k3", "Cosine similarity", "The dot product of two arrows, each 1 long."]].forEach(function (s, i) {
        var a = ease(t, at(s[0], i ? 0.03 : 0.3), 0.5) * four, y = 185 + i * 235;
        if (a <= 0) return;
        panel(g, 250, y - 95, 210, 195, a);
        if (i === 0) K.vector(g, [2, 1], 355, y + 2, 58, blue, a, 1.7);
        if (i === 1) { K.dot(g, [320, y - 30], 15, blue, a); K.dot(g, [390, y - 30], 15, green, a); K.dot(g, [320, y + 36], 15, blue, a); K.dot(g, [390, y + 36], 15, green, a); K.segment(g, [320, y - 30], [390, y - 30], C.ink3, 5, a); K.segment(g, [320, y + 36], [390, y + 36], C.ink3, 5, a); }
        if (i === 2) { K.dashed(g, [290, y + 62], [430, y - 62], C.ink3, 6, a, [2, 13]); K.arrow(g, [290, y + 62], [370, y - 9], blue, 11, a); }
        if (i === 3) { K.arrow(g, [290, y + 66], [408, y - 24], blue, 10, a); K.arrow(g, [290, y + 66], [430, y + 20], green, 10, a); }
        K.text(g, s[1], 530, y - 8, "600 66px " + K.DISPLAY, [blue, ink, orange, green][i], "left", a);
        K.text(g, s[2], 530, y + 66, "500 54px " + K.DISPLAY, dim, "left", a);
      });
      var rest = K.during(t, at("m1", 0.02), end("m1") + 0.7, 0.5);
      K.text(g, "A good place for a break.", 960, 470, "500 88px " + K.DISPLAY, ink, "center", rest * ease(t, at("m1", 0.22), 0.5));
      K.text(g, "Next: the same thing, more closely.", 960, 600, "500 62px " + K.DISPLAY, dim, "center", rest * ease(t, at("m1", 0.5), 0.5));
      MORE.onward(g, "m1", 1);
    },

    next: function (g, t) {
      var S = FLAT, q = K.during(t, at("k4", 0), at("k5", 0.14), 0.6);
      if (q > 0) {
        K.grid(g, S, q); names(g, S, q);
        var way = ease(t, at("k4", 0.26), 0.6), by = ease(t, at("k4", 0.56), 0.6);
        K.arrow(g, S.at([0, 0]), S.at([4, 2]), green, 13, q * way);
        K.arrow(g, S.at([0, 0]), S.at([1, 2]), orange, 13, q * by);
        K.arrow(g, S.at([0, 0]), S.at([2, 1]), blue, 15, q); K.dot(g, S.at([0, 0]), 10, ink, q);
        K.dashed(g, S.at([2, 1]), S.at([1, 2]), ink, 5, q * by, [2, 14]);
        K.text(g, "You", S.at([2, 1])[0] + 26, S.at([2, 1])[1] + 44, "600 44px " + K.DISPLAY, blue, "left", q);
        note(g, t, at("k4", 0.26), at("k5", 0.14), "Points your way, further off", 400, { size: 58, color: green });
        note(g, t, at("k4", 0.56), at("k5", 0.14), "Nearer, points elsewhere", 500, { size: 58, color: orange });
        note(g, t, at("k4", 0.82), at("k5", 0.14), "Who is more like you?", 680, { size: 76 });
      }
      var bye = end("k5") + 0.5;
      note(g, t, at("k5", 0.18), at("k5", 0.68), "Next: how far apart are they?", 400, { size: 76 });
      note(g, t, at("k5", 0.7), bye - 0.1, "Now write your seven programs.", 400, { size: 84 });
      var v = ease(t, at("k5", 0.2), 1), gone = v * (1 - ease(t, bye - 0.5, 0.4));
      if (gone > 0) { K.arrow(g, [LEFT + 10, 830], [LEFT + 10 + 300 * v, 830 - 150 * v], blue, 16, gone); K.arrow(g, [LEFT + 10, 830], [LEFT + 10 + 380 * v, 830 - 127 * v], green, 16, gone); K.dot(g, [LEFT + 10, 830], 13, ink, gone); }
      /* It ends on a still picture, with both sides clear: YouTube can put the next video there. */
      K.exit(g, t, bye, "See you in the next one.");
    }
  };

  /* Made-up numbers and page names, for the pictures only. The seed keeps every frame the same. */
  var seed = 11;
  function random() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var NOISE = [], LONG = [[2, 1, 4, 0, -3, 5, 1, -2, 3, 0, 4, -1], [3, 1, 2, -1, -2, 4, 0, 1, 5, 2, 3, -4]];
  for (var i = 0; i < 384; i++) NOISE.push(random() * 2 - 1);
  var PAGES = [[0.98, "Repairing punctures", "left"], [0.62, "Change a bicycle tube"], [0.3, "Train times"], [2, "How to paint a wall"], [2.35, "Growing tomatoes"], [2.7, "Easy bread"], [3, "Piano for beginners"], [-0.02, "Football results"]];

  /* Parts two to five are drawn in deeper.js, with the same tools. */
  var MORE = DEEPER({ now: 0, at: at, end: end, note: note, panel: panel, person: person, walk: walk, names: names, wedge: wedge, WHO: WHO, FLAT: FLAT, NOISE: NOISE });
  ["sym", "len", "unit", "shadow", "any", "neuron", "engine", "recap", "py", "work"].forEach(function (key) { CHAPTER[key] = MORE[key]; });
  CHAPTER.long = CHAPTER.norm = CHAPTER.fair;

  function draw(g, t) {
    MORE.now(t);
    g.globalAlpha = 1; g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    var ch = TL.chapters.filter(function (c) { return t >= c.from; }).pop() || TL.chapters[0], last = ch === TL.chapters[TL.chapters.length - 1];
    CHAPTER[ch.key](g, t, ch);
    var veil = 1 - Math.min(ease(t, ch.from, 0.5), last ? 1 - ease(t, ch.to - 0.8, 0.8) : 1 - ease(t, ch.to - 0.45, 0.45));
    if (veil > 0) { g.globalAlpha = veil; g.fillStyle = C.bg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  /* ---------- sound ----------
     Pieces of the course's theme, and only where they help: the intro, which rings out under
     the title, something quiet to think with, a chord when an answer comes out right, and the
     exit. While something is being explained there is the voice, and a harp string when a
     number lands. */
  var G4 = "g4", B4 = "b4", D5 = "d5", D4 = "d4";
  var CUES = [[0.2, "theme", "intro"], [end("d1") + 0.4, "theme", "thinking"],
              [end("d2") + 0.15, "theme", "answer"], [end("f5") + 0.12, "theme", "answer"], [end("k5") + 0.5, "theme", "exit"]];
  /* Between two parts the tune goes on, from one voice alone to all of them together. */
  [["m1", "part-2"], ["o10", "part-3"], ["q9", "climb"], ["z5", "round"]].forEach(function (p) { CUES.push([end(p[0]) + 0.75, "theme", p[1]]); });
  ["s9", "l8", "o9"].forEach(function (id) { CUES.push([end(id) + 0.4, "theme", "thinking"]); });
  CUES.push([end("q7") + 0.05, "theme", "answer"], [end("w8") + 0.1, "theme", "answer"]);
  function ping(when, string) { CUES.push([when, "theme", "pluck-" + string, 0.6]); }
  ping(at("h1", 0.42) + 0.2, G4); ping(at("h3", 0.42) + 0.8, G4); ping(at("h3", 0.42) + 1.1, B4);
  ping(at("a2", 0.88) + 0.6, G4); ping(at("a3", 0.82) + 0.6, B4); ping(at("a4", 0.1) + 0.3, D5); ping(at("a6", 0.5) + 0.2, D5);
  [["b2", 0.76, G4], ["b3", 0.82, B4], ["b4", 0.84, D5], ["b5", 0.8, D4]].forEach(function (s) { ping(at(s[0], s[1]) + 0.6, s[2]); });
  ping(at("c2", 0.8) + 0.2, D5); ping(at("c4", 0.68) + 0.2, D4); ping(at("c5", 0.88) + 0.2, G4); ping(at("c7", 0.36) + 0.3, B4); ping(at("c8", 0.55) + 0.2, D5);
  ping(at("d2", 0.56) + 0.2, D5); ping(at("e1", 0.84) + 0.7, B4); ping(at("e2", 0.42) + 0.2, G4);
  ping(at("f2", 0.92) + 0.2, G4);
  [0.17, 0.26, 0.38].forEach(function (f, n) { ping(at("f4", f) + 1, [G4, B4, D5][n]); });
  ping(at("f4r", 0.92) + 0.2, G4); ping(at("f4t", 0.4) + 0.2, B4); ping(at("f4t", 0.92) + 0.2, D5); ping(at("f5a", 0.88) + 0.2, D5); ping(at("f5", 0.42) + 0.2, G4); [0.26, 0.46, 0.6].forEach(function (f, n) { ping(at("f6", f) + 0.2, [D5, G4, D4][n]); });
  ping(at("g2", 0.9) + 0.2, D5); ping(at("g5", 0.36) + 1, B4); ping(at("g5", 0.36) + 1.2, D5);
  way.forEach(function (f, n) { ping(at("h5", f) + 0.2, [D4, G4, B4, D5, G4][n]); });
  [["s3", 0.42, G4], ["s3", 0.62, B4], ["s5", 0.88, D5], ["s8", 0.2, G4], ["s10", 0.52, D5], ["s11", 0.4, D4], ["l2", 0.93, D5], ["l4", 0.76, G4], ["l6", 0.68, G4], ["l7", 0.52, D5], ["l5b", 0.74, G4], ["l6b", 0.42, B4], ["l6b", 0.92, D5], ["l9", 0.28, G4],
   ["u2", 0.96, G4], ["u3", 0.6, D5], ["u4", 0.6, D4], ["o2", 0.92, D5], ["o3", 0.86, G4], ["o3c", 0.94, D5], ["o3d", 0.88, D5], ["o3e", 0.95, G4], ["o7b", 0.5, D5], ["o7b", 0.76, B4], ["o7b", 0.96, G4], ["o10", 0.76, D5],
   ["n5", 0.86, D4], ["r3", 0.92, G4], ["r5", 0.7, D5], ["r6", 0.86, D4], ["q5", 0.92, G4], ["q5b", 0.4, B4], ["q6", 0.4, G4], ["q6", 0.72, B4], ["q6b", 0.9, D5], ["q6c", 0.66, B4],
   ["z1", 0.9, D4], ["z2", 0.88, G4], ["z3", 0.8, B4], ["z4", 0.88, D5]
  ].forEach(function (p) { ping(at(p[0], p[1]) + 0.15, p[2]); });
  ["w2", "w3", "w4", "w5", "w6", "w7", "w8"].forEach(function (id, n) { ping(at(id) + 0.1, [D4, G4, B4, D5, G4, B4, D5][n]); });
  ping(at("k1", 0.3) + 0.2, G4); ping(at("k2", 0.05) + 0.2, B4); ping(at("k2b", 0.05) + 0.2, D4); ping(at("k3", 0.05) + 0.2, D5);

  return { lines: TL.lines, chapters: TL.chapters, cues: CUES, shapes: { wide: { width: W, height: H } }, fps: FPS, duration: TL.duration, draw: draw,
           title: TITLE, fonts: ["500 56px Newsreader", "600 96px Newsreader", '500 46px "IBM Plex Mono"', '600 66px "IBM Plex Mono"'] };
})();
