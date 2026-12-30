/* "How does a machine learn?" — the introduction to the course, for the home page.
 *
 * SCRIPT is what is said, in order, and the film times itself to the voice. One worked
 * example carries it: three deliveries, and a rule with a single number to learn. Nothing
 * here says how many lessons exist, because a film cannot be edited once it is published.
 */
var SCENE = (function () {
  "use strict";
  var K = KIT, C = K.C, ease = K.ease;
  var FPS = 30, W = 1920, H = 1080, LEFT = 110;

  var SCRIPT = [
    { chapter: "How does a machine learn?", key: "hook", id: "h1", say: "Your phone can finish your sentences. Nobody sat down and wrote a rule for every sentence. So how does it know what comes next?", gap: 0.7 },
    { id: "h2", say: "It learned. And one step of that learning is much simpler than it sounds." },
    { id: "h3", say: "You are about to watch a computer learn something, with numbers small enough to check yourself." },

    { chapter: "A rule with one number missing", key: "rule", id: "r1", say: "Here are three deliveries. One kilometre took three minutes. Two kilometres took five. And three kilometres took ten.", gap: 0.7 },
    { id: "r2", say: "We want a rule that guesses the time from the distance. Let us keep it very simple. Take the distance, and multiply it by some number.", gap: 0.6 },
    { id: "r3", say: "But which number? The computer does not know. So it does what you would do. It tries one.", gap: 0.6 },

    { chapter: "Watch it learn", key: "learn", id: "l1", say: "Times one. So it guesses one minute, two minutes, and three minutes. The real times were three, five and ten." },
    { id: "l2", say: "Those guesses are wrong by two, by three, and by seven. Add up the mistakes, and that is twelve minutes.", gap: 0.8 },
    { id: "l3", say: "Now it turns the number up to two, and checks again. Wrong by one, by one, and by four. Six minutes. That is better.", gap: 0.7 },
    { id: "l4", say: "Up again, to three. Wrong by nothing, by one, and by one. Only two minutes.", gap: 0.7 },
    { id: "l5", say: "And if it goes on to four? The mistakes grow again, back to six. So it returns to three.", gap: 0.9 },
    { id: "l6", say: "That is learning. Make a guess. Measure how wrong it is. Change the number a little. And go round again.", gap: 0.8 },
    { id: "l7", say: "Nobody told the computer the answer was three. It found three, by being a little less wrong each time.", gap: 0.8 },
    { id: "l8", say: "Now you be the computer. The next delivery is four kilometres away. What does the rule guess?", hold: 5 },
    { id: "l9", say: "Three times four. Twelve minutes. You have used a model that learned from data.", gap: 0.9 },

    { chapter: "From one number to billions", key: "scale", id: "s1", say: "The model that finishes your sentences goes round the same loop. It has more numbers to turn. Billions of them.", gap: 0.9 },
    { id: "s2", say: "To turn that many at once, you need four ideas, and you will build each of them.", gap: 0.4 },
    { id: "s3", say: "Arrows, to describe things with numbers." },
    { id: "s4", say: "Grids of numbers, to move many arrows at once." },
    { id: "s5", say: "Slopes, to know which way to turn each number." },
    { id: "s6", say: "And chance, because real data is never tidy.", gap: 0.9 },

    { chapter: "How this course works", key: "how", id: "c1", say: "This course builds all of it, starting from nothing. And you are the one who writes the code.", gap: 0.6 },
    { id: "c2", say: "Every lesson has the same three steps. First, you read about one idea, worked out with small numbers." },
    { id: "c3", say: "Then you get a file of empty functions, and you fill them in. Tests tell you which ones are right." },
    { id: "c4", say: "And once yours work, you open the walkthrough, and compare the two.", gap: 0.7 },
    { id: "c5", say: "Watching a video feels like learning. This one does too. But writing it yourself is what makes it stay.", gap: 0.9 },

    { chapter: "Where it leads", key: "road", id: "e1", say: "You begin with a short list of numbers. That grows into a model that makes predictions. Then into a network, that finds its own patterns. And then into a small language model, writing sentences of its own.", gap: 0.7 },
    { id: "e2", say: "To start, you need to be able to write a little code, in any language. You do not need any maths beyond adding and multiplying. Everything else is explained when you need it.", gap: 0.7 },
    { id: "e3", say: "New lessons are added in order, one at a time. So start with the first question. What is a vector? I will see you there.", hold: 7 }
  ];

  var TL = K.timeline(SCRIPT, typeof TIMING === "undefined" ? {} : TIMING, FPS), at = TL.at, end = TL.end;
  var KM = [1, 2, 3], REAL = [3, 5, 10], ink = C.ink, dim = C.ink2, blue = C.a, orange = C.b, red = C.d, green = C.c;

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
  function tick(g, x, y, r, done, alpha) {
    g.globalAlpha = alpha; g.lineWidth = 4; g.strokeStyle = C.ink3;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    K.dot(g, [x, y], r * done, green, alpha);
    if (done > 0.6) {
      g.globalAlpha = alpha; g.strokeStyle = C.bg; g.lineWidth = r * 0.26; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath(); g.moveTo(x - r * 0.42, y + r * 0.04); g.lineTo(x - r * 0.1, y + r * 0.36); g.lineTo(x + r * 0.46, y - r * 0.32); g.stroke();
    }
    g.globalAlpha = 1;
  }

  /* ---------- the chart: distance across, minutes up ---------- */
  var X0 = 1110, Y0 = 900, UX = 165, UY = 60;
  function spot(km, minutes) { return [X0 + km * UX, Y0 - minutes * UY]; }
  function chart(g, alpha) {
    if (alpha <= 0) return;
    for (var m = 2; m <= 12; m += 2) {
      K.segment(g, spot(0, m), spot(4.3, m), C.paper, 2, alpha);
      K.text(g, String(m), X0 - 24, spot(0, m)[1] + 11, "500 32px " + K.MONO, C.ink3, "right", alpha);
    }
    K.segment(g, spot(0, 0), spot(4.3, 0), C.axis, 4, alpha); K.segment(g, spot(0, 0), spot(0, 12.6), C.axis, 4, alpha);
    for (var k = 1; k <= 4; k++) K.text(g, k + " km", spot(k, 0)[0], Y0 + 50, "500 32px " + K.MONO, C.ink3, "center", alpha);
    K.text(g, "minutes", X0 - 24, spot(0, 12.6)[1] - 26, "500 34px " + K.DISPLAY, dim, "left", alpha);
  }
  function deliveries(g, t, from) {
    KM.forEach(function (k, i) { K.dot(g, spot(k, REAL[i]), 17 * (typeof from === "number" ? from : ease(t, from[i], 0.45)), orange); });
  }
  function ruleLine(g, w, alpha) { K.segment(g, spot(0, 0), spot(Math.min(4.3, 12.6 / w), Math.min(4.3, 12.6 / w) * w), blue, 8, alpha); }
  function misses(g, w, grow, alpha) {
    KM.forEach(function (k, i) {
      var u = K.clamp(grow * 3 - i), a = spot(k, REAL[i]), b = spot(k, K.mix(REAL[i], w * k, u)), off = Math.abs(REAL[i] - w * k);
      if (u <= 0) return;
      if (off > 0.05) K.segment(g, a, b, red, 9, alpha * 0.9);
      var near = Math.round(w) === w || Math.abs(w - Math.round(w)) < 0.01;
      if (near) K.label(g, K.tidy(off), a[0] + 26, (a[1] + spot(k, w * k)[1]) / 2 + 12, off > 0.05 ? red : green, alpha * u, "left", 38);
    });
  }
  function dial(g, w, x, y, r, alpha, color) {
    if (alpha <= 0) return;
    g.globalAlpha = alpha; g.strokeStyle = C.rule; g.lineWidth = r * 0.13; g.lineCap = "round";
    g.beginPath(); g.arc(x, y, r, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    var angle = Math.PI * (0.75 + 1.5 * K.clamp(w / 5));
    g.strokeStyle = color || blue;
    g.beginPath(); g.arc(x, y, r, Math.PI * 0.75, angle); g.stroke();
    K.segment(g, [x + Math.cos(angle) * r * 0.5, y + Math.sin(angle) * r * 0.5], [x + Math.cos(angle) * r * 0.78, y + Math.sin(angle) * r * 0.78], ink, r * 0.09, alpha);
    g.globalAlpha = 1;
  }

  /* ---------- a phone line of text that finishes itself ---------- */
  function sentence(g, t) {
    var a = ease(t, 0.2, 0.6) * (1 - ease(t, at("h3", 0.1), 0.6)), typed = "See you at the ", n = Math.floor(K.clamp((t - at("h1", 0.02)) / 2) * typed.length);
    if (a <= 0) return;
    panel(g, 360, 330, 1200, 190, a);
    var w = K.text(g, typed.slice(0, n), 420, 452, "500 78px " + K.DISPLAY, ink, "left", a);
    var pick = ease(t, at("h2", 0.02), 0.5);
    if (pick > 0) w += K.text(g, "station", 420 + w, 452, "500 78px " + K.DISPLAY, blue, "left", a * pick);
    if (Math.floor(t * 1.8) % 2 === 0) K.segment(g, [428 + w, 392], [428 + w, 466], ink, 4, a);
    ["station", "party", "office"].forEach(function (s, i) {
      var up = ease(t, at("h1", 0.2) + i * 0.16, 0.45) * a, x = 560 + i * 400, on = i ? 0 : pick;
      panel(g, x - 170, 570, 340, 96, up * (i ? 1 - 0.55 * pick : 1), on > 0.5 ? blue : null);
      K.text(g, s, x, 633, "500 46px " + K.DISPLAY, on > 0.5 ? blue : dim, "center", up * (i ? 1 - 0.55 * pick : 1));
    });
    note(g, t, at("h1", 0.66), at("h2", 0.02), "How does it know?", 830, { x: 960, align: "center", size: 84 });
    note(g, t, at("h2", 0.06), at("h3", 0.1), "It learned.", 830, { x: 960, align: "center", size: 84 });
  }

  /* Each try: the number, when the line gets there, and the total of its mistakes. */
  function tries() {
    return [[1, at("l1", 0.02), 12, at("l2", 0.8)], [2, at("l3", 0.14), 6, at("l3", 0.72)], [3, at("l4", 0.1), 2, at("l4", 0.78)], [4, at("l5", 0.12), 6, at("l5", 0.52)]];
  }
  function numberAt(t) {
    var w = 1;
    tries().concat([[3, at("l5", 0.82)]]).forEach(function (r) { w = K.mix(w, r[0], ease(t, r[1], 0.9)); });
    return w;
  }

  function loop(g, t, x, y, r, alpha) {
    if (alpha <= 0) return;
    var turn = t * 0.7;
    g.globalAlpha = alpha; g.strokeStyle = C.rule; g.lineWidth = 10; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    g.strokeStyle = green; g.lineCap = "round"; g.beginPath(); g.arc(x, y, r, turn, turn + 0.9); g.stroke(); g.globalAlpha = 1;
    [[-Math.PI / 2, "guess", 0.14], [Math.PI / 6, "measure", 0.32], [Math.PI * 5 / 6, "change", 0.55]].forEach(function (s, i) {
      var a = alpha * ease(t, at("l6", s[2]), 0.4), p = [x + Math.cos(s[0]) * r, y + Math.sin(s[0]) * r];
      K.dot(g, p, 20, C.bg, a); K.dot(g, p, 13, [blue, red, orange][i], a);
      K.text(g, s[1], p[0] + (i === 0 ? 0 : i === 1 ? 36 : -36), p[1] + (i === 0 ? -38 : 14), "500 48px " + K.DISPLAY, ink, i === 0 ? "center" : i === 1 ? "left" : "right", a);
    });
  }

  var CHAPTER = {
    hook: function (g, t) {
      sentence(g, t);
      var a = ease(t, at("h3", 0.2), 0.6);
      note(g, t, at("h3", 0.16), null, "Watch a computer learn,", 520, { x: 960, align: "center", size: 84 });
      note(g, t, at("h3", 0.5), null, "with numbers you can check.", 620, { x: 960, align: "center", size: 56, color: dim });
      if (a > 0) dial(g, 1 + 2 * ease(t, at("h3", 0.3), 2.4), 960, 300, 92, a);
    },

    rule: function (g, t) {
      chart(g, ease(t, at("r1"), 0.7));
      var seen = [at("r1", 0.24), at("r1", 0.5), at("r1", 0.78)];
      deliveries(g, t, seen);
      var rows = 1 - ease(t, at("r2", 0.02), 0.4);
      note(g, t, at("r1", 0.02), at("r2", 0.02), "Three deliveries", 300, { size: 70 });
      KM.forEach(function (k, i) {
        var a = ease(t, seen[i], 0.4) * rows;
        K.rich(g, [[k + " km", ink], ["   took   ", C.ink3], [REAL[i] + " minutes", orange]], LEFT, 430 + i * 96, "600 50px " + K.MONO, a);
      });
      note(g, t, at("r2", 0.06), null, "A rule to guess the time:", 300);
      var a = ease(t, at("r2", 0.62), 0.5), asking = ease(t, at("r3", 0.02), 0.4);
      if (a > 0) {
        K.rich(g, [["distance", ink], [" × ", C.ink3]], LEFT, 450, "600 66px " + K.MONO, a);
        panel(g, LEFT + 455, 372, 130, 112, a, asking > 0 ? blue : null);
        K.text(g, "?", LEFT + 520, 452, "600 70px " + K.MONO, blue, "center", a);
      }
      note(g, t, at("r3", 0.04), null, "Which number?", 640, { size: 70 });
      note(g, t, at("r3", 0.78), null, "Try one, and see.", 725, { color: dim });
    },

    learn: function (g, t) {
      var w = numberAt(t), T = tries(), ask = at("l8"), using = ease(t, ask, 0.6);
      var talk = K.during(t, at("l6", 0.02) - 0.1, ask, 0.5), main = 1 - talk, enter = ease(t, TL.chapters[2].from, 0.5);
      chart(g, 1);
      ruleLine(g, w, enter);
      var current = T.filter(function (r) { return t >= r[1]; }).pop() || T[0], back = ease(t, at("l5", 0.82), 0.5);
      var grow = current[0] === 1 ? ease(t, at("l2", 0.16), 2.6) : ease(t, current[1] + 0.9, 0.9);
      misses(g, w, back > 0 ? 1 : grow, (1 - using) * (back > 0 && back < 1 ? back : 1));
      deliveries(g, t, 1);
      KM.forEach(function (k) {
        var a = ease(t, at("l1", 0.2 + 0.13 * k), 0.4) * (1 - using);
        if (a > 0) K.dot(g, spot(k, w * k), 11, blue, a);
      });

      /* The first try, written out: what it guessed, and what really happened. */
      var compare = K.during(t, at("l1", 0.08), at("l2", 0.68), 0.4);
      if (compare > 0) {
        [["guess", KM, blue, 0.2, 0.13], ["real", REAL, orange, 0.6, 0.11]].forEach(function (r, row) {
          K.text(g, r[0], LEFT, 600 + row * 100, "500 52px " + K.DISPLAY, dim, "left", compare * ease(t, at("l1", row ? 0.58 : 0.12), 0.4));
          r[1].forEach(function (n, i) { K.text(g, String(n), LEFT + 310 + i * 165, 600 + row * 100, "600 66px " + K.MONO, r[2], "center", compare * ease(t, at("l1", r[3] + r[4] * (i + 0.6)), 0.35)); });
        });
        KM.forEach(function (k, i) { K.text(g, String(REAL[i] - k), LEFT + 310 + i * 165, 800, "600 66px " + K.MONO, red, "center", compare * ease(t, at("l2", 0.16 + 0.12 * i), 0.35)); });
        K.text(g, "wrong by", LEFT, 800, "500 52px " + K.DISPLAY, dim, "left", compare * ease(t, at("l2", 0.1), 0.4));
      }

      /* The number, and the record of every try. */
      if (main > 0) {
        var show = main * enter;
        dial(g, w, 235, 300, 104, show);
        K.text(g, "× " + K.tidy(w), 400, 332, "600 96px " + K.MONO, blue, "left", show);
        if (t < ask) {
          K.text(g, "minutes wrong, for each number tried", LEFT, 545, "500 38px " + K.DISPLAY, dim, "left", main * ease(t, at("l2", 0.72), 0.5));
          T.forEach(function (r, i) {
            var a = main * ease(t, r[3], 0.5), h = r[2] * 21 * ease(t, r[3], 0.7), x = LEFT + 20 + i * 180, best = r[0] === 3 ? ease(t, at("l5", 0.82), 0.5) : 0;
            if (a <= 0) return;
            g.fillStyle = best > 0.5 ? green : red;
            g.globalAlpha = a * 0.9; g.beginPath(); g.roundRect(x, 890 - h, 110, h, 8); g.fill(); g.globalAlpha = 1;
            K.text(g, String(r[2]), x + 55, 872 - h, "600 46px " + K.MONO, best > 0.5 ? green : ink, "center", a);
            K.text(g, "× " + r[0], x + 55, 945, "500 40px " + K.MONO, dim, "center", a);
          });
        }
      }
      loop(g, t, 470, 430, 180, talk);
      note(g, t, at("l6", 0.02), at("l7"), "That is learning.", 800, { x: 470, align: "center", size: 78 });
      note(g, t, at("l7", 0.06), ask, "Nobody told it the answer.", 780, { x: 470, align: "center" });
      note(g, t, at("l7", 0.45), ask, "It got less wrong each time.", 850, { x: 470, align: "center", size: 48, color: dim });

      note(g, t, at("l8", 0.32), null, "The next delivery is 4 km.", 560);
      note(g, t, at("l8", 0.72), at("l9"), "What does the rule guess?", 635, { color: dim });
      K.thinking(g, t, end("l8") + 0.3, 5, LEFT, 760, 560);
      var ans = ease(t, at("l9", 0.02), 0.5), rise = ease(t, at("l9", 0.12), 0.9);
      if (ans > 0) {
        K.rich(g, [["4", ink], [" × ", C.ink3], ["3", blue], [" = ", C.ink3], ["12 minutes", green]], LEFT, 690, "600 66px " + K.MONO, ans);
        K.dashed(g, spot(4, 0), spot(4, 12 * rise), C.ink3, 6, ans, [2, 16]);
        K.dot(g, spot(4, 12), 19 * ease(t, at("l9", 0.12) + 0.8, 0.4), green);
      }
      note(g, t, at("l9", 0.42), null, "A model that learned from data.", 800, { color: dim, size: 48 });
    },

    scale: function (g, t) {
      /* One dial, then more than you can count: the picture pulls back and keeps finding them. */
      var out = ease(t, at("s1", 0.55), 3.2), a = 1 - ease(t, at("s2", 0.05), 0.6);
      if (a > 0) {
        var gap = 420 * Math.pow(0.074, out), cols = Math.min(32, Math.ceil(1000 / gap)), rows = Math.min(18, Math.ceil(560 / gap)), r = gap * 0.33;
        for (var i = -cols; i <= cols; i++) for (var j = -rows; j <= rows; j++) {
          var x = 960 + i * gap, y = 440 + j * gap;
          if (x < -r || x > W + r || y < -r || y > 1080 + r) continue;
          var far = i || j ? ease(out, 0.02, 0.2) : 1, spin = 2.5 + 2.2 * Math.sin(i * 2.1 + j * 3.7 + t * (0.6 + 0.25 * Math.sin(i * 5 + j)));
          var value = i || j ? spin : K.mix(3, spin, out);
          if (r < 17) { K.dot(g, [x, y], r * 0.8, K.clamp(value / 5) > 0.5 ? blue : C.axis, a * far * (0.35 + 0.65 * K.clamp(value / 5))); } else dial(g, value, x, y, r, a * far);
        }
        var shade = ease(t, at("s1", 0.7), 0.6) * a;
        g.globalAlpha = shade * 0.86; g.fillStyle = C.bg; g.beginPath(); g.roundRect(400, 810, 1120, 160, 24); g.fill(); g.globalAlpha = 1;
      }
      note(g, t, at("s1", 0.1), at("s1", 0.55), "The same loop.", 860, { x: 960, align: "center", size: 78 });
      note(g, t, at("s1", 0.74), at("s2", 0.03), "Billions of numbers to turn.", 912, { x: 960, align: "center", size: 78 });
      note(g, t, at("s2", 0.42), null, "Four ideas make that possible", 190, { x: 960, align: "center", size: 66 });
      var words = [["Arrows", "describe things"], ["Grids", "move many at once"], ["Slopes", "say which way to turn"], ["Chance", "copes with messy data"]];
      words.forEach(function (s, k) {
        var from = at("s" + (k + 3)), b = ease(t, from, 0.5), x = 110 + k * 435, y = 300, cx = x + 197, cy = y + 210, u = ease(t, from + 0.15, 1.2);
        if (b <= 0) return;
        panel(g, x, y, 395, 540, b);
        K.text(g, s[0], cx, y + 440, "600 58px " + K.DISPLAY, ink, "center", b);
        K.text(g, s[1], cx, y + 494, "500 34px " + K.DISPLAY, dim, "center", b);
        if (k === 0) { K.arrow(g, [cx - 110, cy + 90], [cx - 110 + 220 * u, cy + 90 - 180 * u], blue, 14, b); K.dot(g, [cx - 110, cy + 90], 11, ink, b); }
        if (k === 1) K.matrix(g, K.between([[1, 0], [0, 1]], [[2, 0], [-1, 3]], u), cx, cy, 82, b, { wide: 1.55 });
        if (k === 2) {
          /* The mistakes make a valley, and the slope under you says which way is down. */
          var P = function (v) { return [cx + v * 125, cy + 90 - v * v * 165]; }, v0 = K.mix(-1.02, -0.3, u), pt = P(v0), sl = -2 * v0 * 165 / 125, d = 78 / Math.hypot(1, sl);
          for (var q = -1.1; q < 1.09; q += 0.055) K.segment(g, P(q), P(q + 0.055), C.axis, 7, b);
          K.arrow(g, [pt[0] - d * 0.6, pt[1] - sl * d * 0.6], [pt[0] + d, pt[1] + sl * d], orange, 9, b); K.dot(g, pt, 14, ink, b);
        }
        if (k === 3) BELL.forEach(function (p, n) { K.dot(g, [cx + p[0] * 52, cy + 100 - p[1] * 27], 10 * ease(t, from + 0.1 + n * 0.022, 0.25), n % 2 ? blue : green, b); });
      });
    },

    how: function (g, t) {
      var away = 1 - ease(t, at("c5", 0.02), 0.6);
      note(g, t, at("c1", 0.08), at("c2", 0.02), "Built from nothing.", 500, { x: 960, align: "center", size: 92 });
      note(g, t, at("c1", 0.6), at("c2", 0.02), "You write the code.", 610, { x: 960, align: "center", size: 64, color: blue });
      var starts = [at("c2", 0.4), at("c3", 0.06), at("c4", 0.02)], names = ["Read", "Implement", "Compare"];
      names.forEach(function (s, k) {
        var a = ease(t, at("c2", 0.12) + k * 0.12, 0.5) * away, on = ease(t, starts[k], 0.4), x = 110 + k * 580, y = 210, w = 540;
        if (a <= 0) return;
        var live = a * (0.35 + 0.65 * on);
        panel(g, x, y, w, 560, live, on > 0.5 && (k === 2 || t < starts[k + 1]) ? blue : null);
        K.text(g, (k + 1) + ". " + s, x + w / 2, 870, "600 66px " + K.DISPLAY, ink, "center", live);
        if (on <= 0) return;
        if (k === 0) {
          /* A page: some lines of writing, and one small picture with numbers you can check. */
          [0.85, 0.7, 0.8].forEach(function (f, n) { K.segment(g, [x + 50, y + 70 + n * 38], [x + 50 + (w - 100) * f * ease(t, starts[0] + n * 0.15, 0.5), y + 70 + n * 38], C.axis, 12, a); });
          K.rich(g, [["3", blue], [" × ", C.ink3], ["2", orange], [" = ", C.ink3], ["6", ink]], x + 105, y + 292, "600 60px " + K.MONO, a * ease(t, starts[0] + 0.5, 0.5));
          [0.8, 0.86, 0.5].forEach(function (f, n) { K.segment(g, [x + 50, y + 400 + n * 38], [x + 50 + (w - 100) * f * ease(t, starts[0] + 0.7 + n * 0.15, 0.5), y + 400 + n * 38], C.axis, 12, a); });
        }
        if (k === 1) for (var n = 0; n < 4; n++) {
          /* Empty functions fill with lines, never with an answer, and their tests turn green. */
          var top = y + 52 + n * 122, fill = ease(t, at("c3", 0.38) + n * 0.32, 0.6), pass = ease(t, at("c3", 0.72) + n * 0.28, 0.35);
          K.text(g, "def ", x + 46, top + 32, "500 36px " + K.MONO, C.ink3, "left", a * on);
          K.segment(g, [x + 136, top + 21], [x + 136 + [150, 200, 120, 180][n], top + 21], blue, 14, a * on * 0.8);
          if (fill > 0) K.segment(g, [x + 92, top + 66], [x + 92 + [250, 190, 280, 220][n] * fill, top + 66], ink, 12, a * 0.75);
          else K.text(g, "...", x + 88, top + 72, "500 36px " + K.MONO, C.ink3, "left", a * on);
          tick(g, x + w - 76, top + 40, 27, pass, a * on);
        }
        if (k === 2) ["yours", "ours"].forEach(function (who, c) {
          var left = x + 44 + c * 236, u = ease(t, starts[2] + 0.2 + c * 0.3, 0.6);
          K.text(g, who, left + 108, y + 84, "500 44px " + K.DISPLAY, c ? orange : blue, "center", a * on);
          (c ? [0.9, 0.62, 0.74] : [0.8, 0.95, 0.55, 0.7, 0.88, 0.5]).forEach(function (f, m) { K.segment(g, [left + 10, y + 150 + m * 58], [left + 10 + 196 * f * u, y + 150 + m * 58], c ? orange : blue, 14, a * 0.75 * on); });
          if (!c) K.segment(g, [x + w / 2, y + 120], [x + w / 2, y + 500], C.rule, 3, a * on);
        });
      });
      note(g, t, at("c5", 0.1), null, "Watching feels like learning.", 500, { x: 960, align: "center", size: 72, color: dim });
      note(g, t, at("c5", 0.58), null, "Writing it is what makes it stay.", 610, { x: 960, align: "center", size: 84 });
    },

    road: function (g, t) {
      var away = 1 - ease(t, at("e2", 0.02), 0.6), stops = [at("e1", 0.05), at("e1", 0.27), at("e1", 0.49), at("e1", 0.74)];
      if (away > 0) {
        var reach = stops.reduce(function (s, from, k) { return k ? s + ease(t, from - 0.3, 0.8) : 0; }, 0);
        K.segment(g, [300, 720], [300 + 1320, 720], C.rule, 8, away); K.segment(g, [300, 720], [300 + 440 * reach, 720], blue, 8, away);
        ["a list of numbers", "a prediction", "a network", "a language model"].forEach(function (s, k) {
          var a = ease(t, stops[k], 0.5) * away, x = 300 + k * 440, y = 460, u = ease(t, stops[k] + 0.1, 1.2);
          K.dot(g, [x, 720], 18, C.bg, away); K.dot(g, [x, 720], 13, a > 0.5 ? blue : C.axis, away);
          if (a <= 0) return;
          K.text(g, s, x, 810, "500 46px " + K.DISPLAY, ink, "center", a);
          if (k === 0) K.vector(g, [3, 2, 5], x, y, 84, blue, a);
          if (k === 1) {
            [[-130, 86], [-88, 28], [-40, 46], [6, -20], [52, -4], [96, -72], [132, -58]].forEach(function (p) { K.dot(g, [x + p[0], y + p[1]], 10, orange, a); });
            K.segment(g, [x - 150, y + 86], [x - 150 + 300 * u, y + 86 - 172 * u], blue, 9, a);
          }
          if (k === 2) {
            var L = [3, 4, 2].map(function (n, c) { return Array.from({ length: n }, function (_, r) { return [x - 130 + c * 130, y + (r - (n - 1) / 2) * 74]; }); });
            [0, 1].forEach(function (c) { L[c].forEach(function (p) { L[c + 1].forEach(function (q) { K.segment(g, p, [K.mix(p[0], q[0], u), K.mix(p[1], q[1], u)], C.axis, 3, a); }); }); });
            L.forEach(function (c, n) { c.forEach(function (p) { K.dot(g, p, 18, [blue, green, orange][n], a); }); });
          }
          if (k === 3) {
            panel(g, x - 185, y - 100, 370, 200, a);
            var lines = ["The rain stopped,", "and the street", "began to shine."], n = Math.floor(K.clamp((t - stops[3] - 0.3) / 2.4) * 46);
            lines.forEach(function (l, i) { K.text(g, l.slice(0, Math.max(0, n)), x - 155, y - 40 + i * 54, "500 40px " + K.DISPLAY, ink, "left", a); n -= l.length; });
          }
        });
      }
      note(g, t, at("e2", 0.04), at("e3") - 0.2, "You need", 330, { x: 300, size: 46, color: dim });
      note(g, t, at("e2", 0.12), at("e3") - 0.2, "a little code, in any language", 410, { x: 300, size: 68 });
      note(g, t, at("e2", 0.4), at("e3") - 0.2, "You do not need", 560, { x: 300, size: 46, color: dim });
      note(g, t, at("e2", 0.48), at("e3") - 0.2, "any maths beyond + and ×", 640, { x: 300, size: 68 });
      note(g, t, at("e2", 0.76), at("e3") - 0.2, "The rest is explained when you need it.", 780, { x: 300, size: 46, color: dim });
      /* The right half stays empty at the end: YouTube puts the next video there. */
      note(g, t, at("e3", 0.02), null, "ML From Scratch", 340, { size: 96, weight: 600 });
      note(g, t, at("e3", 0.42), null, "The first question:", 480, { size: 46, color: dim });
      note(g, t, at("e3", 0.6), null, "What is a vector?", 560, { size: 72 });
      var v = ease(t, at("e3", 0.62), 1);
      if (v > 0) { K.arrow(g, [LEFT + 10, 850], [LEFT + 10 + 300 * v, 850 - 190 * v], blue, 16); K.dot(g, [LEFT + 10, 850], 13, ink, v); }
    }
  };

  /* Dots stacked into a hill, the shape chance makes: most in the middle, few at the ends. */
  var BELL = [];
  [1, 2, 4, 6, 4, 2, 1].forEach(function (n, c) { for (var r = 0; r < n; r++) BELL.push([c - 3, r]); });

  function draw(g, t) {
    g.globalAlpha = 1; g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    var ch = TL.chapters.filter(function (c) { return t >= c.from; }).pop() || TL.chapters[0], last = ch === TL.chapters[TL.chapters.length - 1];
    CHAPTER[ch.key](g, t, ch);
    /* The chart carries on from "rule" to "learn", so there is no fade between them. */
    var veil = 1 - Math.min(ch.key === "learn" ? 1 : ease(t, ch.from, 0.5), last ? 1 - ease(t, ch.to - 0.8, 0.8) : ch.key === "rule" ? 1 : 1 - ease(t, ch.to - 0.45, 0.45));
    if (veil > 0) { g.globalAlpha = veil; g.fillStyle = C.bg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (ch.key === "rule") { g.globalAlpha = ease(t, ch.to - 0.45, 0.45); g.fillStyle = C.bg; g.fillRect(0, 0, 1000, H); g.globalAlpha = 1; }
  }

  /* ---------- sound: a quiet chord per chapter, and a note when something lands ---------- */
  var G4 = 392, B4 = 493.9, D5 = 587.3, CUES = [], CHORDS = [[98, 146.8, 246.9], [130.8, 196, 246.9], [110, 164.8, 220], [98, 146.8, 220]];
  TL.chapters.forEach(function (c, n) {
    CUES.push([Math.max(0, c.from - 0.4), "pad", c.to + 0.6, CHORDS[n % 4], n === 0 || n === TL.chapters.length - 1 ? 0.8 : 0.42]);
  });
  function ping(t, hz, pan) { CUES.push([t, "note", hz, pan || 0, 0.6]); }
  function slide(t, to, a, b) { CUES.push([t, "slide", to, a, b, 0, 0.7]); }
  ping(at("h2", 0.02) + 0.2, G4); slide(at("h3", 0.3), at("h3", 0.3) + 2.4, 196, 294);
  [0.24, 0.5, 0.78].forEach(function (f, i) { ping(at("r1", f) + 0.2, [G4, B4, D5][i], 0.2); });
  tries().forEach(function (r, i) { if (i) slide(r[1], r[1] + 0.9, [0, 196, 246.9, 294][i], [0, 246.9, 294, 330][i]); });
  slide(at("l5", 0.82), at("l5", 0.82) + 0.9, 330, 294);
  ping(at("l2", 0.8) + 0.2, G4 / 2, -0.3); ping(at("l3", 0.72) + 0.2, G4, -0.3); ping(at("l4", 0.78) + 0.2, D5, -0.3); ping(at("l5", 0.52) + 0.2, G4, -0.3); ping(at("l5", 0.82) + 0.8, D5, 0.2);
  [0.14, 0.32, 0.55].forEach(function (f, i) { ping(at("l6", f), [G4, B4, D5][i], -0.2); });
  ping(at("l9", 0.12) + 0.8, D5, 0.3); slide(at("s1", 0.55), at("s1", 0.55) + 3.2, 98, 294);
  [3, 4, 5, 6].forEach(function (n, i) { ping(at("s" + n), [G4, B4, D5, G4 * 2][i], -0.4 + i * 0.27); });
  for (var n = 0; n < 4; n++) ping(at("c3", 0.72) + n * 0.28 + 0.2, [G4, B4, D5, G4 * 2][n], 0);
  [0.05, 0.27, 0.49, 0.74].forEach(function (f, i) { ping(at("e1", f) + 0.2, [G4 / 2, G4, B4, D5][i], -0.4 + i * 0.27); });
  ping(at("e3", 0.05), G4); ping(at("e3", 0.05) + 0.2, B4); ping(at("e3", 0.62) + 0.9, D5);

  return { lines: TL.lines, chapters: TL.chapters, cues: CUES, shapes: { wide: { width: W, height: H } }, fps: FPS, duration: TL.duration, draw: draw,
           fonts: ["500 56px Newsreader", "600 96px Newsreader", '500 46px "IBM Plex Mono"', '600 66px "IBM Plex Mono"'] };
})();
