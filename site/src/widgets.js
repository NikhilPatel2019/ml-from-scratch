/* Interactive lesson widgets.
 *
 * A lesson mounts one by placing <div data-widget="name"></div> in its content.
 * After the app inserts lesson HTML it calls Widgets.mount(scope), which finds
 * every such node and hands it to the matching builder below.
 *
 * All colour comes from CSS custom properties so widgets follow the page theme.
 */
var Widgets = (function () {
  "use strict";

  var SVGNS = "http://www.w3.org/2000/svg";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svg(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) {
      n.setAttribute(k, attrs[k]);
    }
    return n;
  }
  function frame(title, hint) {
    var w = el("div", "widget");
    var h = el("div", "widget-head");
    h.appendChild(el("span", "wt", title));
    if (hint) h.appendChild(el("span", "wh", hint));
    var b = el("div", "widget-body");
    w.appendChild(h);
    w.appendChild(b);
    return { root: w, body: b };
  }
  function foot(w, nodes) {
    var f = el("div", "widget-foot");
    nodes.forEach(function (n) { f.appendChild(typeof n === "string" ? document.createTextNode(n) : n); });
    w.appendChild(f);
    return f;
  }
  function b(text) { return el("b", null, text); }
  function fmt(n, dp) {
    var v = Number(n.toFixed(dp == null ? 2 : dp));
    return (Object.is(v, -0) ? 0 : v).toFixed(dp == null ? 2 : dp);
  }

  /* ==========================================================
     arrows: shared by every picture that has some
     ========================================================== */
  function dotOf(u, v) { return u.reduce(function (sum, x, i) { return sum + x * v[i]; }, 0); }
  function lengthOf(v) { return Math.sqrt(dotOf(v, v)); }
  /* Null when either list is all zeros: an arrow with no length has no direction. */
  function fairScore(u, v) {
    var l = lengthOf(u) * lengthOf(v);
    return l ? dotOf(u, v) / l : null;
  }
  function signed(n) { return n < 0 ? "−" + -n : String(n); }
  function list(v) { return "[" + v.map(signed).join(", ") + "]"; }

  /* An unseen circle around a dot, so that a finger does not have to hit the dot itself. */
  function reachOn(plot) {
    var n = svg("circle", { r: 24, class: "vec-handle vec-reach" });
    plot.appendChild(n);
    return n;
  }
  function gripOn(plot, cls, label) {
    var g = svg("circle", { r: 9, class: "fl-" + cls + " grip vec-handle", tabindex: "0", role: "button", "aria-label": label });
    g.reach = reachOn(plot);
    plot.appendChild(g);
    return g;
  }
  function placeGrip(grip, x, y) {
    [grip, grip.reach].forEach(function (n) { n.setAttribute("cx", x); n.setAttribute("cy", y); });
  }
  function dragOn(plot, grip, width, to, by) {
    [grip, grip.reach].forEach(function (n) {
      n.addEventListener("pointerdown", function (evt) {
        n.setPointerCapture(evt.pointerId);
        evt.preventDefault();
      });
      n.addEventListener("pointermove", function (evt) {
        if (!n.hasPointerCapture(evt.pointerId)) return;
        var r = plot.getBoundingClientRect(), k = width / r.width;
        to((evt.clientX - r.left) * k, (evt.clientY - r.top) * k);
      });
    });
    grip.addEventListener("keydown", function (evt) {
      var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[evt.key];
      if (!d) return;
      evt.preventDefault();
      by(d[0], d[1]);
    });
  }

  /* An arrow from (ox, oy) to (x, y), or nothing at all when it has no length. */
  function arrowOn(plot, cls, label) {
    var g = { line: svg("line", { class: "ln-" + cls }), head: svg("polygon", { class: "fl-" + cls }),
      tag: svg("text", { class: "fl-" + cls + " vtag" }) };
    g.tag.textContent = label;
    [g.line, g.head, g.tag].forEach(function (n) { plot.appendChild(n); });
    return g;
  }
  function pointArrow(g, ox, oy, x, y) {
    var l = Math.hypot(x - ox, y - oy), flat = l < 0.5;
    [g.line, g.head].forEach(function (n) { n.style.display = flat ? "none" : ""; });
    if (flat) return;
    var ax = (x - ox) / l, ay = (y - oy) / l;
    g.line.setAttribute("x1", ox); g.line.setAttribute("y1", oy);
    g.line.setAttribute("x2", x - ax * 8); g.line.setAttribute("y2", y - ay * 8);
    g.head.setAttribute("points", [[x, y], [x - 12 * ax - 6 * ay, y - 12 * ay + 6 * ax], [x - 12 * ax + 6 * ay, y - 12 * ay - 6 * ax]]
      .map(function (q) { return q.join(","); }).join(" "));
  }
  function readoutIn(side, name, big) {
    var r = el("div", "ro" + (big ? " hero-ro" : "")), v = el("span", "v");
    r.appendChild(el("span", "k", name)); r.appendChild(v);
    side.appendChild(r);
    return v;
  }
  function pillIn(row, text, act) {
    var btn = el("button", "pill", text);
    btn.type = "button";
    btn.addEventListener("click", act);
    row.appendChild(btn);
    return btn;
  }

  /* ==========================================================
     1. articles as counts of two words, ranked two ways
     ========================================================== */
  function rankLab(mount) {
    var W = 340, H = 330, OX = 34, OY = 296, U = 21, LIM = 13, LONG = 200;
    var query = { name: "a", v: [4, 3], cls: "a", put: "below" };
    var others = [["copy", [8, 6]], ["short", [3, 4], "above"], ["long", [5, 12]]].map(function (o) { return { name: o[0], v: o[1], cls: "b", put: o[2] }; });
    var all = others.concat(query), level = false;
    all.forEach(function (p) { p.home = p.v; });
    var f = frame("Which article is most like a?", "drag any arrow");
    var lab = el("div", "veclab");
    var plot = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img",
      "aria-label": "Four articles as arrows. Across is how often they say match, and up is how often they say vote." });
    var grid = svg("g", {});
    for (var i = 0; i <= LIM; i++) {
      var cls = i ? "g-line" : "g-axis";
      grid.appendChild(svg("line", { x1: OX + i * U, y1: OY - LIM * U, x2: OX + i * U, y2: OY, class: cls }));
      grid.appendChild(svg("line", { x1: OX, y1: OY - i * U, x2: OX + LIM * U, y2: OY - i * U, class: cls }));
    }
    plot.appendChild(grid);
    var across = svg("text", { x: OX + LIM * U, y: OY + 18, class: "g-name", "text-anchor": "end" });
    var up = svg("text", { x: OX + 2, y: 14, class: "g-name" });
    across.textContent = "how often it says “match”"; up.textContent = "how often it says “vote”";
    plot.appendChild(across); plot.appendChild(up);
    var ring = svg("path", { class: "g-arc", d: "M " + (OX + LONG) + " " + OY + " A " + LONG + " " + LONG + " 0 0 0 " + OX + " " + (OY - LONG) });
    plot.appendChild(ring);
    all.forEach(function (p) { p.arrow = arrowOn(plot, p.cls, p.name); });
    all.forEach(function (p) { p.grip = gripOn(plot, p.cls, "Article " + p.name + ". Use the arrow keys to move it."); });

    var side = el("div", "readouts"), roA = readoutIn(side, "a");
    var table = el("table", "scores"), head = el("tr"), thead = el("thead"), body = el("tbody");
    ["", "dot product", "cosine"].forEach(function (h) { head.appendChild(el("th", null, h)); });
    thead.appendChild(head); table.appendChild(thead); table.appendChild(body);
    others.forEach(function (p) {
      var tr = el("tr");
      p.cells = [el("td"), el("td", "num"), el("td", "num")];
      p.cells.forEach(function (c) { tr.appendChild(c); });
      body.appendChild(tr);
    });
    side.appendChild(table);
    var say = el("p", "map-say");
    side.appendChild(say);
    lab.appendChild(plot); lab.appendChild(side);
    f.body.appendChild(lab);
    var ctrls = el("div", "ctrls");
    var levelBtn = pillIn(ctrls, "Make every arrow the same length", function () { level = !level; draw(); });
    var back = pillIn(ctrls, "Put the arrows back", function () { all.forEach(function (p) { p.v = p.home; }); draw(); });
    f.body.appendChild(ctrls);
    foot(f.root, [b("Try this: "), "drag “long” further out in the same direction. One column changes, and the other does not."]);

    function draw() {
      grid.style.opacity = level ? 0.35 : 1;
      ring.style.display = level ? "" : "none";
      levelBtn.classList.toggle("on", level);
      levelBtn.setAttribute("aria-pressed", level ? "true" : "false");
      back.hidden = all.every(function (p) { return p.v[0] === p.home[0] && p.v[1] === p.home[1]; });
      all.forEach(function (p) {
        var u = level ? LONG / (lengthOf(p.v) || 1) : U, x = OX + p.v[0] * u, y = OY - p.v[1] * u;
        pointArrow(p.arrow, OX, OY, x, y);
        placeGrip(p.grip, x, y);
        /* Beside the ring, or above or below it where another arrow would run through the name. */
        var put = p.put || "beside";
        if ((put === "above" && (level || y < 60)) || (put === "below" && y > OY - 34)) put = "beside";
        if (put === "beside" && x > W - 70) put = "above";
        p.arrow.tag.setAttribute("text-anchor", put === "below" || x > W - 70 ? "middle" : "start");
        p.arrow.tag.setAttribute("x", put === "beside" ? x + 14 : put === "above" && x <= W - 70 ? x - 6 : x);
        p.arrow.tag.setAttribute("y", put === "beside" ? y + 5 : put === "above" ? y - 15 : y + 25);
      });
      roA.textContent = list(query.v);
      var sums = others.map(function (p) { return dotOf(query.v, p.v); });
      var fair = others.map(function (p) { return fairScore(query.v, p.v); });
      var scored = fair.filter(function (n) { return n !== null; });
      var bestSum = Math.max.apply(null, sums), bestFair = Math.max.apply(null, scored);
      others.forEach(function (p, n) {
        p.cells[0].textContent = p.name + " " + list(p.v);
        p.cells[1].textContent = String(sums[n]);
        p.cells[2].textContent = fair[n] === null ? "none" : fmt(fair[n]);
        p.cells[1].classList.toggle("best", scored.length > 0 && sums[n] === bestSum);
        p.cells[2].classList.toggle("best", fair[n] !== null && fair[n] === bestFair);
      });
      if (!scored.length) { say.textContent = "There is nothing to compare: an article with neither word in it has no direction."; return; }
      var bySum = others[sums.indexOf(bestSum)].name, byFair = others[fair.indexOf(bestFair)].name;
      say.textContent = bySum === byFair ? "Both columns choose “" + bySum + "”."
        : "The dot product chooses “" + bySum + "”. The cosine chooses “" + byFair + "”, whose arrow lies nearest to a.";
    }
    function count(n) { return Math.max(0, Math.min(LIM, Math.round(n))) || 0; }
    all.forEach(function (p) {
      dragOn(plot, p.grip, W, function (x, y) { level = false; p.v = [count((x - OX) / U), count((OY - y) / U)]; draw(); },
        function (dx, dy) { p.v = [count(p.v[0] + dx), count(p.v[1] + dy)]; draw(); });
    });
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     1b. adding and scaling: k times a, plus b
     ========================================================== */
  function mixLab(mount) {
    var S = 340, O = S / 2, U = 30, LIM = 5, k = 1;
    var a = { v: [2, 1], cls: "a" }, c = { v: [-1, 2], cls: "b" };
    var f = frame("Add and scale", "drag a and b, then change k");
    var lab = el("div", "veclab");
    var plot = svg("svg", { viewBox: "0 0 " + S + " " + S, role: "img",
      "aria-label": "Arrows a and b, and the arrow you get from k times a plus b." });
    for (var i = -LIM; i <= LIM; i++) {
      var p = O + i * U, cls = i ? "g-line" : "g-axis";
      plot.appendChild(svg("line", { x1: p, y1: 8, x2: p, y2: S - 8, class: cls }));
      plot.appendChild(svg("line", { x1: 8, y1: p, x2: S - 8, y2: p, class: cls }));
    }
    var guide = svg("polyline", { class: "g-arc" });
    plot.appendChild(guide);
    var total = arrowOn(plot, "c", "");
    [a, c].forEach(function (w) { w.arrow = arrowOn(plot, w.cls, w.cls); });
    [a, c].forEach(function (w) { w.grip = gripOn(plot, w.cls, "Arrow " + w.cls + ". Use the arrow keys to move it."); });

    var side = el("div", "readouts"), say = el("p", "map-say");
    var roA = readoutIn(side, "a"), roB = readoutIn(side, "b");
    var roScaled = readoutIn(side, "k × a"), roTotal = readoutIn(side, "k × a + b", true);
    side.appendChild(slider("k", -2, 2, k, function (n) { k = n; draw(); }).root);
    side.appendChild(say);
    lab.appendChild(plot); lab.appendChild(side);
    f.body.appendChild(lab);
    foot(f.root, [b("Try this: "), "set k to −1, and see what happens to a. Then find a, b and k that bring the green arrow back to the middle."]);

    function written(v) { return "[" + v.map(signed).join(", ") + "]"; }
    function at(v) { return [O + v[0] * U, O - v[1] * U]; }
    function draw() {
      [a, c].forEach(function (w) {
        var tip = at(w.v);
        pointArrow(w.arrow, O, O, tip[0], tip[1]);
        placeGrip(w.grip, tip[0], tip[1]);
        w.arrow.tag.setAttribute("x", tip[0] + (w.v[0] >= 0 ? 13 : -21));
        w.arrow.tag.setAttribute("y", tip[1] + (w.v[1] >= 0 ? -11 : 21));
      });
      var scaled = [k * a.v[0] || 0, k * a.v[1] || 0], sum = [scaled[0] + c.v[0], scaled[1] + c.v[1]], end = at(sum);
      pointArrow(total, O, O, end[0], end[1]);
      /* Along k × a first, and then b from there. */
      guide.setAttribute("points", [[O, O], at(scaled), end].map(function (q) { return q.join(","); }).join(" "));
      roA.textContent = written(a.v); roB.textContent = written(c.v);
      roScaled.textContent = written(scaled); roTotal.textContent = written(sum);
      say.textContent = "The dashed path goes along " + (k === 1 ? "a" : signed(k) + " × a") + ", and then along b." +
        (Math.max(Math.abs(sum[0]), Math.abs(sum[1])) > 5.4 ? " The green arrow is now too long for the picture." : "");
    }
    function whole(n) { return Math.max(-LIM, Math.min(LIM, Math.round(n))) || 0; }
    [a, c].forEach(function (w) {
      dragOn(plot, w.grip, S, function (x, y) { w.v = [whole((x - O) / U), whole((O - y) / U)]; draw(); },
        function (dx, dy) { w.v = [whole(w.v[0] + dx), whole(w.v[1] + dy)]; draw(); });
    });
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     1c. vector lab: drag two vectors, watch the dot product
     ========================================================== */
  function vectorLab(mount) {
    var S = 340, O = S / 2, U = 30;              // size, origin, pixels per unit
    var LIM = 5;
    var a = { x: 3, y: 1 }, bb = { x: 1, y: 2.5 };

    var f = frame("Drag the arrows", "the dot product responds live");
    var lab = el("div", "veclab");

    /* ---- plot ---- */
    var plot = svg("svg", {
      viewBox: "0 0 " + S + " " + S,
      role: "img",
      "aria-label": "Two vectors on a grid. Their dot product, magnitudes and cosine similarity update as they move."
    });

    for (var i = -LIM; i <= LIM; i++) {
      var p = O + i * U;
      plot.appendChild(svg("line", { x1: p, y1: 8, x2: p, y2: S - 8, class: "g-line" }));
      plot.appendChild(svg("line", { x1: 8, y1: p, x2: S - 8, y2: p, class: "g-line" }));
    }
    plot.appendChild(svg("line", { x1: 8, y1: O, x2: S - 8, y2: O, class: "g-axis" }));
    plot.appendChild(svg("line", { x1: O, y1: 8, x2: O, y2: S - 8, class: "g-axis" }));

    var arc = svg("polyline", { class: "g-arc" });
    plot.appendChild(arc);

    function vecParts(key) {
      var line = svg("line", { class: "ln-" + key });
      var head = svg("polygon", { class: "fl-" + key });
      var grip = svg("circle", {
        r: 9, class: "fl-" + key + " grip vec-handle", tabindex: "0", role: "button"
      });
      var tag = svg("text", { class: "fl-" + key + " vtag" });
      var reach = reachOn(plot);
      plot.appendChild(line); plot.appendChild(head); plot.appendChild(grip); plot.appendChild(tag);
      return { line: line, head: head, grip: grip, tag: tag, reach: reach };
    }
    var va = vecParts("a");
    var vb = vecParts("b");
    va.grip.setAttribute("aria-label", "Vector a. Use arrow keys to move.");
    vb.grip.setAttribute("aria-label", "Vector b. Use arrow keys to move.");
    va.tag.textContent = "a";
    vb.tag.textContent = "b";

    /* ---- readouts ---- */
    var reads = el("div", "readouts");
    function readout(key, cls) {
      var r = el("div", "ro" + (cls ? " " + cls : ""));
      r.appendChild(el("span", "k", key));
      var v = el("span", "v", "0");
      r.appendChild(v);
      reads.appendChild(r);
      return v;
    }
    var roA = readout("a"), roB = readout("b");
    var roDot = readout("a · b", "hero-ro");
    var roCos = readout("cosine similarity", "hero-ro");
    var roMag = readout("|a| , |b|");
    var roAng = readout("angle between");

    lab.appendChild(plot);
    lab.appendChild(reads);
    f.body.appendChild(lab);

    /* ---- controls ----
       The buttons are exact: rounded to the grid, "perpendicular" would not read 0. They make b
       2.5 long, so that twice as long still fits. */
    var ctrls = el("div", "ctrls");
    ctrls.appendChild(el("span", "ctrl-label", "set b"));
    [
      ["same direction", function () { var m = mag(a) || 1; return { x: a.x / m * 2.5, y: a.y / m * 2.5 }; }],
      ["perpendicular", function () { var m = mag(a) || 1; return { x: -a.y / m * 2.5, y: a.x / m * 2.5 }; }],
      ["opposite", function () { var m = mag(a) || 1; return { x: -a.x / m * 2.5, y: -a.y / m * 2.5 }; }],
      ["45°", function () {
        var m = mag(a) || 1, c = Math.SQRT1_2;
        return { x: (a.x * c - a.y * c) / m * 2.5, y: (a.x * c + a.y * c) / m * 2.5 };
      }]
    ].forEach(function (row) {
      var btn = el("button", "pill", row[0]);
      btn.type = "button";
      btn.addEventListener("click", function () { bb = row[1](); draw(); });
      ctrls.appendChild(btn);
    });

    var lenLabel = el("span", "ctrl-label", "length of b");
    lenLabel.style.marginLeft = "6px";
    ctrls.appendChild(lenLabel);
    [["× 2", 2], ["÷ 2", 0.5]].forEach(function (row) {
      var btn = el("button", "pill", row[0]);
      btn.type = "button";
      btn.addEventListener("click", function () {
        var n = { x: bb.x * row[1], y: bb.y * row[1] };
        if (Math.max(Math.abs(n.x), Math.abs(n.y)) < LIM + 0.001 && mag(n) > 0.2) { bb = n; draw(); }
      });
      ctrls.appendChild(btn);
    });
    f.body.appendChild(ctrls);

    var explain = el("span");
    foot(f.root, [b("Try this: "),
      "drag b until the dot product reads 0. The arrows are now at a right angle — that is what " +
      "“unrelated” looks like. Then press × 2 and watch which number changes and which does not. ",
      explain]);

    /* ---- maths ---- */
    function mag(v) { return Math.sqrt(v.x * v.x + v.y * v.y); }
    function dot(u, v) { return u.x * v.x + u.y * v.y; }
    function snap(n) { return Math.round(n * 4) / 4; }
    function snapVec(v) {
      return {
        x: Math.max(-LIM, Math.min(LIM, snap(v.x))),
        y: Math.max(-LIM, Math.min(LIM, snap(v.y)))
      };
    }
    function sx(x) { return O + x * U; }
    function sy(y) { return O - y * U; }

    function drawVec(parts, v) {
      var m = mag(v);
      var tx = sx(v.x), ty = sy(v.y);
      parts.line.setAttribute("x1", O); parts.line.setAttribute("y1", O);
      parts.line.setAttribute("x2", tx); parts.line.setAttribute("y2", ty);

      if (m > 0.01) {
        var ux = (tx - O) / (m * U), uy = (ty - O) / (m * U);
        var hl = 11, hw = 5;
        var pts = [
          [tx, ty],
          [tx - hl * ux + hw * -uy, ty - hl * uy + hw * ux],
          [tx - hl * ux - hw * -uy, ty - hl * uy - hw * ux]
        ];
        parts.head.setAttribute("points", pts.map(function (q) { return q[0] + "," + q[1]; }).join(" "));
        parts.head.style.display = "";
      } else {
        parts.head.style.display = "none";
      }

      parts.grip.setAttribute("cx", tx);
      parts.grip.setAttribute("cy", ty);
      parts.reach.setAttribute("cx", tx);
      parts.reach.setAttribute("cy", ty);
      parts.tag.setAttribute("x", tx + (v.x >= 0 ? 13 : -21));
      parts.tag.setAttribute("y", ty + (v.y >= 0 ? -11 : 21));
    }

    function draw() {
      drawVec(va, a);
      drawVec(vb, bb);

      var d = dot(a, bb), ma = mag(a), mb = mag(bb);
      var cos = (ma > 0 && mb > 0) ? d / (ma * mb) : 0;
      var ang = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;

      roA.textContent = "[" + fmt(a.x) + ", " + fmt(a.y) + "]";
      roB.textContent = "[" + fmt(bb.x) + ", " + fmt(bb.y) + "]";
      roDot.textContent = fmt(d);
      roCos.textContent = fmt(cos);
      roMag.textContent = fmt(ma) + " , " + fmt(mb);
      roAng.textContent = fmt(ang, 1) + "°";

      roDot.className = "v " + (d > 0.005 ? "pos" : d < -0.005 ? "neg" : "");
      roCos.className = "v " + (cos > 0.005 ? "pos" : cos < -0.005 ? "neg" : "");

      /* angle arc, sampled so no arc-flag arithmetic is needed */
      if (ma > 0.3 && mb > 0.3) {
        var t0 = Math.atan2(a.y, a.x), t1 = Math.atan2(bb.y, bb.x);
        var delta = t1 - t0;
        while (delta > Math.PI) delta -= 2 * Math.PI;
        while (delta < -Math.PI) delta += 2 * Math.PI;
        var pts = [];
        for (var k = 0; k <= 24; k++) {
          var t = t0 + delta * (k / 24);
          pts.push(sx(Math.cos(t) * 1.35) + "," + sy(Math.sin(t) * 1.35));
        }
        arc.setAttribute("points", pts.join(" "));
        arc.style.display = "";
      } else {
        arc.style.display = "none";
      }

      explain.textContent =
        Math.abs(cos) < 0.06 ? "Right now: perpendicular — no shared direction at all."
        : cos > 0.94 ? "Right now: pointing the same way."
        : cos < -0.94 ? "Right now: pointing exactly opposite."
        : cos > 0 ? "Right now: partly agreeing."
        : "Right now: partly disagreeing.";
    }

    /* ---- interaction ---- */
    var dragging = null;
    function pointAt(evt) {
      var r = plot.getBoundingClientRect();
      var scale = S / r.width;
      return {
        x: (evt.clientX - r.left) * scale,
        y: (evt.clientY - r.top) * scale
      };
    }
    plot.addEventListener("pointerdown", function (evt) {
      var p = pointAt(evt);
      var da = Math.hypot(p.x - sx(a.x), p.y - sy(a.y));
      var db = Math.hypot(p.x - sx(bb.x), p.y - sy(bb.y));
      if (Math.min(da, db) > 34) return;
      dragging = da <= db ? "a" : "b";
      plot.setPointerCapture(evt.pointerId);
      evt.preventDefault();
    });
    plot.addEventListener("pointermove", function (evt) {
      if (!dragging) return;
      var p = pointAt(evt);
      var v = snapVec({ x: (p.x - O) / U, y: (O - p.y) / U });
      if (dragging === "a") a = v; else bb = v;
      draw();
    });
    function endDrag() { dragging = null; }
    plot.addEventListener("pointerup", endDrag);
    plot.addEventListener("pointercancel", endDrag);

    [[va.grip, "a"], [vb.grip, "b"]].forEach(function (row) {
      row[0].addEventListener("keydown", function (evt) {
        var map = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.25], ArrowDown: [0, -0.25] };
        var d = map[evt.key];
        if (!d) return;
        evt.preventDefault();
        var t = row[1] === "a" ? a : bb;
        var v = snapVec({ x: t.x + d[0], y: t.y + d[1] });
        if (row[1] === "a") a = v; else bb = v;
        draw();
      });
    });

    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     2. step through the dot product one multiplication at a time
     ========================================================== */
  function dotSteps(mount) {
    var A = [1, 2, 3], B = [4, 5, 6];
    var step = -1, timer = null;

    var f = frame("One multiplication at a time", "the algorithm, slowly");
    var grid = el("div", "grid-steps");

    function row(label, values, cls) {
      var r = el("div", "srow");
      r.appendChild(el("span", "rlab", label));
      var cells = [];
      values.forEach(function (v, i) {
        if (i) r.appendChild(el("span", "op", cls === "prod" ? "+" : ""));
        var c = el("div", "cell", v == null ? "?" : String(v));
        if (v == null) c.classList.add("blank");
        r.appendChild(c);
        cells.push(c);
      });
      grid.appendChild(r);
      return cells;
    }

    var cellsA = row("a", A);
    var cellsB = row("b", B);
    var cellsP = row("aᵢ × bᵢ", [null, null, null], "prod");

    f.body.appendChild(grid);

    var total = el("div", "total-line");
    total.appendChild(el("span", "lbl", "running total"));
    var eq = el("span", "eq", "—");
    total.appendChild(eq);
    var sum = el("span", "sum", "0");
    total.appendChild(sum);
    f.body.appendChild(total);

    var ctrls = el("div", "ctrls");
    var stepBtn = el("button", "pill", "Step");
    var playBtn = el("button", "pill", "Play");
    var resetBtn = el("button", "pill", "Reset");
    [stepBtn, playBtn, resetBtn].forEach(function (x) { x.type = "button"; ctrls.appendChild(x); });
    f.body.appendChild(ctrls);

    foot(f.root, [
      "Three multiplications and two additions. That is the whole operation — and a modern GPU runs " +
      "trillions of them per second. ", b("Everything else in this field is scale and arrangement.")
    ]);

    function render() {
      [cellsA, cellsB].forEach(function (cells) {
        cells.forEach(function (c, i) {
          c.classList.toggle("live", i === step);
          c.classList.toggle("settled", i < step);
        });
      });
      cellsP.forEach(function (c, i) {
        var on = i <= step;
        c.textContent = on ? String(A[i] * B[i]) : "?";
        c.classList.toggle("blank", !on);
        c.classList.toggle("live", i === step);
        c.classList.toggle("settled", i < step);
      });

      var parts = [], acc = 0;
      for (var i = 0; i <= step && i < A.length; i++) {
        parts.push(A[i] + "×" + B[i]);
        acc += A[i] * B[i];
      }
      eq.textContent = parts.length ? parts.join(" + ") : "—";
      sum.textContent = String(acc);
      playBtn.classList.toggle("on", timer !== null);
      playBtn.textContent = timer !== null ? "Pause" : "Play";
    }

    function advance() {
      if (step >= A.length - 1) { stop(); return; }
      step++;
      render();
      if (step >= A.length - 1) stop();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } render(); }

    stepBtn.addEventListener("click", function () { stop(); advance(); });
    playBtn.addEventListener("click", function () {
      if (timer) { stop(); return; }
      if (step >= A.length - 1) step = -1;
      advance();
      timer = setInterval(advance, 950);
      render();
    });
    resetBtn.addEventListener("click", function () { stop(); step = -1; render(); });

    render();
    mount.appendChild(f.root);
  }

  /* A slider with its name and value above it. */
  function slider(name, from, to, value, onChange, step) {
    var row = el("div", "slider-row"), top = el("div", "top"), shown = el("span", "vl", signed(value));
    top.appendChild(el("span", "nm", name)); top.appendChild(shown);
    var input = document.createElement("input");
    input.type = "range"; input.min = String(from); input.max = String(to); input.step = String(step || 1); input.value = String(value);
    input.setAttribute("aria-label", name);
    input.addEventListener("input", function () { shown.textContent = signed(+input.value); onChange(+input.value); });
    row.appendChild(top); row.appendChild(input);
    return { root: row, set: function (n) { input.value = String(n); shown.textContent = signed(n); } };
  }

  /* ==========================================================
     3. Pythagoras: the tiles of two squares fill a third
     ========================================================== */
  function tilesLab(mount) {
    var f = frame("Why it is five", "nine tiles and sixteen tiles");
    var u = 26, ox = 118, oy = 212, moved = false;
    var plot = svg("svg", { viewBox: "0 0 330 330", role: "img", class: "tiles",
      "aria-label": "An arrow four across and three up. The nine tiles on its short side and the sixteen on the other fill a square five tiles wide along the arrow." });
    var ex = [0.8, 0.6], ey = [-0.6, 0.8], tiles = [];
    function at(x, y) { return "translate(" + (ox + x * u).toFixed(1) + "px, " + (oy - y * u).toFixed(1) + "px)"; }
    function add(kind, x, y) {
      var n = tiles.length, a = n % 5 + 0.5, c = Math.floor(n / 5) + 0.5;
      var r = svg("rect", { x: -u / 2 + 1, y: -u / 2 + 1, width: u - 2, height: u - 2, rx: 2, class: "tile-" + kind });
      r.style.transitionDelay = n * 45 + "ms";
      plot.appendChild(r);
      tiles.push({ node: r, home: at(x + 0.5, y + 0.5) + " rotate(0deg)",
        away: at(a * ex[0] + c * ey[0], a * ex[1] + c * ey[1]) + " rotate(-36.87deg)" });
    }
    var i, j;
    for (i = 0; i < 9; i++) add("a", 4 + i % 3, Math.floor(i / 3));
    for (j = 0; j < 16; j++) add("b", j % 4, -1 - Math.floor(j / 4));
    [["line", { x1: ox, y1: oy, x2: ox + 4 * u, y2: oy, class: "tri" }],
      ["line", { x1: ox + 4 * u, y1: oy, x2: ox + 4 * u, y2: oy - 3 * u, class: "tri" }],
      ["line", { x1: ox, y1: oy, x2: ox + 3.72 * u, y2: oy - 2.79 * u, class: "hyp" }],
      ["polygon", { points: [[4, 3], [3.5, 2.35], [3.26, 2.72]].map(function (q) { return (ox + q[0] * u) + "," + (oy - q[1] * u); }).join(" "), class: "hyp-head" }]
    ].forEach(function (d) { plot.appendChild(svg(d[0], d[1])); });
    var wrap = el("div", "tiles-wrap"), side = el("div", "readouts"), say = el("p", "map-say");
    var go = el("button", "pill", "Move the tiles");
    go.type = "button";
    go.addEventListener("click", function () { moved = !moved; draw(); });
    side.appendChild(say); side.appendChild(go);
    wrap.appendChild(plot); wrap.appendChild(side);
    f.body.appendChild(wrap);
    function draw() {
      tiles.forEach(function (t) { t.node.style.transform = moved ? t.away : t.home; });
      go.textContent = moved ? "Put them back" : "Move the tiles";
      say.textContent = moved
        ? "All twenty-five tiles fill one square, five wide. The arrow lies along its side, so the arrow is five long."
        : "The arrow goes four across and three up. The square on the short side has 9 tiles, and the other has 16.";
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     4. two arrows, both 1 long, and the shadow one throws on the other
     ========================================================== */
  function shadowLab(mount) {
    var f = frame("The shadow", "both arrows are 1 long");
    var W = 340, H = 210, O = W / 2, G = 178, R = 140, turn = 40;
    var lab = el("div", "veclab shadowlab");
    var plot = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img",
      "aria-label": "One arrow lies flat. The other turns, and its shadow on the first gets shorter, disappears, and falls on the other side." });
    plot.appendChild(svg("path", { d: "M " + (O - R) + " " + G + " A " + R + " " + R + " 0 0 1 " + (O + R) + " " + G, class: "g-arc" }));
    plot.appendChild(svg("line", { x1: 10, y1: G, x2: W - 10, y2: G, class: "g-axis" }));
    var light = svg("line", { class: "g-arc" }), cast = svg("line", { y1: G + 8, y2: G + 8, x1: O, class: "ln-c wide" });
    plot.appendChild(light); plot.appendChild(cast);
    plot.appendChild(svg("line", { x1: O, y1: G, x2: O + R - 9, y2: G, class: "ln-b" }));
    plot.appendChild(svg("polygon", { points: [[O + R, G], [O + R - 12, G - 6], [O + R - 12, G + 6]].join(" "), class: "fl-b" }));
    var line = svg("line", { x1: O, y1: G, class: "ln-a" }), head = svg("polygon", { class: "fl-a" });
    plot.appendChild(line); plot.appendChild(head);
    [["−1", O - R], ["0", O], ["1", O + R]].forEach(function (m) {
      var tx = svg("text", { x: m[1], y: H - 6, class: "g-name", "text-anchor": "middle" });
      tx.textContent = m[0];
      plot.appendChild(tx);
    });
    var side = el("div", "readouts"), ro = el("div", "ro hero-ro"), value = el("span", "v"), say = el("p", "map-say");
    ro.appendChild(el("span", "k", "length of the shadow")); ro.appendChild(value);
    var turner = slider("turn the arrow, in degrees", 0, 180, turn, function (n) { turn = n; draw(); });
    side.appendChild(ro); side.appendChild(turner.root); side.appendChild(say);
    lab.appendChild(plot); lab.appendChild(side);
    f.body.appendChild(lab);
    foot(f.root, ["A shadow cannot be longer than the arrow that throws it, so the number always stays between −1 and 1."]);
    function draw() {
      var r = turn * Math.PI / 180, c = Math.cos(r), d = Math.sin(r), x = O + R * c, y = G - R * d;
      line.setAttribute("x2", x - 9 * c); line.setAttribute("y2", y + 9 * d);
      head.setAttribute("points", [[x, y], [x - 12 * c - 6 * d, y + 12 * d - 6 * c], [x - 12 * c + 6 * d, y + 12 * d + 6 * c]].join(" "));
      light.setAttribute("x1", x); light.setAttribute("x2", x); light.setAttribute("y1", y); light.setAttribute("y2", G + 8);
      cast.setAttribute("x2", x);
      cast.style.display = Math.abs(c) < 0.004 ? "none" : "";
      value.textContent = fmt(c).replace("-", "−");
      say.textContent = turn === 0 ? "The same direction. The shadow is as long as the arrow."
        : turn < 90 ? "The shadow is shorter than the arrow, and on the same side."
        : turn === 90 ? "A perfect corner. The light falls straight down the arrow, and there is no shadow."
        : turn < 180 ? "The shadow falls on the other side, so the number is below zero."
        : "Exactly opposite.";
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     5. a picture is a grid of numbers, and a grid can be read as a list
     ========================================================== */
  function pixelsLab(mount) {
    var N = 6, on = "011110 000010 000100 001000 010000 010000".replace(/ /g, "").split("").map(Number);
    var f = frame("A picture is a list too", "click the squares");
    var wrap = el("div", "pixels"), grid = el("div", "px-grid"), out = el("p", "px-list"), side = el("div");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "A picture, six squares wide and six high");
    var cells = on.map(function (_, i) {
      var c = el("button", "px");
      c.type = "button";
      c.setAttribute("aria-label", "Row " + (Math.floor(i / N) + 1) + ", square " + (i % N + 1));
      c.addEventListener("click", function () { on[i] = 1 - on[i]; draw(); });
      grid.appendChild(c);
      return c;
    });
    side.appendChild(el("div", "ctrl-label", "the same picture, read row by row"));
    side.appendChild(out);
    side.appendChild(el("p", "map-say", "Thirty-six squares, so this vector has thirty-six dimensions. A photograph works the same way, with millions of squares and a number for how bright each one is."));
    wrap.appendChild(grid); wrap.appendChild(side);
    f.body.appendChild(wrap);
    function draw() {
      cells.forEach(function (c, i) { c.classList.toggle("on", !!on[i]); c.setAttribute("aria-pressed", on[i] ? "true" : "false"); });
      out.textContent = "[" + on.join(", ") + "]";
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     6. one neuron: a list goes in, a yes or a no comes out
     ========================================================== */
  function neuronLab(mount) {
    var FILMS = [["funny, a little scary", [3, 1]], ["not funny, very scary", [0, 3]], ["both", [4, 4]]];
    var x = [3, 1], w = [2, 1], bias = -5;
    var f = frame("Go to the cinema tonight?", "one neuron, with every number showing");
    var lab = el("div", "neuron"), left = el("div", "sliders"), right = el("div", "readouts");
    var inputs = ["how funny", "how scary"].map(function (name, i) {
      return slider(name, 0, 5, x[i], function (n) { x[i] = n; draw(); });
    });
    left.appendChild(el("div", "ctrl-label", "the film"));
    inputs.forEach(function (s) { left.appendChild(s.root); });
    left.appendChild(el("div", "ctrl-label", "the neuron"));
    ["weight for funny", "weight for scary"].forEach(function (name, i) {
      left.appendChild(slider(name, -3, 3, w[i], function (n) { w[i] = n; draw(); }).root);
    });
    left.appendChild(slider("bias", -10, 0, bias, function (n) { bias = n; draw(); }).root);
    var ros = ["funny", "scary", "add them", "add the bias", "the rule: below zero becomes 0"].map(function (name, i) {
      var r = el("div", "ro" + (i === 4 ? " hero-ro" : "")), v = el("span", "v");
      r.appendChild(el("span", "k", name)); r.appendChild(v); right.appendChild(r);
      return v;
    });
    var say = el("p", "map-say is-verdict");
    right.appendChild(say);
    lab.appendChild(left); lab.appendChild(right);
    f.body.appendChild(lab);
    var picks = el("div", "ctrls");
    FILMS.forEach(function (film) {
      var btn = el("button", "pill", film[0]);
      btn.type = "button";
      btn.addEventListener("click", function () { x = film[1].slice(); inputs.forEach(function (s, i) { s.set(x[i]); }); draw(); });
      picks.appendChild(btn);
    });
    f.body.appendChild(picks);
    foot(f.root, [b("Try this: "), "change the weights until this neuron belongs to somebody who loves scary films and does not care about funny ones."]);
    function draw() {
      var sum = dotOf(x, w), after = sum + bias, out = Math.max(0, after);
      ros[0].textContent = signed(x[0]) + " × " + signed(w[0]) + " = " + signed(x[0] * w[0]);
      ros[1].textContent = signed(x[1]) + " × " + signed(w[1]) + " = " + signed(x[1] * w[1]);
      ros[2].textContent = signed(sum);
      ros[3].textContent = signed(sum) + " − " + -bias + " = " + signed(after);
      ros[4].textContent = signed(out);
      say.textContent = out > 0 ? "Go and see it." : "Stay at home.";
      say.classList.toggle("is-yes", out > 0);
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     7. a search engine small enough to check by hand
     ========================================================== */
  function searchDemo(mount) {
    var ABOUT = ["bicycles", "repairing", "baking"];
    var PAGES = [
      { name: "Repairing punctures", v: [3, 4, 0] },
      { name: "A history of the bicycle", v: [10, 0, 0] },
      { name: "Mend your oven", v: [0, 3, 4] },
      { name: "Easy bread", v: [0, 0, 5] }
    ];
    var ASKED = [["fix a flat tyre", [4, 3, 0]], ["my loaf will not rise", [0, 1, 5]], ["the oven is broken", [0, 5, 3]]];
    var q = ASKED[0][1].slice(), fair = false;

    var f = frame("A search engine, by hand", "what each page is about, in three numbers");
    var grid = el("div", "searchgrid"), left = el("div");
    left.appendChild(el("div", "ctrl-label", "what the search is about"));
    var sliders = el("div", "sliders");
    var inputs = ABOUT.map(function (name, i) {
      var s = slider(name, 0, 5, q[i], function (n) { q[i] = n; draw(); });
      sliders.appendChild(s.root);
      return s;
    });
    left.appendChild(sliders);
    var asks = el("div", "ctrls");
    ASKED.forEach(function (a) {
      var btn = el("button", "pill", a[0]);
      btn.type = "button";
      btn.addEventListener("click", function () { q = a[1].slice(); inputs.forEach(function (s, i) { s.set(q[i]); }); draw(); });
      asks.appendChild(btn);
    });
    left.appendChild(asks);

    var right = el("div"), how = el("div", "ctrls is-top"), results = el("div", "results");
    results.setAttribute("aria-live", "polite");
    how.appendChild(el("span", "ctrl-label", "score each page by"));
    var ways = [["the dot product", false], ["cosine similarity", true]].map(function (w) {
      var btn = el("button", "pill", w[0]);
      btn.type = "button";
      btn.addEventListener("click", function () { fair = w[1]; draw(); });
      how.appendChild(btn);
      return btn;
    });
    right.appendChild(how); right.appendChild(results);
    grid.appendChild(left); grid.appendChild(right);
    f.body.appendChild(grid);
    foot(f.root, [b("Try this: "), "search for “fix a flat tyre” both ways. The long page about history wins one of them."]);

    function draw() {
      ways.forEach(function (btn, i) {
        btn.classList.toggle("on", fair === !!i);
        btn.setAttribute("aria-pressed", fair === !!i ? "true" : "false");
      });
      results.textContent = "";
      if (!lengthOf(q)) {
        results.appendChild(el("p", "map-say", "A search with three zeros is about nothing, so there is nothing to compare."));
        return;
      }
      var scored = PAGES.map(function (page) { return { page: page, s: fair ? fairScore(q, page.v) : dotOf(q, page.v) }; })
        .sort(function (m, n) { return n.s - m.s; });
      var most = scored[0].s || 1;
      scored.forEach(function (item, n) {
        var row = el("div", "result" + (n === 0 ? " top" : "")), col = el("div"), track = el("div", "track"), bar = el("i");
        col.appendChild(el("div", "nm", item.page.name + " " + list(item.page.v)));
        bar.style.width = Math.max(0, item.s / (fair ? 1 : most)) * 100 + "%";
        track.appendChild(bar); col.appendChild(track);
        row.appendChild(col);
        row.appendChild(el("div", "sc", fair ? fmt(item.s) : String(item.s)));
        results.appendChild(row);
      });
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     4. axis lab — name an axis, watch it disappear
     ========================================================== */
  function axisLab(mount) {
    var CW = 46, CH = 38, GAP = 6;          // one cell, and the space between cells
    var LEFT = 30, TOP = 26, SEP = 18;      // room for the axis labels; gap before results
    var STEP = 520, MOVE = 420;             // ms between rows arriving; ms for one to travel
    var still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var n = 2, d = 3;                       // the lesson's own table: [[1, 2, 3], [4, 5, 6]]
    var op = "x";                           // "x" shows the table; "all", 0 or 1 sums it
    var keep = false;
    var timers = [];
    var X = [], cells = [], res = [];

    var f = frame("Name an axis, watch it disappear", "a table with the numbers from 1 to 6");

    var scroller = el("div", "ax-wrap");
    var stage = el("div", "ax-stage");
    stage.setAttribute("role", "img");
    scroller.appendChild(stage);
    f.body.appendChild(scroller);

    var line = el("div", "ax-shape");
    line.setAttribute("aria-live", "polite");
    f.body.appendChild(line);

    /* ---- controls ---- */
    var ctrls = el("div", "ctrls");
    var opBtns = [];
    ctrls.appendChild(el("span", "ctrl-label", "call"));
    [["X", "x"], ["sum()", "all"], ["sum(axis=0)", 0], ["sum(axis=1)", 1]].forEach(function (row) {
      var btn = el("button", "pill", row[0]);
      btn.type = "button";
      btn.addEventListener("click", function () { op = row[1]; run(); });
      opBtns.push([btn, row[1]]);
      ctrls.appendChild(btn);
    });
    var keepBtn = el("button", "pill", "keepdims");
    keepBtn.type = "button";
    keepBtn.setAttribute("aria-pressed", "false");
    keepBtn.addEventListener("click", function () { keep = !keep; run(); });
    ctrls.appendChild(keepBtn);
    f.body.appendChild(ctrls);

    var size = el("div", "ctrls");
    function stepper(label, get, set, lo, hi) {
      size.appendChild(el("span", "ctrl-label", label));
      [["−", -1], ["+", 1]].forEach(function (row) {
        var btn = el("button", "pill", row[0]);
        btn.type = "button";
        btn.setAttribute("aria-label", (row[1] < 0 ? "fewer " : "more ") + label);
        btn.addEventListener("click", function () {
          var v = get() + row[1];
          if (v < lo || v > hi) return;
          set(v);
          build();
          run();
        });
        size.appendChild(btn);
      });
    }
    stepper("rows", function () { return n; }, function (v) { n = v; }, 1, 4);
    stepper("columns", function () { return d; }, function (v) { d = v; }, 1, 5);
    f.body.appendChild(size);

    foot(f.root, [b("Try this: "),
      "make it 3 × 2 — the same six numbers in a different shape — and say each result's shape " +
      "before you press. Start from the tuple, strike out the axis you name, and read what is left. " +
      "Then try 1 × 4 with axis=0: no number changes, and the shape still does."]);

    /* ---- geometry ---- */
    function cx(j) { return LEFT + j * (CW + GAP); }
    function cy(i) { return TOP + i * (CH + GAP); }
    function resX() { return cx(d) - GAP + SEP; }   // the column of row totals
    function resY() { return cy(n) - GAP + SEP; }   // the row of column totals

    function place(node, x, y) {
      node.style.left = x + "px";
      node.style.top = y + "px";
      node.style.width = CW + "px";
      node.style.height = CH + "px";
    }

    var lab0, lab1, ruleH, ruleV;

    function build() {
      clear();
      stage.textContent = "";
      X = []; cells = []; res = [];
      for (var i = 0; i < n; i++) {
        X.push([]);
        cells.push([]);
        for (var j = 0; j < d; j++) {
          X[i].push(i * d + j + 1);
          var ghost = el("div", "ax-ghost", String(X[i][j]));
          place(ghost, cx(j), cy(i));
          stage.appendChild(ghost);
          var c = el("div", "ax-cell", String(X[i][j]));
          place(c, cx(j), cy(i));
          stage.appendChild(c);
          cells[i].push(c);
        }
      }

      lab1 = el("div", "ax-lab", "axis 1 →");
      lab1.style.left = LEFT + "px";
      lab1.style.top = "4px";
      lab0 = el("div", "ax-lab ax-lab-v", "axis 0 →");
      lab0.style.left = "6px";
      lab0.style.top = TOP + "px";
      stage.appendChild(lab1);
      stage.appendChild(lab0);

      ruleH = el("div", "ax-rule");
      ruleH.style.left = LEFT + "px";
      ruleH.style.top = (resY() - SEP / 2) + "px";
      ruleH.style.width = (cx(d) - GAP - LEFT) + "px";
      ruleH.style.height = "1px";
      ruleV = el("div", "ax-rule");
      ruleV.style.left = (resX() - SEP / 2) + "px";
      ruleV.style.top = TOP + "px";
      ruleV.style.width = "1px";
      ruleV.style.height = (cy(n) - GAP - TOP) + "px";
      stage.appendChild(ruleH);
      stage.appendChild(ruleV);

      stage.style.width = (resX() + CW + 4) + "px";
      stage.style.height = (resY() + CH + 4) + "px";
    }

    function clear() {
      timers.forEach(clearTimeout);
      timers = [];
    }
    function later(ms, fn) {
      if (still) fn(); else timers.push(setTimeout(fn, ms));
    }

    /* ---- the shape line ---- */
    function tuple(dims) {
      var t = el("span", "tup");
      t.appendChild(document.createTextNode("("));
      dims.forEach(function (dim, k) {
        if (k) t.appendChild(document.createTextNode(", "));
        t.appendChild(el("span", dim.cls || null, String(dim.v)));
      });
      t.appendChild(document.createTextNode(dims.length === 1 ? ",)" : ")"));
      return t;
    }

    function shapeLine() {
      line.textContent = "";
      var named = op === "all" ? [0, 1] : op === "x" ? [] : [op];
      var before = [n, d].map(function (v, k) {
        return { v: v, cls: named.indexOf(k) > -1 ? "gone" : null };
      });
      line.appendChild(el("span", "k", "X.shape"));
      line.appendChild(tuple(before));
      if (op === "x") {
        line.appendChild(el("span", "hint", "pick a sum and watch which number goes"));
        return;
      }
      var after = [];
      [n, d].forEach(function (v, k) {
        if (named.indexOf(k) === -1) after.push({ v: v });
        else if (keep) after.push({ v: 1, cls: "kept" });
      });
      var call = "X.sum(" + (op === "all" ? "" : "axis=" + op) +
        (keep ? (op === "all" ? "" : ", ") + "keepdims=True" : "") + ")";
      line.appendChild(el("span", "arrow", "→"));
      line.appendChild(el("code", "k", call + ".shape"));
      var out = tuple(after);
      out.classList.add("res");
      line.appendChild(out);

      var words = op === "all"
        ? "No axis named, so all of them " + (keep ? "shrink to 1 instead of disappearing." : "disappear.")
        : "axis " + op + " named, so the " + (op === 0 ? n : d) + " " +
          (keep ? "shrinks to 1 instead of disappearing." : "disappears.");
      line.appendChild(el("span", "why", words));
      stage.setAttribute("aria-label", "A " + n + " by " + d + " table. " + call +
        " gives shape " + out.textContent + ".");
    }

    /* ---- the motion ---- */
    function run() {
      clear();
      opBtns.forEach(function (row) { row[0].classList.toggle("on", row[1] === op); });
      keepBtn.classList.toggle("on", keep);
      keepBtn.setAttribute("aria-pressed", keep ? "true" : "false");
      res.forEach(function (r) { r.remove(); });
      res = [];
      cells.forEach(function (row) {
        row.forEach(function (c) { c.style.transform = ""; c.classList.remove("gone"); });
      });
      lab0.classList.toggle("hot", op === 0 || op === "all");
      lab1.classList.toggle("hot", op === 1 || op === "all");
      ruleH.classList.toggle("on", op === 0 || op === "all");
      ruleV.classList.toggle("on", op === 1 || op === "all");
      shapeLine();
      if (op === "x") {
        stage.setAttribute("aria-label", "A " + n + " by " + d + " table holding 1 to " + (n * d) + ".");
        return;
      }

      /* One result cell per thing that survives; each source cell travels to
         its own result along the named axis, and the total climbs as it lands. */
      var targets;
      if (op === 0) targets = X[0].map(function (_, j) { return [cx(j), resY()]; });
      else if (op === 1) targets = X.map(function (_, i) { return [resX(), cy(i)]; });
      else targets = [[resX(), resY()]];
      var totals = targets.map(function () { return 0; });
      targets.forEach(function (t) {
        var r = el("div", "ax-res", "0");
        place(r, t[0], t[1]);
        stage.appendChild(r);
        res.push(r);
      });
      later(30, function () { res.forEach(function (r) { r.classList.add("on"); }); });

      /* The order things arrive in: down the rows for axis 0, across the
         columns for axis 1, and every cell in reading order for sum(). */
      var waves = [];
      if (op === 0) {
        for (var i = 0; i < n; i++) waves.push(X[i].map(function (_, j) { return [i, j, j]; }));
      } else if (op === 1) {
        for (var j = 0; j < d; j++) waves.push(X.map(function (_, i) { return [i, j, i]; }));
      } else {
        for (var a = 0; a < n; a++) for (var c = 0; c < d; c++) waves.push([[a, c, 0]]);
      }
      var gap = op === "all" ? STEP / 2.2 : STEP;
      waves.forEach(function (wave, w) {
        later(200 + w * gap, function () {
          wave.forEach(function (m) {
            var node = cells[m[0]][m[1]];
            var t = targets[m[2]];
            node.style.transform = "translate(" + (t[0] - cx(m[1])) + "px," + (t[1] - cy(m[0])) + "px)";
            node.classList.add("gone");
          });
        });
        later(200 + w * gap + MOVE, function () {
          wave.forEach(function (m) {
            totals[m[2]] += X[m[0]][m[1]];
            res[m[2]].textContent = String(totals[m[2]]);
          });
        });
      });
    }

    build();
    run();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     Shared by the two transformation labs. A matrix is kept as the list of
     its columns, because that is the reading lesson 1.4 teaches: column k is
     where arrow k lands.
     ========================================================== */
  var stillMotion = !!(window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* The matrix as rows of numbers, each column in its arrow's colour. */
  function matrixView() {
    var root = el("div", "mat");
    return {
      root: root,
      show: function (cols) {
        root.textContent = "";
        root.style.gridTemplateColumns = "repeat(" + cols.length + ", auto)";
        cols[0].forEach(function (_, r) {
          cols.forEach(function (c, k) {
            root.appendChild(el("span", "mc mc-" + k, tidy(c[r])));
          });
        });
      }
    };
  }
  function tidy(n) {
    var v = Math.round(n * 100) / 100;
    return String(Object.is(v, -0) ? 0 : v).replace("-", "−");
  }
  function vec(v) { return "[" + v.map(tidy).join(", ") + "]"; }

  /* Runs step(0..1), eased, and returns a function that stops it. */
  function glide(ms, step, done) {
    if (stillMotion) { step(1); if (done) done(); return function () {}; }
    var t0 = null, id = requestAnimationFrame(function tick(now) {
      if (t0 === null) t0 = now;
      var u = Math.min(1, (now - t0) / ms);
      step(u * u * (3 - 2 * u));
      if (u < 1) id = requestAnimationFrame(tick); else if (done) done();
    });
    return function () { cancelAnimationFrame(id); };
  }

  /* From one set of columns to another. "turn" swings each arrow round at a
     fixed length: sliding in a straight line would shrink the square halfway,
     and a rotation never does that. */
  function between(from, to, u, turn) {
    return to.map(function (b, k) {
      var a = from[k];
      if (!turn) return b.map(function (q, r) { return a[r] + (q - a[r]) * u; });
      var la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]);
      var ta = Math.atan2(a[1], a[0]), d = Math.atan2(b[1], b[0]) - ta;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d <= -Math.PI) d += 2 * Math.PI;
      var len = la + (lb - la) * u, th = ta + d * u;
      return [len * Math.cos(th), len * Math.sin(th)].concat(
        b.slice(2).map(function (q, r) { return a[r + 2] + (q - a[r + 2]) * u; }));
    });
  }

  function arrowHead(node, x0, y0, x1, y1, size) {
    var dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy);
    if (m < 2) { node.style.display = "none"; return; }
    node.style.display = "";
    var ux = dx / m, uy = dy / m, s = Math.min(size, m), w = s * 0.45;
    node.setAttribute("points", [
      [x1, y1],
      [x1 - s * ux - w * uy, y1 - s * uy + w * ux],
      [x1 - s * ux + w * uy, y1 - s * uy - w * ux]
    ].map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "));
  }

  function line(node, a, b) {
    node.setAttribute("x1", a[0].toFixed(1)); node.setAttribute("y1", a[1].toFixed(1));
    node.setAttribute("x2", b[0].toFixed(1)); node.setAttribute("y2", b[1].toFixed(1));
  }

  /* ==========================================================
     5. basis lab — drag the two arrows, and the grid follows
     ========================================================== */
  function basisLab(mount) {
    var S = 340, O = S / 2, U = 34, LIM = 4.5;
    var cols = [[1, 0], [0, 1]], v = [1, 1];
    var stop = function () {};

    var f = frame("Drag the two arrows", "the whole grid goes where they go");
    var lab = el("div", "veclab maplab");
    var plot = svg("svg", { viewBox: "0 0 " + S + " " + S, role: "group",
      "aria-label": "A grid, and the two basis arrows. Moving an arrow moves the grid with it." });

    for (var i = -5; i <= 5; i++) {
      plot.appendChild(svg("line", { x1: O + i * U, y1: 0, x2: O + i * U, y2: S, class: "g-line" }));
      plot.appendChild(svg("line", { x1: 0, y1: O + i * U, x2: S, y2: O + i * U, class: "g-line" }));
    }
    var moved = [];
    for (i = -9; i <= 9; i++) [0, 1].forEach(function (k) {
      var n = svg("line", { class: "g-moved" + (i ? "" : " g-moved-0") });
      moved.push([n, k, i]);
      plot.appendChild(n);
    });
    var square = svg("polygon", { class: "g-square" });
    plot.appendChild(square);
    var dot = svg("circle", { r: 5, class: "g-dot" });
    var dotTag = svg("text", { class: "g-dot-tag" });
    dotTag.textContent = "v";
    plot.appendChild(dot);
    plot.appendChild(dotTag);

    var arms = ["a", "b"].map(function (key, k) {
      var ln = svg("line", { class: "ln-" + key });
      var hd = svg("polygon", { class: "fl-" + key });
      var grip = svg("circle", { r: 13, class: "fl-" + key + " grip vec-handle", tabindex: "0",
        role: "button", "aria-label": (k ? "Second" : "First") + " basis arrow. Use the arrow keys to move it." });
      [ln, hd, grip].forEach(function (n) { plot.appendChild(n); });
      grip.addEventListener("keydown", function (evt) {
        var d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.25], ArrowDown: [0, -0.25] }[evt.key];
        if (!d) return;
        evt.preventDefault();
        stop();
        cols[k] = [snap(cols[k][0] + d[0]), snap(cols[k][1] + d[1])];
        mark(null);
        draw(true);
      });
      return { ln: ln, hd: hd, grip: grip };
    });

    /* ---- readouts ---- */
    var side = el("div", "readouts");
    var matBox = el("div", "ro ro-mat");
    matBox.appendChild(el("span", "k", "M"));
    var mat = matrixView();
    matBox.appendChild(mat.root);
    side.appendChild(matBox);
    function readout(key, cls) {
      var r = el("div", "ro");
      r.appendChild(el("span", "k", key));
      var n = el("span", "v" + (cls ? " " + cls : ""), "");
      r.appendChild(n);
      side.appendChild(r);
      return n;
    }
    var ro0 = readout("[1, 0] lands at", "mc-0"), ro1 = readout("[0, 1] lands at", "mc-1");
    var roV = readout("v [1, 1] lands at");
    var say = el("p", "map-say");
    say.setAttribute("aria-live", "polite");
    side.appendChild(say);
    lab.appendChild(plot);
    lab.appendChild(side);
    f.body.appendChild(lab);

    /* ---- presets ---- */
    var ctrls = el("div", "ctrls"), pills = [];
    ctrls.appendChild(el("span", "ctrl-label", "send them to"));
    [["start", [[1, 0], [0, 1]]], ["stretch", [[2, 0], [0, 3]]], ["lean", [[1, 0], [1, 1]]],
     ["quarter turn", [[0, 1], [-1, 0]], true], ["mirror", [[-1, 0], [0, 1]]],
     ["onto one line", [[2, 1], [-1, -0.5]]]].forEach(function (row) {
      var btn = el("button", "pill", row[0]);
      btn.type = "button";
      btn.addEventListener("click", function () {
        stop();
        var from = cols;
        mark(btn);
        stop = glide(900, function (u) { cols = between(from, row[1], u, row[2]); draw(u === 1); });
      });
      pills.push(btn);
      ctrls.appendChild(btn);
    });
    function mark(btn) { pills.forEach(function (p) { p.classList.toggle("on", p === btn); }); }
    f.body.appendChild(ctrls);

    foot(f.root, [b("Try this: "),
      "before you press anything, say where the corner v will land. Then press stretch, and check. " +
      "Now drag one arrow on top of the other: what happens to the grid, and could you undo it?"]);

    /* ---- drawing ---- */
    function snap(n) { return Math.max(-LIM, Math.min(LIM, Math.round(n * 4) / 4)); }
    function at(x, y) {
      return [O + (x * cols[0][0] + y * cols[1][0]) * U, O - (x * cols[0][1] + y * cols[1][1]) * U];
    }
    function draw(settled) {
      moved.forEach(function (m) {
        line(m[0], m[1] ? at(-20, m[2]) : at(m[2], -20), m[1] ? at(20, m[2]) : at(m[2], 20));
      });
      square.setAttribute("points", [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (q) {
        return at(q[0], q[1]).map(function (n) { return n.toFixed(1); }).join(",");
      }).join(" "));
      arms.forEach(function (arm, k) {
        var tip = [O + cols[k][0] * U, O - cols[k][1] * U];
        line(arm.ln, [O, O], tip);
        arrowHead(arm.hd, O, O, tip[0], tip[1], 13);
        arm.grip.setAttribute("cx", tip[0]);
        arm.grip.setAttribute("cy", tip[1]);
      });
      var p = at(v[0], v[1]);
      dot.setAttribute("cx", p[0]); dot.setAttribute("cy", p[1]);
      dotTag.setAttribute("x", p[0] + 9); dotTag.setAttribute("y", p[1] - 8);

      mat.show(cols);
      ro0.textContent = vec(cols[0]);
      ro1.textContent = vec(cols[1]);
      roV.textContent = vec([v[0] * cols[0][0] + v[1] * cols[1][0], v[0] * cols[0][1] + v[1] * cols[1][1]]);
      if (!settled) return;
      var area = cols[0][0] * cols[1][1] - cols[0][1] * cols[1][0];
      var text = Math.abs(area) < 1e-9
        ? "The two arrows lie on one line, so the whole grid has fallen onto it. The next lesson is about why nothing can undo that."
        : area < 0
          ? "The square has been turned over, like a page. Straight lines are still straight, and the origin has not moved."
          : "Straight lines stay straight and evenly spaced, and the origin has not moved.";
      if (say.textContent !== text) say.textContent = text;
    }

    /* ---- dragging ---- */
    var held = -1;
    function pointAt(evt) {
      var box = plot.getBoundingClientRect(), k = S / box.width;
      return [((evt.clientX - box.left) * k - O) / U, (O - (evt.clientY - box.top) * k) / U];
    }
    plot.addEventListener("pointerdown", function (evt) {
      var p = pointAt(evt), d = cols.map(function (c) { return Math.hypot(c[0] - p[0], c[1] - p[1]); });
      var k = d[1] <= d[0] ? 1 : 0;
      if (d[k] > 0.9) return;              // nowhere near an arrow tip: let the page scroll
      held = k;
      stop();
      mark(null);
      plot.setPointerCapture(evt.pointerId);
      evt.preventDefault();
    });
    plot.addEventListener("pointermove", function (evt) {
      if (held < 0) return;
      cols[held] = pointAt(evt).map(snap);
      draw(true);
    });
    ["pointerup", "pointercancel"].forEach(function (name) {
      plot.addEventListener(name, function () { held = -1; });
    });

    mark(pills[0]);
    draw(true);
    mount.appendChild(f.root);
  }

  /* ==========================================================
     6. space lab — the same reading, with room for a third number
     ========================================================== */
  function spaceLab(mount) {
    var W = 460, H = 380, CX = 195, CY = 262, U = 82;
    var yaw = -0.5, tilt = 0.4, swing = 0;   // the reader turns yaw; an animation only borrows swing
    var START = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    var cols = START, sheet = false, stop = function () {};

    var f = frame("The same thing in three dimensions", "drag the picture to walk around it");
    var lab = el("div", "veclab maplab spacelab");
    var plot = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img", tabindex: "0" });

    function add(tag, cls) { var n = svg(tag, { class: cls }); plot.appendChild(n); return n; }
    var ground = [], moved = [];
    for (var i = -3; i <= 3; i++) [0, 1].forEach(function (k) { ground.push([add("line", "g-line"), k, i]); });
    for (i = -2; i <= 2; i++) [0, 1].forEach(function (k) { moved.push([add("line", "g-moved"), k, i]); });
    var layer = svg("g", {});
    plot.appendChild(layer);
    /* Each face of the unit cube is one axis held at 0 or 1. */
    var faces = [];
    [0, 1, 2].forEach(function (axis) {
      [0, 1].forEach(function (side) {
        var o = [0, 1, 2].filter(function (q) { return q !== axis; });
        var corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (c) {
          var p = [0, 0, 0];
          p[axis] = side; p[o[0]] = c[0]; p[o[1]] = c[1];
          return p;
        });
        faces.push({ node: svg("polygon", { class: "g-face" }), at: corners, base: axis === 2 && side === 0 });
      });
    });
    var arms = ["a", "b", "c"].map(function (key) {
      return { ln: svg("line", { class: "ln-" + key }), hd: svg("polygon", { class: "fl-" + key }) };
    });

    /* ---- readouts ---- */
    var side = el("div", "readouts");
    var matBox = el("div", "ro ro-mat");
    var matKey = el("span", "k", "");
    matBox.appendChild(matKey);
    var mat = matrixView();
    matBox.appendChild(mat.root);
    side.appendChild(matBox);
    var say = el("p", "map-say");
    say.setAttribute("aria-live", "polite");
    side.appendChild(say);
    lab.appendChild(plot);
    lab.appendChild(side);
    f.body.appendChild(lab);

    var ctrls = el("div", "ctrls"), pills = [];
    ctrls.appendChild(el("span", "ctrl-label", "send them to"));
    [
      ["start", START, "Three arrows, three columns. The cube is every point you can reach with between 0 and 1 of each arrow."],
      ["stretch", [[1.5, 0, 0], [0, 1, 0], [0, 0, 2]], "Two arrows grew, one stayed as it was, and the cube became a box."],
      ["turn", [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], "The third arrow stayed where it was. It is the axle everything else turned around.", true],
      ["lean", [[1, 0, 0], [0, 1, 0], [1, 0, 1]], "The floor did not move. Everything above it slid sideways, more the higher it was."],
      ["flatten", [[1, 0, 0], [0, 1, 0], [1, 1, 0]], "The third arrow landed on the floor, so the cube did too. All the height is gone, and no matrix can bring it back: many points landed on the same one."],
      ["a (3, 2)", [[1.5, 0, 1], [0, 1.5, 0.5], [0, 0, 0]], "Two columns, so two numbers go in. Three rows, so three come out: a flat sheet, standing in space.", false, true]
    ].forEach(function (row) {
      var btn = el("button", "pill", row[0]);
      btn.type = "button";
      btn.addEventListener("click", function () {
        stop();
        var from = cols;
        pills.forEach(function (p) { p.classList.toggle("on", p === btn); });
        sheet = !!row[4];
        say.textContent = row[2];
        /* A small swing of the camera while things move: depth is hard to see in a still picture. */
        stop = glide(1200, function (u) {
          cols = between(from, row[1], u, row[3]);
          swing = 0.35 * Math.sin(Math.PI * u);
          draw();
        });
      });
      pills.push(btn);
      ctrls.appendChild(btn);
    });
    f.body.appendChild(ctrls);

    foot(f.root, [b("Try this: "),
      "press flatten, then drag until you are looking along the floor. The cube has no thickness " +
      "from any side. Then press a (3, 2), and find the angle where the sheet turns into a line."]);

    /* ---- drawing ---- */
    function apply(p) {
      return [0, 1, 2].map(function (r) { return p[0] * cols[0][r] + p[1] * cols[1][r] + p[2] * cols[2][r]; });
    }
    /* World to screen: z up, and right-handed, so a quarter turn goes the same way it does in the
       flat lab. The third number is depth: larger is nearer. */
    function eye(p) {
      var cy = Math.cos(yaw + swing), sy = Math.sin(yaw + swing), ct = Math.cos(tilt), st = Math.sin(tilt);
      var x = p[0] * cy - p[1] * sy, y = p[0] * sy + p[1] * cy;
      return [CX + x * U, CY - (y * st + p[2] * ct) * U, p[2] * st - y * ct];
    }
    function floorLine(k, i, reach) { return k ? [[-reach, i, 0], [reach, i, 0]] : [[i, -reach, 0], [i, reach, 0]]; }

    function draw() {
      ground.forEach(function (g) { var q = floorLine(g[1], g[2], 3).map(eye); line(g[0], q[0], q[1]); });
      moved.forEach(function (g) {
        var q = floorLine(g[1], g[2], 2).map(function (p) { return eye(apply(p)); });
        line(g[0], q[0], q[1]);
      });

      var items = [];
      faces.forEach(function (face) {
        if (sheet && !face.base) return;
        var q = face.at.map(function (p) { return eye(apply(p)); });
        face.node.setAttribute("points", q.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
        items.push([q.reduce(function (t, p) { return t + p[2]; }, 0) / 4, [face.node]]);
      });
      var o = eye([0, 0, 0]);
      arms.forEach(function (arm, k) {
        if (sheet && k === 2) return;
        var tip = eye(cols[k]);
        line(arm.ln, o, tip);
        arrowHead(arm.hd, o[0], o[1], tip[0], tip[1], 14);
        items.push([(o[2] + tip[2]) / 2 + 0.02, [arm.ln, arm.hd]]);
      });
      /* Far to near. The faces are see-through, so this only settles which tint is on top. */
      items.sort(function (p, q) { return p[0] - q[0]; });
      layer.textContent = "";
      items.forEach(function (it) { it[1].forEach(function (n) { layer.appendChild(n); }); });

      var shown = sheet ? cols.slice(0, 2) : cols;
      mat.show(shown);
      matKey.textContent = "M  (3, " + shown.length + ")";
      plot.setAttribute("aria-label", "A cube in space, moved by a matrix whose columns are " +
        shown.map(vec).join(", ") + ". Drag, or use the arrow keys, to look from another side.");
    }

    /* ---- looking around ---- */
    var grab = null;
    function look(dy, dt) {
      yaw += dy;
      tilt = Math.max(0, Math.min(1.45, tilt + dt));
      draw();
    }
    plot.addEventListener("pointerdown", function (evt) {
      grab = [evt.clientX, evt.clientY];
      plot.setPointerCapture(evt.pointerId);
    });
    plot.addEventListener("pointermove", function (evt) {
      if (!grab) return;
      look((evt.clientX - grab[0]) * 0.01, (evt.clientY - grab[1]) * 0.008);
      grab = [evt.clientX, evt.clientY];
    });
    ["pointerup", "pointercancel"].forEach(function (name) {
      plot.addEventListener(name, function () { grab = null; });
    });
    plot.addEventListener("keydown", function (evt) {
      var d = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[evt.key];
      if (!d) return;
      evt.preventDefault();
      look(d[0], d[1]);
    });

    pills[0].classList.add("on");
    say.textContent = "Three arrows, three columns. The cube is every point you can reach with between 0 and 1 of each arrow.";
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     lesson 1.0: six points, and a line that should follow them
     ========================================================== */
  var PLANT = [[0, 4], [2, 6], [3, 10], [5, 12], [6, 13], [8, 21]];
  var MID = 4, AVERAGE = 11;                     /* the average week, and the average height */
  function lineErrors(m, c) { return PLANT.map(function (p) { return m * p[0] + c - p[1]; }); }
  function lineLoss(m, c) {
    return lineErrors(m, c).reduce(function (sum, e) { return sum + e * e; }, 0) / PLANT.length;
  }
  function short(n, places) { return signed(Number(n.toFixed(places || 2)) || 0); }
  function plus(n) { return (n < 0 ? " − " : " + ") + short(Math.abs(n)); }
  function lineName(m, c) {
    if (!m) return "y = " + short(c);
    return "y = " + (m === 1 ? "" : m === -1 ? "−" : short(m)) + "x" + (Number(c.toFixed(2)) ? plus(c) : "");
  }

  /* The grid with the six points on it. Across is the week, and up is the height in centimetres. */
  function plantPlot(label, handles) {
    var W = 356, H = 322, OX = 34, OY = 282, UX = 35, UY = 10.6, LEFT = 0, RIGHT = 8.5, TOP = 24;
    var root = svg("svg", { viewBox: "0 0 " + W + " " + H, role: handles ? "group" : "img", "aria-label": label });
    function px(x) { return OX + x * UX; }
    function py(y) { return OY - y * UY; }
    function write(x, y, text, anchor) {
      var t = svg("text", { x: x, y: y, class: "g-name", "text-anchor": anchor || "middle" });
      t.textContent = text;
      root.appendChild(t);
    }
    for (var x = 0; x <= 8; x++) {
      root.appendChild(svg("line", { x1: px(x), y1: py(TOP), x2: px(x), y2: OY, class: x ? "g-line" : "g-axis" }));
      if (x % 2 === 0) write(px(x), OY + 17, String(x));
    }
    for (var y = 0; y <= TOP; y += 4) {
      root.appendChild(svg("line", { x1: OX, y1: py(y), x2: px(RIGHT), y2: py(y), class: y ? "g-line" : "g-axis" }));
      if (y) write(OX - 7, py(y) + 4, String(y), "end");
    }
    write(px(RIGHT), OY + 34, "week", "end");
    write(4, 12, "height in cm", "start");
    var under = svg("g", {}), lines = svg("g", {}), dots = svg("g", {});
    [under, lines, dots].forEach(function (g) { root.appendChild(g); });
    PLANT.forEach(function (p) { dots.appendChild(svg("circle", { cx: px(p[0]), cy: py(p[1]), r: 5, class: "pt" })); });
    return {
      root: root, under: under, px: px, py: py, W: W, top: TOP,
      toX: function (at) { return (at - OX) / UX; }, toY: function (at) { return (OY - at) / UY; },
      line: function (cls) { var n = svg("line", { class: cls }); lines.appendChild(n); return n; },
      /* Only the part of the line that is inside the picture. */
      put: function (node, m, c) {
        var from = LEFT, to = RIGHT;
        if (m) {
          var ends = [-c / m, (TOP - c) / m].sort(function (p, q) { return p - q; });
          from = Math.max(from, ends[0]); to = Math.min(to, ends[1]);
        } else if (c < 0 || c > TOP) { to = from; }
        node.style.display = to > from ? "" : "none";
        if (to <= from) return;
        node.setAttribute("x1", px(from)); node.setAttribute("y1", py(m * from + c));
        node.setAttribute("x2", px(to)); node.setAttribute("y2", py(m * to + c));
      }
    };
  }
  function twoColumns(f, plot, side) {
    var lab = el("div", "veclab linelab");
    lab.appendChild(plot); lab.appendChild(side);
    f.body.appendChild(lab);
  }
  function sayIn(side) {
    var say = el("p", "map-say");
    say.setAttribute("aria-live", "polite");
    side.appendChild(say);
    return say;
  }
  function cellsIn(body, count) {
    var tr = el("tr"), cells = [];
    for (var i = 0; i < count; i++) { cells.push(el("td", i ? "num" : null)); tr.appendChild(cells[i]); }
    body.appendChild(tr);
    return cells;
  }
  function tableIn(side, heads) {
    var table = el("table", "scores"), head = el("tr"), thead = el("thead"), body = el("tbody");
    heads.forEach(function (h) { head.appendChild(el("th", null, h)); });
    thead.appendChild(head); table.appendChild(thead); table.appendChild(body);
    side.appendChild(table);
    return body;
  }

  /* ---- which of two lines would you choose? ---- */
  var guessed = 0;
  function lineGuess(mount) {
    var f = frame("Which line would you choose?", "there is no need to work anything out");
    var plot = plantPlot("Six points, and two lines. Line A goes exactly through three of the points. Line B touches none of them.");
    [["a", "A", 1, 7], ["b", "B", 2, 3]].forEach(function (o) {
      plot.put(plot.line("ln-" + o[0]), o[2], o[3]);
      var t = svg("text", { x: plot.px(8.5) + 5, y: plot.py(o[2] * 8.5 + o[3]) + 5, class: "fl-" + o[0] + " vtag" });
      t.textContent = o[1];
      plot.root.appendChild(t);
    });
    var side = el("div", "readouts");
    side.appendChild(el("p", "map-say", "Line A goes exactly through three of the six points. Line B touches none of them. Which one describes this plant better?"));
    var row = el("div", "ctrls is-top"), say = el("p", "map-say");
    say.setAttribute("aria-live", "polite");
    var pills = ["Line A", "Line B"].map(function (name, n) { return pillIn(row, name, function () { guessed = n + 1; draw(); }); });
    side.appendChild(row); side.appendChild(say);
    twoColumns(f, plot.root, side);
    function draw() {
      pills.forEach(function (p, n) { p.classList.toggle("on", guessed === n + 1); p.setAttribute("aria-pressed", guessed === n + 1 ? "true" : "false"); });
      say.textContent = guessed ? "You chose line " + "AB".charAt(guessed - 1) + ". Remember why. Part 2 gives each line a number, and then you can check." : "";
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- a line you can move and turn, with or without its errors ---- */
  function lineLab(mount, scored) {
    var m = 0.5, mid = 8, wished = m;             /* the slope asked for, when there is room for it */
    var f = frame(scored ? "How wrong is your line?" : "Put the line where you think it belongs", "drag the middle to move it, and the end to turn it");
    var plot = plantPlot(scored ? "Six points, a line you can move, and the square of every error."
      : "Six points and a line you can move. A dashed line shows what it says for week 4.", true);
    var line = plot.line("ln-a"), marks = [], guide = null;
    if (scored) {
      PLANT.forEach(function () {
        var sq = svg("rect", { class: "err-square" }), bar = svg("line", { class: "err-bar" });
        plot.under.appendChild(sq); plot.under.appendChild(bar);
        marks.push([sq, bar]);
      });
    } else {
      guide = svg("polyline", { class: "g-arc" });
      plot.under.appendChild(guide);
    }
    var mover = gripOn(plot.root, "a", "The middle of the line. Use the up and down keys to move the line.");
    var turner = gripOn(plot.root, "b", "The end of the line. Use the up and down keys to turn the line.");

    var side = el("div", "readouts"), roLine = readoutIn(side, "your line"), cells, total, roLoss, roPlain;
    if (scored) {
      var body = tableIn(side, ["week", "error", "squared"]);
      cells = PLANT.map(function () { return cellsIn(body, 3); });
      total = cellsIn(body, 3);
      total[0].textContent = "total";
      roLoss = readoutIn(side, "loss: total ÷ 6", true);
      var row = el("div", "ctrls");
      [["Line A", 1, 11], ["Line B", 2, 11], ["Flat at 11", 0, 11]].forEach(function (o) {
        pillIn(row, o[0], function () { m = wished = o[1]; mid = o[2]; draw(); });
      });
      f.body.appendChild(row);
      foot(f.root, [b("Try this: "), "before you press Line B, get the loss below 3 by hand. Then press “Flat at 11”, and compare the total of its errors with its loss."]);
    } else {
      var roM = readoutIn(side, "slope, m"), roB = readoutIn(side, "height at zero, b");
      roPlain = readoutIn(side, "what it says for week 4", true);
      foot(f.root, [b("Try this: "), "turn the line, and watch the height at zero. It changes too, because the line turns around its middle and not around week 0."]);
    }
    [roLine, scored ? roLoss : roPlain].forEach(function (ro) { ro.setAttribute("aria-live", "polite"); });
    if (scored) twoColumnsFirst(f, plot.root, side); else twoColumns(f, plot.root, side);

    function draw() {
      var c = mid - MID * m;
      plot.put(line, m, c);
      placeGrip(mover, plot.px(MID), plot.py(mid));
      placeGrip(turner, plot.px(7), plot.py(7 * m + c));
      roLine.textContent = lineName(m, c);
      if (!scored) {
        guide.setAttribute("points", [[plot.px(MID), plot.py(0)], [plot.px(MID), plot.py(mid)], [plot.px(0), plot.py(mid)]].map(function (q) { return q.join(","); }).join(" "));
        roM.textContent = short(m); roB.textContent = short(c);
        roPlain.textContent = short(m) + " × 4" + plus(c) + " = " + short(mid);
        return;
      }
      var errors = lineErrors(m, c);
      errors.forEach(function (e, i) {
        var p = PLANT[i], x = plot.px(p[0]), ends = [plot.py(p[1]), plot.py(p[1] + e)].sort(function (q, r) { return q - r; });
        var size = ends[1] - ends[0], left = x + size > plot.W - 4;
        var sq = marks[i][0], bar = marks[i][1];
        sq.setAttribute("x", left ? x - size : x); sq.setAttribute("y", ends[0]);
        sq.setAttribute("width", size); sq.setAttribute("height", size);
        bar.setAttribute("x1", x); bar.setAttribute("x2", x); bar.setAttribute("y1", ends[0]); bar.setAttribute("y2", ends[1]);
        cells[i][0].textContent = String(p[0]); cells[i][1].textContent = short(e); cells[i][2].textContent = short(e * e, 4);
      });
      total[1].textContent = short(errors.reduce(function (s, e) { return s + e; }, 0));
      total[2].textContent = short(errors.reduce(function (s, e) { return s + e * e; }, 0), 4);
      roLoss.textContent = short(lineLoss(m, c));
    }
    function within(n, lo, hi, to) { return Math.max(lo, Math.min(hi, Math.round(n * to) / to)); }
    /* The end that turns the line has to stay in the picture. */
    function fits(n) { return within(n, Math.ceil(-mid / 3 * 4) / 4, Math.floor((plot.top - mid) / 3 * 4) / 4, 4); }
    function turnTo(n) { m = wished = fits(n); draw(); }
    function moveTo(n) { mid = within(n, 0, 22, 2); m = fits(wished); draw(); }
    dragOn(plot.root, mover, plot.W, function (x, y) { moveTo(plot.toY(y)); }, function (dx, dy) { moveTo(mid + (dy || dx) / 2); });
    dragOn(plot.root, turner, plot.W, function (x, y) { turnTo((plot.toY(y) - mid) / 3); }, function (dx, dy) { turnTo(m + (dy || dx) / 4); });
    draw();
    mount.appendChild(f.root);
  }
  /* The same two columns, above the buttons that are already in the body. */
  function twoColumnsFirst(f, plot, side) {
    twoColumns(f, plot, side);
    f.body.insertBefore(f.body.lastChild, f.body.firstChild);
  }

  /* ---- the height stays, and the slope is searched ---- */
  function lineSearch(mount) {
    var c = 3, step = 1, m = 0, tried = {};
    var f = frame("Search for the slope", "the height at zero stays where it is");
    var plot = plantPlot("Six points, and a line that turns around its height at week 0."), line = plot.line("ln-a");
    var pin = svg("circle", { r: 5, class: "pin" });
    plot.root.appendChild(pin);

    /* The second picture: one dot for every slope that was tried, as high as its loss. */
    var CW = 340, CH = 170, CX = 40, CY = 134, CAP = 110;
    var chart = svg("svg", { viewBox: "0 0 " + CW + " " + CH, role: "img", "aria-label": "The loss of every slope tried so far." });
    function cx(s) { return CX + (s + 1) * 47; }
    function cy(loss) { return CY - loss * 1.12; }
    [0, 50, 100].forEach(function (v) {
      chart.appendChild(svg("line", { x1: CX, y1: cy(v), x2: CW - 10, y2: cy(v), class: v ? "g-line" : "g-axis" }));
      var t = svg("text", { x: CX - 7, y: cy(v) + 4, class: "g-name", "text-anchor": "end" });
      t.textContent = String(v);
      chart.appendChild(t);
    });
    for (var s = -1; s <= 5; s++) {
      var t = svg("text", { x: cx(s), y: CY + 17, class: "g-name", "text-anchor": "middle" });
      t.textContent = signed(s);
      chart.appendChild(t);
    }
    [[CX - 34, 10, "loss", "start"], [CW - 10, CH - 3, "slope", "end"]].forEach(function (o) {
      var n = svg("text", { x: o[0], y: o[1], class: "g-name", "text-anchor": o[3] });
      n.textContent = o[2];
      chart.appendChild(n);
    });
    var curve = svg("polyline", { class: "g-arc" }), dots = svg("g", {});
    chart.appendChild(curve); chart.appendChild(dots);

    var side = el("div", "readouts"), body = tableIn(side, ["", "slope", "loss"]);
    var rows = ["a step lower", "now", "a step higher"].map(function (name) { var r = cellsIn(body, 3); r[0].textContent = name; return r; });
    var say = sayIn(side);
    side.appendChild(chart);
    twoColumns(f, plot.root, side);

    var ctrls = el("div", "ctrls");
    var go = pillIn(ctrls, "Make the move", function () { var n = next(); if (n !== m) { m = n; draw(true); } });      /* when it has stopped, nothing happens */
    pillIn(ctrls, "Start again", function () { begin(); });
    f.body.appendChild(ctrls);
    function choice(label, values, now, act) {
      var row = el("div", "ctrls"), pills;
      row.appendChild(el("span", "ctrl-label", label));
      pills = values.map(function (v) { return pillIn(row, String(v), function () { act(v); mark(v); begin(); }); });
      function mark(v) { pills.forEach(function (p, i) { p.classList.toggle("on", values[i] === v); p.setAttribute("aria-pressed", values[i] === v ? "true" : "false"); }); }
      mark(now);
      f.body.appendChild(row);
    }
    choice("size of a step", [1, 0.5, 0.25], step, function (v) { step = v; });
    choice("height at zero", [3, 11], c, function (v) { c = v; });
    foot(f.root, [b("Try this: "), "before each move, read the three losses and say where it will go. When it has stopped, set the height at zero to 11 and search again."]);

    function three() { return [m - step, m, m + step]; }
    function next() {
      var best = m;
      three().forEach(function (o) { if (lineLoss(o, c) < lineLoss(best, c) - 1e-9) best = o; });
      return best;
    }
    function begin() { m = 0; tried = {}; draw(false); }
    function draw(moved) {
      plot.put(line, m, c);
      pin.setAttribute("cx", plot.px(0)); pin.setAttribute("cy", plot.py(c));
      var to = next(), stopped = to === m;
      three().forEach(function (o, i) {
        tried[o] = lineLoss(o, c);
        rows[i][1].textContent = short(o); rows[i][2].textContent = short(tried[o]);
        rows[i].forEach(function (cell) { cell.classList.toggle("best", o === to); });
      });
      dots.textContent = "";
      Object.keys(tried).forEach(function (k) {
        if (+k < -1 || +k > 5 || tried[k] > CAP) return;
        dots.appendChild(svg("circle", { cx: cx(+k), cy: cy(tried[k]), r: +k === m ? 6 : 4, class: +k === m ? "fl-a" : "pt" }));
      });
      var path = [];
      for (var q = -1; q <= 5.001; q += 0.05) if (lineLoss(q, c) <= CAP) path.push(cx(q).toFixed(1) + "," + cy(lineLoss(q, c)).toFixed(1));
      curve.setAttribute("points", stopped ? path.join(" ") : "");
      go.setAttribute("aria-disabled", stopped);
      say.textContent = (moved ? "The line is now " : "The line is ") + lineName(m, c) + ". " + (stopped
        ? "Neither side has a lower loss, so the search stops. The dashed curve is the loss of every slope, also the ones it never tried."
        : "The lowest of the three losses is " + short(tried[to]) + ", a step " + (to > m ? "higher." : "lower."));
    }
    draw(false);
    mount.appendChild(f.root);
  }

  /* ---- both numbers: a map with the loss of every line ---- */
  function lineMap(mount) {
    var middle = false, COLS = 5, ROWS = 13, CW = 56, CH = 21, OX = 42, OY = 40, at, path, turn, atStart;
    var f = frame("A map of the loss", "every square is one line");
    var W = OX + COLS * CW + 4, H = OY + ROWS * CH + 6;
    var map = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "group", class: "lossmap", tabindex: "0" });
    var across = svg("text", { x: OX, y: 12, class: "g-name" }), cells = [];
    map.appendChild(across);
    for (var col = 0; col < COLS; col++) {
      var t = svg("text", { x: OX + (col + 0.5) * CW, y: 31, class: "g-name", "text-anchor": "middle" });
      t.textContent = String(col);
      map.appendChild(t);
    }
    var names = [];
    for (var row = 0; row < ROWS; row++) {
      var n = svg("text", { x: OX - 8, y: OY + (row + 0.5) * CH + 4, class: "g-name", "text-anchor": "end" });
      map.appendChild(n); names.push(n);
      for (col = 0; col < COLS; col++) {
        var g = svg("g", { class: "cell" });
        var box = svg("rect", { x: OX + col * CW + 1, y: OY + row * CH + 1, width: CW - 2, height: CH - 2, rx: 3 });
        var text = svg("text", { x: OX + (col + 0.5) * CW, y: OY + (row + 0.5) * CH + 4, "text-anchor": "middle" });
        g.appendChild(box); g.appendChild(text); map.appendChild(g);
        cells.push({ node: g, box: box, text: text, col: col, row: row });
      }
    }
    var spot = svg("rect", { class: "here", width: CW - 2, height: CH - 2, rx: 3 });
    map.appendChild(spot);

    var side = el("div", "readouts"), roLine = readoutIn(side, "the line"), roLoss = readoutIn(side, "its loss", true), say = sayIn(side);
    var plot = plantPlot("The line of the square you are on."), line = plot.line("ln-a");
    side.appendChild(plot.root);
    twoColumns(f, map, side);
    var ctrls = el("div", "ctrls");
    var go = pillIn(ctrls, "Take a step", function () { move(); draw(); });
    pillIn(ctrls, "Back to the flat line", function () { begin(); });
    f.body.appendChild(ctrls);
    var row2 = el("div", "ctrls"), pills;
    row2.appendChild(el("span", "ctrl-label", "measure the line’s height at"));
    pills = [["week 0", false], ["week 4, the middle", true]].map(function (o) {
      return pillIn(row2, o[0], function () { middle = o[1]; begin(); });
    });
    f.body.appendChild(row2);
    foot(f.root, [b("Try this: "), "take steps until it stops, and look for a lower number on the map. Then measure the height at week 4, and do it again. You can also press any square to start there, or walk over the map with the arrow keys."]);

    function top() { return middle ? 17 : 11; }
    function height(row) { return top() - row; }
    function zero(m, h) { return middle ? h - MID * m : h; }          /* the height at week 0 */
    function lossAt(p) { return lineLoss(p.m, zero(p.m, p.h)); }
    /* They take turns: one step of the slope if it helps, then one step of the height if it helps. */
    function tries(key, from) { return [-1, 1].map(function (d) { var p = { m: from.m, h: from.h }; p[key] += d; return p; }); }
    function helps(key, from) {
      from = from || at;
      return tries(key, from).filter(function (p) { return lossAt(p) < lossAt(from) - 1e-9; }).sort(function (p, q) { return lossAt(p) - lossAt(q); })[0];
    }
    function told(p) { return lineName(p.m, zero(p.m, p.h)) + " with a loss of " + short(lossAt(p)); }
    function move() {
      var order = turn ? ["h", "m"] : ["m", "h"], to = helps(order[0]), key = order[0];
      if (!to) { to = helps(order[1]); key = order[1]; }
      if (!to) return;
      turn = key === "m";
      at = to; path.push(to);
    }
    function begin(p) { at = p || { m: 0, h: 11 }; path = [at]; turn = false; draw(); }
    function centre(p) { return [OX + (p.m + 0.5) * CW, OY + (top() - p.h + 0.5) * CH]; }
    function draw() {
      across.textContent = "slope across, height at week " + (middle ? MID : 0) + " down the side";
      var lows = cells.map(function (c) { return { m: c.col, h: height(c.row) }; }).filter(function (p) { return !helps("m", p) && !helps("h", p); });
      map.setAttribute("aria-label", "A table with the loss of every line. Across is the slope, from 0 to 4, and down the side is the height at week " + (middle ? MID : 0) +
        ". A single step cannot make these any lower: " + lows.map(told).join(", ") + ". Use the arrow keys to start from another square.");
      pills.forEach(function (p, i) { p.classList.toggle("on", middle === !!i); p.setAttribute("aria-pressed", middle === !!i ? "true" : "false"); });
      names.forEach(function (n, r) { n.textContent = signed(height(r)); });
      cells.forEach(function (c) {
        var loss = lossAt({ m: c.col, h: height(c.row) });
        c.text.textContent = short(loss);
        c.node.classList.toggle("was", path.some(function (p) { return p.m === c.col && p.h === height(c.row); }));
        c.box.style.fillOpacity = Math.max(0, 0.42 * (1 - Math.log(loss / 2) / Math.log(60))).toFixed(3);
      });
      var here = centre(at);
      spot.setAttribute("x", here[0] - CW / 2 + 1); spot.setAttribute("y", here[1] - CH / 2 + 1);
      var c = zero(at.m, at.h), loss = lossAt(at), stuck = !helps("m") && !helps("h");
      plot.put(line, at.m, c);
      roLine.textContent = lineName(at.m, c); roLoss.textContent = short(loss);
      go.setAttribute("aria-disabled", stuck);
      var around = tries("m", at).concat(tries("h", at)).map(function (p) { return short(lossAt(p)); });
      say.textContent = !stuck ? (path.length > 1 ? "Losses so far: " + path.map(function (p) { return short(lossAt(p)); }).join(", ") + "."
        : "You start from " + told(at) + ".")
        : "It stops. A step in slope gives " + around[0] + " or " + around[1] + ", and a step in height gives " + around[2] + " or " + around[3] + ". " +
          (loss > 2 ? "All four are worse, and still this is not the best line." : "This is the best line there is.");
    }
    cells.forEach(function (c) { c.node.addEventListener("click", function () { begin({ m: c.col, h: height(c.row) }); }); });
    map.addEventListener("keydown", function (evt) {
      var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[evt.key];
      if (!d) return;
      evt.preventDefault();
      begin({ m: Math.max(0, Math.min(COLS - 1, at.m + d[0])), h: Math.max(top() - ROWS + 1, Math.min(top(), at.h + d[1])) });
    });
    begin();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     1.2: distance, angle and projection
     ========================================================== */

  /* A sheet of squared paper from (x0, y0) to (x1, y1), with u pixels to a square. */
  function paper(label, x0, x1, y0, y1, u) {
    var PAD = 13, W = (x1 - x0) * u + 2 * PAD, H = (y1 - y0) * u + 2 * PAD, n;
    var root = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "group", "aria-label": label });
    var p = {
      root: root, W: W, H: H, u: u,
      x: function (x) { return PAD + (x - x0) * u; },
      y: function (y) { return PAD + (y1 - y) * u; },
      /* The nearest place on the paper where the lines cross. */
      snap: function (px, py) { return p.keep([(px - PAD) / u + x0, y1 - (py - PAD) / u]); },
      keep: function (v) { return [Math.max(x0, Math.min(x1, Math.round(v[0]))), Math.max(y0, Math.min(y1, Math.round(v[1])))]; },
      arrow: function (g, from, to) { pointArrow(g, p.x(from[0]), p.y(from[1]), p.x(to[0]), p.y(to[1])); },
      /* A name beside a place, on the side that points away from `from`. */
      tag: function (node, at, from) {
        var dx = at[0] - from[0], dy = at[1] - from[1], l = Math.hypot(dx, dy) || 1;
        node.setAttribute("text-anchor", "middle");
        node.setAttribute("x", Math.max(16, Math.min(W - 16, p.x(at[0]) + dx / l * 20)));
        node.setAttribute("y", Math.max(14, Math.min(H - 4, p.y(at[1]) - dy / l * 20 + 5)));
      },
      /* A dot that can be dragged, or moved with the arrow keys. */
      hold: function (cls, label, get, set) {
        var g = gripOn(root, cls, label + " Use the arrow keys to move it.");
        dragOn(root, g, W, function (px, py) { set(p.snap(px, py)); }, function (dx, dy) { var v = get(); set(p.keep([v[0] + dx, v[1] + dy])); });
        return g;
      },
      grip: function (g, v) { placeGrip(g, p.x(v[0]), p.y(v[1])); }
    };
    for (n = x0; n <= x1; n++) root.appendChild(svg("line", { x1: p.x(n), x2: p.x(n), y1: p.y(y0), y2: p.y(y1), class: n ? "g-line" : "g-axis" }));
    for (n = y0; n <= y1; n++) root.appendChild(svg("line", { x1: p.x(x0), x2: p.x(x1), y1: p.y(n), y2: p.y(n), class: n ? "g-line" : "g-axis" }));
    return p;
  }
  function minus(u, v) { return [u[0] - v[0], u[1] - v[1]]; }
  function degreesOf(c) { return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI; }
  function polyline(node, points) { node.setAttribute("points", points.map(function (q) { return q.map(function (n) { return n.toFixed(1); }).join(","); }).join(" ")); }
  function textOn(plot, x, y, text, anchor) {
    var t = svg("text", { x: x, y: y, class: "g-name", "text-anchor": anchor || "middle" });
    t.textContent = text;
    plot.appendChild(t);
    return t;
  }

  /* ---- a minus b is an arrow, and the distance is its length ---- */
  function gapLab(mount) {
    var start = [[2, 5], [7, 3]], a = start[0], bb = start[1], slid = 0, stop = null;
    var f = frame("The arrow between two points", "drag a and b");
    var p = paper("Two vectors a and b, and the arrow that goes from the tip of b to the tip of a.", -8, 8, -6, 6, 20);
    var legs = svg("polyline", { class: "g-arc" }), va, vb, gap;
    p.root.appendChild(legs);
    va = arrowOn(p.root, "a", "a"); vb = arrowOn(p.root, "b", "b"); gap = arrowOn(p.root, "c", "a − b");
    var ga = p.hold("a", "The tip of a.", function () { return a; }, function (v) { a = [Math.max(0, v[0]), Math.max(0, v[1])]; draw(); });
    var gb = p.hold("b", "The tip of b.", function () { return bb; }, function (v) { bb = [Math.max(0, v[0]), Math.max(0, v[1])]; draw(); });
    var side = el("div", "readouts"), roA = readoutIn(side, "a"), roB = readoutIn(side, "b"), roGap = readoutIn(side, "a − b");
    var roSum = readoutIn(side, "its squares, added"), roFar = readoutIn(side, "the distance", true), say = sayIn(side);
    twoColumns(f, p.root, side);
    var row = el("div", "ctrls"), slide = pillIn(row, "", function () {
      var from = slid, to = slid > 0.5 ? 0 : 1;
      if (stop) stop();
      slide.textContent = to ? "Put it back" : "Start it at the middle";
      stop = glide(500, function (u) { slid = from + (to - from) * u; draw(); });
    });
    slide.textContent = "Start it at the middle";
    pillIn(row, "Swap a and b", function () { var t = a; a = bb; bb = t; draw(); });
    pillIn(row, "Start again", function () { a = start[0]; bb = start[1]; draw(); });
    f.body.appendChild(row);
    foot(f.root, [b("Try this: "), "swap a and b, and look at what changes sign and what stays. Then find two points that are exactly 5 apart without being level or straight above each other."]);
    function draw() {
      var d = minus(a, bb), from = [bb[0] * (1 - slid), bb[1] * (1 - slid)], to = [from[0] + d[0], from[1] + d[1]], sq = d[0] * d[0] + d[1] * d[1];
      p.arrow(va, [0, 0], a); p.arrow(vb, [0, 0], bb); p.arrow(gap, from, to);
      p.tag(va.tag, a, [0, 0]); p.tag(vb.tag, bb, [0, 0]);
      gap.tag.style.display = sq ? "" : "none";
      gap.tag.setAttribute("text-anchor", "middle");
      gap.tag.setAttribute("x", Math.max(30, Math.min(p.W - 30, p.x((from[0] + to[0]) / 2) - 6))); gap.tag.setAttribute("y", p.y((from[1] + to[1]) / 2) - 12);
      polyline(legs, [[p.x(from[0]), p.y(from[1])], [p.x(to[0]), p.y(from[1])], [p.x(to[0]), p.y(to[1])]]);
      p.grip(ga, a); p.grip(gb, bb);
      roA.textContent = list(a); roB.textContent = list(bb); roGap.textContent = list(d);
      roSum.textContent = d[0] * d[0] + " + " + d[1] * d[1] + " = " + sq;
      roFar.textContent = "√" + sq + (Number.isInteger(Math.sqrt(sq)) ? " = " : " ≈ ") + tidy(Math.sqrt(sq));
      say.textContent = !sq ? "The same point twice. The difference is [0, 0], and the distance is 0."
        : "From b to a is " + steps(d[0], "right", "left") + " and " + steps(d[1], "up", "down") + ".";
    }
    function steps(n, more, less) { return n ? Math.abs(n) + (n > 0 ? " to the " + more : " to the " + less).replace("to the up", "up").replace("to the down", "down") : "0 " + (more === "up" ? "up" : "across"); }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- the angle on one side, and its cosine on the other ---- */
  function cosineLab(mount) {
    var turn = 30, R = 62, CX = 72, CY = 92, X0 = 174, X1 = 340, H = 190;
    var f = frame("An angle and its cosine", "turn the arrow");
    var plot = svg("svg", { viewBox: "0 0 352 " + H, role: "img", "aria-label": "On the left an arrow turns away from straight up. On the right a curve shows how high its tip is, for every angle from 0 to 180 degrees." });
    function cx(t) { return X0 + t / 180 * (X1 - X0); }
    function cy(t) { return CY - R * Math.cos(t * Math.PI / 180); }
    [[1, "1"], [0.5, "0.5"], [0, "0"], [-0.5, ""], [-1, "−1"]].forEach(function (q) {
      plot.appendChild(svg("line", { x1: X0, x2: X1, y1: CY - R * q[0], y2: CY - R * q[0], class: q[0] ? "g-line" : "g-axis" }));
      textOn(plot, X0 - 6, CY - R * q[0] + 4, q[1], "end");
    });
    [0, 45, 90, 135, 180].forEach(function (t) {
      plot.appendChild(svg("line", { x1: cx(t), x2: cx(t), y1: CY - R, y2: CY + R, class: t ? "g-line" : "g-axis" }));
      textOn(plot, cx(t), CY + R + 20, t + "°");
    });
    plot.appendChild(svg("circle", { cx: CX, cy: CY, r: R, class: "g-arc" }));
    var curve = svg("polyline", { class: "ln-c", fill: "none" }), pts = [], t;
    for (t = 0; t <= 180; t += 3) pts.push([cx(t), cy(t)]);
    polyline(curve, pts);
    plot.appendChild(curve);
    var level = svg("line", { class: "g-arc" }), up = arrowOn(plot, "b", "b"), arm = arrowOn(plot, "a", "a"), dot = svg("circle", { r: 6, class: "fl-a grip" });
    plot.insertBefore(level, curve);
    plot.appendChild(dot);
    pointArrow(up, CX, CY, CX, CY - R);
    up.tag.setAttribute("x", CX - 16); up.tag.setAttribute("y", CY - R + 12);
    var side = el("div", "readouts"), ro = readoutIn(side, "cos θ", true), more = readoutIn(side, "one degree more changes it by");
    side.appendChild(slider("the angle θ, in degrees", 0, 180, turn, function (n) { turn = n; draw(); }).root);
    var say = sayIn(side);
    twoColumns(f, plot, side);
    foot(f.root, [b("Try this: "), "find the angle whose cosine is 0.5. Then compare how much one degree changes the cosine near 0° and near 90°."]);
    function draw() {
      var r = turn * Math.PI / 180, c = Math.cos(r), x = CX + R * Math.sin(r), y = CY - R * c;
      pointArrow(arm, CX, CY, x, y);
      arm.tag.setAttribute("x", CX + (R + 15) * Math.sin(r) - 4); arm.tag.setAttribute("y", y + (turn < 20 ? -8 : turn > 160 ? 18 : 5));
      line(level, [x, y], [cx(turn), y]);
      dot.setAttribute("cx", cx(turn)); dot.setAttribute("cy", y);
      ro.textContent = fmt(c).replace("-", "−");
      more.textContent = turn === 180 ? "the end" : fmt(Math.cos(r + Math.PI / 180) - c, 4).replace("-", "−");
      say.textContent = turn === 0 ? "The same direction."
        : turn === 60 ? "Half of the highest cosine, and it is at 60°, not at 45°."
        : turn < 90 ? "Roughly the same way: the cosine is above zero."
        : turn === 90 ? "A right angle."
        : turn < 180 ? "More than a right angle: the cosine is below zero."
        : "Opposite directions.";
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- the same numbers with two meanings, and two answers ---- */
  function nearestLab(mount) {
    var a = [2, 1], places = false;
    var items = [[8, 4], [1, 3]], names = [["the long article", "the short article"], ["Harbour café", "Station café"]];
    var f = frame("Two ways to be nearest", "drag a");
    var p = paper("A point a that can be dragged, and two others that stay. A dashed line joins a to the one that is nearer.", 0, 9, 0, 6, 34);
    var near = svg("line", { class: "g-arc" });
    p.root.appendChild(near);
    var rays = items.map(function (v, i) { var g = arrowOn(p.root, i ? "c" : "b", i ? "c" : "b"); p.arrow(g, [0, 0], v); p.tag(g.tag, v, [0, 0]); return g; });
    var va = arrowOn(p.root, "a", "a"), ga = p.hold("a", "The tip of a.", function () { return a; }, function (v) { if (v[0] || v[1]) { a = v; draw(); } });
    var side = el("div", "readouts"), row = el("div", "ctrls is-top"), say;
    var pills = ["They are articles", "They are cafés"].map(function (t, i) { return pillIn(row, t, function () { places = !!i; draw(); }); });
    var body = tableIn(side, ["", "distance", "angle"]), cells = items.map(function () { return cellsIn(body, 3); });
    say = sayIn(side);
    f.body.appendChild(row);
    twoColumns(f, p.root, side);
    foot(f.root, [b("Try this: "), "drag a to a place where the distance and the angle choose the same one. Then look for the line where they start to disagree."]);
    function draw() {
      var far = items.map(function (v) { return lengthOf(minus(a, v)); }), turn = items.map(function (v) { return degreesOf(fairScore(a, v)); });
      var d = Math.abs(far[0] - far[1]) < 1e-9 ? -1 : far[0] < far[1] ? 0 : 1, t = Math.abs(turn[0] - turn[1]) < 1e-9 ? -1 : turn[0] < turn[1] ? 0 : 1;
      p.arrow(va, [0, 0], a); p.tag(va.tag, a, [0, 0]); p.grip(ga, a);
      near.style.display = d < 0 ? "none" : "";
      if (d >= 0) line(near, [p.x(a[0]), p.y(a[1])], [p.x(items[d][0]), p.y(items[d][1])]);
      pills.forEach(function (n, i) { n.classList.toggle("on", places === !!i); n.setAttribute("aria-pressed", String(places === !!i)); });
      items.forEach(function (v, i) {
        cells[i][0].textContent = (i ? "c, " : "b, ") + names[+places][i];
        cells[i][1].textContent = fmt(far[i]); cells[i][2].textContent = fmt(turn[i], 1) + "°";
        cells[i][1].classList.toggle("best", d === i); cells[i][2].classList.toggle("best", t === i);
      });
      var first = function (i) { return i < 0 ? "a draw" : names[+places][i]; };
      say.textContent = "By distance: " + first(d) + ". By angle: " + first(t) + ". " + (places
        ? "You are standing at a, so the distance is the one to trust."
        : "The places count words, and a longer text has more of every word. So the angle is the one to trust.");
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- the road: how far along b is the nearest point to a? ---- */
  function splitLab(mount) {
    var a = [3, 4], bb = [2, 1], c = 0.5, stop = null;
    var f = frame("The nearest point on the road", "drag the house a, or the arrow b that sets the road");
    var p = paper("A road through the middle, along the arrow b, and a house at a. A dot on the road can be moved, and a line joins it to the house.", -6, 8, -4, 6, 24);
    var road = svg("line", { class: "g-road" }), rest = arrowOn(p.root, "d", ""), corner = svg("polyline", { class: "g-corner" });
    p.root.insertBefore(road, rest.line); p.root.appendChild(corner);
    var part = svg("line", { class: "ln-b wide" }), vb = arrowOn(p.root, "b", "b"), va = arrowOn(p.root, "a", "a"), dot = svg("circle", { r: 6, class: "g-dot" });
    p.root.insertBefore(part, vb.line); p.root.appendChild(dot);
    var ga = p.hold("a", "The house, a.", function () { return a; }, function (v) { a = v; draw(); });
    var gb = p.hold("b", "The tip of b.", function () { return bb; }, function (v) { if (v[0] || v[1]) { bb = v; draw(); } });
    var side = el("div", "readouts"), roPart = readoutIn(side, "the dot: t × b"), roRest = readoutIn(side, "from the dot to a");
    var roLen = readoutIn(side, "how long that is", true), roDot = readoutIn(side, "its dot product with b");
    var knob = slider("t, how many times b", -3, 3, c, function (n) { if (stop) stop(); c = n; draw(); }, 0.1);
    side.appendChild(knob.root);
    var say = sayIn(side);
    twoColumns(f, p.root, side);
    var row = el("div", "ctrls");
    pillIn(row, "Go to the nearest point", function () {
      var from = c, to = best();
      if (stop) stop();
      stop = glide(600, function (u) { c = u === 1 ? to : from + (to - from) * u; knob.set(Math.round(c * 100) / 100); draw(); });
    });
    pillIn(row, "b = [2, 1]", function () { bb = [2, 1]; draw(); });
    pillIn(row, "b = [4, 2], twice as long", function () { bb = [4, 2]; draw(); });
    f.body.appendChild(row);
    foot(f.root, [b("Try this: "), "move the dot until the red arrow is as short as you can make it, and look at its dot product with b. Then make b twice as long, and find the same place again."]);
    function best() { return dotOf(a, bb) / dotOf(bb, bb); }
    function draw() {
      var at = [c * bb[0], c * bb[1]], left = minus(a, at), turned = dotOf(left, bb), l = lengthOf(bb), ux = bb[0] / l, uy = bb[1] / l;
      line(road, [p.x(-20 * ux), p.y(-20 * uy)], [p.x(20 * ux), p.y(20 * uy)]);
      line(part, [p.x(0), p.y(0)], [p.x(at[0]), p.y(at[1])]);
      p.arrow(vb, [0, 0], bb); p.arrow(va, [0, 0], a); p.arrow(rest, at, a);
      p.tag(vb.tag, [bb[0] + uy * 0.55, bb[1] - ux * 0.55], bb); p.tag(va.tag, a, [0, 0]);
      dot.setAttribute("cx", p.x(at[0])); dot.setAttribute("cy", p.y(at[1]));
      p.grip(ga, a); p.grip(gb, bb);
      var far = lengthOf(left), square = Math.abs(turned) < 1e-9 && far > 1e-9;
      corner.style.display = square && far > 0.6 ? "" : "none";
      if (square) {
        var vx = left[0] / far, vy = left[1] / far, k = 0.42;
        polyline(corner, [[at[0] - k * ux, at[1] - k * uy], [at[0] + k * (vx - ux), at[1] + k * (vy - uy)], [at[0] + k * vx, at[1] + k * vy]].map(function (q) { return [p.x(q[0]), p.y(q[1])]; }));
      }
      roPart.textContent = vec(at); roRest.textContent = vec(left); roLen.textContent = fmt(far); roDot.textContent = tidy(turned);
      say.textContent = far < 1e-9 ? "The house is on the road, so nothing is left over."
        : square ? "A right angle, and no other point on the road is nearer."
        : turned > 0 ? "Not the nearest yet. Go further along b." : "Too far along b. Come back a little.";
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     1.3: a table of numbers
     ========================================================== */
  var SALES = [[30, 12, 5], [28, 15, 0], [35, 9, 7], [31, 12, 4]];
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday"], GOODS = ["loaves", "rolls", "cakes"];

  /* A table made of boxes. `act` makes every box a button. */
  function boxes(rows, act) {
    var root = el("div", "boxes"), at = rows.map(function (row, i) {
      return row.map(function (v, j) {
        var n = el(act ? "button" : "span", "bx", typeof v === "number" ? signed(v) : v);
        if (act) { n.type = "button"; n.addEventListener("click", function () { act(i, j); }); }
        root.appendChild(n);
        return n;
      });
    });
    root.style.gridTemplateColumns = "repeat(" + rows[0].length + ", auto)";
    return { root: root, at: at, each: function (fn) { at.forEach(function (row, i) { row.forEach(function (n, j) { fn(n, i, j); }); }); } };
  }
  function shapeText(s) { return "(" + s.join(", ") + (s.length === 1 ? ",)" : ")"); }
  function pressed(pills, n) { pills.forEach(function (p, i) { p.classList.toggle("on", i === n); p.setAttribute("aria-pressed", String(i === n)); }); }

  /* ---- what an index picks out of a table ---- */
  function pickLab(mount) {
    var f = frame("Pick something out of the table", "press a line of code");
    var rows = SALES.map(function (r) { return r.slice(); }), grid = boxes(rows), named = el("div", "boxes-named");
    named.appendChild(el("span", "bn"));
    GOODS.forEach(function (g) { named.appendChild(el("span", "bn", g)); });
    grid.at.forEach(function (row, i) { named.appendChild(el("span", "bn is-row", DAYS[i])); row.forEach(function (n) { named.appendChild(n); }); });
    var side = el("div", "readouts"), roCode = readoutIn(side, "the code", true), roGives = readoutIn(side, "gives"), roShape = readoutIn(side, "its shape"), say = sayIn(side);
    var all = function () { return true; };
    var picks = [
      ["X[2]", function (i) { return i === 2; }, "[35, 9, 7]", [3], "One number picks a row, and the row arrives as a plain run of three numbers. Counting starts at 0, so this is Wednesday."],
      ["X[:, 1]", function (i, j) { return j === 1; }, "[12, 15, 9, 12]", [4], "The colon means “all of them”. So: every row, column 1. It also arrives as a plain run of numbers, and not standing up."],
      ["X[2, 0]", function (i, j) { return i === 2 && j === 0; }, "35", [], "A row and a column pick one number. It has no axis left, so its shape is empty."],
      ["X[0:2]", function (i) { return i < 2; }, "[[30, 12, 5], [28, 15, 0]]", [2, 3], "From row 0 up to row 2, and row 2 is not in it. A range keeps its axis, so the result is still a table."],
      ["X[2:3]", function (i) { return i === 2; }, "[[35, 9, 7]]", [1, 3], "The same numbers as X[2], and another shape: a table with one row."],
      ["X[:, 1:]", function (i, j) { return j > 0; }, "the last two columns", [4, 2], "Every row, and from column 1 to the end."],
      ["X", all, "the whole table", [4, 3], "Four rows, one for each day, and three columns, one for each product."]
    ], on = 6;
    var row = el("div", "ctrls is-top"), pills = picks.map(function (p, n) { var b = pillIn(row, p[0], function () { on = n; draw(); }); b.classList.add("is-code"); return b; });
    f.body.appendChild(row);
    twoColumns(f, named, side);
    foot(f.root, [b("Try this: "), "say the shape before you press. Then compare X[2] with X[2:3]."]);
    function draw() {
      var p = picks[on];
      pressed(pills, on);
      grid.each(function (n, i, j) { n.classList.toggle("on", p[1](i, j)); n.classList.toggle("off", !p[1](i, j)); });
      roCode.textContent = p[0]; roGives.textContent = p[2]; roShape.textContent = shapeText(p[3]); say.textContent = p[4];
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- two shapes, lined up from the right ---- */
  function broadcastLab(mount) {
    var f = frame("Will it stretch?", "choose what is added to the table"), size = 0, on = 0;
    var others = [
      ["[10, 20, 30]", [3], [[10, 20, 30]]], ["[10, 20]", [2], [[10, 20]]], ["[[10], [20]]", [2, 1], [[10], [20]]],
      ["[[10], [20], [30]]", [3, 1], [[10], [20], [30]]], ["10", [], [[10]]]
    ];
    var top = el("div", "ctrls is-top"), sizes, row = el("div", "ctrls is-top"), pills;
    top.appendChild(el("span", "ctrl-label", "the table"));
    sizes = [2, 3].map(function (n, i) { return pillIn(top, n + " × 3", function () { size = i; draw(); }); });
    row.appendChild(el("span", "ctrl-label", "plus"));
    pills = others.map(function (o, i) { var n = pillIn(row, o[0], function () { on = i; draw(); }); n.classList.add("is-code"); return n; });
    var lined = el("div", "lined"), work = el("div", "stretch-row"), say = el("p", "map-say");
    say.setAttribute("aria-live", "polite");
    [top, row, lined, work, say].forEach(function (n) { f.body.appendChild(n); });
    foot(f.root, [b("Try this: "), "on the 2 × 3 table, find the two that fail, and say why before you read it. Then take the 3 × 3 table, and compare the first and the fourth. Both run."]);
    function draw() {
      var n = size + 2, o = others[on], shape = [n, 3], small = o[1], i, j;
      pressed(sizes, size); pressed(pills, on);
      var full = [1, 1].map(function (one, k) { var at = k - (2 - small.length); return at < 0 ? null : small[at]; });
      var fits = full.map(function (v, k) { return v === null || v === 1 || v === shape[k]; }), ok = fits[0] && fits[1];
      lined.textContent = "";
      [["the table", shape], ["the other", full]].forEach(function (r) {
        lined.appendChild(el("span", "ln-name", r[0]));
        r[1].forEach(function (v, k) { lined.appendChild(el("span", "ln-num" + (fits[k] ? "" : " bad") + (v === null ? " missing" : ""), v === null ? "1" : String(v))); });
      });
      lined.appendChild(el("span", "ln-name", ""));
      full.forEach(function (v, k) {
        lined.appendChild(el("span", "ln-why" + (fits[k] ? "" : " bad"), !fits[k] ? "different, and neither is 1" : v === shape[k] ? "equal" : v === null ? "missing, so it counts as 1" : "1, so it stretches"));
      });
      work.textContent = "";
      var table = [], wide = [], sum = [];
      for (i = 0; i < n; i++) {
        table.push([]); wide.push([]); sum.push([]);
        for (j = 0; j < 3; j++) {
          var v = o[2][Math.min(i, o[2].length - 1)][Math.min(j, o[2][0].length - 1)];
          table[i].push(i * 3 + j + 1); wide[i].push(v); sum[i].push(i * 3 + j + 1 + v);
        }
      }
      var left = boxes(table), other = boxes(ok ? wide : o[2]), out;
      if (ok) other.each(function (b, r, c) { if (r >= o[2].length || c >= o[2][0].length) b.classList.add("copy"); });
      else other.each(function (b) { b.classList.add("bad"); });
      [left.root, el("span", "op", "+"), other.root].forEach(function (q) { work.appendChild(q); });
      if (ok) {
        out = boxes(sum);
        out.each(function (b) { b.classList.add("on"); });
        work.appendChild(el("span", "op", "=")); work.appendChild(out.root);
      }
      say.textContent = !ok ? "ValueError: operands could not be broadcast together with shapes " + shapeText(shape).replace(/ /g, "") + " " + shapeText(small).replace(/ /g, "")
        : on === 4 ? "One number is stretched over the whole table."
        : on === 0 ? "The run of three is used for every row, so the 10 goes to the first column." + (size ? " You may have wanted it in the first row, and nothing warns you." : "")
        : "One number for each row, standing up, and stretched across. So the 10 goes to the first row.";
      say.classList.toggle("is-error", !ok);
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- each entry of a matrix product is a row with a column ---- */
  function matmulLab(mount) {
    var f = frame("Rows with columns", "press an entry of the result");
    var P = [[4, 2], [1, 1], [3, 1]], seen = {}, at = [0, 0];
    var left = boxes(SALES), right = boxes(P), out = boxes(SALES.map(function () { return ["?", "?"]; }), function (i, j) { at = [i, j]; draw(); });
    out.each(function (n, i, j) { n.setAttribute("aria-label", "Entry " + i + ", " + j); });
    var work = el("div", "stretch-row");
    function named(box, name, shape) { var w = el("div", "box-of"); w.appendChild(box.root); w.appendChild(el("span", "ln-name", name + "  " + shape)); return w; }
    [named(left, "X", "(4, 3)"), el("span", "op", "@"), named(right, "P", "(3, 2)"), el("span", "op", "="), named(out, "X @ P", "(4, 2)")].forEach(function (n) { work.appendChild(n); });
    var ro = el("div", "ro hero-ro"), name = el("span", "k"), value = el("span", "v");
    ro.appendChild(name); ro.appendChild(value); ro.setAttribute("aria-live", "polite");
    var row = el("div", "ctrls");
    pillIn(row, "Next entry", function () { at = at[1] ? [(at[0] + 1) % 4, 0] : [at[0], 1]; draw(); });
    pillIn(row, "Show them all", function () { out.each(function (n, i, j) { seen[i + "," + j] = 1; }); draw(); });
    [work, ro, row].forEach(function (n) { f.body.appendChild(n); });
    foot(f.root, [b("Try this: "), "before you press an entry, say which row and which column it needs. Then read the sum as money: loaves times their price, rolls times theirs, and cakes times theirs."]);
    function entry(i, j) { return SALES[i].reduce(function (s, v, k) { return s + v * P[k][j]; }, 0); }
    function draw() {
      seen[at.join()] = 1;
      left.each(function (n, i) { n.classList.toggle("on", i === at[0]); });
      right.each(function (n, i, j) { n.classList.toggle("on-b", j === at[1]); });
      out.each(function (n, i, j) { n.textContent = seen[i + "," + j] ? String(entry(i, j)) : "?"; n.classList.toggle("on", i === at[0] && j === at[1]); });
      name.textContent = "entry [" + at.join(", ") + "], row " + at[0] + " with column " + at[1];
      value.textContent = SALES[at[0]].map(function (v, k) { return v + " × " + P[k][at[1]]; }).join(" + ") + " = " + entry(at[0], at[1]);
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- every row minus every row ---- */
  function pairsLab(mount) {
    var R = [[1, 5], [5, 2], [6, 6]], at = [0, 1], far = false;
    var f = frame("Every pair at once", "press one of the nine");
    var p = paper("Three points, one for each row of the table, and an arrow from one of them to another.", 0, 7, 0, 7, 40);
    var gap = arrowOn(p.root, "c", "");
    R.forEach(function (v, i) {
      p.root.appendChild(svg("circle", { cx: p.x(v[0]), cy: p.y(v[1]), r: 6, class: "g-dot" }));
      textOn(p.root, p.x(v[0]), p.y(v[1]) + (i === 1 ? 24 : -14), "row " + i);
    });
    var side = el("div", "readouts"), grid = boxes(R.map(function () { return R.map(function () { return ""; }); }), function (i, j) { at = [i, j]; draw(); });
    grid.root.classList.add("is-wide");
    var row = el("div", "ctrls is-top"), pills = ["differences", "distances"].map(function (t, i) { return pillIn(row, t, function () { far = !!i; draw(); }); });
    side.appendChild(row); side.appendChild(grid.root);
    var roShape = readoutIn(side, "shape of all nine"), ro = readoutIn(side, "", true), say = sayIn(side);
    twoColumns(f, p.root, side);
    foot(f.root, [b("Try this: "), "press [0, 1] and then [1, 0]. Then press the three on the diagonal, from the top left to the bottom right."]);
    function draw() {
      var i = at[0], j = at[1], d = minus(R[i], R[j]);
      pressed(pills, far ? 1 : 0);
      grid.each(function (n, r, c) {
        var v = minus(R[r], R[c]);
        n.textContent = far ? fmt(lengthOf(v)) : list(v);
        n.classList.toggle("on", r === i && c === j);
        n.setAttribute("aria-label", "Entry " + r + ", " + c + ": " + n.textContent);
      });
      p.arrow(gap, R[j], R[i]);
      ro.previousSibling.textContent = "entry [" + i + ", " + j + "]";
      roShape.textContent = far ? "(3, 3)" : "(3, 3, 2)";
      ro.textContent = far ? fmt(lengthOf(d)) : list(d);
      say.textContent = i === j ? "A row minus itself. Nothing is left. These three are the diagonal, and it is all zeros."
        : "Row " + i + " minus row " + j + ": " + list(R[i]) + " − " + list(R[j]) + " = " + list(d) + ". The arrow goes from row " + j + " to row " + i + "." + (far ? " Its length is √" + dotOf(d, d) + "." : "");
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     1.4: a matrix moves space
     ========================================================== */
  function mapBy(M, v) { return [M[0][0] * v[0] + M[1][0] * v[1], M[0][1] * v[0] + M[1][1] * v[1]]; }   // M is two columns

  /* ---- so much of one column, and so much of the other ---- */
  function columnsLab(mount) {
    var C = [[3, 1], [1, 2]], v = [1, 2];
    var f = frame("So much of each column", "change the two numbers of v");
    var p = paper("The two columns of a matrix, laid one after the other, and the arrow to where they end.", -4, 10, -4, 9, 25);
    var path = ["a", "b"].map(function (k) { return arrowOn(p.root, k, ""); }), total = arrowOn(p.root, "c", "");
    var side = el("div", "readouts"), box = el("div", "ro ro-mat"), mat = matrixView();
    box.appendChild(el("span", "k", "M")); box.appendChild(mat.root); side.appendChild(box);
    mat.show(C);
    var sliders = [0, 1].map(function (k) {
      var s = slider(k ? "second number: how much of column [1, 2]" : "first number: how much of column [3, 1]", -1, 2, v[k], function (n) { v[k] = n; draw(); });
      side.appendChild(s.root);
      return s;
    });
    var roA = readoutIn(side, ""), roB = readoutIn(side, ""), roT = readoutIn(side, "M @ v", true);
    twoColumns(f, p.root, side);
    var row = el("div", "ctrls");
    [["v = [1, 0]", [1, 0]], ["v = [0, 1]", [0, 1]], ["v = [1, 2]", [1, 2]]].forEach(function (q) {
      pillIn(row, q[0], function () { v = q[1].slice(); sliders.forEach(function (s, k) { s.set(v[k]); }); draw(); });
    });
    f.body.appendChild(row);
    foot(f.root, [b("Try this: "), "make the green arrow end at [5, 0]. Then set v to [1, 0], and look for the result in M."]);
    function draw() {
      var one = [v[0] * C[0][0] || 0, v[0] * C[0][1] || 0], two = [v[1] * C[1][0] || 0, v[1] * C[1][1] || 0], sum = [one[0] + two[0], one[1] + two[1]];
      p.arrow(path[0], [0, 0], one); p.arrow(path[1], one, sum); p.arrow(total, [0, 0], sum);
      roA.previousSibling.textContent = signed(v[0]) + " × [3, 1]"; roA.textContent = list(one);
      roB.previousSibling.textContent = signed(v[1]) + " × [1, 2]"; roB.textContent = list(two);
      roT.textContent = list(sum);
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- is adding first the same as adding after? ---- */
  function straightLab(mount) {
    var kinds = [
      ["swap the two", function (v) { return [v[1], v[0]]; }, "It is a mirror along the line through [1, 1] and [2, 2], and it passes everywhere."],
      ["double the first", function (v) { return [2 * v[0], v[1]]; }, "A stretch. It passes everywhere."],
      ["add [1, 2]", function (v) { return [v[0] + 1, v[1] + 2]; }, "On the right the [1, 2] was added twice, once for each arrow. On the left, only once. So it fails everywhere."],
      ["drop the minus", function (v) { return [Math.abs(v[0]), Math.abs(v[1])]; }, ""]
    ], on = 0, a = [2, 1], c = [-1, 2];
    var f = frame("Add first, or add after?", "drag a and b");
    var p = paper("Two vectors a and b, and two answers: one from adding them first, and one from adding them after.", -8, 8, -8, 8, 21);
    var one = arrowOn(p.root, "a", "a"), two = arrowOn(p.root, "b", "b"), after = arrowOn(p.root, "d", ""), before = arrowOn(p.root, "c", "");
    after.line.classList.add("under");
    var gripA = p.hold("a", "Vector a.", function () { return a; }, function (v) { a = tight(v); draw(); });
    var gripB = p.hold("b", "Vector b.", function () { return c; }, function (v) { c = tight(v); draw(); });
    var side = el("div", "readouts"), row = el("div", "ctrls is-top");
    var pills = kinds.map(function (k, i) { return pillIn(row, k[0], function () { on = i; draw(); }); });
    f.body.appendChild(row);
    var roF = readoutIn(side, "f(a + b), the green arrow"), roG = readoutIn(side, "f(a) + f(b), the red arrow"), roS = readoutIn(side, "so", true), say = sayIn(side);
    twoColumns(f, p.root, side);
    foot(f.root, [b("Try this: "), "take “drop the minus”, and find an a and a b where both answers agree. Then find a pair where they do not. Which of the two tells you more?"]);
    function tight(v) { return v.map(function (n) { return Math.max(-2, Math.min(2, n)); }); }
    function draw() {
      var fn = kinds[on][1], left = fn([a[0] + c[0], a[1] + c[1]]), fa = fn(a), fb = fn(c), right = [fa[0] + fb[0], fa[1] + fb[1]];
      var same = left[0] === right[0] && left[1] === right[1];
      pressed(pills, on);
      p.arrow(one, [0, 0], a); p.arrow(two, [0, 0], c); p.grip(gripA, a); p.grip(gripB, c);
      p.tag(one.tag, a, [0, 0]); p.tag(two.tag, c, [0, 0]);
      p.arrow(after, [0, 0], right); p.arrow(before, [0, 0], left);
      roF.textContent = "f(" + list([a[0] + c[0], a[1] + c[1]]) + ") = " + list(left);
      roG.textContent = list(fa) + " + " + list(fb) + " = " + list(right);
      roS.textContent = same ? "the same" : "not the same";
      say.textContent = kinds[on][2] || (same ? "The same for this pair. That does not prove that it always is." : "One pair is enough: this function is not linear.");
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- cosine and sine are the two places of a point on a circle ---- */
  function circleLab(mount) {
    var turn = 30, R = 120, C = 160;
    var f = frame("Walk around the circle", "choose how far to turn");
    var plot = svg("svg", { viewBox: "0 0 320 320", role: "img", "aria-label": "A circle with radius 1. An arrow starts at one, zero and turns to the left." });
    [[16, C, 304, C], [C, 16, C, 304]].forEach(function (q) { plot.appendChild(svg("line", { x1: q[0], y1: q[1], x2: q[2], y2: q[3], class: "g-axis" })); });
    plot.appendChild(svg("circle", { cx: C, cy: C, r: R, class: "g-arc" }));
    textOn(plot, C + R + 6, C + 18, "1"); textOn(plot, C - R - 8, C + 18, "−1"); textOn(plot, C + 12, C - R - 6, "1"); textOn(plot, C + 14, C + R + 16, "−1");
    var across = svg("line", { class: "ln-b" }), up = svg("line", { class: "ln-c" }), arc = svg("path", { class: "ln-a thin", fill: "none" });
    [across, up, arc].forEach(function (n) { plot.appendChild(n); });
    var arm = arrowOn(plot, "a", "");
    var side = el("div", "readouts"), roX = readoutIn(side, "across: cos θ"), roY = readoutIn(side, "up: sin θ"), roP = readoutIn(side, "[1, 0] is now at", true);
    var s = slider("the angle θ, in degrees", 0, 360, turn, function (n) { turn = n; draw(); });
    side.appendChild(s.root);
    var say = sayIn(side);
    twoColumns(f, plot, side);
    var row = el("div", "ctrls");
    [0, 45, 90, 180, 270].forEach(function (t) { pillIn(row, t + "°", function () { turn = t; s.set(t); draw(); }); });
    f.body.appendChild(row);
    foot(f.root, [b("Try this: "), "before you press 180°, say both numbers. Then find the two angles where cosine and sine are equal."]);
    function draw() {
      var r = turn * Math.PI / 180, x = Math.cos(r), y = Math.sin(r), px = C + R * x, py = C - R * y, small = 30;
      pointArrow(arm, C, C, px, py);
      line(across, [C, C], [px, C]); line(up, [px, C], [px, py]);
      arc.setAttribute("d", turn === 360 ? "M " + (C + small) + " " + C + " a " + small + " " + small + " 0 1 0 -" + 2 * small + " 0 a " + small + " " + small + " 0 1 0 " + 2 * small + " 0"
        : "M " + (C + small) + " " + C + " A " + small + " " + small + " 0 " + (turn > 180 ? 1 : 0) + " 0 " + (C + small * x).toFixed(1) + " " + (C - small * y).toFixed(1));
      roX.textContent = fmt(x).replace("-", "−"); roY.textContent = fmt(y).replace("-", "−");
      roP.textContent = "[" + fmt(x).replace("-", "−") + ", " + fmt(y).replace("-", "−") + "]";
      say.textContent = turn === 0 || turn === 360 ? "Where it started." : turn === 90 ? "Straight up." : turn === 180 ? "Straight to the left." : turn === 270 ? "Straight down."
        : turn < 90 ? "Both are above zero." : turn < 180 ? "Left of the middle, so the cosine is below zero." : turn < 270 ? "Left and below: both are below zero." : "Below the middle, so the sine is below zero.";
    }
    draw();
    mount.appendChild(f.root);
  }

  /* ---- two moves, in one order and in the other ---- */
  function orderLab(mount) {
    var moves = [["quarter turn", [[0, 1], [-1, 0]]], ["mirror left and right", [[-1, 0], [0, 1]]], ["lean", [[1, 0], [1, 1]]], ["stretch across", [[2, 0], [0, 1]]]];
    var FLAG = [[0, 0], [0, 1.6], [0.8, 1.6], [0.8, 1.25], [0.35, 1.25], [0.35, 0.95], [0.65, 0.95], [0.65, 0.6], [0.35, 0.6], [0.35, 0]];
    var pick = [0, 1];
    var f = frame("One after another", "choose two moves, and swap them");
    var rows = [0, 1].map(function (k) {
      var row = el("div", "ctrls is-top");
      row.appendChild(el("span", "ctrl-label", k ? "then" : "first"));
      var pills = moves.map(function (m, i) { return pillIn(row, m[0], function () { pick[k] = i; draw(); }); });
      f.body.appendChild(row);
      return pills;
    });
    var strip = el("div", "veclab strip"), panes = ["the start", "", ""].map(function (name) {
      var box = el("div", "pane"), p = paper("The letter F, after the moves so far.", -4, 5, -2, 3, 24);
      var shape = svg("polygon", { class: "g-square" }), one = arrowOn(p.root, "a", ""), two = arrowOn(p.root, "b", ""), title = el("span", "ln-name", name), at = el("span", "pane-at");
      p.root.insertBefore(shape, one.line);
      box.appendChild(title); box.appendChild(p.root); box.appendChild(at); strip.appendChild(box);
      return { p: p, shape: shape, one: one, two: two, title: title, at: at };
    });
    f.body.appendChild(strip);
    var say = el("p", "map-say");
    say.setAttribute("aria-live", "polite");
    f.body.appendChild(say);
    var ctrls = el("div", "ctrls");
    pillIn(ctrls, "Swap the order", function () { pick.reverse(); draw(); });
    f.body.appendChild(ctrls);
    foot(f.root, [b("Try this: "), "look at where the two arrows end, and swap the order. Then find two moves where the order makes no difference."]);
    function ends(first, second) { return [[1, 0], [0, 1]].map(function (e) { return mapBy(second, mapBy(first, e)); }); }
    function draw() {
      rows.forEach(function (pills, k) { pressed(pills, pick[k]); });
      var A = moves[pick[0]][1], B = moves[pick[1]][1];
      panes.forEach(function (q, n) {
        var go = function (v) { return n === 0 ? v : n === 1 ? mapBy(A, v) : mapBy(B, mapBy(A, v)); }, e = [go([1, 0]), go([0, 1])];
        polyline(q.shape, FLAG.map(function (v) { var w = go(v); return [q.p.x(w[0]), q.p.y(w[1])]; }));
        q.p.arrow(q.one, [0, 0], e[0]); q.p.arrow(q.two, [0, 0], e[1]);
        q.at.textContent = list(e[0].map(zero)) + "  " + list(e[1].map(zero));
        if (n) q.title.textContent = (n === 1 ? "after the " : "then the ") + moves[pick[n - 1]][0].replace("mirror left and right", "mirror").replace("stretch across", "stretch");
      });
      say.textContent = String(ends(A, B)) === String(ends(B, A)) ? "For these two, the other order ends at the same place." : "In the other order, these two end somewhere else.";
    }
    function zero(n) { return n || 0; }
    draw();
    mount.appendChild(f.root);
  }

  /* ==========================================================
     practice: questions answered on the page

       <ol class="practice">
         <li data-answer="0.6, 0.8">                    one number or several
           <p>The question.</p>
           <p data-if="3, 4">What to say to this wrong answer.</p>
           <details><summary>Working</summary>...</details>
         <li data-choices="Yes|No" data-answer="2">     or the number of the right choice

     Right answers stay until the page is closed, and nothing is scored: only the tests
     say that an exercise passes.
     ========================================================== */
  function numbersIn(text) {
    return (text.replace(/[−–]/g, "-").match(/-?\d*\.?\d+(?:\s*\/\s*\d+)?/g) || []).map(function (n) {
      var parts = n.split("/");
      return parts.length > 1 ? parts[0] / parts[1] : +n;
    });
  }
  function sameNumbers(given, wanted) {
    return given.length === wanted.length && given.every(function (n, i) { return Math.abs(n - wanted[i]) < 0.0061; });
  }
  var answered = {};           /* the right answers given so far, by question */
  function practice(listEl) {
    var items = [].slice.call(listEl.children), done = 0;
    var tally = el("p", "practice-tally");
    listEl.parentNode.insertBefore(tally, listEl);
    function count() { tally.textContent = done === items.length ? "Practice: all " + done + " done" : "Practice: " + done + " of " + items.length + " done"; }
    items.forEach(function (li, n) {
      var wanted = numbersIn(li.getAttribute("data-answer")), choices = li.getAttribute("data-choices");
      var hints = [].slice.call(li.querySelectorAll("[data-if]")).map(function (h) {
        h.remove();
        return { when: numbersIn(h.getAttribute("data-if")), say: h };
      });
      var form = el("form", "practice-try"), reply = el("div", "practice-reply");
      reply.setAttribute("role", "status");
      function judge(given) {
        var right = sameNumbers(given, wanted), hint = hints.filter(function (h) { return sameNumbers(given, h.when); })[0];
        reply.textContent = "";
        reply.classList.toggle("is-right", right);
        reply.appendChild(right ? el("p", null, "Right.") : hint ? hint.say
          : el("p", null, given.length !== wanted.length && !choices ? "The answer has " + (wanted.length === 1 ? "one number" : wanted.length + " numbers") + " in it."
            : "Not yet. Try it once more on paper, or open the working."));
        if (right && !li.classList.contains("is-done")) {
          li.classList.add("is-done"); done++; count();
          answered[key] = choices ? given[0] : box.value;
        }
        return right;
      }
      if (choices) {
        choices.split("|").forEach(function (text, c) {
          var btn = pillIn(form, text, function () {
            [].slice.call(form.children).forEach(function (o) { o.classList.toggle("on", o === btn); });
            judge([c + 1]);
          });
        });
      } else {
        var box = el("input"), go = el("button", "pill", "Check");
        box.type = "text"; box.autocomplete = "off"; box.spellcheck = false;
        box.setAttribute("aria-label", "Your answer to question " + (n + 1));
        box.placeholder = wanted.length === 1 ? "your answer" : new Array(wanted.length + 1).join("?").split("").join(", ");
        form.appendChild(box); form.appendChild(go);
        form.addEventListener("submit", function (evt) { evt.preventDefault(); if (box.value.trim()) judge(numbersIn(box.value)); });
      }
      form.addEventListener("submit", function (evt) { evt.preventDefault(); });
      var key = li.textContent, again = answered[key];
      if (again) {
        if (choices) form.children[again - 1].click(); else { box.value = again; judge(numbersIn(again)); }
      }
      var working = li.querySelector("details");
      li.insertBefore(form, working); li.insertBefore(reply, working);
    });
    count();
  }

  /* ========================================================== */
  var BUILDERS = {
    lineguess: lineGuess,
    lineplace: function (mount) { lineLab(mount, false); },
    lineloss: function (mount) { lineLab(mount, true); },
    linesearch: lineSearch,
    linemap: lineMap,
    gap: gapLab,
    cosine: cosineLab,
    nearest: nearestLab,
    split: splitLab,
    pick: pickLab,
    broadcast: broadcastLab,
    matmul: matmulLab,
    pairs: pairsLab,
    columns: columnsLab,
    straight: straightLab,
    circle: circleLab,
    order: orderLab,
    rank: rankLab,
    mix: mixLab,
    vectorlab: vectorLab,
    dotsteps: dotSteps,
    tiles: tilesLab,
    shadow: shadowLab,
    pixels: pixelsLab,
    neuron: neuronLab,
    search: searchDemo,
    axislab: axisLab,
    basislab: basisLab,
    spacelab: spaceLab
  };

  return {
    mount: function (scope) {
      scope.querySelectorAll("[data-widget]").forEach(function (node) {
        var build = BUILDERS[node.getAttribute("data-widget")];
        if (!build || node.dataset.mounted) return;
        node.dataset.mounted = "1";
        try { build(node); } catch (e) { node.remove(); }
      });
      scope.querySelectorAll("ol.practice").forEach(function (node) {
        if (node.dataset.mounted) return;
        node.dataset.mounted = "1";
        practice(node);
      });
    }
  };
})();
