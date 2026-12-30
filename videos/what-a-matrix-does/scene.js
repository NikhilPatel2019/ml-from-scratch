/* "What does a matrix actually do?" — the full lesson on reading a matrix.
 *
 * SCRIPT is the lesson: what is said, in order. The film times itself to the voice, so a
 * line can be rewritten, added or removed and everything after it moves. Each chapter below
 * draws from the moments its own lines are spoken.
 *
 * Numbers are said as movements ("two right, one up") and shown as coordinates. Read aloud,
 * "one, three" is thirteen.
 */
var SCENE = (function () {
  "use strict";
  var K = KIT, C = K.C, ease = K.ease;
  var FPS = 30, W = 1920, H = 1080, LEFT = 110;

  var SCRIPT = [
    { chapter: "Four numbers that move a picture", key: "hook", id: "h1", say: "Here is a picture. And here are four numbers." },
    { id: "h2", say: "Change one of the numbers, and the picture stretches." },
    { id: "h3", say: "Change them again, and it leans over. Or it turns. Or it gets crushed flat, onto a line." },
    { id: "h4", say: "This little grid of numbers is called a matrix, and it is doing all of that.", gap: 0.7 },
    { id: "h5", say: "By the end of this video, you will be able to look at a matrix and see what it does, before you calculate anything." },
    { id: "h6", say: "You do not need to remember any maths for this. We will build it up from one idea: an arrow." },

    { chapter: "An arrow is an instruction", key: "arrow", id: "a1", say: "Start with a flat sheet of squared paper. Mark one point on it, and call it the origin. Every arrow will start from there." },
    { id: "a2", say: "An arrow is an instruction for how to move. This one says: go three steps right, and then two steps up.", gap: 0.8 },
    { id: "a3", say: "We write that as two numbers, one above the other. The top number is how far right. The bottom number is how far up.", gap: 0.7 },
    { id: "a4", say: "A minus sign means go the other way. So with minus one on top, we go one step left instead.", gap: 0.8 },
    { id: "a5", say: "A list of numbers that you can read as a movement is called a vector. That is all the word means." },

    { chapter: "Two arrows can build every other arrow", key: "basis", id: "b1", say: "Now look at two very plain arrows. One step right. And one step up. Let us call them the blue arrow and the orange arrow." },
    { id: "b2", say: "Their proper name is the basis vectors, and here is why they matter. With these two, you can build any arrow you like." },
    { id: "b3", say: "Take our first arrow again: three right, two up. That is three copies of the blue arrow, and then two copies of the orange one.", gap: 0.8 },
    { id: "b4", say: "So those two numbers are really a recipe. Three of the blue arrow, plus two of the orange arrow.", gap: 0.8 },
    { id: "b5", say: "Every point on the sheet has its own recipe, and every recipe uses the same two arrows. Hold on to that thought. Everything else follows from it.", gap: 0.8 },

    { chapter: "What the columns of a matrix say", key: "columns", id: "c1", say: "Here is the question that makes matrices easy. What happens if we pick up those two arrows, and put them down somewhere else?" },
    { id: "c2", say: "Let us send the blue arrow to a new place: two right, and none up.", gap: 0.8 },
    { id: "c3", say: "And let us send the orange arrow here: one left, and three up.", gap: 0.8 },
    { id: "c4", say: "Now, how would you tell a friend what we did? You would write down where each arrow landed." },
    { id: "c5", say: "Blue landed two right, none up. That goes in the first column. Orange landed one left, three up. That goes in the second column.", gap: 0.8 },
    { id: "c6", say: "And that is a matrix. You can read it as a note that says where two arrows went.", gap: 0.8 },
    { id: "c7", say: "So when you meet a matrix, read it in columns. The first column is where the blue arrow lands. The second column is where the orange arrow lands.", gap: 0.9 },

    { chapter: "Where every other point goes", key: "point", id: "d1", say: "Now for the useful part. We moved two arrows. Where does everything else go?" },
    { id: "d2", say: "Take the point two right and one up. Before we move anything, its recipe is two blue arrows, plus one orange arrow.", gap: 0.7 },
    { id: "d3", say: "Now watch what happens when the arrows move. The recipe does not change. It is still two blue, plus one orange. Only the arrows are different.", gap: 0.9 },
    { id: "d4", say: "So let us work it out. Two of the new blue arrow: that takes us four steps right.", gap: 0.6 },
    { id: "d5", say: "One of the new orange arrow: that takes us one step back to the left, and three steps up.", gap: 0.6 },
    { id: "d6", say: "Put them together. Four, take away one, is three across. And three up. So that is where our point lands.", gap: 0.8 },
    { id: "d7", say: "This is what it means to multiply a matrix by a vector. Same recipe, new arrows.", gap: 0.9 },
    { id: "d8", say: "Your turn. Take the point three right and one up. Where does this matrix send it? Pause the video, and work it out.", hold: 6 },
    { id: "d9", say: "Three of the new blue arrow is six steps right. One of the new orange arrow is one step back, and three up. So it lands five across, and three up.", gap: 0.8 },
    { id: "d10", say: "If you got that, you can multiply a matrix by a vector. There is nothing more to it.", gap: 0.8 },

    { chapter: "Why the whole grid follows", key: "grid", id: "e1", say: "We did one point at a time. Now let us see every point at once. Watch the whole sheet follow the two arrows.", gap: 1.4 },
    { id: "e2", say: "Notice what stayed the same. Straight lines are still straight. Lines that ran side by side still do. The gaps between them are still even. And the origin has not moved.", gap: 0.8 },
    { id: "e3", say: "That is not luck. Adding one more blue arrow to a recipe always moves you by the same amount, wherever you started from. So the sheet can stretch, and it can tilt, but it can never bend.", gap: 0.8 },
    { id: "e4", say: "A movement like this is called linear. That is the linear, in linear algebra.", gap: 0.8 },

    { chapter: "The row-by-column method is the same thing", key: "rows", id: "f1", say: "You may have been taught a different method at school. Go along a row, go down the vector, multiply in pairs, and add. Let us try it on our first point." },
    { id: "f2", say: "Top row. Two times two is four. Minus one times one is minus one. Together, that makes three.", gap: 0.6 },
    { id: "f3", say: "Bottom row. Zero times two is nothing. Three times one is three. So that makes three as well.", gap: 0.7 },
    { id: "f4", say: "Three across, three up. It is the same answer as before, because it is the same arithmetic, done in a different order.", gap: 0.7 },
    { id: "f5", say: "So use the rows when you want to calculate. Use the columns when you want to understand.", gap: 0.8 },

    { chapter: "Practice: read four matrices", key: "quiz", id: "g1", say: "Let us practise reading. I will show you a matrix. Look at its two columns, and picture where the arrows go, before I show you." },
    { id: "g2", say: "Here is the first one.", hold: 4 },
    { id: "g2b", say: "The blue arrow becomes twice as long. The orange arrow stays where it was. So everything gets twice as wide.", gap: 1.1 },
    { id: "g3", say: "The second one.", hold: 4 },
    { id: "g3b", say: "This time blue stays, and orange leans over to the right. The bottom edge does not move, and the top slides sideways.", gap: 1.1 },
    { id: "g4", say: "The third one.", hold: 4 },
    { id: "g4b", say: "Blue flips over to point left, and orange stays. So this matrix is a mirror.", gap: 1.1 },
    { id: "g5", say: "And the last one.", hold: 4 },
    { id: "g5b", say: "Blue now points up. Orange now points left. Both arrows have made a quarter turn, so the whole picture has made a quarter turn.", gap: 1.1 },
    { id: "g6", say: "Notice that you did not need four formulas. Each time, you read two arrows.", gap: 0.8 },

    { chapter: "When a matrix crushes everything flat", key: "flat", id: "i1", say: "Now for a strange one. Blue goes two right, and one up. Orange goes one left, and half a step down.", gap: 0.7 },
    { id: "i2", say: "Look at the arrows. They both lie along the same line. So every recipe you make from them stays on that line, and the whole sheet is crushed onto it.", gap: 1.0 },
    { id: "i3", say: "Something has been lost here, and it is worth seeing exactly what. Take the point one right, two up. One blue takes us out along the line. Two orange bring us all the way back. We land on the origin.", gap: 0.8 },
    { id: "i4", say: "But the origin also lands on the origin. Two different starting points, and one landing point.", gap: 0.7 },
    { id: "i5", say: "So if I tell you that a point ended up here, you cannot tell me where it came from. No matrix can undo this one.", gap: 0.8 },
    { id: "i6", say: "A matrix like this is called singular, and you can spot one from its columns. They point along the same line.", gap: 0.8 },

    { chapter: "The same idea in three dimensions", key: "space", id: "j1", say: "Does this only work on flat paper? Not at all. Let us add a third arrow, pointing straight up off the page." },
    { id: "j2", say: "Three arrows, so the matrix has three columns. And each arrow now needs three numbers: how far right, how far back, and how far up.", gap: 0.7 },
    { id: "j3", say: "The rule has not changed. Each column says where one arrow lands, and all of space follows along.", gap: 1.0 },
    { id: "j4", say: "It can go flat, too. Drop the third arrow onto the floor, and the cube goes down with it.", gap: 0.9 },
    { id: "j5", say: "Now look along the floor from the side. There is no height left at all, and no matrix can bring it back.", gap: 1.0 },

    { chapter: "Why machine learning is full of matrices", key: "ml", id: "k1", say: "So why does machine learning use matrices everywhere? Because data is made of arrows too." },
    { id: "k2", say: "Describe a house by its size and its age, and you have two numbers. That is one arrow, or one point on the sheet. A thousand houses are a thousand points.", gap: 0.7 },
    { id: "k3", say: "A layer in a neural network moves all of those points with a matrix. Then it adds a shift, and a small bend, and passes them on to the next layer.", gap: 0.8 },
    { id: "k4", say: "Nobody picks the numbers in that matrix by hand. Training means changing them a little at a time. That moves the arrows, and the points follow, until they land somewhere useful. Here, the two groups end up on two sides of a line.", gap: 1.0 },
    { id: "k5", say: "When you hear that a model has billions of numbers inside it, most of them are sitting in matrices, telling arrows where to land.", gap: 0.8 },

    { chapter: "What to remember", key: "recap", id: "l1", say: "Let us bring it together. There are three things to remember." },
    { id: "l2", say: "One. The columns of a matrix are where the arrows land.", gap: 0.9 },
    { id: "l3", say: "Two. Every point keeps its recipe, and follows the arrows.", gap: 0.9 },
    { id: "l4", say: "Three. If the arrows fall onto one line, everything goes flat, and you cannot get it back.", gap: 1.2 },
    { id: "l5", say: "Here is one to take away with you. What does this matrix do? Read its columns, ask where each arrow lands, and tell me in the comments.", hold: 3 },
    { id: "l6", say: "If you would like to write this yourself, in code, there is a free lesson linked below. And the next question is a good one: how do you undo a matrix? Thank you for watching.", hold: 9 }
  ];

  var TL = K.timeline(SCRIPT, typeof TIMING === "undefined" ? {} : TIMING, FPS), at = TL.at, end = TL.end;

  var I = [[1, 0], [0, 1]], M = [[2, 0], [-1, 3]], LINE = [[2, 1], [-1, -0.5]];

  /* ---------- words ---------- */
  function shownAt(t, from, to) { return to == null ? ease(t, from, 0.5) : K.during(t, from, to, 0.35); }
  function note(g, t, from, to, s, y, o) {
    o = o || {};
    var a = shownAt(t, from, to);
    if (a > 0) K.text(g, s, o.x || LEFT, y + (1 - a) * 10, (o.weight || 500) + " " + (o.size || 56) + "px " + (o.font || K.DISPLAY), o.color || C.ink, o.align, a);
  }
  function sum(g, t, from, to, parts, y, size) {
    var a = shownAt(t, from, to);
    if (a > 0) K.rich(g, parts, LEFT, y, "500 " + (size || 46) + "px " + K.MONO, a);
  }
  var ink = C.ink, dim = C.ink2, blue = C.a, orange = C.b;

  var CHAPTER = {
    hook: function (g, t) {
      var S = K.sheet(150, 1430, 690);
      var cols = K.track(t, I, [[at("h2", 0.45), [[1.7, 0], [0, 1]]], [at("h3", 0.12), [[1, 0], [0.9, 1]], 1], [at("h3", 0.48), [[0, 1], [-1, 0]], 1, "turn"],
        [at("h3", 0.68), [[1.3, 0.65], [-0.9, -0.45]], 1.1], [at("h4", 0.35), I, 1.6]]);
      K.grid(g, S, 1, cols, 0.75 * ease(t, at("h2"), 1));
      K.letter(g, S, cols, ease(t, at("h1"), 0.8));
      K.matrix(g, cols, 430, 400, 120, ease(t, at("h1", 0.55), 0.6), { wide: 2.6 });
      note(g, t, at("h4", 0.35), at("h5"), "a matrix", 700, { size: 78 });
      note(g, t, at("h5", 0.3), at("h6"), "Look at a matrix, and see", 690);
      note(g, t, at("h5", 0.45), at("h6"), "what it does.", 760);
      note(g, t, at("h6", 0.5), null, "It starts with one idea:", 690);
      note(g, t, at("h6", 0.8), null, "an arrow.", 760);
    },

    arrow: function (g, t) {
      var S = K.sheet(145, 1240, 740), turned = ease(t, at("a4", 0.5), 1.2);
      var v = [K.mix(3, -1, turned), 2], still = turned === 0 || turned === 1 ? 1 : 0;
      K.grid(g, S, ease(t, at("a1"), 1));
      var right = ease(t, at("a2", 0.52), 0.9), up = ease(t, at("a2", 0.8), 0.7);
      K.dashed(g, S.at([0, 0]), S.at([v[0] * right, 0]), C.ink3, 8, right > 0 ? 1 : 0, [2, 18]);
      K.dashed(g, S.at([v[0], 0]), S.at([v[0], v[1] * up]), C.ink3, 8, up > 0 ? 1 : 0, [2, 18]);
      var grow = ease(t, at("a2", 0.1), 0.9);
      K.arrow(g, S.at([0, 0]), S.at([v[0] * grow, v[1] * grow]), C.ink, 15, grow > 0 ? 1 : 0);
      K.dot(g, S.at([0, 0]), 13 * ease(t, at("a1", 0.45), 0.5), C.ink);
      K.label(g, "origin", S.x - 20, S.y + 56, C.ink2, ease(t, at("a1", 0.55), 0.5) * (1 - ease(t, at("a2", 0.4), 0.4)));
      var mid = S.at([v[0] / 2, 0]), side = S.at([v[0], v[1] / 2]), lead = turned > 0.5 ? -26 : 26;
      K.label(g, turned > 0.5 ? "1 left" : "3 right", mid[0], S.y + 56, C.ink, still * right, "center", 36);
      K.label(g, "2 up", side[0] + lead, side[1] + 12, C.ink, still * up, turned > 0.5 ? "right" : "left", 36);
      var a = ease(t, at("a3", 0.12), 0.6);
      if (a > 0) {
        K.vector(g, v, 240, 400, 130, C.ink, a);
        note(g, t, at("a3", 0.45), null, "how far right", 329, { x: 400, size: 48, color: dim });
        note(g, t, at("a3", 0.75), null, "how far up", 503, { x: 400, size: 48, color: dim });
      }
      note(g, t, at("a1", 0.1), at("a2"), "Squared paper,", 400);
      note(g, t, at("a1", 0.45), at("a2"), "and one marked point.", 470);
      note(g, t, at("a2", 0.08), at("a3"), "An arrow says", 400);
      note(g, t, at("a2", 0.08), at("a3"), "how to move.", 470);
      note(g, t, at("a4", 0.1), at("a5"), "A minus sign: go the other way.", 720);
      note(g, t, at("a5", 0.55), null, "a vector", 720, { size: 78 });
      note(g, t, at("a5", 0.1), null, "a list of numbers you can read as a movement", 800, { size: 38, color: dim });
    },

    basis: function (g, t) {
      var S = K.sheet(145, 1240, 740);
      K.grid(g, S, 1);
      var one = ease(t, at("b1", 0.28), 0.6), two = ease(t, at("b1", 0.45), 0.6);
      var stops = [[at("b3"), [3, 2]], [at("b5"), [1, 2]], [at("b5", 0.24), [2, -1]], [at("b5", 0.48), [-1, 2]]];
      var now = stops.filter(function (s) { return t >= s[0]; }).pop();
      if (now) {
        var first = now === stops[0], done = first ? 0.6 * ease(t, at("b3", 0.5), 1.6) + 0.4 * ease(t, at("b3", 0.8), 1.2) : ease(t, now[0] + 0.1, 1.2);
        K.arrow(g, S.at([0, 0]), S.at(now[1]), C.ink, 11, 0.45 * ease(t, now[0] + (first ? 0.6 : 0), 0.5));
        K.recipe(g, S, I, now[1], done, 1, 13);
        K.dot(g, S.at(now[1]), 12 * ease(done, 0.9, 0.1), C.ink);
        var v = ease(t, first ? at("b4", 0.1) : now[0], 0.4);
        K.vector(g, now[1], 240, 560, 110, [blue, orange], v);
        var n = now[1];
        if (v > 0) K.rich(g, [[K.tidy(n[0]) + " × ", ink], ["blue", blue]], 380, 502, "600 46px " + K.MONO, v);
        if (v > 0) K.rich(g, [[K.tidy(n[1]) + " × ", ink], ["orange", orange]], 380, 650, "600 46px " + K.MONO, v);
      }
      var plain = 1 - ease(t, at("b3"), 0.5);
      K.arrow(g, S.at([0, 0]), S.at([one, 0]), blue, 15, one * Math.max(plain, 0.0));
      K.arrow(g, S.at([0, 0]), S.at([0, two]), orange, 15, two * Math.max(plain, 0.0));
      K.dot(g, S.at([0, 0]), 13, C.ink);
      note(g, t, at("b1", 0.28), at("b3"), "blue: one step right", 330, { color: blue });
      note(g, t, at("b1", 0.45), at("b3"), "orange: one step up", 410, { color: orange });
      note(g, t, at("b2", 0.12), at("b3"), "the basis vectors", 560, { size: 78 });
      note(g, t, at("b3", 0.05), at("b4", 0.1), "3 right and 2 up,", 330);
      note(g, t, at("b3", 0.05), at("b4", 0.1), "built from two arrows.", 400);
      note(g, t, at("b4", 0.2), at("b5"), "The numbers are a recipe.", 300);
      note(g, t, at("b5", 0.05), null, "Every point has a recipe.", 300);
      note(g, t, at("b5", 0.35), null, "The same two arrows, every time.", 850, { size: 48, color: dim });
    },

    columns: function (g, t) {
      var S = K.sheet(140, 1190, 790);
      var cols = K.track(t, I, [[at("c2", 0.45), [[2, 0], [0, 1]], 1.3], [at("c3", 0.4), M, 1.4]]);
      K.grid(g, S, 1);
      K.pair(g, S, I, [0.28 * ease(t, at("c2", 0.45), 0.6), 0.28 * ease(t, at("c3", 0.4), 0.6)], 13);
      K.pair(g, S, cols, 1, 16);
      K.dot(g, S.at([0, 0]), 13, C.ink);
      K.label(g, "2 right, 0 up", S.at([2, 0])[0] + 26, S.y + 12, blue, ease(t, at("c2", 0.45) + 1.2, 0.5), "left", 36);
      K.label(g, "1 left, 3 up", S.at([-1, 3])[0] + 40, S.at([-1, 3])[1] - 22, orange, ease(t, at("c3", 0.4) + 1.3, 0.5), "left", 36);
      note(g, t, at("c1", 0.35), at("c4"), "Move the two arrows.", 300);
      note(g, t, at("c1", 0.75), at("c4"), "What happens?", 370);
      note(g, t, at("c4", 0.1), at("c5"), "How would you write", 300);
      note(g, t, at("c4", 0.2), at("c5"), "that down?", 370);
      var first = ease(t, at("c5", 0.12), 0.7), second = ease(t, at("c5", 0.62), 0.7);
      var lit = [Math.max(K.during(t, at("c5", 0.05), at("c5", 0.48)), K.during(t, at("c7", 0.32), at("c7", 0.62))),
        Math.max(K.during(t, at("c5", 0.52), end("c5") + 0.4), K.during(t, at("c7", 0.66), end("c7") + 0.8))];
      K.matrix(g, M, 420, 420, 150, ease(t, at("c5"), 0.5), { cols: [first, second], lit: lit });
      note(g, t, at("c6", 0.05), null, "a matrix", 720, { size: 78 });
      note(g, t, at("c6", 0.4), at("c7"), "a note that says where two arrows went", 795, { size: 42, color: dim });
      note(g, t, at("c7", 0.2), null, "Read it in columns.", 795, { size: 48, color: dim });
    },

    point: function (g, t) {
      var S = K.sheet(122, 1130, 800), turn = t >= at("d8");
      var cols = K.track(t, M, [[at("d2"), I, 1], [at("d3", 0.12), M, 2], [at("d8"), I, 0.9], [at("d9"), M, 1.6]]);
      var p = turn ? [3, 1] : [2, 1];
      K.grid(g, S, 1);
      var bare = 1 - ease(t, at("d2", 0.4), 0.5) + (turn ? 1 - ease(t, at("d8", 0.3), 0.5) : 0);
      K.pair(g, S, cols, K.clamp(bare), 16);
      var done = turn ? ease(t, at("d8", 0.3), 1.4) : ease(t, at("d2", 0.5), 1.8);
      var tip = [p[0] * cols[0][0] + p[1] * cols[1][0], p[0] * cols[0][1] + p[1] * cols[1][1]];
      var walking = K.during(t, at("d4"), end("d5") + 0.2, 0.3), again = K.during(t, at("d9", 0.25), at("d9", 0.75), 0.3);
      K.recipe(g, S, cols, p, done, 1, 15);
      K.dot(g, S.at([0, 0]), 12, C.ink);
      var left = turn ? ease(t, at("d9", 0.1), 0.6) : K.during(t, at("d3", 0.2), at("d8"), 0.4);
      K.dashed(g, S.at(p), S.at(tip), C.ink3, 5, 0.7 * left, [2, 16]);
      K.dot(g, S.at(p), 12, C.ink3, left);
      K.label(g, "was here", S.at(p)[0] + 24, S.at(p)[1] + 40, C.ink3, left, "left", 28);
      K.dot(g, S.at(tip), 17 * ease(done, 0.9, 0.1), C.ink);
      var start = turn ? "[3, 1]" : "[2, 1]", landed = turn ? "[5, 3]" : "[3, 3]";
      var where = S.at(tip), before = turn ? K.during(t, at("d8", 0.4), at("d9"), 0.3) : K.during(t, at("d2", 0.6), at("d3", 0.12), 0.3);
      K.label(g, start, where[0] + 26, where[1] - 24, C.ink, before, "left", 42);
      K.label(g, landed, where[0], where[1] - 40, C.ink, turn ? ease(t, at("d9", 0.82), 0.5) : K.during(t, at("d6", 0.7), at("d8"), 0.4), "center", 46);

      /* The sum along the top fills in as it is worked out. */
      var top = 200, m = K.matrix(g, M, 250, top, 66, 1, { lit: [Math.max(walking * (t < at("d5") ? 1 : 0), again * (t < at("d9", 0.45) ? 1 : 0)), Math.max(walking * (t >= at("d5") ? 1 : 0), again * (t >= at("d9", 0.45) ? 1 : 0))] });
      var v = turn ? ease(t, at("d8", 0.2), 0.5) : ease(t, at("d2", 0.1), 0.5);
      K.vector(g, p, 470, top, 66, [blue, orange], v);
      var equals = turn ? ease(t, at("d8", 0.4), 0.5) : ease(t, at("d6", 0.6), 0.5);
      K.text(g, "=", 575, top + 22, "600 60px " + K.MONO, dim, "center", equals);
      if (turn) K.text(g, "?", 690, top + 26, "600 80px " + K.MONO, dim, "center", K.during(t, at("d8", 0.4), at("d9", 0.75), 0.4));
      K.vector(g, turn ? [5, 3] : [3, 3], 690, top, 66, C.ink, turn ? ease(t, at("d9", 0.82), 0.5) : ease(t, at("d6", 0.6), 0.5) * (1 - ease(t, at("d8") - 0.3, 0.3)));

      note(g, t, at("d1", 0.55), at("d2"), "Where does everything else go?", 430);
      sum(g, t, at("d2", 0.55), at("d8"), [["2 × ", ink], ["blue", blue], [" + 1 × ", ink], ["orange", orange]], 430);
      note(g, t, at("d3", 0.4), at("d4"), "The recipe stays the same.", 540, { size: 50, color: dim });
      sum(g, t, at("d4", 0.45), at("d8"), [["2 × ", ink], ["[2, 0]", blue], ["   =  [4, 0]", ink]], 540);
      sum(g, t, at("d5", 0.4), at("d8"), [["1 × ", ink], ["[−1, 3]", orange], ["  =  [−1, 3]", ink]], 620);
      sum(g, t, at("d6", 0.15), at("d8"), [["together     =  [3, 3]", ink]], 720);
      note(g, t, at("d7", 0.6), at("d8"), "Same recipe, new arrows.", 850);
      note(g, t, at("d10", 0.15), null, "That is matrix multiplication.", 850);
      note(g, t, at("d8"), at("d9"), "Your turn.", 430, { size: 78 });
      K.thinking(g, t, end("d8") + 0.3, 5.8, LEFT, 560, 620);
      sum(g, t, at("d9"), null, [["3 × ", ink], ["blue", blue], [" + 1 × ", ink], ["orange", orange]], 430);
      sum(g, t, at("d9", 0.05), null, [["3 × ", ink], ["[2, 0]", blue], ["   =  [6, 0]", ink]], 540);
      sum(g, t, at("d9", 0.42), null, [["1 × ", ink], ["[−1, 3]", orange], ["  =  [−1, 3]", ink]], 620);
      sum(g, t, at("d9", 0.78), null, [["together     =  [5, 3]", ink]], 720);
      return m;
    },

    grid: function (g, t) {
      var S = K.sheet(108, 1420, 660), cols = K.track(t, I, [[at("e1", 0.72), M, 2.6]]);
      K.grid(g, S, 1, cols, 1);
      K.pair(g, S, cols, 1, 14);
      K.dot(g, S.at([0, 0]), 12, C.ink);
      note(g, t, at("e1", 0.35), at("e2"), "Every point at once.", 300);
      [["straight lines stay straight", 0.14], ["side by side stays side by side", 0.36], ["the gaps stay even", 0.62], ["the origin stays put", 0.84]].forEach(function (row, i) {
        var a = shownAt(t, at("e2", row[1]), at("e3")), y = 320 + i * 92;
        if (a <= 0) return;
        K.segment(g, [LEFT, y - 16], [LEFT + 12, y - 4], C.c, 7, a); K.segment(g, [LEFT + 12, y - 4], [LEFT + 34, y - 34], C.c, 7, a);
        K.text(g, row[0], LEFT + 60, y, "500 48px " + K.DISPLAY, ink, "left", a);
      });
      [[-1, -1], [-1, 0], [0, 1]].forEach(function (from, r) {
        for (var i = 0; i < 2; i++) {
          var u = ease(t, at("e3", 0.14) + r * 0.8 + i * 0.4, 0.5), a = u * (1 - ease(t, at("e4"), 0.5));
          if (u > 0) K.arrow(g, S.at([from[0] + i, from[1]], cols), S.at([from[0] + i + u, from[1]], cols), blue, 11, a);
        }
      });
      note(g, t, at("e3", 0.12), at("e4"), "One more blue is the", 320);
      note(g, t, at("e3", 0.12), at("e4"), "same move everywhere.", 390);
      note(g, t, at("e3", 0.62), at("e4"), "It can stretch and tilt.", 540, { color: dim, size: 50 });
      note(g, t, at("e3", 0.86), at("e4"), "It can never bend.", 610, { color: dim, size: 50 });
      note(g, t, at("e4", 0.3), null, "linear", 400, { size: 110 });
      note(g, t, at("e4", 0.62), null, "as in linear algebra", 480, { color: dim, size: 48 });
    },

    rows: function (g, t) {
      var y = 380, a = ease(t, at("f1", 0.2), 0.6);
      var row = t < at("f3") ? 0 : 1, rowLit = K.during(t, at("f1", 0.32), at("f1", 0.6)) + K.during(t, at("f2"), end("f2") + 0.4) + K.during(t, at("f3"), end("f3") + 0.4);
      var lit = K.during(t, at("f5", 0.55), end("f5") + 0.6);
      K.matrix(g, M, 560, y, 130, a, { row: row, rowLit: K.clamp(rowLit), lit: [lit, lit] });
      var down = K.during(t, at("f1", 0.42), end("f3") + 0.4);
      g.globalAlpha = 0.16 * down; g.fillStyle = C.ink; g.beginPath(); g.roundRect(960 - 96, y - 168, 192, 336, 14); g.fill(); g.globalAlpha = 1;
      K.vector(g, [2, 1], 960, y, 130, C.ink, a);
      K.text(g, "=", 1150, y + 40, "600 100px " + K.MONO, dim, "center", a);
      var one = ease(t, at("f2", 0.85), 0.5), two = ease(t, at("f3", 0.85), 0.5);
      K.vector(g, [3, 3], 1350, y, 130, ["rgba(228,234,238," + one + ")", "rgba(228,234,238," + two + ")"], a);
      var x = 420, font = "500 54px " + K.MONO;
      function line(from, parts, ly) { var s = shownAt(t, from, at("f4", 0.55)); if (s > 0) K.rich(g, parts, x, ly, font, s); }
      line(at("f2", 0.1), [["top row      ", dim], ["2", blue], [" × 2  +  ", ink], ["(−1)", orange], [" × 1  =  3", ink]], 720);
      line(at("f3", 0.1), [["bottom row   ", dim], ["0", blue], [" × 2  +   ", ink], ["3", orange], ["  × 1  =  3", ink]], 810);
      note(g, t, at("f4", 0.6), at("f5"), "The same arithmetic, in a different order.", 760, { x: 960, align: "center" });
      note(g, t, at("f5", 0.1), null, "Rows: how to calculate it.", 730, { x: 960, align: "center" });
      note(g, t, at("f5", 0.55), null, "Columns: what it does.", 820, { x: 960, align: "center", size: 64 });
    },

    quiz: function (g, t) {
      var S = K.sheet(150, 1430, 700);
      var cases = [["g2", [[2, 0], [0, 1]], "twice as wide"], ["g3", [[1, 0], [1, 1]], "leaning over"], ["g4", [[-1, 0], [0, 1]], "a mirror"], ["g5", [[0, 1], [-1, 0]], "a quarter turn", "turn"]];
      var i = -1;
      cases.forEach(function (c, n) { if (t >= at(c[0]) - 0.2) i = n; });
      var now = cases[i], cols = I;
      if (now) {
        var was = i ? cases[i - 1][1] : I, back = K.between(was, I, ease(t, at(now[0]) - 0.2, 0.7), i && cases[i - 1][3]);
        cols = K.track(t, back, [[at(now[0] + "b", 0.06), now[1], 1.5, now[3]]]);
      }
      K.grid(g, S, 1, cols, 0.8);
      K.letter(g, S, cols, 0.75);
      K.pair(g, S, cols, 1, 14);
      note(g, t, at("g1", 0.3), at("g2"), "Read the two columns.", 330);
      note(g, t, at("g1", 0.55), at("g2"), "Picture where the arrows go.", 400);
      if (now) {
        var until = i < 3 ? at(cases[i + 1][0]) - 0.2 : null, a = shownAt(t, at(now[0], 0.3), until);
        K.text(g, (i + 1) + " of 4", LEFT, 170, "500 40px " + K.MONO, dim, "left", a);
        K.matrix(g, now[1], 380, 420, 140, a, { lit: [K.during(t, at(now[0] + "b"), at(now[0] + "b", 0.4)), K.during(t, at(now[0] + "b", 0.3), at(now[0] + "b", 0.7))] });
        K.thinking(g, t, end(now[0]) + 0.3, 3.9, LEFT, 740, 560);
        note(g, t, at(now[0] + "b", 0.6), until, now[2], 770, { size: 78 });
      }
      note(g, t, at("g6", 0.55), null, "Read two arrows, each time.", 860, { size: 46, color: dim });
    },

    flat: function (g, t) {
      var S = K.sheet(128, 1430, 640);
      var arms = K.track(t, I, [[at("i1", 0.25), [[2, 1], [0, 1]], 1.2], [at("i1", 0.62), LINE, 1.2]]), sheet = K.track(t, I, [[at("i2", 0.6), LINE, 2.4]]);
      K.grid(g, S, 1, sheet, 1);
      var walk = t >= at("i3", 0.4) && t < at("i5");
      K.pair(g, S, arms, walk ? 0.3 : 1, 15);
      K.matrix(g, LINE, 325, 220, 80, ease(t, at("i1", 0.1), 0.6), { wide: 2.6, lit: [K.during(t, at("i6", 0.55), end("i6") + 1), K.during(t, at("i6", 0.55), end("i6") + 1)] });
      if (walk) {
        var fade = 1 - ease(t, at("i5") - 0.4, 0.4);
        K.recipe(g, S, LINE, [1, 2], 0.34 * ease(t, at("i3", 0.5), 0.9) + 0.66 * ease(t, at("i3", 0.68), 1.6), fade, 13, 34);
      }
      var home = Math.max(K.during(t, at("i3", 0.9), at("i6"), 0.4), 0);
      K.dot(g, S.at([0, 0]), 12 + 9 * home, C.ink);
      note(g, t, at("i1", 0.25), at("i2"), "blue: 2 right, 1 up", 480, { color: blue });
      note(g, t, at("i1", 0.62), at("i2"), "orange: 1 left, half down", 560, { color: orange });
      note(g, t, at("i2", 0.08), at("i3"), "Both arrows lie", 480);
      note(g, t, at("i2", 0.08), at("i3"), "on one line.", 550);
      note(g, t, at("i2", 0.6), at("i3"), "So does everything else.", 680, { color: dim, size: 50 });
      sum(g, t, at("i3", 0.32), at("i4"), [["start at [1, 2]", dim]], 460);
      sum(g, t, at("i3", 0.5), at("i4"), [["1 × ", ink], ["[2, 1]", blue], ["      =  [2, 1]", ink]], 560, 42);
      sum(g, t, at("i3", 0.7), at("i4"), [["2 × ", ink], ["[−1, −0.5]", orange], ["  =  [−2, −1]", ink]], 640, 42);
      sum(g, t, at("i3", 0.9), at("i4"), [["together        =  [0, 0]", ink]], 740, 42);
      sum(g, t, at("i4", 0.02), at("i5", 0.66), [["[1, 2]  →  [0, 0]", ink]], 520, 58);
      sum(g, t, at("i4", 0.02), at("i5", 0.66), [["[0, 0]  →  [0, 0]", ink]], 620, 58);
      note(g, t, at("i4", 0.5), at("i5", 0.66), "Two starts, one landing point.", 760, { color: dim, size: 48 });
      note(g, t, at("i5", 0.68), at("i6"), "There is no way back.", 600, { size: 64 });
      note(g, t, at("i6", 0.18), null, "singular", 580, { size: 110 });
      note(g, t, at("i6", 0.7), null, "its columns point along one line", 670, { color: dim, size: 46 });
    },

    space: function (g, t, ch) {
      var LEAN = [[1.3, 0, 0], [0, 1, 0], [0.6, 0, 1.5]], FLAT = [[1.3, 0, 0], [0, 1, 0], [0.6, 0.5, 0]];
      var I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], cols = K.track(t, I3, [[at("j3", 0.4), LEAN, 2], [at("j4", 0.35), FLAT, 2.2]]);
      var through = (t - ch.from) / (ch.to - ch.from), S = K.sheet(1, 0, 0);
      var eye = K.space(290, 1150, 800, -0.95 + 0.9 * through, K.mix(0.46, 0, ease(t, at("j5", 0.1), 3)));
      var third = ease(t, at("j1", 0.62), 0.8);
      K.clip(g, S, function () { K.cube(g, eye, cols, ease(t, at("j1", 0.85), 0.8), 0.22, [1, 1, third]); });
      var veil = g.createLinearGradient(940, 0, 1080, 0);
      veil.addColorStop(0, C.bg); veil.addColorStop(1, C.bg + "00"); g.fillStyle = veil; g.fillRect(940, 0, 140, H);
      var a = ease(t, at("j2", 0.05), 0.6);
      K.matrix(g, cols, 420, 400, 92, a, { wide: 2.15, lit: [K.during(t, at("j2", 0.1), at("j2", 0.4)), K.during(t, at("j2", 0.18), at("j2", 0.4)), Math.max(K.during(t, at("j2", 0.26), at("j2", 0.4)), K.during(t, at("j4", 0.2), at("j5")))] });
      note(g, t, at("j1", 0.04), at("j1", 0.42), "Only on flat paper?", 400);
      note(g, t, at("j1", 0.45), at("j2"), "Add a third arrow.", 400);
      note(g, t, at("j2", 0.15), at("j3"), "Three arrows, three columns.", 720);
      note(g, t, at("j3", 0.05), at("j4"), "The rule has not changed.", 720);
      note(g, t, at("j4", 0.05), at("j5"), "It can go flat, too.", 720);
      note(g, t, at("j5", 0.45), null, "No height left at all.", 720);
    },

    ml: function (g, t) {
      var S = K.sheet(94, 1440, 830), SPLIT = [[1, 0.5], [-1, 0.5]], LAYER = [[0.9, 0.35], [-0.4, 0.75]];
      var learn = t >= at("k4") - 0.4;
      var cols = learn ? K.track(t, I, [[at("k4", 0.24), [[0.9, 0.05], [-0.2, 0.95]], 0.8], [at("k4", 0.34), [[1.05, 0.25], [-0.5, 0.8]], 0.8], [at("k4", 0.46), [[0.95, 0.4], [-0.8, 0.6]], 0.8], [at("k4", 0.58), SPLIT, 1]])
        : K.track(t, I, [[at("k3", 0.22), LAYER, 1.4]]);
      var shift = learn ? 0 : ease(t, at("k3", 0.55), 0.9), bend = learn ? 0 : ease(t, at("k3", 0.7), 0.9), out = 1 - ease(t, at("k5"), 0.7);
      if (out > 0) {
        K.grid(g, S, out, cols, 0.45 * (1 - shift));
        var side = ease(t, at("k4", 0.82), 0.7) * out;
        K.dashed(g, [S.x, 120], [S.x, 1040], C.ink, 5, side, [14, 16]);
        HOUSES.forEach(function (h, i) {
          var p = [h[0] * cols[0][0] + h[1] * cols[1][0] - 1.1 * shift, h[0] * cols[0][1] + h[1] * cols[1][1] - 0.5 * shift];
          p[0] = K.mix(p[0], 1.9 * Math.tanh(p[0] / 1.9), bend);
          var seen = i ? ease(t, at("k2", 0.72) + i * 0.03, 0.4) : ease(t, at("k2", 0.2), 0.5);
          K.dot(g, S.at(p), 12 * seen, h[2] ? C.d : "#9DB7F5", out * 0.95);
        });
        var h0 = HOUSES[0], lone = K.during(t, at("k2", 0.3), at("k2", 0.85));
        K.arrow(g, S.at([0, 0]), S.at([h0[0], h0[1]]), C.ink, 9, lone);
        var named = K.during(t, at("k2", 0.12), at("k3", 0.2));
        K.label(g, "size", S.x + 380, S.y + 56, dim, named, "left", 36);
        K.label(g, "age", S.x - 28, S.y - 440, dim, named, "right", 36);
        K.pair(g, S, cols, learn ? 1 : 0, 13);
      }
      note(g, t, at("k1", 0.04), at("k1", 0.6), "Why machine learning?", 330);
      note(g, t, at("k1", 0.62), at("k2", 0.1), "Data is made of arrows.", 330);
      var house = K.during(t, at("k2", 0.12), at("k2", 0.68), 0.4);
      note(g, t, at("k2", 0.08), at("k2", 0.68), "One house,", 300);
      if (house > 0) {
        K.vector(g, [HOUSES[0][0], HOUSES[0][1]], 250, 480, 100, C.ink, house, 2.3);
        K.text(g, "size", 400, 429, "500 48px " + K.DISPLAY, dim, "left", house);
        K.text(g, "age", 400, 563, "500 48px " + K.DISPLAY, dim, "left", house);
      }
      note(g, t, at("k2", 0.4), at("k2", 0.68), "one arrow.", 700);
      note(g, t, at("k2", 0.7), at("k3"), "A thousand houses,", 330);
      note(g, t, at("k2", 0.7), at("k3"), "a thousand points.", 400);
      note(g, t, at("k3", 0.02), at("k4") - 0.4, "One layer of a network:", 300);
      [["move them with a matrix", 0.22], ["add a shift", 0.52], ["add a small bend", 0.68]].forEach(function (r, i) {
        note(g, t, at("k3", r[1]), at("k4") - 0.4, (i + 1) + "   " + r[0], 420 + i * 84, { size: 48, color: dim });
      });
      var live = learn ? shownAt(t, at("k4"), at("k5")) : 0;
      if (live > 0) K.matrix(g, cols, 430, 380, 110, live, { wide: 2.7 });
      note(g, t, at("k4", 0.2), at("k5"), "Training moves the arrows.", 660);
      note(g, t, at("k4", 0.45), at("k5"), "The points follow.", 735, { color: dim, size: 50 });
      var wall = ease(t, at("k5", 0.05), 0.8);
      if (wall > 0) for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
        var n = r * 6 + c, seen = ease(t, at("k5", 0.05) + n * 0.05, 0.5), d = DIGITS[n];
        K.matrix(g, [[d[0], d[1]], [d[2], d[3]]], 1030 + c * 158, 150 + r * 156, 23, seen * 0.85, { wide: 2.75 });
      }
      note(g, t, at("k5", 0.22), null, "Billions of numbers,", 460);
      note(g, t, at("k5", 0.5), null, "mostly in matrices.", 530);
      note(g, t, at("k5", 0.8), null, "Each one says where arrows land.", 660, { color: dim, size: 48 });
    },

    recap: function (g, t) {
      var S = K.sheet(104, 1390, 680), last = at("l5") - 0.5, a = 1 - ease(t, last, 0.5);
      if (a > 0) {
        var cols = K.track(t, I, [[at("l2", 0.35), M, 1.4], [at("l3") - 0.2, I, 0.7], [at("l3", 0.5), M, 1.5], [at("l4", 0.18), LINE, 2]]);
        var recipe = K.during(t, at("l3", 0.1), at("l4") - 0.2, 0.4);
        K.grid(g, S, a, cols, ease(t, at("l4") - 0.2, 0.6));
        K.pair(g, S, cols, a * (1 - 0.7 * recipe), 15);
        if (recipe > 0) { K.recipe(g, S, cols, [2, 1], ease(t, at("l3", 0.1), 1.1), recipe, 13); K.dot(g, S.at([2, 1], cols), 15 * recipe, C.ink); }
        K.dot(g, S.at([0, 0]), 12, C.ink, a);
        note(g, t, at("l1", 0.4), last + 0.4, "Three things to remember", 230, { color: dim, size: 46 });
        [["l2", "Columns are where", "the arrows land."], ["l3", "Every point keeps", "its recipe."], ["l4", "Arrows on one line:", "flat, with no way back."]].forEach(function (r, i) {
          var y = 350 + i * 200;
          note(g, t, at(r[0]), last + 0.4, String(i + 1), y + 34, { size: 92, color: K.ARROW[i], font: K.DISPLAY });
          note(g, t, at(r[0], 0.2), last + 0.4, r[1], y, { x: LEFT + 90 });
          note(g, t, at(r[0], 0.2), last + 0.4, r[2], y + 66, { x: LEFT + 90 });
        });
      }
      var ask = K.during(t, at("l5", 0.12), at("l6") - 0.2, 0.5);
      if (ask > 0) {
        K.matrix(g, I, 960, 400, 170, ask);
        note(g, t, at("l5", 0.25), at("l6") - 0.2, "What does this one do?", 760, { x: 960, align: "center", size: 78 });
        note(g, t, at("l5", 0.8), at("l6") - 0.2, "Tell me in the comments.", 850, { x: 960, align: "center", size: 46, color: dim });
      }
      /* The right half stays empty at the end: YouTube puts the next video there. */
      note(g, t, at("l6", 0.02), null, "ML From Scratch", 400, { size: 96, weight: 600 });
      note(g, t, at("l6", 0.12), null, "Write it yourself: the free lesson", 520, { size: 46, color: dim });
      note(g, t, at("l6", 0.12), null, "is linked below.", 580, { size: 46, color: dim });
      note(g, t, at("l6", 0.62), null, "Next: how to undo a matrix.", 720, { size: 52 });
    }
  };

  /* The same scatter every time. Two groups that no upright or level line can separate. */
  var seed = 7;
  function random() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var HOUSES = [];
  for (var i = 0; i < 64; i++) {
    var along = 0.95 + 3.4 * random(), off = 0.4 + 1.0 * random(), group = i % 2;
    if (!i) { HOUSES.push([2.4, 1.6, 1]); continue; }          // the one the voice describes
    HOUSES.push(group ? [along + off / 2, along - off / 2, 1] : [along - off / 2, along + off / 2, 0]);
  }
  var DIGITS = [];
  for (i = 0; i < 42; i++) DIGITS.push([0, 0, 0, 0].map(function () { return Math.round((random() * 4 - 2) * 10) / 10; }));

  function draw(g, t) {
    g.globalAlpha = 1; g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    var ch = TL.chapters.filter(function (c) { return t >= c.from; }).pop() || TL.chapters[0], last = ch === TL.chapters[TL.chapters.length - 1];
    CHAPTER[ch.key](g, t, ch);
    var veil = 1 - Math.min(ease(t, ch.from, 0.5), last ? 1 - ease(t, ch.to - 0.8, 0.8) : 1 - ease(t, ch.to - 0.45, 0.45));
    if (veil > 0) { g.globalAlpha = veil; g.fillStyle = C.bg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  /* ---------- sound: a quiet chord per chapter, and a note when something lands ---------- */
  var G4 = 392, B4 = 493.9, D5 = 587.3, CUES = [];
  var CHORDS = [[98, 146.8, 246.9], [130.8, 196, 246.9], [110, 164.8, 220], [98, 146.8, 220]];
  TL.chapters.forEach(function (c, n) {
    CUES.push([Math.max(0, c.from - 0.4), "pad", c.to + 0.6, c.key === "flat" ? [82.4, 123.5, 196] : CHORDS[n % 4], n === 0 || last(n) ? 0.8 : 0.42]);
  });
  function last(n) { return n === TL.chapters.length - 1; }
  function note_(t, hz, pan) { CUES.push([t, "note", hz, pan || 0, 0.6]); }
  function slide_(t, to, a, b) { CUES.push([t, "slide", to, a, b, 0, 0.7]); }
  slide_(at("h2", 0.45), at("h2", 0.45) + 1.2, 196, 294); note_(at("h2", 0.45) + 1.1, G4);
  note_(at("h3", 0.12) + 0.9, G4); note_(at("h3", 0.48) + 0.9, B4); slide_(at("h3", 0.68), at("h3", 0.68) + 1.1, 294, 98); CUES.push([at("h3", 0.68) + 0.95, "thud"]);
  note_(at("a2", 0.52) + 0.8, G4, 0.2); note_(at("a2", 0.8) + 0.6, B4, 0.2); note_(at("a4", 0.5) + 1.1, G4, -0.3);
  note_(at("b1", 0.28) + 0.3, G4, 0.2); note_(at("b1", 0.45) + 0.3, B4, -0.2); note_(at("b3", 0.5) + 1.5, G4, 0.2); note_(at("b3", 0.8) + 1.1, B4, 0.2);
  note_(at("c2", 0.45) + 1.2, G4, 0.3); note_(at("c3", 0.4) + 1.3, B4, -0.3); note_(at("c5", 0.12) + 0.3, G4, -0.4); note_(at("c5", 0.62) + 0.3, B4, -0.4);
  note_(at("d2", 0.5) + 1.7, D5, 0.2); slide_(at("d3", 0.12), at("d3", 0.12) + 2, 196, 392); note_(at("d3", 0.12) + 1.9, D5, 0.2); note_(at("d6", 0.7), D5, 0.2); note_(at("d9", 0.82), D5, 0.3);
  slide_(at("e1", 0.72), at("e1", 0.72) + 2.6, 98, 196); note_(at("e1", 0.72) + 2.5, G4);
  note_(at("f2", 0.85), G4); note_(at("f3", 0.85), B4);
  ["g2b", "g3b", "g4b", "g5b"].forEach(function (id, n) { note_(at(id, 0.06) + 1.3, [G4, B4, D5, G4 * 2][n], 0.2); });
  slide_(at("i2", 0.6), at("i2", 0.6) + 2.4, 294, 82); CUES.push([at("i2", 0.6) + 2.1, "thud"]); note_(at("i3", 0.9), G4 / 2, 0.2);
  note_(at("j1", 0.62) + 0.6, D5, 0.2); note_(at("j3", 0.4) + 1.8, G4, 0.2); slide_(at("j4", 0.35), at("j4", 0.35) + 2.2, D5, D5 / 4); CUES.push([at("j4", 0.35) + 1.9, "thud"]);
  note_(at("k3", 0.22) + 1.2, G4, 0.2); note_(at("k3", 0.55) + 0.8, B4, 0.2); note_(at("k3", 0.7) + 0.8, D5, 0.2); note_(at("k4", 0.58) + 0.9, D5, 0.2);
  note_(at("l2", 0.35) + 1.3, G4); note_(at("l3", 0.5) + 1.4, B4); CUES.push([at("l4", 0.18) + 1.8, "thud"]); note_(at("l6", 0.05), G4); note_(at("l6", 0.05) + 0.2, B4); note_(at("l6", 0.05) + 0.4, D5);

  return { lines: TL.lines, chapters: TL.chapters, cues: CUES, shapes: { wide: { width: W, height: H } }, fps: FPS, duration: TL.duration, draw: draw,
           fonts: ["500 56px Newsreader", "600 96px Newsreader", '500 46px "IBM Plex Mono"', '600 66px "IBM Plex Mono"'] };
})();
