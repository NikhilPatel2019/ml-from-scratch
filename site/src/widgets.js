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
     1. vector lab — drag two vectors, watch the dot product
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
      plot.appendChild(line); plot.appendChild(head); plot.appendChild(grip); plot.appendChild(tag);
      return { line: line, head: head, grip: grip, tag: tag };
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

    /* ---- controls ---- */
    var ctrls = el("div", "ctrls");
    ctrls.appendChild(el("span", "ctrl-label", "set b"));
    [
      ["same direction", function () { var m = mag(a) || 1; return { x: a.x / m * 3, y: a.y / m * 3 }; }],
      ["perpendicular", function () { var m = mag(a) || 1; return { x: -a.y / m * 3, y: a.x / m * 3 }; }],
      ["opposite", function () { var m = mag(a) || 1; return { x: -a.x / m * 3, y: -a.y / m * 3 }; }],
      ["45°", function () {
        var m = mag(a) || 1, c = Math.SQRT1_2;
        return { x: (a.x * c - a.y * c) / m * 3, y: (a.x * c + a.y * c) / m * 3 };
      }]
    ].forEach(function (row) {
      var btn = el("button", "pill", row[0]);
      btn.type = "button";
      btn.addEventListener("click", function () { bb = snapVec(row[1]()); draw(); });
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
        if (Math.abs(n.x) <= LIM && Math.abs(n.y) <= LIM && mag(n) > 0.2) { bb = snapVec(n); draw(); }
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

  /* ==========================================================
     3. a working similarity search, on three dimensions
     ========================================================== */
  function searchDemo(mount) {
    var DIMS = ["programming", "cooking", "learning"];
    var LIB = [
      { name: "Python tutorial for beginners", v: [0.90, 0.05, 0.85] },
      { name: "How the Rust borrow checker works", v: [0.95, 0.05, 0.40] },
      { name: "Sourdough starter, day by day", v: [0.05, 0.95, 0.55] },
      { name: "Knife skills every cook needs", v: [0.05, 0.90, 0.60] },
      { name: "Restaurant menu, autumn", v: [0.02, 0.90, 0.03] },
      { name: "Teaching yourself to draw", v: [0.08, 0.10, 0.90] }
    ];
    var q = [0.8, 0.1, 0.7];

    var f = frame("Similarity search, for real", "exercise 7, made visible");
    var grid = el("div", "searchgrid");

    var left = el("div");
    left.appendChild(el("div", "ctrl-label", "your query vector"));
    var sliders = el("div", "sliders");
    sliders.style.marginTop = "10px";
    var vals = [];
    DIMS.forEach(function (name, i) {
      var rw = el("div", "slider-row");
      var top = el("div", "top");
      top.appendChild(el("span", "nm", name));
      var vl = el("span", "vl", q[i].toFixed(2));
      top.appendChild(vl);
      rw.appendChild(top);
      var input = document.createElement("input");
      input.type = "range";
      input.min = "0"; input.max = "1"; input.step = "1.01";
      input.value = String(q[i]);
      input.setAttribute("aria-label", name);
      input.addEventListener("input", function () {
        q[i] = parseFloat(input.value);
        vl.textContent = q[i].toFixed(2);
        render();
      });
      vals.push({ input: input, label: vl });
      rw.appendChild(input);
      sliders.appendChild(rw);
    });
    left.appendChild(sliders);

    var presets = el("div", "ctrls");
    [
      ["learn to code", [0.9, 0.05, 0.9]],
      ["cook something", [0.05, 0.95, 0.3]],
      ["just learning", [0.1, 0.1, 0.95]]
    ].forEach(function (row) {
      var btn = el("button", "pill", row[0]);
      btn.type = "button";
      btn.addEventListener("click", function () {
        q = row[1].slice();
        vals.forEach(function (s, i) { s.input.value = String(q[i]); s.label.textContent = q[i].toFixed(2); });
        render();
      });
      presets.appendChild(btn);
    });
    left.appendChild(presets);

    var results = el("div", "results");
    grid.appendChild(left);
    grid.appendChild(results);
    f.body.appendChild(grid);

    foot(f.root, [
      "Six items, three dimensions, ranked by cosine similarity — the function you write in exercise 6. " +
      "Real systems differ only in scale: ", b("millions of items and 1536 dimensions"),
      ", produced by a model instead of chosen by hand."
    ]);

    function cos(u, v) {
      var d = 0, mu = 0, mv = 0;
      for (var i = 0; i < u.length; i++) { d += u[i] * v[i]; mu += u[i] * u[i]; mv += v[i] * v[i]; }
      return (mu && mv) ? d / (Math.sqrt(mu) * Math.sqrt(mv)) : 0;
    }

    function render() {
      var scored = LIB.map(function (item) {
        return { name: item.name, s: cos(q, item.v) };
      }).sort(function (m, n) { return n.s - m.s; });

      results.textContent = "";
      scored.forEach(function (item, idx) {
        var r = el("div", "result" + (idx === 0 ? " top" : ""));
        var col = el("div");
        col.appendChild(el("div", "nm", item.name));
        var track = el("div", "track");
        var fill = el("i");
        fill.style.width = Math.max(0, item.s * 100).toFixed(1) + "%";
        track.appendChild(fill);
        col.appendChild(track);
        r.appendChild(col);
        r.appendChild(el("div", "sc", item.s.toFixed(3)));
        results.appendChild(r);
      });
    }

    render();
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

    var f = frame("Name an axis, watch it disappear", "X.sum(axis=…) on the table above");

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
        ? "Both axes named, so both disappear."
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
     ["flatten", [[2, 1], [-1, -0.5]]]].forEach(function (row) {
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
        ? "The two arrows lie on one line, so the whole grid has fallen onto it. Lesson 1.5 is about why nothing can undo that."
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
      ["stretch", [[1.5, 0, 0], [0, 1, 0], [0, 0, 2]], "Each arrow grew along its own direction, and the cube became a box."],
      ["turn", [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], "The third arrow stayed where it was. It is the axle everything else turned around.", true],
      ["lean", [[1, 0, 0], [0, 1, 0], [1, 0, 1]], "The floor did not move. Everything above it slid sideways, more the higher it was."],
      ["flatten", [[1, 0, 0], [0, 1, 0], [1, 1, 0]], "The third arrow landed on the floor, so the cube did too. All the height is gone, and 1.5 asks whether you could get it back."],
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

  /* ========================================================== */
  var BUILDERS = {
    vectorlab: vectorLab,
    dotsteps: dotSteps,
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
    }
  };
})();
