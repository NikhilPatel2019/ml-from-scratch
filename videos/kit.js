/* What the longer films share: colours, easing, a timeline that follows the voice, and the
 * things that get drawn again and again. Everything takes the time as an argument and
 * remembers nothing.
 *
 * A matrix is kept as the list of its columns, because column k is where arrow k lands.
 */
var KIT = (function () {
  "use strict";

  var C = { bg: "#10171E", panel: "#17212B", ink: "#E4EAEE", ink2: "#A2B2BE", ink3: "#71838F", rule: "#26333E", paper: "#2E3F4B", axis: "#4A5E6C",
            a: "#4FC3D4", b: "#D9A040", c: "#5CB884", d: "#E58A80" };
  var ARROW = [C.a, C.b, C.c];
  var DISPLAY = '"Newsreader", Georgia, serif', MONO = '"IBM Plex Mono", Consolas, monospace', SANS = '"IBM Plex Sans", "Segoe UI", sans-serif';

  /* ---------- time ---------- */
  function clamp(u) { return Math.max(0, Math.min(1, u)); }
  function ease(t, from, seconds) { var u = clamp((t - from) / (seconds || 0.6)); return u * u * u * (u * (6 * u - 15) + 10); }
  function during(t, from, to, soft) { soft = soft || 0.4; return Math.min(ease(t, from, soft), 1 - ease(t, to - soft, soft)); }
  function mix(a, b, u) { return a + (b - a) * u; }

  /* "turn" swings each arrow round at its own length. Sliding it in a straight line would
     shrink the picture halfway, and a rotation never does that. */
  function between(from, to, u, turn) {
    return to.map(function (b, k) {
      var a = from[k];
      if (!turn) return b.map(function (n, r) { return mix(a[r], n, u); });
      var la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]), ta = Math.atan2(a[1], a[0]), d = Math.atan2(b[1], b[0]) - ta;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d <= -Math.PI) d += 2 * Math.PI;
      return [mix(la, lb, u) * Math.cos(ta + d * u), mix(la, lb, u) * Math.sin(ta + d * u)];
    });
  }
  /* Where a matrix has got to: a start, then [when, columns, seconds, "turn"] in order. */
  function track(t, start, keys) {
    return keys.reduce(function (cols, k) { return t <= k[0] ? cols : between(cols, k[1], ease(t, k[0], k[2] || 1.2), k[3]); }, start);
  }

  /* The film is as long as it takes to say. Each line starts when the one before it has been
     said and has had its pause; "hold" is extra quiet afterwards, to think in. */
  /* `opening` is how long the intro and the title take, before the first line. */
  function timeline(lines, spoken, fps, opening) {
    var by = {}, chapters = [], t = opening || 0;
    lines.forEach(function (l) {
      if (l.chapter) {
        if (chapters.length) { t = Math.ceil((t + 0.7) * fps) / fps; chapters[chapters.length - 1].to = t; }
        chapters.push({ title: l.chapter, key: l.key, exercise: l.exercise, from: chapters.length ? t : 0 });
        t += 0.7;
      }
      var known = spoken[l.id], seconds = known ? known.seconds : l.say.split(" ").length / 2.6;
      l.at = t; l.seconds = seconds; l.until = t + seconds;
      by[l.id] = l;
      t = l.until + (l.gap == null ? 0.45 : l.gap) + (l.hold || 0);
    });
    var duration = Math.ceil((t + 0.6) * fps) / fps;
    chapters[chapters.length - 1].to = duration;
    return {
      chapters: chapters, duration: duration, lines: lines,
      /* The moment a line is a given fraction of the way through being said. */
      at: function (id, fraction) { if (!by[id]) throw new Error("no line " + id); return by[id].at + by[id].seconds * (fraction || 0); },
      end: function (id) { return by[id].until; }
    };
  }

  /* ---------- drawing ---------- */
  function segment(g, p, q, color, width, alpha) {
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = "round";
    g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
    g.globalAlpha = 1;
  }
  function dashed(g, p, q, color, width, alpha, dash) {
    g.setLineDash(dash || [2, width * 2.2]); segment(g, p, q, color, width, alpha); g.setLineDash([]);
  }
  function arrow(g, p, q, color, width, alpha) {
    var dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy);
    if (m < 3 || alpha === 0) return;
    var ux = dx / m, uy = dy / m, s = Math.min(width * 3.4, m), w = s * 0.46;
    segment(g, p, [q[0] - ux * s * 0.8, q[1] - uy * s * 0.8], color, width, alpha);
    g.globalAlpha = alpha == null ? 1 : alpha; g.fillStyle = color;
    g.beginPath(); g.moveTo(q[0], q[1]);
    g.lineTo(q[0] - ux * s - uy * w, q[1] - uy * s + ux * w);
    g.lineTo(q[0] - ux * s + uy * w, q[1] - uy * s - ux * w);
    g.closePath(); g.fill(); g.globalAlpha = 1;
  }
  function polygon(g, pts, color, fill, line, width) {
    g.beginPath();
    pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.closePath();
    g.globalAlpha = fill; g.fillStyle = color; g.fill();
    if (line) { g.globalAlpha = line; g.strokeStyle = color; g.lineWidth = width || 3; g.lineJoin = "round"; g.stroke(); }
    g.globalAlpha = 1;
  }
  function dot(g, p, r, color, alpha) {
    g.globalAlpha = alpha == null ? 1 : alpha; g.fillStyle = color;
    g.beginPath(); g.arc(p[0], p[1], Math.max(0, r), 0, 7); g.fill(); g.globalAlpha = 1;
  }
  function text(g, s, x, y, font, color, align, alpha) {
    g.font = font;
    /* Text that is hidden still has a width, so that what comes after it does not move later. */
    if (alpha === 0) return g.measureText(s).width;
    g.globalAlpha = alpha == null ? 1 : alpha; g.fillStyle = color; g.textAlign = align || "left"; g.textBaseline = "alphabetic";
    g.fillText(s, x, y);
    g.globalAlpha = 1;
    return g.measureText(s).width;
  }
  /* Text whose parts have their own colours: [["2 × ", ink], ["[2, 0]", blue]]. */
  function rich(g, parts, x, y, font, alpha) {
    parts.forEach(function (p) { x += text(g, p[0], x, y, font, p[1], "left", alpha == null ? 1 : alpha); });
  }
  function label(g, s, x, y, color, alpha, align, size) {
    g.font = "600 " + (size || 32) + "px " + MONO;
    var w = g.measureText(s).width, left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    g.globalAlpha = alpha * 0.82; g.fillStyle = C.bg;
    g.fillRect(left - 8, y - (size || 32) * 0.95, w + 16, (size || 32) * 1.3);
    text(g, s, left, y, "600 " + (size || 32) + "px " + MONO, color, "left", alpha);
  }
  function tidy(n) {
    var v = Math.round(n * 10) / 10;
    return String(Object.is(v, -0) ? 0 : v).replace("-", "−");
  }

  function brackets(g, left, top, w, h, alpha, tick) {
    g.globalAlpha = alpha; g.strokeStyle = C.ink3; g.lineWidth = 5; g.lineCap = "butt";
    [[left - 8, 1], [left + w + 8, -1]].forEach(function (s) {
      g.beginPath();
      g.moveTo(s[0] + tick * s[1], top); g.lineTo(s[0], top); g.lineTo(s[0], top + h); g.lineTo(s[0] + tick * s[1], top + h);
      g.stroke();
    });
    g.globalAlpha = 1;
  }
  /* o: { lit: [0..1 per column], cols: [0..1 per column], row, rowLit, wide } */
  function matrix(g, cols, x, y, size, alpha, o) {
    o = o || {};
    var rows = cols[0].length, cw = size * (o.wide || 1.85), rh = size * 1.34, w = cw * cols.length, h = rh * rows;
    var left = x - w / 2, top = y - h / 2;
    brackets(g, left, top, w, h, alpha, size * 0.2);
    if (o.rowLit) {
      g.globalAlpha = alpha * o.rowLit * 0.16; g.fillStyle = C.ink;
      g.beginPath(); g.roundRect(left + 6, top + rh * o.row + 6, w - 12, rh - 12, 14); g.fill();
    }
    cols.forEach(function (col, k) {
      var cx = left + cw * (k + 0.5), a = alpha * (o.cols ? o.cols[k] : 1), lit = o.lit ? o.lit[k] : 0;
      if (lit > 0) {
        g.globalAlpha = a * lit * 0.2; g.fillStyle = ARROW[k];
        g.beginPath(); g.roundRect(cx - cw * 0.45, top + 6, cw * 0.9, h - 12, 16); g.fill();
      }
      col.forEach(function (n, r) { text(g, tidy(n), cx, top + rh * (r + 0.5) + size * 0.34, "600 " + size + "px " + MONO, ARROW[k], "center", a); });
    });
    return { left: left, top: top, w: w, h: h, col: function (k) { return left + cw * (k + 0.5); }, row: function (r) { return top + rh * (r + 0.5); } };
  }
  function vector(g, v, x, y, size, color, alpha, wide) {
    var rh = size * 1.34, h = rh * v.length, w = size * (wide || 1.6);
    brackets(g, x - w / 2, y - h / 2, w, h, alpha, size * 0.2);
    v.forEach(function (n, r) { text(g, tidy(n), x, y - h / 2 + rh * (r + 0.5) + size * 0.34, "600 " + size + "px " + MONO, Array.isArray(color) ? color[r] : color, "center", alpha); });
    return { w: w, h: h, row: function (r) { return y - h / 2 + rh * (r + 0.5); } };
  }

  /* ---------- a flat sheet of squared paper ---------- */
  function sheet(U, x, y, box) {
    var S = { U: U, x: x, y: y, box: box || [940, 0, 980, 1080] };
    S.at = function (p, cols) {
      var X = cols ? p[0] * cols[0][0] + p[1] * cols[1][0] : p[0], Y = cols ? p[0] * cols[0][1] + p[1] * cols[1][1] : p[1];
      return [S.x + X * S.U, S.y - Y * S.U];
    };
    return S;
  }
  function clip(g, S, work) {
    g.save(); g.beginPath(); g.rect.apply(g, S.box); g.clip(); work(); g.restore();
  }
  /* The paper, and on top of it the moved grid if there is one. The grid runs off the screen on
     three sides and fades before it reaches the words on the fourth. */
  function grid(g, S, alpha, cols, strength) {
    clip(g, S, function () {
      var i, k, n = 24;
      for (i = -n; i <= n; i++) for (k = 0; k < 2; k++) {
        var p = k ? [-60, i] : [i, -60], q = k ? [60, i] : [i, 60];
        segment(g, S.at(p), S.at(q), i ? C.paper : C.axis, i ? 2 : 4, alpha);
        if (cols && strength) segment(g, S.at(p, cols), S.at(q, cols), C.a, i ? 2 : 3.5, alpha * strength * (i ? 0.42 : 0.7));
      }
      if (S.box[0] > 0) {
        var x = S.box[0], veil = g.createLinearGradient(x, 0, x + 180, 0);
        veil.addColorStop(0, C.bg); veil.addColorStop(1, C.bg + "00");
        g.fillStyle = veil; g.fillRect(x, 0, 180, 1080);
      }
    });
  }
  function pair(g, S, cols, alpha, width) {
    cols.forEach(function (c, k) { arrow(g, S.at([0, 0]), S.at(c), ARROW[k], width || 13, Array.isArray(alpha) ? alpha[k] : alpha); });
  }
  /* A recipe, walked: so many of the first arrow end to end, then so many of the second.
     apart: how far to nudge the second run sideways when both lie along one line. */
  function recipe(g, S, cols, p, done, alpha, width, apart) {
    var steps = [], here = [0, 0];
    p.forEach(function (n, k) {
      for (var left = Math.abs(n); left > 1e-9; left -= 1) {
        var size = Math.min(1, left) * Math.sign(n), next = [here[0] + size * cols[k][0], here[1] + size * cols[k][1]];
        steps.push([here, next, k]); here = next;
      }
    });
    steps.forEach(function (s, i) {
      var u = clamp(done * steps.length - i);
      if (u <= 0) return;
      var a = S.at(s[0]), b = S.at([mix(s[0][0], s[1][0], u), mix(s[0][1], s[1][1], u)]), off = s[2] && apart ? apart : 0;
      arrow(g, [a[0], a[1] + off], [b[0], b[1] + off], ARROW[s[2]], width || 11, alpha);
    });
    return here;
  }
  /* A letter F: nothing about it is symmetrical, so stretching, turning and mirroring all show. */
  var LETTER = [[0, 0], [0.35, 0], [0.35, 0.72], [1, 0.72], [1, 1.04], [0.35, 1.04], [0.35, 1.46], [1.25, 1.46], [1.25, 1.8], [0, 1.8]];
  function letter(g, S, cols, alpha) {
    clip(g, S, function () { polygon(g, LETTER.map(function (p) { return S.at(p, cols); }), C.ink, 0.2 * alpha, 0.95 * alpha, 4); });
  }
  /* The time left to think, as a line that runs out. */
  function thinking(g, t, from, seconds, x, y, w) {
    var a = during(t, from, from + seconds, 0.25);
    if (a <= 0) return;
    text(g, "pause here and try it", x, y, "500 34px " + MONO, C.ink2, "left", a);
    segment(g, [x, y + 34], [x + w, y + 34], C.rule, 8, a);
    segment(g, [x, y + 34], [x + w * (1 - clamp((t - from) / seconds)), y + 34], C.c, 8, a);
  }

  /* ---------- the way in and the way out ----------
     The same few seconds in every film. Each is drawn to its piece of the theme, and the times
     here, in seconds, are the ones in theme/score.json. A scene adds [from, "theme", "intro"],
     and gives OPENING to timeline(), so that the voice waits until the title has been read. */
  var HOME = [915, 540], LOGO = [-100, -300], OPENING = 6.7;
  function swing(length, degrees) {
    var r = Math.atan2(LOGO[1], LOGO[0]) + degrees * Math.PI / 180, m = length * Math.hypot(LOGO[0], LOGO[1]);
    return [HOME[0] + m * Math.cos(r), HOME[1] + m * Math.sin(r)];
  }
  function badge(g, a, u, tip, fill) {
    var O = HOME, b = [O[0] + 200 * u, O[1]];
    if (a <= 0) return;
    segment(g, [O[0] - 900 * u, O[1]], [O[0] + 900 * u, O[1]], C.rule, 3, a);
    if (fill > 0) polygon(g, [O, [O[0] + 200, O[1]], [O[0] + 200 + LOGO[0], O[1] + LOGO[1]], [O[0] + LOGO[0], O[1] + LOGO[1]]], C.a, 0.18 * fill * a, 0.5 * fill * a, 3);
    arrow(g, O, b, C.a, 20, a); if (tip) arrow(g, O, tip, C.b, 20, a);
    dot(g, O, 14, C.ink, a);
  }
  function ring(g, p, r, color, width, alpha) {
    if (alpha <= 0) return;
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.stroke(); g.globalAlpha = 1;
  }
  function glow(g, p, r, color, alpha) {
    if (alpha <= 0) return;
    var light = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    light.addColorStop(0, color); light.addColorStop(0.35, color + "78"); light.addColorStop(0.7, color + "1C"); light.addColorStop(1, color + "00");
    g.globalAlpha = alpha; g.fillStyle = light; g.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); g.globalAlpha = 1;
  }
  function named(g, a, t, from, line) {
    text(g, "ML From Scratch", 960, 740, "600 128px " + DISPLAY, C.ink, "center", a * ease(t, from, 0.2));
    if (line) text(g, line, 960, 830, "500 50px " + DISPLAY, C.ink2, "center", a * ease(t, from + 0.7, 0.5));
  }
  /* The camera moves in slowly, and the landing shakes it a little. */
  function camera(g, s, lands, draw) {
    var z = 0.93 + 0.07 * ease(s, 0, lands) + (s > lands ? 0.02 * Math.exp(-7 * (s - lands)) : 0);
    g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960, -540); draw(); g.restore();
  }
  function flash(g, s, lands, a) { if (s > lands) glow(g, swing(1, 0), 720, C.b, 0.6 * a * Math.exp(-3.2 * (s - lands))); }
  function landing(g, s, lands, a) {
    var after = s - lands, hit = clamp(after / 1.1), mark = swing(1, 0);
    if (after > 0 && hit < 1) { ring(g, mark, 20 + 330 * Math.sqrt(hit), C.b, 6, a * (1 - hit) * 0.75); ring(g, mark, 20 + 190 * Math.sqrt(hit), C.ink, 3, a * (1 - hit) * 0.45); }
  }

  /* One arrow learns. It leans up with the flute, then makes one try for each time the drum
     says its phrase: too short and too far right, then too far left, then on the mark. A try
     arrives exactly on the stroke. Its misses stay behind it, faintly.
     Each row is: arrives, takes, length, degrees off, and whether it strikes. */
  var LANDS = 3.013;
  var TRIES = [[0.86, 0.8, 0.36, 44], [1.424, 0.17, 0.68, 31, 1], [1.95, 0.32, 0.5, 16], [2.204, 0.17, 0.92, -17, 1], [LANDS, 0.17, 1, 0, 1]];
  /* The strokes of the phrase, from its first. It is played three times. */
  var PHRASE = [0, 0.15, 0.32, 0.38, 0.43, 0.49, 0.555], AGAIN = [0.867, 1.647, 2.46];
  function intro(g, t, from, title) {
    var a = during(t, from, from + OPENING, 0.4), s = t - from, length = 0, turn = 78, shiver = 0, beat = 0, mark = swing(1, 0);
    if (a <= 0) return;
    AGAIN.forEach(function (start, n) {
      PHRASE.forEach(function (at) { var d = s - start - at; if (d >= 0) beat = Math.max(beat, [0.35, 0.65, 1][n] * Math.exp(-13 * d)); });
    });
    var near = 0.05 + 0.1 * ease(s, 1.3, 0.3) + 0.15 * ease(s, 2.1, 0.8);
    glow(g, mark, 380, C.b, a * (near + 0.14 * beat) * ease(s, 0.1, 0.6) * (1 - ease(s, LANDS, 0.5)));
    /* Then the logo makes room for the title of the film, which the last notes ring under. */
    var room = ease(s, 4.2, 0.6);
    g.save(); g.translate(960, 490 - 150 * room); g.scale(1 - 0.52 * room, 1 - 0.52 * room); g.translate(-960, -490);
    camera(g, s, LANDS, function () {
      flash(g, s, LANDS, a);
      TRIES.forEach(function (n, i) {
        var u = clamp((s - n[0] + n[1]) / n[1]), d = s - n[0], miss = n[4] && i < 4;
        u = n[4] ? u * u : u * u * (3 - 2 * u);
        length = mix(length, n[2], u); turn = mix(turn, n[3], u);
        if (n[4] && d > 0) shiver = (miss ? 5 : 2) * Math.exp(-9 * d) * Math.sin(38 * d);
        if (miss && d > 0) arrow(g, HOME, swing(n[2], n[3]), C.b, 9, 0.26 * a * ease(s, n[0] + 0.12, 0.2) * (1 - ease(s, LANDS, 0.7)));
      });
      ring(g, mark, 30 + 7 * beat, C.ink2, 4, a * (0.55 + 0.45 * beat) * ease(s, 0, 0.5) * (1 - ease(s, LANDS - 0.03, 0.12)));
      badge(g, a, ease(s, 0, 1.1), length > 0.02 ? swing(length, turn + shiver) : null, ease(s, LANDS, 0.25));
      if (beat > 0.02 && s < LANDS + 0.2) { dot(g, HOME, 14 + 9 * beat, C.ink, a); ring(g, HOME, 26 + 34 * (1 - beat), C.ink, 3, a * beat * 0.5); }
      landing(g, s, LANDS, a);
      named(g, a, t, from + LANDS);
    });
    g.restore();
    g.font = "600 150px " + DISPLAY;
    var size = Math.min(150, Math.floor(150 * 1600 / g.measureText(title).width)), come = ease(s, 4.45, 0.6);
    text(g, title, 960, 740 + 24 * (1 - come), "600 " + size + "px " + DISPLAY, C.ink, "center", a * come);
  }

  /* Many arrows come to agree. Each time the drum's phrase lands, more of them turn: a third,
     then nearly all, then the last few. The logo opens out of the field. */
  var TURNS = [1.795, 2.583, 3.329];
  function exit(g, t, from, line) {
    var a = ease(t, from - 0.5, 0.5), s = t - from, lands = TURNS[2], i, j;
    if (a <= 0) return;
    var quiet = 1 - 0.86 * ease(s, lands + 0.1, 0.7), aim = Math.atan2(LOGO[1], LOGO[0]);
    camera(g, s, lands, function () {
      for (i = -1; i < 17; i++) for (j = -1; j < 10; j++) {
        var k = (i + 1) * 11 + j + 1, wild = Math.sin(k * 12.9898) * 43758.5453, pick = Math.sin(k * 78.233) * 12543.123;
        wild -= Math.floor(wild); pick -= Math.floor(pick);
        var turned = TURNS[pick < 0.34 ? 0 : pick < 0.92 ? 1 : 2], u = clamp((s - turned + 0.3) / 0.36), d = s - turned - 0.06;
        u = u * u * (3 - 2 * u);
        var off = (wild * 2 - 1) * Math.PI * 0.92; off += (off > 0 ? 0.42 : -0.42);
        var r = aim + (off + 0.22 * Math.sin(1.5 * s + k)) * (1 - u) + (d > 0 ? 0.1 * Math.exp(-8 * d) * Math.sin(34 * d) : 0);
        var x = 60 + i * 120, y = 60 + j * 120, m = 34, lit = d > 0 ? Math.exp(-3 * d) : 0;
        arrow(g, [x - m * Math.cos(r), y - m * Math.sin(r)], [x + m * Math.cos(r), y + m * Math.sin(r)], (i + j + 3) % 3 ? C.a : C.b, 6, a * quiet * (0.26 + 0.34 * u + 0.35 * lit));
      }
      var up = ease(s, lands + 0.05, 0.6);
      flash(g, s, lands + 0.55, a * 0.6);
      badge(g, a * ease(s, lands, 0.3), up, up > 0.02 ? swing(up, 0) : null, ease(s, lands + 0.5, 0.7));
      landing(g, s, lands + 0.55, a * 0.7);
      named(g, a, t, from + lands + 0.35, line);
    });
  }

  /* ---------- space ---------- */
  function space(U, x, y, yaw, tilt) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    /* z up and right-handed. The third number is depth: larger is nearer. */
    return function (p) {
      var a = p[0] * cy - p[1] * sy, b = p[0] * sy + p[1] * cy;
      return [x + a * U, y - (b * st + p[2] * ct) * U, p[2] * st - b * ct];
    };
  }
  function cube(g, eye, cols, alpha, floor, arrows) {
    function move(p) { return [0, 1, 2].map(function (r) { return p[0] * cols[0][r] + p[1] * cols[1][r] + p[2] * cols[2][r]; }); }
    for (var i = -5; i <= 6; i++) {
      segment(g, eye([-5, i, 0]), eye([6, i, 0]), C.a, 2, floor);
      segment(g, eye([i, -5, 0]), eye([i, 6, 0]), C.a, 2, floor);
    }
    var items = [], zero = eye([0, 0, 0]);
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
    cols.forEach(function (c, k) {
      var tip = eye(c);
      items.push([(zero[2] + tip[2]) / 2 + 0.05, function () { arrow(g, zero, tip, ARROW[k], 17, arrows[k]); }]);
    });
    items.sort(function (p, q) { return p[0] - q[0]; }).forEach(function (it) { it[1](); });
  }

  return { C: C, ARROW: ARROW, DISPLAY: DISPLAY, MONO: MONO, SANS: SANS, clamp: clamp, ease: ease, during: during, mix: mix, between: between,
           track: track, timeline: timeline, segment: segment, dashed: dashed, arrow: arrow, polygon: polygon, dot: dot, text: text, rich: rich,
           label: label, tidy: tidy, matrix: matrix, vector: vector, sheet: sheet, clip: clip, grid: grid, pair: pair, recipe: recipe,
           letter: letter, thinking: thinking, space: space, cube: cube,
           intro: intro, exit: exit, OPENING: OPENING };
})();
