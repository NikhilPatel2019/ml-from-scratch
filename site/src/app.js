/* Shell: routing, the curriculum rail, and the three screens. */
(function () {
  "use strict";

  var data = JSON.parse(document.getElementById("curriculum-data").textContent);
  var phases = data.phases;
  var allLessons = [];
  phases.forEach(function (p) {
    p.lessons.forEach(function (l) { l.phase = p; allLessons.push(l); });
  });
  var TOTAL = allLessons.length;

  var view = { kind: "home", id: null };
  var activeTab = {};
  var activePart = {};      /* the part of its reading you are on, from 1 */

  var SECTIONS = data.sections || {};

  var REPO = "https://github.com/NikhilPatel2019/ml-from-scratch";
  var CHANNEL = "https://www.youtube.com/@mlfromscratch";

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(cls, text, onClick) {
    var n = el("button", cls, text);
    n.type = "button";
    n.addEventListener("click", onClick);
    return n;
  }
  function lessonById(id) {
    for (var i = 0; i < allLessons.length; i++) if (allLessons[i].id === id) return allLessons[i];
    return null;
  }
  function phaseByNumber(n) {
    return phases.filter(function (p) { return p.number === n; })[0] || null;
  }
  function written(p) { return p.lessons.filter(function (l) { return l.written; }); }
  function writtenLessons() { return allLessons.filter(function (l) { return l.written; }); }
  function nextLesson() {
    var pool = writtenLessons();
    for (var i = 0; i < pool.length; i++) if (!isComplete(pool[i])) return pool[i];
    return null;
  }
  /* ---------- the places in a lesson ----------
     A lesson is one line from start to finish: the parts of its reading, then Implement,
     then Compare. The menu, the bar over a lesson and the addresses all follow it. */
  function stepsOf(l) {
    var present = SECTIONS[l.id] || [];
    return STEPS.filter(function (s) { return present.indexOf(s.name) > -1; });
  }
  function partNames(l) {
    var tpl = document.getElementById("lesson-" + l.id + "-lesson");
    var marks = tpl ? [].slice.call(tpl.content.querySelectorAll(".prose > .part")) : [];
    return marks.length > 1 ? marks.map(function (m) { return m.textContent.trim(); }) : [];
  }
  function placesIn(l) {
    var places = [];
    stepsOf(l).forEach(function (s, i) {
      var names = s.name === "lesson" ? partNames(l) : [];
      names.forEach(function (name, n) { places.push({ step: i, part: n + 1, title: name }); });
      if (!names.length) places.push({ step: i, part: 0, title: s.label });
    });
    return places;
  }
  /* Which of those places you are at. */
  function placeNow(l, places) {
    var at = standing(l.id), found = 0;
    places.forEach(function (p, i) { if (p.step === at.step && (!p.part || p.part === at.part)) found = i; });
    return found;
  }
  function standing(id) {
    return { kind: "lesson", id: id, step: activeTab[id] || 0, part: activePart[id] || 1 };
  }

  /* ---------- addresses ----------
     Every page has one, so it can be linked to and Back works: #1.4 is a lesson, #1.4/2
     the second part of its reading, #1.4/implement its exercises, #phase-1 a phase, #setup
     is Setup, and none at all is Home. A lesson that is not written yet has no page, so it
     has no address either. */
  function stepWord(s) { return s.label.toLowerCase(); }
  function address(v) {
    if (v.kind === "lesson") {
      return "#" + v.id + (v.step ? "/" + stepWord(stepsOf(lessonById(v.id))[v.step]) : v.part > 1 ? "/" + v.part : "");
    }
    return v.kind === "phase" ? "#phase-" + v.id : v.kind === "setup" ? "#setup" : "";
  }
  function viewAt(hash) {
    var at = hash.replace(/^#/, "").split("/"), name = at[0];
    var l = lessonById(name);
    if (l && l.written) {
      return { kind: "lesson", id: l.id, step: Math.max(0, stepsOf(l).map(stepWord).indexOf(at[1])),
               part: Math.max(1, Math.floor(+at[1]) || 1) };
    }
    if (l) return { kind: "phase", id: l.phase.number };
    var p = /^phase-\d+$/.test(name) && phaseByNumber(+name.slice(6));
    if (p) return { kind: "phase", id: p.number };
    return { kind: name === "setup" ? "setup" : "home", id: null };
  }

  /* ---------- resume where you left off ----------
     Home offers the last lesson you had open, at the step you had reached.
     Stored per device alongside progress. */
  var VIEW_KEY = "mlfs:view:v1";
  var lastLesson = null;

  function saveView() {
    if (view.kind !== "lesson") return;
    lastLesson = view.id;
    try {
      localStorage.setItem(VIEW_KEY, JSON.stringify({
        kind: "lesson", id: view.id, tab: activeTab[view.id] || 0, part: activePart[view.id] || 1
      }));
    } catch (e) {}
  }

  function restoreLast() {
    try {
      var saved = JSON.parse(localStorage.getItem(VIEW_KEY) || "null");
      var lesson = saved && saved.kind === "lesson" && lessonById(saved.id);
      if (!lesson || !lesson.written) return;     // nothing yet, or no longer written
      lastLesson = lesson.id;
      activeTab[lesson.id] = typeof saved.tab === "number" ? saved.tab : 0;
      activePart[lesson.id] = saved.part || 1;
    } catch (e) {}
  }

  function readAddress() {
    view = viewAt(location.hash);
    if (view.kind !== "lesson") return;
    activeTab[view.id] = view.step;
    if (!view.step) activePart[view.id] = view.part;
  }

  function moveTo(next) {
    clearing = false;          /* an unanswered confirmation does not follow you */
    if (address(next) !== address(view)) {
      history.pushState(null, "", address(next) || location.pathname + location.search);
    }
    view = next;
    saveView();
  }
  function go(kind, id) {
    moveTo(kind === "lesson" ? standing(id) : { kind: kind, id: id || null });
    revealInRail();
    render();
    window.scrollTo(0, 0);
  }
  /* Moving about inside the lesson you are in keeps you under its bar. */
  function showStep(l, i) {
    activeTab[l.id] = i;
    moveTo(standing(l.id));
    render();
    startUnderBar();
  }
  function startUnderBar() {
    var top = document.querySelector(".topbar").offsetHeight;
    var end = document.querySelector(".lesson-head").getBoundingClientRect().bottom;
    if (end < top) window.scrollTo(0, window.scrollY + end - top);
  }
  function goPlace(l, p) {
    var inside = view.kind === "lesson" && view.id === l.id;
    if (inside && p.part && partJump) { partJump(p.part); return; }
    if (p.part) activePart[l.id] = p.part;
    if (inside) { showStep(l, p.step); return; }
    activeTab[l.id] = p.step;
    go("lesson", l.id);
  }
  function goHome() { go("home"); }
  function goLesson(id) { go("lesson", id); }

  /* A real link, so it opens in a new tab like any other. */
  function link(cls, to, act, text) {
    var n = el("a", cls, text);
    n.href = address(to);
    n.addEventListener("click", function (evt) {
      if (evt.metaKey || evt.ctrlKey || evt.shiftKey || evt.button) return;
      evt.preventDefault();
      act();
    });
    return n;
  }
  function pageLink(cls, kind, id, text) {
    return link(cls, kind === "lesson" ? standing(id) : { kind: kind, id: id }, function () { go(kind, id); }, text);
  }
  function placeLink(cls, l, p, text) {
    return link(cls, { kind: "lesson", id: l.id, step: p.step, part: p.part }, function () { goPlace(l, p); }, text);
  }
  function lessonLink(cls, l, text) { return pageLink(cls, "lesson", l.id, text); }
  function phaseLink(cls, p, text) { return pageLink(cls, "phase", p.number, text); }
  function outLink(cls, href, text) {
    var n = el("a", cls, text);
    n.href = href;
    n.target = "_blank";
    n.rel = "noopener";
    return n;
  }

  function highlight(scope) {
    if (typeof hljs === "undefined") return;
    scope.querySelectorAll("pre code").forEach(function (node) {
      try { hljs.highlightElement(node); } catch (e) {}
    });
  }

  /* ---------- copy affordances ----------
     Two shapes for the same job: a bare label beside a block of text, and the
     chip where the command and the copy control are one control. */
  function copyFeedback(labelNode, text, selectFrom) {
    var reset = function () {
      labelNode.textContent = labelNode.dataset.idle;
      labelNode.classList.remove("ok", "warn");
    };
    var fallback = function () {
      labelNode.textContent = "Ctrl+C";
      labelNode.classList.add("warn");
      try {
        var range = document.createRange();
        range.selectNodeContents(selectFrom);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (e) {}
      setTimeout(reset, 2600);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          labelNode.textContent = "Copied";
          labelNode.classList.add("ok");
          setTimeout(reset, 1400);
        }, fallback);
        return;
      }
    } catch (e) {}
    fallback();
  }

  function copyButton(text, target, cls) {
    var b = el("button", cls || "copybtn", "Copy");
    b.type = "button";
    b.dataset.idle = "Copy";
    b.setAttribute("aria-label", "Copy " + text);
    b.addEventListener("click", function () { copyFeedback(b, text, target || b); });
    return b;
  }

  function commandChip(cmd, cls) {
    var chip = el("button", cls || "cmdchip");
    chip.type = "button";
    chip.setAttribute("aria-label", "Copy " + cmd);
    var code = el("span", null, cmd);
    chip.appendChild(code);
    var label = el("span", "copylabel", "Copy");
    label.dataset.idle = "Copy";
    chip.appendChild(label);
    chip.addEventListener("click", function () { copyFeedback(label, cmd, code); });
    return chip;
  }

  /* ---------- real test results ----------
     Written by `progress --json`, which runs the tests. Absent on the published
     site and on a fresh clone, and that is the normal case: everything below
     degrades to the hand-ticked behaviour rather than inventing a pass. */
  var PROG_KEY = "mlfs:pasted-progress:v1";
  var progressData = null;

  function loadProgress() {
    try {
      var pasted = JSON.parse(localStorage.getItem(PROG_KEY) || "null");
      if (pasted && pasted.lessons) progressData = pasted;
    } catch (e) {}

    if (typeof fetch !== "function") return;
    /* file:// blocks this, and the published site has no such file. Both land in
       the catch, which is why there is a paste box on Practice. */
    fetch("progress.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.lessons) return;
        progressData = d;
        render();
      })
      .catch(function () {});
  }

  function lessonTests(id) {
    return (progressData && progressData.lessons && progressData.lessons[id]) || null;
  }
  function exerciseResult(lessonId, name) {
    var lt = lessonTests(lessonId);
    if (!lt) return null;
    for (var i = 0; i < lt.exercises.length; i++) {
      if (lt.exercises[i].name === name) return lt.exercises[i];
    }
    return null;
  }
  /* ---------- what counts as done ----------
     One tick per exercise, not per lesson. The runner wins wherever it has
     spoken; a hand tick is what you have while progress.json is absent, and
     every place that shows a total says which of the two it is reading. */
  var CHECKED_KEY = "mlfs:checked:v1";
  var checked = (function () {
    try { return JSON.parse(localStorage.getItem(CHECKED_KEY) || "{}") || {}; }
    catch (e) { return {}; }
  })();

  function saveChecked() {
    try { localStorage.setItem(CHECKED_KEY, JSON.stringify(checked)); } catch (e) {}
  }
  function toggleChecked(lessonId, name) {
    var mine = checked[lessonId] || (checked[lessonId] = {});
    if (mine[name]) delete mine[name]; else mine[name] = true;
    saveChecked();
    render();
  }
  function exerciseChecked(l, e) {
    var r = exerciseResult(l.id, e.name);
    if (r) return r.status === "pass";
    return !!(checked[l.id] && checked[l.id][e.name]);
  }
  function scoredExercises(l) {
    return (l.exercises || []).filter(function (e) { return !e.optional; });
  }
  function isComplete(l) {
    var s = scoredExercises(l);
    if (!l.written || !s.length) return false;
    for (var i = 0; i < s.length; i++) if (!exerciseChecked(l, s[i])) return false;
    return true;
  }
  function checkedTotals() {
    var out = { done: 0, total: 0, fromRunner: false };
    writtenLessons().forEach(function (l) {
      if (lessonTests(l.id)) out.fromRunner = true;
      scoredExercises(l).forEach(function (e) {
        out.total++;
        if (exerciseChecked(l, e)) out.done++;
      });
    });
    return out;
  }

  function pasteBox() {
    var wrap = el("details", "solution");
    wrap.style.marginTop = "18px";
    var sum = el("summary", null, "Paste results instead");
    wrap.appendChild(sum);
    var body = el("div");
    body.style.padding = "14px 16px";
    body.appendChild(el("p", "why",
      "Opening this page straight from a file, rather than through a local server, " +
      "stops it reading progress.json. Run progress --json and paste the output here; " +
      "it is kept in this browser only."));
    var ta = document.createElement("textarea");
    ta.rows = 5;
    ta.className = "pastebox";
    ta.placeholder = '{ "generated": "...", "lessons": { ... } }';
    body.appendChild(ta);
    var msg = el("div", "paste-msg");
    var row = el("div", "ctrls");
    row.appendChild(button("btn", "Load results", function () {
      var parsed;
      try {
        /* The command says one more line after the results, and people copy that too. */
        parsed = JSON.parse(ta.value.slice(ta.value.indexOf("{"), ta.value.lastIndexOf("}") + 1));
      } catch (e) {
        msg.textContent = "That is not valid JSON.";
        msg.className = "paste-msg bad";
        return;
      }
      if (!parsed || !parsed.lessons) {
        msg.textContent = "No lessons key — is this the output of progress --json?";
        msg.className = "paste-msg bad";
        return;
      }
      try { localStorage.setItem(PROG_KEY, JSON.stringify(parsed)); } catch (e) {}
      progressData = parsed;
      render();
    }));
    row.appendChild(button("btn ghost", "Forget", function () {
      try { localStorage.removeItem(PROG_KEY); } catch (e) {}
      progressData = null;
      render();
    }));
    body.appendChild(row);
    body.appendChild(msg);
    wrap.appendChild(body);
    return wrap;
  }

  /* ---------- protect the answers ----------
     The curriculum's stated principle is that nobody hands you the answer.
     Each answer is already closed until you click it; this
     applies the same friction one level up. Friction, not a lock — and it is
     not remembered, so a fresh visit asks again. */
  var unlockedWalkthrough = {};

  function gateWalkthrough(l) {
    if (isComplete(l)) return false;          // done means done: open straight through
    return !unlockedWalkthrough[l.id];
  }

  /* ---------- search ----------
     Six months in the question is "where did the chain rule bit live", not
     "what is lesson 2.4". Headings and exercise names come from the build, so
     the index cannot drift from the content. */
  var STEP_LABEL = { lesson: "Read", exercises: "Implement", walkthrough: "Compare",
                     closeout: "Compare", brief: "Brief", resources: "Resources" };

  function openStep(lessonId, stepName, heading) {
    var steps = stepsOf(lessonById(lessonId)), i = 0;
    if (stepName === "closeout") stepName = "walkthrough";
    steps.forEach(function (s, n) { if (s.name === stepName) i = n; });
    activeTab[lessonId] = i;
    goLesson(lessonId);
    if (heading && headingJump) headingJump(heading);
  }

  function searchIndex() {
    var out = [];
    phases.forEach(function (p) {
      out.push({ kind: "phase", label: "Phase " + p.number + ". " + p.title,
                 sub: p.subtitle, act: function () { go("phase", p.number); } });
    });
    allLessons.forEach(function (l) {
      out.push({ kind: l.written ? "lesson" : "planned", label: l.id + " " + l.title,
                 sub: l.phase.title,
                 act: function () { if (l.written) goLesson(l.id); else go("phase", l.phase.number); } });
      if (l.video) {
        out.push({ kind: "video", label: l.id + " " + l.video.title, sub: "Video, " + filmLength(l.video),
                   act: function () { activePart[l.id] = 1; openStep(l.id, "lesson"); } });
      }
      (l.headings || []).forEach(function (h) {
        out.push({ kind: "section", label: h.text,
                   sub: "Lesson " + l.id + ", " + (STEP_LABEL[h.step] || h.step),
                   act: function () { openStep(l.id, h.step, h.text); } });
      });
      (l.exercises || []).forEach(function (e) {
        out.push({ kind: "exercise", label: e.name, sub: l.id + ": " + e.summary,
                   act: function () { openStep(l.id, "exercises", e.name); } });
      });
    });
    return out;
  }

  var paletteItems = [];
  var paletteIndex = 0;

  function paletteEls() {
    return {
      root: document.getElementById("palette"),
      input: document.getElementById("palette-input"),
      list: document.getElementById("palette-results")
    };
  }

  function renderPalette(query) {
    var e = paletteEls();
    var q = (query || "").trim().toLowerCase();
    var all = searchIndex();
    paletteItems = (q
      ? all.map(function (it) {
          var hay = (it.label + " " + it.sub).toLowerCase();
          var at = hay.indexOf(q);
          return at < 0 ? null : { it: it, at: at };
        }).filter(Boolean).sort(function (a, b) { return a.at - b.at; }).map(function (x) { return x.it; })
      : all.filter(function (it) { return it.kind === "lesson" || it.kind === "phase"; })
    ).slice(0, 30);

    if (paletteIndex >= paletteItems.length) paletteIndex = 0;
    e.list.textContent = "";
    if (!paletteItems.length) {
      var empty = el("div", "palette-empty");
      empty.appendChild(document.createTextNode(
        q ? "Nothing matches “" + q + "”." : "Start typing to search the curriculum."));
      e.list.appendChild(empty);
      return;
    }
    paletteItems.forEach(function (it, i) {
      var row = button("palette-row" + (i === paletteIndex ? " on" : ""), null, function () {
        runPalette(it);
      });
      row.appendChild(el("span", "palette-kind", it.kind));
      var body = el("span", "palette-body");
      body.appendChild(el("span", "palette-label", it.label));
      body.appendChild(el("span", "palette-sub", it.sub));
      row.appendChild(body);
      row.addEventListener("mousemove", function () {
        if (paletteIndex === i) return;
        paletteIndex = i;
        [].forEach.call(e.list.children, function (c, n) { c.classList.toggle("on", n === i); });
      });
      e.list.appendChild(row);
    });
  }

  function runPalette(it) {
    closePalette();
    if (it.url) { window.open(it.url, "_blank", "noopener"); return; }
    it.act();
  }

  function openPalette() {
    var e = paletteEls();
    e.root.hidden = false;
    e.input.value = "";
    paletteIndex = 0;
    renderPalette("");
    e.input.focus();
  }
  function closePalette() {
    paletteEls().root.hidden = true;
  }

  function wirePalette() {
    var e = paletteEls();
    if (!e.root) return;

    e.input.addEventListener("input", function () { paletteIndex = 0; renderPalette(e.input.value); });
    e.input.addEventListener("keydown", function (evt) {
      if (evt.key === "ArrowDown" || (evt.key === "n" && evt.ctrlKey)) {
        evt.preventDefault();
        paletteIndex = Math.min(paletteIndex + 1, paletteItems.length - 1);
      } else if (evt.key === "ArrowUp" || (evt.key === "p" && evt.ctrlKey)) {
        evt.preventDefault();
        paletteIndex = Math.max(paletteIndex - 1, 0);
      } else if (evt.key === "Enter") {
        evt.preventDefault();
        if (paletteItems[paletteIndex]) runPalette(paletteItems[paletteIndex]);
        return;
      } else if (evt.key === "Escape") {
        closePalette();
        return;
      } else {
        return;
      }
      [].forEach.call(e.list.children, function (c, n) { c.classList.toggle("on", n === paletteIndex); });
      var on = e.list.children[paletteIndex];
      if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest" });
    });
    e.root.addEventListener("mousedown", function (evt) {
      if (evt.target === e.root) closePalette();
    });

    document.addEventListener("keydown", function (evt) {
      if ((evt.metaKey || evt.ctrlKey) && evt.key.toLowerCase() === "k") {
        evt.preventDefault();
        if (e.root.hidden) openPalette(); else closePalette();
        return;
      }
      if (evt.key === "Escape" && !e.root.hidden) { closePalette(); return; }

      /* The rest are bare keys, and never while typing. */
      if (!e.root.hidden) return;
      var t = evt.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (evt.metaKey || evt.ctrlKey || evt.altKey) return;

      /* 1-3 jump between the steps of the lesson you are on. */
      if (stepJump && /^[1-9]$/.test(evt.key) && stepJump(parseInt(evt.key, 10) - 1)) {
        evt.preventDefault();
      }
    });
  }

  /* ---------- rail ---------- */
  var railNav = document.getElementById("rail-nav");
  /* ---------- rail: the whole curriculum, one phase at a time ---------- */
  var RAIL_OPEN_KEY = "mlfs:rail-open:v1";
  var railOpen = (function () {
    try {
      var saved = JSON.parse(localStorage.getItem(RAIL_OPEN_KEY) || "null");
      if (saved) return saved;
    } catch (e) {}
    /* First visit: open the phase that has something written in it. */
    var out = {};
    phases.forEach(function (p) { if (written(p).length) out[p.number] = true; });
    return out;
  })();

  function saveRailOpen() {
    try { localStorage.setItem(RAIL_OPEN_KEY, JSON.stringify(railOpen)); } catch (e) {}
  }

  /* The page you go to is never hidden inside a closed phase. */
  function revealInRail() {
    var p = view.kind === "phase" ? phaseByNumber(view.id)
      : view.kind === "lesson" ? lessonById(view.id).phase : null;
    if (!p || railOpen[p.number]) return;
    railOpen[p.number] = true;
    saveRailOpen();
  }

  function railLessonRow(l) {
    var here = view.kind === "lesson" && view.id === l.id;
    var cls = "rail-lesson" + (l.written ? "" : " is-planned") + (here ? " current" : "");
    var row = l.written ? lessonLink(cls, l) : el("div", cls);
    if (here) row.setAttribute("aria-current", "page");
    row.appendChild(el("span", "lid", l.id));
    row.appendChild(el("span", "ltitle", l.title));
    return row;
  }

  /* The lesson you are in, opened: its three steps, and the parts of the one you are reading. */
  function railPlaces(l) {
    var places = placesIn(l), here = places[placeNow(l, places)], list = el("ol", "rail-places");
    function row(cls, p, n, title) {
      var li = el("li"), a = placeLink(cls, l, p);
      a.appendChild(el("span", "rail-place-n", n));
      a.appendChild(el("span", null, title));
      li.appendChild(a);
      li.here = function () { a.setAttribute("aria-current", "step"); };
      return li;
    }
    stepsOf(l).forEach(function (s, i) {
      var parts = places.filter(function (p) { return p.step === i && p.part; });
      var li = row("rail-place", { step: i, part: parts.length ? standing(l.id).part : 0 }, i + 1 + ".", s.label);
      if (here.step === i) {
        /* The parts belong to the reading, so they show while you are reading. */
        if (parts.length) {
          var inside = el("ol", "rail-parts");
          parts.forEach(function (p) {
            var part = row("rail-place", p, String(p.part), p.title);
            if (p === here) part.here();
            inside.appendChild(part);
          });
          li.classList.add("is-open");
          li.appendChild(inside);
        } else li.here();
      }
      list.appendChild(li);
    });
    return list;
  }

  /* The arrow opens and closes a phase here; its name goes to its page. */
  function railPhase(p) {
    var open = !!railOpen[p.number], here = view.kind === "phase" && view.id === p.number;
    var group = el("div");
    var row = el("div", "ph-row" + (here ? " current" : ""));
    var toggle = button("ph-toggle", null, function () {
      railOpen[p.number] = !open;
      saveRailOpen();
      buildRail();
      document.getElementById("rail-toggle-" + p.number).focus();
    });
    toggle.id = "rail-toggle-" + p.number;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", "Lessons in " + p.title);
    row.appendChild(toggle);
    var name = phaseLink("ph-name", p, p.number + ". " + p.title);
    if (here) name.setAttribute("aria-current", "page");
    row.appendChild(name);
    group.appendChild(row);

    if (open) {
      var list = el("div", "ph-lessons"), ready = written(p);
      ready.forEach(function (l) {
        list.appendChild(railLessonRow(l));
        if (view.kind === "lesson" && view.id === l.id) list.appendChild(railPlaces(l));
      });
      if (ready.length < p.lessons.length) list.appendChild(el("div", "ph-soon", "Coming soon"));
      p.lessons.forEach(function (l) { if (!l.written) list.appendChild(railLessonRow(l)); });
      group.appendChild(list);
    }
    return group;
  }

  function buildRail() {
    railNav.textContent = "";

    [["home", "Home", goHome], ["setup", "Setup", function () { go("setup"); }]].forEach(function (n) {
      var b = button("nav-btn" + (view.kind === n[0] ? " current" : ""), n[1], n[2]);
      if (view.kind === n[0]) b.setAttribute("aria-current", "page");
      railNav.appendChild(b);
    });

    var list = el("div", "rail-phases");
    phases.forEach(function (p) { list.appendChild(railPhase(p)); });
    railNav.appendChild(list);
  }

  /* ---------- home: what this is, where to start, and the course ---------- */
  function buildHome() {
    var wrap = el("div", "wrap");
    wrap.appendChild(hero());
    wrap.appendChild(howItWorks());
    wrap.appendChild(course());
    return wrap;
  }

  /* Pairs of a question and its answer. */
  function facts(cls, pairs) {
    var list = el("dl", cls);
    pairs.forEach(function (f) {
      var row = el("div");
      row.appendChild(el("dt", null, f[0]));
      row.appendChild(el("dd", null, f[1]));
      list.appendChild(row);
    });
    return list;
  }

  function hero() {
    var top = el("div", "hero");
    var say = el("div", "hero-say");
    say.appendChild(el("h1", "hero-h1", "Machine learning, built from scratch"));
    say.appendChild(el("p", "hero-lede",
      "Learn how machine learning works by writing every part of it yourself."));
    say.appendChild(facts("hero-facts", [
      ["Who it is for", "Anyone with basic school maths who can write a little code. No machine learning experience needed."],
      ["What you do", "Read about one idea, then write the code for it."],
      ["How you know it works", "Every function comes with tests that check your code."]
    ]));

    var last = lastLesson && lessonById(lastLesson);
    var resume = last && !isComplete(last);
    var to = resume ? last : nextLesson() || writtenLessons()[0];
    if (to) {
      var act = el("div", "hero-act");
      act.appendChild(lessonLink("btn-primary", to, (resume ? "Continue lesson " : "Start lesson ") + to.id));
      act.appendChild(button("btn-quiet", "Set up Python", function () { go("setup"); }));
      say.appendChild(act);
      say.appendChild(el("p", "hero-next", (resume ? "You were on: " : "Up first: ") + to.title));
    }
    top.appendChild(say);

    /* The course's own introduction. A lesson's video belongs to its lesson. */
    if (data.video) {
      top.classList.add("has-film");
      var fig = el("figure", "hero-film");
      fig.appendChild(filmPlayer(data.video));
      var cap = el("figcaption");
      cap.appendChild(el("span", "film-title", data.video.title));
      var links = el("span", "film-links");
      links.appendChild(outLink(null, CHANNEL, "More on YouTube"));
      cap.appendChild(links);
      fig.appendChild(cap);
      top.appendChild(fig);
    }
    return top;
  }

  function howItWorks() {
    var sec = el("section", "home-sec");
    sec.appendChild(el("h2", "home-h2", "How a lesson works"));
    var row = el("ol", "how");
    [["Read", "One idea, worked through with numbers small enough to check by hand. " +
              "About a fifth of your time."],
     ["Implement", "You write the functions yourself, in your own editor. The tests say " +
                   "which ones work. This is where the learning happens."],
     ["Compare", "A walkthrough of every exercise, kept closed until you have finished yours."]
    ].forEach(function (s) {
      var li = el("li");
      li.appendChild(el("h3", null, s[0]));
      li.appendChild(el("p", null, s[1]));
      row.appendChild(li);
    });
    sec.appendChild(row);
    return sec;
  }

  /* One lesson in a list. A lesson that is not written yet has no page, so its row
     says so and does not pretend to be a link. */
  function lessonRow(l, full) {
    var row = l.written ? lessonLink("lrow", l) : el("div", "lrow is-planned");
    row.appendChild(el("span", "lrow-id", l.id));
    var body = el("span", "lrow-body");
    body.appendChild(el("span", "lrow-title", l.title));
    if (full) body.appendChild(el("span", "lrow-sum", l.summary));
    if (full && l.written) {
      [["You will be able to", "You will be able to"], ["Maths introduced", "Maths"]].forEach(function (k) {
        var v = briefFact(l, k[0]);
        if (!v) return;
        var line = el("span", "lrow-fact");
        line.appendChild(el("b", null, k[1] + ": "));
        line.appendChild(document.createTextNode(v));
        body.appendChild(line);
      });
    }
    row.appendChild(body);

    var meta = el("span", "lrow-meta");
    if (l.written) {
      var c = lessonCounts(l), done = isComplete(l);
      if (l.video) meta.appendChild(el("span", "lrow-film", "Video"));
      meta.appendChild(el("span", done ? "is-done" : null,
        done ? "Complete" : c.done + " of " + c.total + " exercises"));
    } else {
      meta.appendChild(el("span", null, "Coming soon"));
    }
    row.appendChild(meta);
    return row;
  }

  function lessonRows(p, full) {
    var rows = el("div", "lrows" + (full ? "" : " is-brief"));
    p.lessons.forEach(function (l) { rows.appendChild(lessonRow(l, full)); });
    return rows;
  }

  /* Read out of the lesson's own brief.html, never restated here. */
  function briefFact(l, key) {
    var tpl = document.getElementById("lesson-" + l.id + "-brief"), found = "";
    if (tpl) [].forEach.call(tpl.content.querySelectorAll(".facts > div"), function (d) {
      if (d.querySelector(".fact-k").textContent === key) found = d.querySelector(".fact-v").textContent;
    });
    return found;
  }

  var homeOpen = {};

  function course() {
    var sec = el("section", "home-sec");
    sec.appendChild(el("h2", "home-h2", "The course"));
    sec.appendChild(el("p", "home-sub",
      TOTAL + " lessons in " + phases.length + " phases, taken in order. " + writtenLessons().length +
      " are ready, and the rest are being written one at a time."));

    phases.forEach(function (p) {
      var ready = written(p).length;
      var box = el("details", "phase");
      box.open = homeOpen[p.number] == null ? ready > 0 : homeOpen[p.number];
      box.addEventListener("toggle", function () { homeOpen[p.number] = box.open; });
      var sum = el("summary", "phase-head");
      sum.appendChild(el("h3", null, p.number + ". " + p.title));
      sum.appendChild(el("span", "phase-count",
        ready ? ready + " of " + p.lessons.length + " ready" : "Coming soon"));
      box.appendChild(sum);

      var inside = el("div", "phase-in");
      var say = el("p", "phase-blurb", p.subtitle.charAt(0).toUpperCase() + p.subtitle.slice(1) + ". ");
      say.appendChild(phaseLink(null, p, "About this phase"));
      inside.appendChild(say);
      inside.appendChild(lessonRows(p, false));
      box.appendChild(inside);
      sec.appendChild(box);
    });
    return sec;
  }

  /* ---------- a phase: what it is for, and every lesson in it ---------- */
  function crumbs(trail) {
    var bar = el("nav", "crumbs");
    bar.setAttribute("aria-label", "Where you are");
    trail.forEach(function (n, i) {
      if (i) bar.appendChild(el("span", "crumb-sep", "/"));
      bar.appendChild(n);
    });
    return bar;
  }

  function buildPhase(p) {
    var wrap = el("div", "wrap is-phase");
    wrap.appendChild(crumbs([button("crumb", "Home", goHome), el("span", "crumb-now", "Phase " + p.number)]));
    wrap.appendChild(el("h1", "lesson-h1", p.number + ". " + p.title));
    wrap.appendChild(el("p", "lesson-lede", p.blurb));

    var ready = written(p), before = phaseByNumber(p.number - 1);
    var done = 0, total = 0;
    ready.forEach(function (l) { var c = lessonCounts(l); done += c.done; total += c.total; });
    var list = [
      ["By the end", p.milestone],
      ["Lessons", p.lessons.length + " lessons, " + (ready.length ? ready.length + " ready" : "none ready yet")]
    ];
    if (total) list.push(["Exercises", done + " of " + total + " done"]);
    list.push(["Comes after", before ? before.number + ". " + before.title : "Nothing. The course starts here."]);
    wrap.appendChild(facts("phase-facts", list));

    var last = lastLesson && lessonById(lastLesson);
    var resume = last && last.phase === p && !isComplete(last);
    var to = resume ? last : ready.filter(function (l) { return !isComplete(l); })[0];
    if (to) {
      var act = el("div", "hero-act");
      act.appendChild(lessonLink("btn-primary", to, (resume ? "Continue lesson " : "Start lesson ") + to.id));
      wrap.appendChild(act);
    }

    wrap.appendChild(el("h2", "home-h2", "Lessons"));
    if (!ready.length) {
      wrap.appendChild(el("p", "home-sub",
        "None of these are written yet. Lessons are written in order, so the earlier phases come first."));
    }
    wrap.appendChild(lessonRows(p, true));

    var after = phaseByNumber(p.number + 1);
    var foot = el("div", "lesson-foot");
    foot.appendChild(before ? phaseLink("linkbtn", before, "Previous: " + before.number + ". " + before.title) : el("span"));
    foot.appendChild(after ? phaseLink("linkbtn", after, "Next: " + after.number + ". " + after.title) : el("span"));
    wrap.appendChild(foot);
    return wrap;
  }

  /* ---------- setup — ported from the design canvas ---------- */
  var clearing = false;
  var SEARCH_KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";

  /* One computer at a time: a block that lists both systems cannot be copied whole. */
  var setupOs = /Win/.test(navigator.platform) ? "windows" : "unix";
  function setupCommands() {
    var win = setupOs === "windows";
    return [
      "git clone " + REPO + ".git",
      "cd ml-from-scratch",
      (win ? "python" : "python3") + " -m venv .venv",
      win ? ".venv\\Scripts\\activate" : "source .venv/bin/activate",
      "pip install -e \".[dev]\"",
      "git switch -c my-answers",
      "progress"
    ].join("\n");
  }

  /* A sentence with `code` spans in it, without innerHTML. */
  function sentence(parts, cls) {
    var n = el("span", cls || null);
    parts.forEach(function (p) {
      if (typeof p === "string") n.appendChild(document.createTextNode(p));
      else n.appendChild(el("code", "inline", p.code));
    });
    return n;
  }

  function sectionKey(text) { return el("h2", "sec-k", text); }

  function buildSetup() {
    var wrap = el("div", "wrap is-setup");
    var next = nextLesson();
    var id = next ? next.id : "1.0";

    wrap.appendChild(el("h1", "hero-h1", "Setup"));
    wrap.appendChild(el("p", "hero-lede setup-lede",
      "Do this once, before your first exercise. The lessons are read here, and the code " +
      "is written on your own computer."));

    wrap.appendChild(sectionKey("Get the code"));
    wrap.appendChild(el("p", "setup-note",
      "You need Python 3.11 or later, and git. Then run these in a terminal, in the folder " +
      "where you keep your projects."));
    var os = el("div", "ospick");
    os.setAttribute("role", "group");
    os.setAttribute("aria-label", "Your computer");
    [["windows", "Windows"], ["unix", "macOS and Linux"]].forEach(function (o) {
      var b = button("pill" + (setupOs === o[0] ? " on" : ""), o[1], function () {
        setupOs = o[0];
        render();
        document.querySelector(".ospick .on").focus({ preventScroll: true });
      });
      b.setAttribute("aria-pressed", setupOs === o[0] ? "true" : "false");
      os.appendChild(b);
    });
    wrap.appendChild(os);
    var term = el("div", "termcard");
    var pre = el("pre", null, setupCommands());
    var bar = el("div", "termbar");
    bar.appendChild(el("span", null, "Terminal"));
    bar.appendChild(copyButton(setupCommands(), pre, "termcopy"));
    term.appendChild(bar);
    term.appendChild(pre);
    wrap.appendChild(term);
    if (setupOs === "windows") {
      wrap.appendChild(sentence([
        "If PowerShell refuses to run ", { code: "activate" },
        ", use Command Prompt instead."
      ], "setup-note"));
    }
    wrap.appendChild(sentence([
      "The last command, ", { code: "progress" },
      ", lists every lesson. If it does, you are ready."
    ], "setup-note"));

    wrap.appendChild(sectionKey("Your first exercise"));
    wrap.appendChild(sentence([
      "Exercises live in ",
      { code: (next ? next.dir : "lessons/01-foundations/00-fit-a-line") + "/exercises.py" },
      ", the only file you edit. Every function starts empty, and the text under its name " +
      "says what it must do."
    ], "setup-note"));

    wrap.appendChild(sectionKey("Your progress"));
    var card = el("div", "progcard");
    var lead = el("p");
    lead.appendChild(sentence([
      "Ticks are stored in this browser only, so export before you switch machines. " +
      "Run ",
      { code: "progress --json" },
      " and paste what it prints below, and real test results take over from the hand ticks."
    ]));
    card.appendChild(lead);

    var row = el("div", "progrow");
    var exp = button("btn-quiet", "Export my progress", function () {
      var blob = JSON.stringify({
        version: 2,
        checked: checked,
        seenSteps: seenSteps,
        progress: progressData
      }, null, 2);
      var reset = function () { exp.textContent = "Export my progress"; exp.classList.remove("ok"); };
      try {
        navigator.clipboard.writeText(blob).then(function () {
          exp.textContent = "Copied to clipboard";
          exp.classList.add("ok");
          setTimeout(reset, 1800);
        }, function () { showTransfer(blob); });
      } catch (e) { showTransfer(blob); }
    });
    row.appendChild(exp);
    row.appendChild(button("btn-danger", "Clear my progress…", function () {
      clearing = true;
      render();
    }));
    card.appendChild(row);

    var spill = el("div");
    card.appendChild(spill);
    function showTransfer(blob) {
      spill.textContent = "";
      var ta = document.createElement("textarea");
      ta.rows = 4;
      ta.className = "pastebox";
      ta.value = blob;
      spill.appendChild(ta);
      spill.appendChild(el("div", "paste-msg", "The browser blocked copying. Select this and press Ctrl+C."));
      ta.focus();
      ta.select();
    }

    if (clearing) {
      var box = el("div", "confirm");
      var p = el("p");
      p.appendChild(el("b", null, "Clear every tick? "));
      p.appendChild(document.createTextNode(
        "This cannot be undone, and it will not touch your repo. " +
        "Export first if you have not."));
      box.appendChild(p);
      var crow = el("div", "confirm-row");
      crow.appendChild(button("btn-yes", "Yes, clear it", function () {
        checked = {};
        saveChecked();
        try { localStorage.removeItem(PROG_KEY); } catch (e) {}
        progressData = null;
        clearing = false;
        render();
      }));
      crow.appendChild(button("btn-no", "Keep it", function () {
        clearing = false;
        render();
      }));
      box.appendChild(crow);
      card.appendChild(box);
    }
    card.appendChild(pasteBox());
    wrap.appendChild(card);

    wrap.appendChild(sectionKey("Keyboard"));
    var keys = el("div", "keys");
    [[SEARCH_KEY, "search everything"],
     ["1–3", "jump to a lesson step"],
     ["esc", "close search"]].forEach(function (k) {
      var r = el("div", "keyrow");
      r.appendChild(el("kbd", null, k[0]));
      r.appendChild(el("span", null, k[1]));
      keys.appendChild(r);
    });
    wrap.appendChild(keys);
    return wrap;
  }

  /* ---------- lesson: read, implement, compare ----------
     Three steps, taken in order. The header sits on paper; the steps are tabs
     joined to a --surface band, so the step you are on reads as the page. */
  var STEPS = [
    { name: "lesson", label: "Read" },
    { name: "exercises", label: "Implement" },
    { name: "walkthrough", label: "Compare" }
  ];
  var SEEN_STEPS_KEY = "mlfs:seen-steps:v1";
  var seenSteps = (function () {
    try { return JSON.parse(localStorage.getItem(SEEN_STEPS_KEY) || "{}") || {}; }
    catch (e) { return {}; }
  })();

  function markSeen(lessonId, stepName) {
    var list = seenSteps[lessonId] || (seenSteps[lessonId] = []);
    if (list.indexOf(stepName) > -1) return;
    list.push(stepName);
    try { localStorage.setItem(SEEN_STEPS_KEY, JSON.stringify(seenSteps)); } catch (e) {}
  }
  function hasSeen(lessonId, stepName) {
    return (seenSteps[lessonId] || []).indexOf(stepName) > -1;
  }

  function lessonCounts(l) {
    var s = scoredExercises(l), n = 0;
    s.forEach(function (e) { if (exerciseChecked(l, e)) n++; });
    return { done: n, total: s.length, fromRunner: !!lessonTests(l.id) };
  }
  function stillOpen(l) {
    return scoredExercises(l).filter(function (e) { return !exerciseChecked(l, e); });
  }

  /* What the step button says beside the step's name. */
  function stepState(l, name) {
    var c = lessonCounts(l), parts = partNames(l).length;
    if (name === "lesson") return parts ? parts + " parts" : "";
    if (name === "exercises") return c.done + " of " + c.total;
    return gateWalkthrough(l) ? "locked" : "";
  }
  function stepDone(l, name) {
    if (name === "lesson") return hasSeen(l.id, name);
    if (name === "exercises") return isComplete(l);
    return false;
  }

  /* What the tests forbid, in words: "No NumPy or sum()". */
  function ruleText(e) {
    var f = (e.forbids || []).map(function (x) { return x.replace(/^no /, "").replace("numpy", "NumPy"); });
    return f.length ? "No " + f.join(" or ") : "";
  }

  /* ---------- step 1 ---------- */
  /* This site's own film for a lesson. It can exist wide and tall, and the page plays the
     one that fits the screen. Its picture is part of this page, so nothing is asked of
     YouTube until play is pressed, and then it plays here. */
  function filmLength(v) {
    return v.seconds < 90 ? Math.round(v.seconds) + " sec" : Math.round(v.seconds / 60) + " min";
  }
  function filmPlayer(v) {
    function shape() {
      var phone = window.matchMedia("(max-width: 560px)").matches;
      return v.youtube[phone ? "tall" : "wide"] ? (phone ? "tall" : "wide") : (v.youtube.wide ? "wide" : "tall");
    }
    var play = el("button", "film");
    play.type = "button";
    play.setAttribute("aria-label", "Play: " + v.title + ", " + filmLength(v));
    if (v.poster) {
      var img = el("img");
      img.src = v.poster;
      img.alt = "";
      play.appendChild(img);
    }
    play.appendChild(el("span", "film-play"));
    play.appendChild(el("span", "film-len", filmLength(v)));
    play.addEventListener("click", function () { startFilm(v, shape(), play); });
    return play;
  }

  /* Plays a film where its button was, or only one part of it. One film plays at a time, and
     the button comes back when it ends or another one starts. */
  var stopFilm = null;
  function startFilm(v, s, place, part) {
    var id = v.youtube[s];
    /* YouTube refuses to play inside a page opened straight from disk. */
    if (!/^https?:$/.test(location.protocol)) {
      window.open("https://www.youtube.com/watch?v=" + id + (part ? "&t=" + part.from + "s" : ""), "_blank", "noopener");
      return;
    }
    if (stopFilm) stopFilm();
    /* With a mouse the film gets the bar below. On a touch screen it keeps YouTube's own
       controls, which know how to fill a phone. */
    var ours = window.matchMedia("(hover: hover)").matches;
    var box = el("div", "player is-" + s), f = el("iframe", "film-frame");
    function load(own) {
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1&rel=0" +
        (part ? "&start=" + part.from + "&end=" + part.to : "") +
        (own ? "&controls=0&disablekb=1&enablejsapi=1&origin=" + encodeURIComponent(location.origin) : "");
    }
    f.title = v.title;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    load(ours);
    box.appendChild(f);
    place.replaceWith(box);
    var bar = ours ? filmBar(box, f, part ? part.from : 0, part ? part.to : v.seconds, function () { load(false); }) : null;
    stopFilm = function () {
      var back = box.contains(document.activeElement);
      stopFilm = null;
      if (bar) bar.stop();
      box.replaceWith(place);
      if (back) place.focus();
    };
    if (bar) bar.focus(); else f.focus();
  }

  /* YouTube's script, which lets a page drive a film. Asked for when the first film plays. */
  var youTubeWaits = null;
  function withYouTube(ready, failed) {
    if (window.YT && window.YT.Player) { ready(); return; }
    if (!youTubeWaits) {
      youTubeWaits = [];
      window.onYouTubeIframeAPIReady = function () { youTubeWaits.forEach(function (w) { w.ready(); }); youTubeWaits = null; };
      var script = el("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = function () { youTubeWaits.forEach(function (w) { w.failed(); }); youTubeWaits = null; };
      document.head.appendChild(script);
    }
    youTubeWaits.push({ ready: ready, failed: failed });
  }

  function clock(seconds) {
    var n = Math.max(0, Math.floor(seconds));
    return Math.floor(n / 60) + ":" + ("0" + n % 60).slice(-2);
  }

  /* The controls of a film, in a strip under the picture so that they never cover it. They show
     while the mouse is on the film or a key has brought you to them. The slider is as long as
     what is being played, so one part of a film is a short film of its own. */
  var ICONS = {
    play: "M7 4.5v15l12-7.5z", pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
    sound: "M4 9.5v5h3.5L12 19V5L7.5 9.5zM14.5 8.8a4.5 4.5 0 0 1 0 6.4M16.8 6.3a8 8 0 0 1 0 11.4",
    muted: "M4 9.5v5h3.5L12 19V5L7.5 9.5zM15 9.5l5 5M20 9.5l-5 5",
    full: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5", small: "M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"
  };
  var SPEEDS = [1, 1.25, 1.5, 2, 0.75];

  function filmBar(box, frame, from, to, giveUp) {
    var bar = el("div", "player-bar"), player = null, ticking = null, dragging = false, speed = 0, subtitled = false, started = false;
    function draw(b, icon, label) {
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" class="is-' + icon + '"><path d="' + ICONS[icon] + '"/></svg>';
      b.setAttribute("aria-label", label);
      b.title = label;
    }
    function add(cls, act) { var b = button(cls, null, act); bar.appendChild(b); return b; }
    var play = add("bar-btn", function () { if (player) player[playing() ? "pauseVideo" : "playVideo"](); });
    var time = el("span", "bar-time"), slide = el("input", "bar-slide");
    slide.type = "range"; slide.min = 0; slide.max = to - from; slide.step = 1; slide.value = 0;
    slide.setAttribute("aria-label", "Place in the film");
    bar.appendChild(slide);
    bar.appendChild(time);
    var words = add("bar-btn is-text is-cc", function () {
      if (!player) return;
      showWords(!subtitled);
      if (subtitled) player.loadModule("captions");
      player.setOption("captions", "track", subtitled ? { languageCode: "en" } : {});
    });
    words.textContent = "CC";
    words.title = "Subtitles";
    words.setAttribute("aria-label", "Subtitles");
    var fast = add("bar-btn is-text", function () {
      speed = (speed + 1) % SPEEDS.length;
      if (player) player.setPlaybackRate(SPEEDS[speed]);
      showSpeed();
    });
    var sound = add("bar-btn", function () {
      if (!player) return;
      var off = player.isMuted();
      player[off ? "unMute" : "mute"]();
      draw(sound, off ? "sound" : "muted", off ? "Mute" : "Turn the sound on");
    });
    var full = add("bar-btn", function () {
      if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen();
    });
    if (!document.fullscreenEnabled) full.hidden = true;
    box.addEventListener("fullscreenchange", showFull);

    function playing() { var s = player.getPlayerState(); return s === 1 || s === 3; }
    function showWords(on) { subtitled = on; words.setAttribute("aria-pressed", on ? "true" : "false"); }
    function showSpeed() {
      fast.textContent = SPEEDS[speed] + "×";
      fast.setAttribute("aria-label", "Speed: " + SPEEDS[speed] + " times");
      fast.title = "Speed";
    }
    function showFull() {
      var on = document.fullscreenElement === box;
      draw(full, on ? "small" : "full", on ? "Leave full screen" : "Full screen");
    }
    function showTime(at) {
      time.textContent = clock(at) + " / " + clock(to - from);
      slide.style.setProperty("--at", at / (to - from) * 100 + "%");
      slide.setAttribute("aria-valuetext", clock(at) + " of " + clock(to - from));
    }
    function tick() {
      if (!box.isConnected) { clearInterval(ticking); return; }
      var at = player.getCurrentTime() || from;
      if (at >= to - 0.2) { if (stopFilm) stopFilm(); return; }
      if (dragging) return;
      slide.value = Math.max(0, at - from);
      showTime(Math.max(0, at - from));
    }
    slide.addEventListener("input", function () { dragging = true; showTime(+slide.value); });
    slide.addEventListener("change", function () { dragging = false; if (player) player.seekTo(from + +slide.value, true); });

    draw(play, "pause", "Pause");
    draw(sound, "sound", "Mute");
    showWords(false); showSpeed(); showFull(); showTime(0);
    box.appendChild(bar);
    withYouTube(function () {
      if (!box.isConnected) return;
      new window.YT.Player(frame, { events: {
        onReady: function (evt) { player = evt.target; ticking = setInterval(tick, 250); },
        onStateChange: function (evt) {
          if (evt.data === 0) { if (stopFilm && box.isConnected) stopFilm(); return; }
          var on = evt.data === 1 || evt.data === 3;
          if (evt.data === 1 && !started) {
            /* YouTube turns subtitles on for people who like them on, and says so only now. */
            started = true;
            var track = player.getOption("captions", "track");
            showWords(!!(track && track.languageCode));
          }
          draw(play, on ? "pause" : "play", on ? "Pause" : "Play");
        }
      } });
    }, function () { bar.remove(); giveUp(); });

    return { focus: function () { play.focus({ focusVisible: false, preventScroll: true }); }, stop: function () { clearInterval(ticking); } };
  }

  /* A film offered in one line, beside what it explains. */
  function filmLine(v, text, part) {
    var seconds = Math.round(part ? part.to - part.from : v.seconds);
    var b = button("film-line", null, function () { startFilm(v, v.youtube.wide ? "wide" : "tall", b, part); });
    b.appendChild(el("span", "film-line-go"));
    b.appendChild(el("span", null, text));
    b.appendChild(el("span", "film-line-len", clock(seconds)));
    return b;
  }

  /* A part of the page that stays closed until you want it. */
  function fold(title, body, open) {
    var box = el("details", "fold");
    box.open = !!open;
    box.setAttribute("data-head", title);
    box.appendChild(el("summary", null, title));
    var inside = el("div", "fold-body");
    inside.appendChild(body);
    box.appendChild(inside);
    return box;
  }

  /* Something worth watching or reading elsewhere. */
  function outsideRow(v) {
    var a = outLink("outside", v.url);
    a.appendChild(el("span", "outside-title", v.title));
    a.appendChild(el("span", "outside-len", v.length));
    a.appendChild(el("span", "outside-why", v.why));
    return a;
  }

  /* A video has the number of its lesson. */
  function filmRow(l, v) {
    var row = el("div", "watch-film");
    row.appendChild(filmPlayer(v));
    row.appendChild(el("span", "film-title", l.id + " " + v.title));
    row.appendChild(el("span", "watch-why", v.why));
    row.appendChild(outLink("film-out", "https://www.youtube.com/watch?v=" + (v.youtube.wide || v.youtube.tall),
      "Open on YouTube"));
    return row;
  }

  /* Our own video is at the top. Other people's are offered after the reading, which is
     complete without them. */
  function watchBlock(l) {
    if (!l.video) return null;
    var box = el("div", "watch");
    box.appendChild(filmRow(l, l.video));
    return box;
  }

  /* A long lesson is read one part at a time. Its lesson.html is divided by lines of
     <div class="part">Name</div>, and everything here is read from those. */
  function splitParts(l, panel) {
    var prose = panel.querySelector(".prose");
    var marks = prose ? [].slice.call(prose.querySelectorAll(".part")) : [];
    if (marks.length < 2) return [];
    var parts = marks.map(function (mark, i) {
      var node = el("section", "prose lesson-part"), next = marks[i + 1], n = mark.nextSibling;
      node.tabIndex = -1;
      while (n && n !== next) { var after = n.nextSibling; node.appendChild(n); n = after; }
      return { n: i + 1, title: mark.textContent.trim(), node: node };
    });
    parts.forEach(function (p, i) {
      var title = el("div", "part");
      title.setAttribute("role", "heading");
      title.setAttribute("aria-level", "2");
      title.textContent = p.title;
      p.node.insertBefore(title, p.node.firstChild);

      var nav = el("nav", "part-nav");
      nav.setAttribute("aria-label", "Parts of this lesson");
      [[parts[i - 1], "Previous part", "part-go"], [parts[i + 1], "Next part", "part-go is-next"]].forEach(function (d) {
        if (!d[0]) return;
        var a = placeLink(d[2], l, { step: 0, part: d[0].n });
        a.appendChild(el("span", "part-go-k", d[1]));
        a.appendChild(el("span", "part-go-t", d[0].title));
        nav.appendChild(a);
      });
      p.node.appendChild(nav);
      prose.parentNode.insertBefore(p.node, prose);
    });
    prose.remove();
    return parts;
  }
  /* Stays in view: the three steps, and on Read which part you are at, with one back and one on.
     The arrows stay inside the reading, because the steps are right beside them. */
  function lessonBar(l, stepper, reading) {
    var bar = el("nav", "lesson-bar"), row = el("div", "lesson-bar-in"), turn = el("div", "bar-parts");
    bar.setAttribute("aria-label", "Steps of this lesson");
    row.appendChild(stepper);
    bar.appendChild(row);
    var parts = reading ? placesIn(l).filter(function (p) { return p.part; }) : [];
    if (parts.length) { row.appendChild(turn); bar.classList.add("has-parts"); }

    function arrow(cls, word, p) {
      if (!p) return el("span", cls + " is-off");
      var a = placeLink(cls, l, p);
      a.setAttribute("aria-label", word + " part: " + p.title);
      a.title = p.title;
      return a;
    }
    bar.fill = function () {
      if (!parts.length) return;
      var now = placeNow(l, parts), here = parts[now];
      var menu = el("details", "bar-menu"), sum = el("summary"), list = el("ol");
      sum.appendChild(el("span", "bar-n", "Part " + here.part + " of " + parts.length));
      sum.appendChild(el("span", "bar-here", here.title));
      parts.forEach(function (p, i) {
        var li = el("li"), a = placeLink(null, l, p, p.part + ". " + p.title);
        if (i === now) a.setAttribute("aria-current", "step");
        li.appendChild(a);
        list.appendChild(li);
      });
      menu.appendChild(sum);
      menu.appendChild(list);
      menu.addEventListener("keydown", function (evt) {
        if (evt.key !== "Escape" || !menu.open) return;
        menu.open = false;
        sum.focus();
      });
      turn.textContent = "";
      turn.appendChild(arrow("bar-go", "Previous", parts[now - 1]));
      turn.appendChild(menu);
      turn.appendChild(arrow("bar-go is-next", "Next", parts[now + 1]));
    };
    bar.fill();
    return bar;
  }
  document.addEventListener("click", function (evt) {
    var menu = document.querySelector(".bar-menu[open]");
    if (menu && !menu.contains(evt.target)) menu.open = false;

    /* A link in the text of a lesson moves you the same way as the menus do. */
    var a = evt.target.closest(".prose a[href^='#']");
    if (!a || evt.defaultPrevented || evt.metaKey || evt.ctrlKey || evt.shiftKey) return;
    var to = viewAt(a.getAttribute("href"));
    if (to.kind !== "lesson") return;
    evt.preventDefault();
    goPlace(lessonById(to.id), { step: to.step, part: to.step ? 0 : to.part });
  });

  /* The right-hand column of Read: what is on the page, and what the lesson is for.
     The list follows the page, so it is read from the panel and never written here. */
  var followScroll = null;
  (function () {
    var waiting = false;
    window.addEventListener("scroll", function () {
      if (waiting || !followScroll) return;
      waiting = true;
      window.requestAnimationFrame(function () { waiting = false; if (followScroll) followScroll(); });
    }, { passive: true });
  })();

  function stepAside(l, panel, parts) {
    var side = el("aside", "step-side");
    var inner = el("div", "step-side-inner");

    var heads = [].slice.call(panel.querySelectorAll("h2")).filter(function (h) {
      return !h.closest("details");
    });
    if (heads.length > 1) {
      var called = parts.length ? "In this part" : "On this step";
      var box = el("div", "side-here");
      box.appendChild(el("div", "side-k", called));
      var list = el("nav", "side-toc");
      list.setAttribute("aria-label", called);
      var links = heads.map(function (h) {
        return button("side-link", h.textContent, function () {
          h.scrollIntoView({ block: "start", behavior: "smooth" });
        });
      });
      var partOf = heads.map(function (h) {
        return parts.filter(function (p) { return p.node.contains(h); })[0];
      });
      links.forEach(function (b) { list.appendChild(b); });
      box.appendChild(list);
      inner.appendChild(box);

      /* Only the part you are reading shows its sections, if it has more than one. */
      followScroll = function () {
        var best = -1;
        heads.forEach(function (h, i) {
          if (partOf[i] && partOf[i].node.hidden) return;
          if (best < 0 || h.getBoundingClientRect().top - 140 <= 0) best = i;
        });
        links.forEach(function (b, i) {
          b.classList.toggle("on", i === best);
          b.hidden = partOf[i] !== partOf[best];
        });
        box.hidden = links.filter(function (b) { return !b.hidden; }).length < 2;
      };
      /* The panel is not in the document yet, so every heading measures at 0.
         Wait for layout before deciding which one you are next to. */
      window.requestAnimationFrame(function () { if (followScroll) followScroll(); });
    }

    var tpl = document.getElementById("lesson-" + l.id + "-brief");
    var outcomes = tpl ? [].slice.call(tpl.content.querySelectorAll(".brief-outcomes li")) : [];
    if (outcomes.length) {
      var goals = el("div", "side-goals");
      goals.appendChild(el("div", "side-k", "You will be able to"));
      var goalList = el("ul", "side-list");
      outcomes.forEach(function (li) {
        var strong = li.querySelector("strong");
        goalList.appendChild(el("li", null, (strong ? strong.textContent : li.textContent).replace(/\.$/, "")));
      });
      goals.appendChild(goalList);
      inner.appendChild(goals);
    }

    if (!inner.children.length) return null;
    side.appendChild(inner);
    return side;
  }

  /* ---------- the functions of a lesson ----------
     Implement and Compare are the same list, with one row for each function. A row opens to
     show the rest of it, and is still open when the page is drawn again. */
  var openRows = {};

  function functionRow(l, step, e, right, build) {
    var key = "fn-" + [l.id.replace(/\./g, "-"), step, e.name].join("-");
    var row = el("section", "fn"), top = el("div", "fn-top"), body = el("div", "fn-body");
    row.setAttribute("data-head", e.name);
    var head = button("fn-head", null, function () { row.show(body.hidden); });
    head.id = key;
    head.setAttribute("aria-controls", key + "-body");
    body.id = key + "-body";
    head.appendChild(el("span", "fn-n", String((l.exercises || []).indexOf(e.at || e) + 1)));
    var text = el("span", "fn-text");
    text.appendChild(el("code", "fn-name", e.name));
    text.appendChild(el("span", "fn-sum", e.summary));
    head.appendChild(text);
    if (right) head.appendChild(el("span", "fn-right", right));
    top.appendChild(head);
    row.appendChild(top);
    row.appendChild(body);
    function draw(on) {
      if (!on && stopFilm && body.querySelector(".player")) stopFilm();
      if (on && !body.firstChild) { build(body); highlight(body); }
      body.hidden = !on;
      row.classList.toggle("is-open", on);
      head.setAttribute("aria-expanded", on ? "true" : "false");
    }
    row.show = function (on) { openRows[key] = on; draw(on); };
    /* How it stands before you touch it, which is not remembered: a new row can be next. */
    row.start = function (on) { draw(key in openRows ? openRows[key] : on); };
    return row;
  }

  /* Text from a file, with `code` in it. */
  function withCode(cls, text) {
    return sentence(text.split("`").map(function (t, i) { return i % 2 ? { code: t } : t; })
      .filter(function (t) { return t; }), cls);
  }
  function codeBox(text, cls) {
    var pre = el("pre", "fn-code");
    pre.appendChild(el("code", cls || "language-python", text));
    return pre;
  }

  /* ---------- step 2 ---------- */
  /* What the tests look for is written once, in exercises.html, and each line of it says which
     functions it is about. */
  function testNotes(tpl) {
    var notes = {};
    if (tpl) [].slice.call(tpl.content.querySelectorAll("[data-for]")).forEach(function (li) {
      li.getAttribute("data-for").split(" ").forEach(function (name) { (notes[name] = notes[name] || []).push(li); });
    });
    return notes;
  }

  function implementRows(l, tpl) {
    var box = el("div", "fns"), notes = testNotes(tpl), next = stillOpen(l)[0];
    (l.exercises || []).forEach(function (e) {
      var runner = exerciseResult(l.id, e.name), on = exerciseChecked(l, e);
      var row = functionRow(l, "implement", e, e.optional ? "Optional" : ruleText(e), function (body) {
        (e.doc || []).forEach(function (d) {
          body.appendChild(d.code ? codeBox(d.code, "language-plaintext") : sentence(d.text, "fn-p"));
        });
        if (!notes[e.name]) return;
        body.appendChild(el("h3", "fn-k", "What the tests check"));
        var list = el("ul", "fn-list");
        notes[e.name].forEach(function (li) { list.appendChild(li.cloneNode(true)); });
        body.appendChild(list);
      });
      if (on) row.classList.add("is-done");

      var tick = button("fn-tick", null, function () {
        /* Ticked: this row closes, and the next one to write opens. */
        if (!on) row.show(false);
        toggleChecked(l.id, e.name);
      });
      tick.id = row.querySelector(".fn-head").id + "-tick";
      tick.setAttribute("aria-pressed", on ? "true" : "false");
      tick.setAttribute("aria-label", e.name + (on ? " is done" : ": mark as done"));
      if (runner) {
        tick.disabled = true;
        tick.title = "Read from site/progress.json, written by the test runner";
        if (runner.message) row.appendChild(el("p", "fn-msg", runner.message));
      }
      row.firstChild.insertBefore(tick, row.firstChild.firstChild);
      row.start(e === next);
      box.appendChild(row);
    });
    return box;
  }

  /* ---------- step 3 ---------- */
  /* walkthrough.html has a heading for each function, or for two of them: "4 and 5 — projection".
     The text goes into the row of the last one named, and a figure into the row it is tagged
     with, so everything about a function is in one place. */
  function longerText(l) {
    var tpl = document.getElementById("lesson-" + l.id + "-walkthrough"), out = { figures: {}, text: {} };
    if (!tpl) return out;
    var root = tpl.content.cloneNode(true).querySelector(".prose"), into = null;
    [].slice.call(root.querySelectorAll("figure[data-solution]")).forEach(function (f) {
      out.figures[f.getAttribute("data-solution")] = f;
      f.remove();
    });
    [].slice.call(root.children).forEach(function (n) {
      var named = n.tagName === "H2" && n.textContent.trim().match(/^(\d+)(?: and (\d+))?\s*—\s*(.+)$/);
      if (named) {
        into = { title: named[3], heading: n.textContent.trim(), body: el("div", "prose") };
        out.text[named[2] || named[1]] = into;
      } else if (into) into.body.appendChild(n);
    });
    return out;
  }

  function compareRows(l) {
    var box = el("div", "fns"), more = longerText(l), answers = {}, parts = {};
    (l.solutions || []).forEach(function (s) { answers[s.name] = s; });
    ((l.answers || {}).parts || []).forEach(function (p) { parts[p.exercise] = p; });
    scoredExercises(l).forEach(function (e, i) {
      var s = answers[e.name], part = parts[e.name], n = String(i + 1), long = more.text[n];
      var row = functionRow(l, "compare", s ? { name: e.name, summary: s.headline, at: e } : e, "", function (body) {
        function section(title, text) {
          body.appendChild(el("h3", "fn-k", title));
          body.appendChild(withCode("fn-p", text));
        }
        if (part) body.appendChild(filmLine(l.answers, "Watch this function explained", part));
        if (s) {
          body.appendChild(el("h3", "fn-k", "Our code"));
          body.appendChild(codeBox(s.code));
          section("How it works", s.mechanism);
        }
        if (more.figures[n]) body.appendChild(more.figures[n].cloneNode(true));
        if (s) section("Why this way", s.why);
        if (s && s.trap) section("Easy to get wrong", s.trap);
        if (long && long.body.firstChild) {
          var text = long.body.cloneNode(true);
          body.appendChild(s ? fold("More detail: " + long.title, text) : text);
        }
      });
      if (long) row.setAttribute("data-also", long.heading);
      row.start(false);
      box.appendChild(row);
    });
    return box;
  }

  function walkthroughGate(l, openAnyway, backToExercises) {
    var open = stillOpen(l);
    var box = el("div", "gate");
    box.appendChild(el("h2", "step-h2", "This opens when your exercises are done"));

    var left = el("p");
    left.appendChild(document.createTextNode("Still to do: "));
    open.forEach(function (e, i) {
      if (i) left.appendChild(document.createTextNode(", "));
      left.appendChild(el("code", null, e.name));
    });
    left.appendChild(document.createTextNode("."));
    box.appendChild(left);
    box.appendChild(el("p", null,
      "Reading finished code feels like understanding it, and a week later you cannot write it. " +
      "Write yours first, even if it is slow or untidy. Then the comparison teaches you something."));

    var row = el("div", "gate-row");
    row.appendChild(button("btn-primary", "Back to the exercises", backToExercises));
    row.appendChild(button("btn-quiet", "Open it anyway", openAnyway));
    box.appendChild(row);
    return box;
  }

  /* The strip that ends a step by naming the next action. */
  function stepFooter(l, steps, i, show) {
    var name = steps[i].name;
    var foot = el("div", "stepfoot");
    var body = el("p", "body");
    var c = lessonCounts(l), open = stillOpen(l), act;

    function say(strong, rest) {
      body.appendChild(el("b", null, strong));
      body.appendChild(document.createTextNode(rest));
    }
    if (name === "lesson") {
      say("Next: ", "write the " + c.total + " functions yourself. That is most of the work, and most of the learning.");
      act = button("btn-primary", "Go to the exercises", function () { show(i + 1); });
    } else if (name === "exercises" && open.length) {
      say("Next: ", open[0].name + (open.length > 1 ? ", then " + (open.length - 1) + " more." : ", the last one."));
      act = button("btn-quiet", "Go to Compare", function () { show(i + 1); });
    } else if (name === "exercises") {
      say("All " + c.total + " done. ", "Now compare your code with ours.");
      act = button("btn-primary", "Go to Compare", function () { show(i + 1); });
    } else if (gateWalkthrough(l)) {
      return null;
    } else if (open.length) {
      say("Not finished yet: ", open.length + " of " + c.total + " functions still to write.");
      act = button("btn-primary", "Back to the exercises", function () { show(i - 1); });
    } else {
      var pool = writtenLessons(), next = pool[pool.indexOf(l) + 1];
      say("Lesson " + l.id + " is finished. ", next ? "Next: " + next.title + "." : "The next lesson is coming soon.");
      act = next ? lessonLink("btn-primary", next, "Go to lesson " + next.id)
        : phaseLink("btn-primary", l.phase, "See what comes next");
    }
    foot.appendChild(body);
    foot.appendChild(act);
    return foot;
  }

  function buildLesson(l) {
    var root = el("div", "lesson");

    var head = el("div", "lesson-head");
    head.appendChild(crumbs([button("crumb", "Home", goHome),
      phaseLink("crumb", l.phase, l.phase.number + ". " + l.phase.title), el("span", "crumb-now", l.id)]));
    head.appendChild(el("h1", "lesson-h1", l.title));

    var steps = stepsOf(l);
    if (activeTab[l.id] == null || activeTab[l.id] >= steps.length) activeTab[l.id] = 0;

    /* What the lesson is about belongs to Read. The other steps have work to show. */
    var onlyFirst = [];          /* shown with the first part, and out of the way after it */
    if (steps[activeTab[l.id]].name === "lesson") {
      onlyFirst.push(el("p", "lesson-lede", l.summary));
      onlyFirst.push(facts("phase-facts", ["Assumes", "Maths introduced"].map(function (k) {
        return [k, briefFact(l, k)];
      }).filter(function (f) { return f[1]; })));
      onlyFirst.forEach(function (n) { head.appendChild(n); });
    }

    var bar = el("div", "stepper");
    bar.setAttribute("role", "tablist");
    var panels = el("div", "panels");
    var entries = [];

    steps.forEach(function (step, i) {
      var tpl = document.getElementById("lesson-" + l.id + "-" + step.name);
      var slug = l.id.replace(/\./g, "-") + "-" + step.name;

      var panel = el("section", "panel");
      panel.id = "panel-" + slug;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", "step-" + slug);
      panel.tabIndex = 0;

      if (step.name === "lesson") {
        var watch = watchBlock(l);
        if (watch) { panel.appendChild(watch); onlyFirst.push(watch); }
        if (tpl) panel.appendChild(tpl.content.cloneNode(true));
      } else if (step.name === "exercises") {
        buildImplement(l, panel, tpl);
      } else if (gateWalkthrough(l)) {
        panel.appendChild(walkthroughGate(l, function () {
          unlockedWalkthrough[l.id] = true;
          render();
        }, function () {
          var at = 0;
          steps.forEach(function (st, n) { if (st.name === "exercises") at = n; });
          show(at);
        }));
      } else {
        buildCompare(l, panel);
      }

      panel.hidden = i !== activeTab[l.id];
      panels.appendChild(panel);

      var b = button("step-btn" + (stepDone(l, step.name) ? " is-done" : ""), null, function () { show(i); });
      b.id = "step-" + slug;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "panel-" + slug);
      b.setAttribute("aria-selected", i === activeTab[l.id] ? "true" : "false");
      b.tabIndex = i === activeTab[l.id] ? 0 : -1;
      b.appendChild(el("span", "step-label", (i + 1) + ". " + step.label));
      var state = stepState(l, step.name);
      if (state) b.appendChild(el("span", "step-n", state));
      b.addEventListener("keydown", function (evt) {
        var d = { ArrowRight: 1, ArrowLeft: -1 }[evt.key];
        var t = null;
        if (d != null) t = (i + d + entries.length) % entries.length;
        else if (evt.key === "Home") t = 0;
        else if (evt.key === "End") t = entries.length - 1;
        if (t == null) return;
        evt.preventDefault();
        var to = entries[t].btn.id;
        show(t);
        document.getElementById(to).focus();
      });
      bar.appendChild(b);
      entries.push({ btn: b, panel: panel, step: step });
    });

    stepJump = function (n) {
      if (n < 0 || n >= entries.length) return false;
      var to = entries[n].btn.id;
      show(n);
      document.getElementById(to).focus();
      return true;
    };

    function show(i) { showStep(l, i); }
    entries.forEach(function (e, j) { e.btn.classList.toggle("on", j === activeTab[l.id]); });
    markSeen(l.id, steps[activeTab[l.id]].name);
    root.appendChild(head);
    var live = entries[activeTab[l.id]], reading = live.step.name === "lesson";
    var places = lessonBar(l, bar, reading);
    root.appendChild(places);

    var band = el("div", "lesson-band");
    var inner = el("div", "lesson-inner");
    inner.appendChild(panels);

    highlight(panels);
    if (typeof Widgets !== "undefined") Widgets.mount(panels);

    var parts = reading ? splitParts(l, live.panel) : [];
    var onlyLast = [];
    var foot = stepFooter(l, steps, activeTab[l.id], show);
    if (foot) { live.panel.appendChild(foot); onlyLast.push(foot); }

    /* Reading has a list of what is on the page beside it. The other two steps are lists. */
    var aside = reading ? stepAside(l, live.panel, parts) : null;
    if (!reading) live.panel.classList.add("is-list");
    if (aside) {
      var cols = el("div", "step-cols");
      var main = el("div", "step-main");
      while (live.panel.firstChild) main.appendChild(live.panel.firstChild);
      cols.appendChild(main);
      cols.appendChild(aside);
      live.panel.appendChild(cols);
    }

    band.appendChild(inner);
    root.appendChild(band);

    var resTpl = document.getElementById("lesson-" + l.id + "-resources");
    if (resTpl && live.step.name === "lesson") {
      var res = fold("Optional: more to watch and read on this lesson", resTpl.content.cloneNode(true));
      inner.appendChild(res);
      onlyLast.push(res);
      highlight(res);
    }

    if (parts.length) {
      var goals = aside && aside.querySelector(".side-goals");
      if (goals) onlyFirst.push(goals);
      var turnTo = function (n) {
        n = Math.max(1, Math.min(parts.length, n));
        activePart[l.id] = n;
        parts.forEach(function (p) { p.node.hidden = p.n !== n; });
        onlyFirst.forEach(function (x) { x.hidden = n > 1; });
        onlyLast.forEach(function (x) { x.hidden = n < parts.length; });
        places.fill();
      };
      partJump = function (n) {
        /* Nothing is drawn again, so what you have answered on the page stays there. */
        turnTo(n);
        moveTo(standing(l.id));
        buildRail();
        closeRail();
        startUnderBar();
        parts[activePart[l.id] - 1].node.focus({ preventScroll: true });
        if (followScroll) followScroll();
      };
      turnTo(activePart[l.id] || 1);
    }
    /* Search opens a lesson at the heading it found. */
    headingJump = function (text) {
      var h = [].slice.call(live.panel.querySelectorAll("[data-head]")).filter(function (x) {
        return x.getAttribute("data-head") === text || x.getAttribute("data-also") === text;
      })[0];
      if (h) { if (h.show) h.show(true); else h.open = true; h.scrollIntoView({ block: "start" }); return; }
      h = [].slice.call(live.panel.querySelectorAll("h2")).filter(function (x) { return x.textContent.trim() === text; })[0];
      if (!h) return;
      var home = parts.filter(function (p) { return p.node.contains(h); })[0];
      if (home) partJump(home.n);
      h.scrollIntoView({ block: "start" });
    };
    return root;
  }

  /* The four things you do, over and over, in the order you do them. */
  function routine(l, c) {
    var list = el("ol", "routine");
    function step(title, text) {
      var li = el("li");
      li.appendChild(el("h3", null, title));
      var p = el("p", null, text);
      li.appendChild(p);
      list.appendChild(li);
      return p;
    }
    var open = step("Open exercises.py", "It is the only file you edit, and its path is above. If Python is not ready yet, do ");
    open.appendChild(pageLink(null, "setup", null, "Setup"));
    open.appendChild(document.createTextNode(" first."));
    step("Write one function", "The text under its name says what it must do. Your code replaces the line " +
      "that raises NotImplementedError.");
    step("Run the tests", "Type the command above in your terminal. PASS means it works, FAIL says what went " +
      "wrong, and TODO means you have not started it. In a new terminal, activate the environment again first.");
    step(c.fromRunner ? "Do the next one" : "Tick it off", c.fromRunner
      ? "The list below shows what your test runner found."
      : "Mark it in the list below, then start the next one.");
    return list;
  }

  function helpBlock() {
    var list = el("ul", "fn-list");
    [["Read the text inside the function again. ", "It says exactly what to return."],
     ["Print the values in between. ", "For an array, print its .shape as well."],
     ["Do it on paper first. ", "Take two small numbers, write down each step, then make the code do the same steps."],
     ["Ask for a smaller step, not for the answer. ", "That goes for people and for AI."]
    ].forEach(function (h) {
      var li = el("li");
      li.appendChild(el("strong", null, h[0]));
      li.appendChild(document.createTextNode(h[1]));
      list.appendChild(li);
    });
    return list;
  }

  function stepHead(title, status, done) {
    var head = el("div", "step-head");
    head.appendChild(el("h2", "step-h2", title));
    if (status) head.appendChild(el("p", "step-status" + (done ? " is-done" : ""), status));
    return head;
  }

  function buildImplement(l, panel, tpl) {
    var c = lessonCounts(l), all = c.done === c.total;
    panel.appendChild(stepHead("Write " + c.total + " functions",
      c.done + " of " + c.total + (c.fromRunner ? " passing" : " done"), all));
    var track = el("div", "step-track"), fill = el("span");
    fill.style.width = c.done / c.total * 100 + "%";
    track.appendChild(fill);
    panel.appendChild(track);

    var extra = tpl ? tpl.content.cloneNode(true) : document.createDocumentFragment();
    var lead = extra.querySelector("[data-lead]");
    if (lead) panel.appendChild(el("p", "step-lead", lead.textContent));

    var kit = el("dl", "kit");
    [["Write in", l.dir + "/exercises.py"], ["Test with", "progress " + l.id]].forEach(function (k) {
      var pair = el("div"), dd = el("dd");
      dd.appendChild(commandChip(k[1], "cmdchip plain"));
      pair.appendChild(el("dt", null, k[0]));
      pair.appendChild(dd);
      kit.appendChild(pair);
    });
    panel.appendChild(kit);
    panel.appendChild(fold("How to do an exercise, step by step", routine(l, c), !c.done));

    panel.appendChild(implementRows(l, tpl));
    panel.appendChild(el("p", "fn-foot", c.fromRunner
      ? "These results come from your test runner. This page never invents a pass."
      : "You tick these yourself, and they are saved in this browser."));

    var folds = el("div", "folds");
    folds.appendChild(fold("If you are stuck", helpBlock()));
    /* What this lesson adds: each heading in its exercises.html is something to open. */
    var into = null;
    [].slice.call((extra.querySelector(".prose") || extra).children).forEach(function (n) {
      if (n.tagName === "H2") {
        into = el("div", "prose");
        folds.appendChild(fold(n.textContent.trim(), into, all && /pass/.test(n.textContent)));
      } else if (into && !n.querySelector("[data-for]")) into.appendChild(n);
    });
    panel.appendChild(folds);
  }

  /* The card that closes Compare, read at build time out of the lesson's own
     stretch.py. Every lesson asks for a different stretch, so none of this can
     be written here; a lesson with no stretch file has no l.stretch and no card. */
  function stretchNote(s) {
    var box = el("div", "notebox");
    box.appendChild(el("h3", null, "The stretch exercise"));
    s.blurb.forEach(function (para) {
      var p = el("p");
      p.appendChild(sentence(para));
      box.appendChild(p);
    });
    if (s.command) box.appendChild(commandChip(s.command, "cmdchip plain"));
    return box;
  }

  function buildCompare(l, panel) {
    var cards = (l.solutions || []).length;
    panel.appendChild(stepHead(cards ? "Compare your code with ours" : "How each function works"));
    panel.appendChild(el("p", "step-lead", cards
      ? "Keep your exercises.py open beside this page. Open one function at a time, and find one thing " +
        "that we did differently."
      : "Keep your exercises.py open beside this page and check your reasoning against ours. Our own code " +
        "for this lesson is not published yet."));

    /* The film of the answers is offered here and nowhere else, so it is behind the same gate as
       they are. Each function has its own part of it, and this is the whole of it. */
    if (l.answers) panel.appendChild(filmLine(l.answers, "Watch all " + cards + " in one film"));
    panel.appendChild(compareRows(l));

    var closeTpl = document.getElementById("lesson-" + l.id + "-closeout");
    if (closeTpl) panel.appendChild(closeTpl.content.cloneNode(true));

    var after = l.watch && l.watch.after;
    if (l.stretch || after) {
      panel.appendChild(el("h2", "step-h2 is-next", "Optional: go further"));
      if (l.stretch) panel.appendChild(stretchNote(l.stretch));
      if (after) panel.appendChild(outsideRow(after));
    }
  }

  function siteFoot() {
    var foot = el("footer", "site-foot");
    foot.appendChild(el("span", null, "ML From Scratch is free and open source."));
    var links = el("span", "site-foot-links");
    links.appendChild(outLink(null, REPO, "GitHub"));
    links.appendChild(outLink(null, CHANNEL, "YouTube"));
    foot.appendChild(links);
    return foot;
  }

  /* ---------- render ---------- */
  /* Set by buildLesson while a lesson is on screen; nothing else answers 1-4. */
  var stepJump = null;
  var partJump = null;         /* the same, for turning to a part of the reading */
  var headingJump = null;

  function render() {
    stepJump = partJump = headingJump = null;
    followScroll = null;
    var pane = document.getElementById("pane");
    var focused = pane.contains(document.activeElement) && document.activeElement.id;
    pane.textContent = "";

    if (view.kind === "lesson") {
      var l = lessonById(view.id);
      pane.appendChild(l ? buildLesson(l) : buildHome());
    } else if (view.kind === "setup") {
      pane.appendChild(buildSetup());
    } else if (view.kind === "phase") {
      pane.appendChild(buildPhase(phaseByNumber(view.id)));
    } else {
      pane.appendChild(buildHome());
    }

    pane.appendChild(siteFoot());
    /* The page is drawn again after every tick; the keyboard stays where it was. */
    var again = focused && document.getElementById(focused);
    if (again) again.focus({ preventScroll: true });

    var named = view.kind === "lesson" ? view.id + " " + lessonById(view.id).title
      : view.kind === "phase" ? view.id + ". " + phaseByNumber(view.id).title
      : view.kind === "setup" ? "Setup" : null;
    document.title = (named ? named + " | " : "") + "ML From Scratch";

    var c = checkedTotals();
    document.getElementById("stat-count").textContent = c.done + " of " + c.total + " exercises";
    document.getElementById("stat-bar").style.width =
      (c.total ? c.done / c.total * 100 : 0) + "%";
    document.getElementById("topstat").title = c.fromRunner
      ? "Exercises passing, read from site/progress.json"
      : "Exercises you have ticked off, stored in this browser";
    buildRail();

    closeRail();
  }

  /* ---------- navigation chrome ---------- */
  var rail = document.getElementById("rail");
  var toggle = document.getElementById("railtoggle");

  document.getElementById("brand").addEventListener("click", goHome);
  document.getElementById("searchbtn").addEventListener("click", openPalette);
  document.getElementById("search-key").textContent = SEARCH_KEY;
  window.addEventListener("popstate", function () {
    clearing = false;
    var was = view;
    readAddress();
    if (partJump && was.kind === "lesson" && view.kind === "lesson" && was.id === view.id && !view.step) { partJump(view.part); return; }
    saveView();
    revealInRail();
    render();
  });
  /* On a small screen the menu covers the page, so it goes away once you have chosen. */
  function closeRail() {
    if (!window.matchMedia("(max-width: 940px)").matches) return;
    rail.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", function () {
    rail.hidden = !rail.hidden;
    toggle.setAttribute("aria-expanded", rail.hidden ? "false" : "true");
  });

  var narrow = window.matchMedia("(max-width: 940px)");
  narrow.addEventListener("change", function () {
    rail.hidden = narrow.matches;
    toggle.setAttribute("aria-expanded", "false");
  });

  /* ---------- theme ----------
     head.html already applied any saved choice before first paint; this only
     wires the control and keeps it in sync. No stored value means no attribute,
     which leaves prefers-color-scheme in charge. */
  var THEME_KEY = "mlfs:theme:v1";
  var themeButton = document.getElementById("theme");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function effectiveTheme() {
    return document.documentElement.getAttribute("data-theme") ||
           (darkQuery.matches ? "dark" : "light");
  }
  function syncTheme() {
    var other = effectiveTheme() === "dark" ? "light" : "dark";
    themeButton.setAttribute("aria-label", "Switch to the " + other + " theme");
    themeButton.title = "Switch to the " + other + " theme";
    themeButton.setAttribute("data-now", effectiveTheme());
  }
  themeButton.addEventListener("click", function () {
    var next = effectiveTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    syncTheme();
  });
  /* Follow the OS until the reader makes a choice of their own. */
  if (darkQuery.addEventListener) {
    darkQuery.addEventListener("change", function () {
      if (!document.documentElement.getAttribute("data-theme")) syncTheme();
    });
  }
  syncTheme();

  if (narrow.matches) rail.hidden = true;
  restoreLast();
  readAddress();
  saveView();
  wirePalette();
  loadProgress();
  render();
})();
