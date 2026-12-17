/*
  Multi-branch (general) tree: add and delete, step by step.
  OCR A-level Computer Science (H446) 2.3.1
  The tree is stored as an array of rows: data + a list of pointers to the
  node's children. Every operation is worked out in advance as frames, so
  stepping back is exact. Deleted rows go back to free space: nothing moves.
*/
(function () {
  "use strict";
  var ROWS = 14;
  var START = [
    ["P", [1, 2, 3]], ["Q", [4, 5]], ["R", [6]], ["S", [7, 8]], ["T", [9]],
    ["U", []], ["V", []], ["W", []], ["X", []], ["Y", []]
  ];
  var STEPS = {
    none: ["Choose a node in the tree, then choose an operation."],
    child: ["Start at the root.", "Search the tree, following child pointers, to find the parent node.", "Store the new data in a free space in the array.", "Add a pointer to the new node at the end of the parent's list of children."],
    right: ["Start at the root.", "Search the tree, following child pointers, to find the parent of the node it goes next to.", "Store the new data in a free space in the array.", "Insert a pointer to the new node in the parent's list of children, straight after that node, so it sits to its right."],
    del: ["Start at the root.", "Search the tree, following child pointers, to find the parent of the node to delete.", "Check whether the node has any children.", "Remove the pointer to the node from the parent's list of children.", "The node, and any children below it, can no longer be reached: their spaces become free. Nothing else in the array moves."]
  };
  var SPEEDS = [2600, 2000, 1500, 1000, 600], SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- Tree model ---------- */
  function fresh() {
    var rows = [];
    for (var k = 0; k < ROWS; k++) {
      var s = START[k];
      rows.push(s ? { data: s[0], kids: s[1].slice(), used: true } : { data: "", kids: [], used: false });
    }
    return { rows: rows, root: 0 };
  }
  function copy(t) { return { root: t.root, rows: t.rows.map(function (r) { return { data: r.data, kids: r.kids.slice(), used: r.used }; }) }; }
  function parentOf(t, id) {
    for (var k = 0; k < t.rows.length; k++) { if (t.rows[k].used && t.rows[k].kids.indexOf(id) !== -1) { return k; } }
    return -1;
  }
  function pathTo(t, id) { var p = [id], x = id; while ((x = parentOf(t, x)) !== -1) { p.unshift(x); } return p; }
  function subtree(t, id) { var out = [id]; t.rows[id].kids.forEach(function (c) { out = out.concat(subtree(t, c)); }); return out; }
  function freeRow(t) { for (var k = 0; k < t.rows.length; k++) { if (!t.rows[k].used) { return k; } } return -1; }
  function count(t) { return t.root === -1 ? 0 : subtree(t, t.root).length; }

  /* ---------- Layout + drawing (shared with the question diagrams) ---------- */
  function layout(t) {
    var pos = {}, leaf = 0;
    function walk(id, d) {
      var r = t.rows[id];
      if (!r.kids.length) { pos[id] = { x: leaf++, y: d }; return; }
      r.kids.forEach(function (c) { walk(c, d + 1); });
      pos[id] = { x: (pos[r.kids[0]].x + pos[r.kids[r.kids.length - 1]].x) / 2, y: d };
    }
    if (t.root !== -1) { walk(t.root, 0); }
    return { pos: pos, w: Math.max(leaf, 1) };
  }
  function drawTree(svg, t, f) {
    f = f || {};
    var L = layout(t), dx = 64, dy = 70, pad = 34;
    var depth = 0; Object.keys(L.pos).forEach(function (k) { depth = Math.max(depth, L.pos[k].y); });
    var W = Math.max(L.w * dx, 3 * dx) + pad * 2 - dx + 40, H = depth * dy + pad * 2 + 6;
    var off = (W - (L.w - 1) * dx) / 2;
    function X(id) { return off + L.pos[id].x * dx; }
    function Y(id) { return pad + L.pos[id].y * dy; }
    var g = "";
    Object.keys(L.pos).forEach(function (k) {
      var id = +k;
      t.rows[id].kids.forEach(function (c) {
        var cls = "edge" + (f.pend === c ? " pend" : "") + (f.cut === c ? " cut" : "") + (f.path && f.path.indexOf(id) !== -1 && f.path.indexOf(c) !== -1 ? " on" : "");
        g += "<line class=\"" + cls + "\" x1=\"" + X(id) + "\" y1=\"" + (Y(id) + 15) + "\" x2=\"" + X(c) + "\" y2=\"" + (Y(c) - 15) + "\"/>";
      });
    });
    Object.keys(L.pos).forEach(function (k) {
      var id = +k, cls = "node";
      if (f.path && f.path.indexOf(id) !== -1) { cls += " path"; }
      if (f.cur === id) { cls += " cur"; }
      if (f.sel === id) { cls += " sel"; }
      if (f.del && f.del.indexOf(id) !== -1) { cls += " del"; }
      if (f.pend === id) { cls += " new"; }
      if (f.guess && f.guess.indexOf(id) !== -1) { cls += " guess"; }
      if (f.mark && f.mark[id]) { cls += " " + f.mark[id]; }
      g += "<g class=\"" + cls + "\" data-id=\"" + id + "\" tabindex=\"" + (f.clickable ? 0 : -1) + "\"" + (f.clickable ? " role=\"button\" aria-label=\"Node " + esc(t.rows[id].data) + "\"" : "") + ">" +
        "<rect x=\"" + (X(id) - 20) + "\" y=\"" + (Y(id) - 15) + "\" width=\"40\" height=\"30\" rx=\"3\"/>" +
        "<text x=\"" + X(id) + "\" y=\"" + (Y(id) + 6) + "\" text-anchor=\"middle\">" + esc(t.rows[id].data) + "</text></g>";
    });
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = g;
  }
  window.MBT = { drawTree: drawTree };

  /* Static question diagrams: <svg data-tree='[["K",[1,2]],...]'> */
  Array.prototype.forEach.call(document.querySelectorAll("svg[data-tree]"), function (svg) {
    var spec = JSON.parse(svg.getAttribute("data-tree"));
    var t = { root: 0, rows: spec.map(function (s) { return { data: s[0], kids: s[1], used: true }; }) };
    drawTree(svg, t, { clickable: svg.hasAttribute("data-pick") });
    svg._tree = t;
  });

  /* ---------- Animation ---------- */
  var svg = $("tree");
  if (!svg) { return; }
  var T = fresh(), frames = [], i = 0, timer = null, sel = 1, mode = "none", predict = null;

  function snap(o) {
    var f = { t: copy(T), mode: mode, line: -1, msg: "", sel: -1 };
    for (var k in o) { f[k] = o[k]; }
    frames.push(f);
  }
  function walkFrames(target, what) {
    var p = pathTo(T, target);
    snap({ line: 0, path: [p[0]], cur: p[0], msg: "Start at the root, " + T.rows[p[0]].data + "." });
    for (var k = 1; k < p.length; k++) {
      snap({ line: 1, path: p.slice(0, k + 1), cur: p[k], msg: "Follow the pointer from " + T.rows[p[k - 1]].data + " to " + T.rows[p[k]].data + "." + (k === p.length - 1 ? " This is " + what + "." : "") });
    }
    if (p.length === 1) { frames[frames.length - 1].msg += " This is " + what + "."; }
    return p;
  }
  function opAdd(kind, label) {
    var at = kind === "child" ? sel : parentOf(T, sel);
    var free = freeRow(T);
    mode = kind; frames = [];
    snap({ msg: kind === "child" ? "Add " + label + " as a child of " + T.rows[sel].data + "." : "Add " + label + " to the right of " + T.rows[sel].data + "." });
    if (free === -1) { snap({ msg: "There are no free spaces left in the array, so the node can't be added.", err: true }); return; }
    var p = walkFrames(at, kind === "child" ? "the parent" : "the parent of " + T.rows[sel].data);
    T.rows[free] = { data: label, kids: [], used: true };
    snap({ line: 2, path: p, cur: at, newRow: free, msg: "Store " + label + " in row " + free + ", the first free space. It has no children yet, so its child pointer is null. It is not linked into the tree yet." });
    var list = T.rows[at].kids;
    if (kind === "child") { list.push(free); }
    else { list.splice(list.indexOf(sel) + 1, 0, free); }
    snap({ line: 3, path: p.concat([free]), cur: free, pend: free, changedRow: at, msg: (kind === "child" ? "Add pointer " + free + " to the end of " : "Insert pointer " + free + " straight after " + T.rows[sel].data + "'s pointer in ") + T.rows[at].data + "'s list of children. None of the other nodes move." });
    snap({ msg: "Finished. The tree has " + count(T) + " nodes." });
  }
  function opDel() {
    mode = "del"; frames = [];
    var name = T.rows[sel].data;
    snap({ msg: "Delete " + name + "." });
    var par = parentOf(T, sel);
    var p = walkFrames(par, "the parent of " + name);
    var sub = subtree(T, sel);
    snap({ line: 2, path: p.concat([sel]), cur: sel, del: sub, msg: sub.length === 1 ? name + " has no children: it is a leaf, so only " + name + " is removed." : name + " has children (" + T.rows[sel].kids.map(function (c) { return T.rows[c].data; }).join(", ") + "). Deleting " + name + " removes its whole subtree: " + sub.map(function (c) { return T.rows[c].data; }).join(", ") + "." });
    var list = T.rows[par].kids, at = list.indexOf(sel);
    list.splice(at, 1);
    snap({ line: 3, path: p, cur: par, del: sub, changedRow: par, cutPar: par, cutAt: at, msg: "Remove pointer " + sel + " from " + T.rows[par].data + "'s list of children. " + name + (sub.length > 1 ? " and its subtree are" : " is") + " no longer reachable from the root." });
    sub.forEach(function (c) { T.rows[c].used = false; });
    snap({ line: 4, cur: -1, freed: sub, msg: "Row" + (sub.length > 1 ? "s " : " ") + sub.join(", ") + (sub.length > 1 ? " become" : " becomes") + " free space. The old data is still in the array (shown faded) until a new node overwrites it. Nothing else moves." });
    snap({ msg: "Finished. The tree has " + count(T) + " nodes." });
  }
  // Reserve each box's tallest height for the whole run (lock-heights.js)
  function lockRun() {
    if (!window.lockHeights) { return; }
    var keep = i;
    window.lockHeights(frames.length, function (k) { i = k; render(); }, function () { i = keep; render(); }, "play");
  }
  function idle(msg) { mode = "none"; frames = []; snap({ msg: msg }); i = 0; render(); lockRun(); }

  function render() {
    var f = frames[i];
    var drawT = f.t, extra = {};
    // while a delete is in progress, draw the cut subtree hanging off its old parent
    if (f.mode === "del" && f.line === 3 && f.del) {
      drawT = copy(f.t);
      drawT.rows[f.cutPar].kids.splice(f.cutAt, 0, f.del[0]);
      extra.cut = f.del[0];
    }
    drawTree(svg, drawT, { path: f.path, cur: f.cur, del: f.del, pend: f.pend, sel: frames.length === 1 ? sel : -1, clickable: true, guess: predict ? predict.picked : null, cut: extra.cut });
    $("status").textContent = f.msg;
    $("status").classList.toggle("err", !!f.err);
    $("steps").innerHTML = STEPS[f.mode].map(function (s, k) { return "<li" + (k === f.line ? " class=\"active\"" : "") + ">" + esc(s) + "</li>"; }).join("");
    // array table
    $("rows").innerHTML = f.t.rows.map(function (r, k) {
      var cls = r.used ? "" : (r.data ? "freed" : "empty");
      if (f.newRow === k || f.pend === k) { cls += " new"; }
      if (f.changedRow === k) { cls += " changed"; }
      if (f.freed && f.freed.indexOf(k) !== -1) { cls += " just"; }
      return "<tr class=\"" + cls + "\"><th scope=\"row\">" + k + "</th><td>" + esc(r.data) + "</td><td>" + (r.used ? (r.kids.length ? r.kids.join(", ") : "<span class=\"null\">null</span>") : "<span class=\"free-tag\">free</span>") + "</td></tr>";
    }).join("");
    var nfree = f.t.rows.filter(function (r) { return !r.used; }).length;
    $("stat-nodes").textContent = count(f.t);
    $("stat-free").textContent = nfree;
    $("stat-root").textContent = f.t.rows[f.t.root].data + " (" + f.t.root + ")";
    $("stat-sel").textContent = sel >= 0 && T.rows[sel] && T.rows[sel].used ? T.rows[sel].data : "none";
    $("stat-step").textContent = (i + 1) + " / " + frames.length;
    $("back").disabled = i === 0; $("forward").disabled = i === frames.length - 1;
    var root = sel === T.root;
    $("op-right").disabled = root; $("op-del").disabled = root;
    $("op-note").textContent = root ? "The root can only be given children here." : "";
  }

  function go(n) { i = Math.max(0, Math.min(frames.length - 1, n)); render(); }
  function stop() { clearInterval(timer); timer = null; $("play").textContent = "Play"; }
  function play() {
    if (timer) { stop(); return; }
    if (i === frames.length - 1) { go(0); }
    $("play").textContent = "Pause";
    timer = setInterval(function () { if (i >= frames.length - 1) { stop(); return; } go(i + 1); }, SPEEDS[$("speed").value - 1]);
  }
  function finishCurrent() { if (frames.length > 1) { i = frames.length - 1; } }
  function label() {
    var v = $("op-value").value.trim().toUpperCase().slice(0, 3);
    if (!v) { $("op-note").textContent = "Type the data for the new node first."; return null; }
    return v;
  }
  function run(fn) { stop(); finishCurrent(); predict = null; $("pred-box").hidden = true; fn(); i = 0; render(); lockRun(); play(); }

  $("op-form").addEventListener("submit", function (e) { e.preventDefault(); var v = label(); if (v) { run(function () { opAdd("child", v); }); } });
  $("op-right").addEventListener("click", function () { var v = label(); if (v) { run(function () { opAdd("right", v); }); } });
  $("op-del").addEventListener("click", function () {
    if ($("predict-on").checked) {
      stop(); finishCurrent();
      predict = { target: sel, picked: [] };
      $("pred-box").hidden = false;
      $("pred-q").textContent = "Before deleting " + T.rows[sel].data + ": click every node you think will be removed, then press Check.";
      $("pred-result").textContent = "";
      idle("Predict first: click the nodes that deleting " + T.rows[sel].data + " will remove.");
      return;
    }
    run(opDel);
  });
  $("pred-check").addEventListener("click", function () {
    if (!predict) { return; }
    var want = subtree(T, predict.target).sort(), got = predict.picked.slice().sort();
    var ok = want.length === got.length && want.every(function (v, k) { return v === got[k]; });
    var names = want.map(function (c) { return T.rows[c].data; }).join(", ");
    $("pred-result").textContent = ok ? "Correct: " + names + "." : "Not quite: deleting " + T.rows[predict.target].data + " removes " + names + ". Watch the animation.";
    $("pred-result").className = "ws-result " + (ok ? "right" : "wrong");
    var keep = predict; predict = null;
    sel = keep.target;
    frames = []; opDel(); i = 0; render(); play();
  });

  svg.addEventListener("click", function (e) {
    var g = e.target.closest(".node"); if (!g) { return; }
    var id = +g.getAttribute("data-id");
    if (predict) {
      var k = predict.picked.indexOf(id);
      if (k === -1) { predict.picked.push(id); } else { predict.picked.splice(k, 1); }
      render(); return;
    }
    if (timer || (frames.length > 1 && i < frames.length - 1)) { stop(); }
    if (!T.rows[id] || !T.rows[id].used) { return; }
    sel = id; idle("Selected " + T.rows[id].data + ". Choose an operation.");
  });
  svg.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".node")) { e.preventDefault(); e.target.closest(".node").dispatchEvent(new MouseEvent("click", { bubbles: true })); } });

  $("forward").onclick = function () { stop(); go(i + 1); };
  $("back").onclick = function () { stop(); go(i - 1); };
  $("play").onclick = play;
  $("reset").onclick = function () { stop(); T = fresh(); sel = 1; predict = null; $("pred-box").hidden = true; idle("The tree is back to its starting shape. Click a node to select it."); };
  $("speed").oninput = function () { $("speed").setAttribute("aria-valuetext", SPEED_NAMES[$("speed").value - 1]); if (timer) { stop(); play(); } };
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button" && !e.target.closest(".node")) { e.preventDefault(); play(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stop(); go(i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stop(); go(i - 1); }
    else if (e.key === "r" || e.key === "R") { $("reset").click(); }
  });

  idle("Click a node to select it (Q is selected), then add a node or delete it.");

  /* ---------- Worksheet checkers ---------- */
  function n2(t) { return String(t).trim().toLowerCase().replace(/["'\s]/g, ""); }
  Array.prototype.forEach.call(document.querySelectorAll("[data-fill]"), function (box) {
    var ins = box.querySelectorAll("input[data-a]");
    Array.prototype.forEach.call(ins, function (x) { x.setAttribute("autocomplete", "off"); });
    function ok(x) { var g = n2(x.value); return x.getAttribute("data-a").split("|").some(function (a) { return a === "~" ? g === "" : n2(a) === g; }); }
    box.querySelector(".fill-check").addEventListener("click", function () {
      var r = 0; Array.prototype.forEach.call(ins, function (x) { var y = ok(x); x.classList.toggle("right", y); x.classList.toggle("wrong", !y); if (y) { r++; } });
      box.querySelector(".fill-result").textContent = r + " out of " + ins.length + " correct.";
    });
    var show = box.querySelector(".fill-show");
    if (show) { show.addEventListener("click", function () { Array.prototype.forEach.call(ins, function (x) { var a = x.getAttribute("data-a").split("|")[0]; x.value = a === "~" ? "" : a; }); box.querySelector(".fill-check").click(); }); }
  });
  // Click-the-nodes questions: <div data-pickq data-answer="3,5"> holding an svg[data-pick]
  Array.prototype.forEach.call(document.querySelectorAll("[data-pickq]"), function (box) {
    var s = box.querySelector("svg[data-pick]"), picked = [];
    function redraw(mark) { drawTree(s, s._tree, { clickable: true, guess: picked, mark: mark }); }
    s.addEventListener("click", function (e) {
      var g = e.target.closest(".node"); if (!g) { return; }
      var id = +g.getAttribute("data-id"), k = picked.indexOf(id);
      if (k === -1) { picked.push(id); } else { picked.splice(k, 1); }
      redraw(); box.querySelector(".pick-result").textContent = "";
    });
    s.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".node")) { e.preventDefault(); e.target.closest(".node").dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
    box.querySelector(".pick-check").addEventListener("click", function () {
      var ans = box.getAttribute("data-answer").split(",").map(Number), mark = {};
      ans.forEach(function (a) { mark[a] = picked.indexOf(a) !== -1 ? "ok" : "miss"; });
      picked.forEach(function (p) { if (ans.indexOf(p) === -1) { mark[p] = "bad"; } });
      var right = ans.every(function (a) { return picked.indexOf(a) !== -1; }) && picked.length === ans.length;
      redraw(mark);
      box.querySelector(".pick-result").textContent = right ? "Correct." : "Not quite. Green = right, red = should not be removed, dashed orange = missed.";
    });
    box.querySelector(".pick-clear").addEventListener("click", function () { picked = []; redraw(); box.querySelector(".pick-result").textContent = ""; });
  });
})();

/* ---------- Tree or graph? Redraw an oddly drawn diagram as a tree ---------- */
(function () {
  "use strict";
  var CASES = {
    a: { root: "M", type: "tree",
      nodes: { M: [400, 60], G: [175, 66], W: [740, 66], Q: [270, 175], R: [445, 175], V: [625, 175], C: [85, 175], H: [175, 280], S: [340, 295], U: [480, 350], Y: [700, 285], E: [130, 360], F: [260, 390], X: [675, 425], Z: [840, 365] },
      edges: [["M", "G"], ["M", "W"], ["M", "Q"], ["M", "R"], ["M", "V"], ["G", "C"], ["G", "H"], ["H", "E"], ["H", "F"], ["Q", "S"], ["R", "U"], ["V", "Y"], ["Y", "X"], ["Y", "Z"]] },
    b: { root: "P", type: "graph",
      nodes: { P: [150, 90], Q: [380, 70], R: [620, 120], S: [520, 300], T: [300, 330], U: [90, 300], V: [760, 330] },
      edges: [["P", "Q"], ["Q", "R"], ["R", "S"], ["S", "Q"], ["S", "T"], ["P", "U"], ["R", "V"]],
      cycle: [["Q", "R"], ["R", "S"], ["S", "Q"]] },
    c: { root: "J", type: "tree",
      nodes: { J: [110, 420], K: [300, 330], L: [140, 230], N: [520, 390], O: [470, 220], P: [250, 90], D: [700, 300], B: [640, 110] },
      edges: [["J", "K"], ["J", "L"], ["K", "N"], ["K", "O"], ["L", "P"], ["N", "D"], ["O", "B"]] },
    d: { root: "50",
      nodes: { "50": [450, 250], "30": [250, 120], "70": [640, 370], "20": [110, 300], "40": [330, 420], "60": [560, 80], "85": [820, 200], "35": [290, 300] },
      edges: [["50", "30"], ["50", "70"], ["30", "20"], ["30", "40"], ["70", "60"], ["70", "85"], ["40", "35"]] },
    e: { root: "A",
      nodes: { A: [130, 230], B: [330, 90], C: [330, 380], F: [520, 230], G: [720, 80], H: [790, 240], I: [700, 400], K: [180, 420] },
      edges: [["A", "B"], ["A", "C"], ["B", "F"], ["F", "G"], ["F", "H"], ["F", "I"], ["C", "K"]] }
  };
  // Exam-style question diagram: same idea, different labels and shape
  CASES.q = { root: "R",
    nodes: { R: [430, 70], D: [200, 76], N: [760, 76], H: [300, 200], P: [470, 210], W: [640, 200], B: [95, 190], K: [200, 300], S: [530, 330], L: [610, 320], Y: [790, 310], A: [140, 410], E: [290, 420] },
    edges: [["R", "D"], ["R", "N"], ["R", "H"], ["R", "P"], ["R", "W"], ["D", "B"], ["D", "K"], ["K", "A"], ["K", "E"], ["P", "S"], ["W", "L"], ["W", "Y"]] };
  /* Work out what each diagram is, and why */
  function classify(c) {
    if (c.cycle) { return { type: "graph", why: "It is a graph, not a tree: " + c.cycle.map(function (e) { return e[0]; }).join(", ") + " form a cycle (highlighted). A tree never contains a cycle." }; }
    var kids = {}, seen = {}, order = [c.root]; seen[c.root] = true;
    for (var q = 0; q < order.length; q++) {
      var n = order[q]; kids[n] = [];
      c.edges.forEach(function (e) { var o = e[0] === n ? e[1] : e[1] === n ? e[0] : null; if (o && !seen[o]) { seen[o] = true; kids[n].push(o); order.push(o); } });
    }
    var big = order.filter(function (n) { return kids[n].length > 2; })[0];
    if (big) { return { type: "multi", why: "It is a multi-branch tree: node " + big + " has " + kids[big].length + " children. In a binary tree every node has at most two." }; }
    var nums = order.every(function (n) { return /^\d+$/.test(n); });
    if (nums) {
      var ok = true;
      (function chk(n, lo, hi) {
        var v = +n; if (v <= lo || v >= hi) { ok = false; }
        kids[n].forEach(function (k) { if (c.nodes[k][0] < c.nodes[n][0]) { chk(k, lo, v); } else { chk(k, v, hi); } });
      })(c.root, -Infinity, Infinity);
      if (ok) { return { type: "bst", why: "It is a binary search tree: no node has more than two children, and every value to the left of a node is smaller and every value to the right is larger. (It is also a binary tree.)" }; }
    }
    return { type: "binary", why: "It is a binary tree: it is connected with no cycles, and no node has more than two children." + (nums ? "" : " It isn't a binary search tree: the data is not in order.") };
  }
  function el(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) { e.setAttribute(k, attrs[k]); } return e; }
  function treeLayout(c) {
    var kids = {}, seen = {}, order = [c.root]; seen[c.root] = true;
    Object.keys(c.nodes).forEach(function (n) { kids[n] = []; });
    for (var q = 0; q < order.length; q++) {
      var n = order[q];
      // children in left-to-right order of the original drawing
      c.edges.forEach(function (e) {
        var o = e[0] === n ? e[1] : e[1] === n ? e[0] : null;
        if (o && !seen[o]) { seen[o] = true; kids[n].push(o); order.push(o); }
      });
      kids[n].sort(function (a, b) { return c.nodes[a][0] - c.nodes[b][0]; });
    }
    var pos = {}, leaf = 0, depth = 0;
    (function walk(n, d) {
      depth = Math.max(depth, d);
      if (!kids[n].length) { pos[n] = [leaf++, d]; return; }
      if (kids[n].length === 1) {
        // one child: keep it on the side it was drawn (matters for a binary search tree)
        var k1 = kids[n][0], left = c.nodes[k1][0] < c.nodes[n][0];
        if (!left) { leaf++; }
        walk(k1, d + 1);
        if (left) { leaf++; }
        pos[n] = [pos[k1][0] + (left ? 0.5 : -0.5), d];
        return;
      }
      kids[n].forEach(function (k) { walk(k, d + 1); });
      pos[n] = [(pos[kids[n][0]][0] + pos[kids[n][kids[n].length - 1]][0]) / 2, d];
    })(c.root, 0);
    var dx = Math.min(80, 820 / Math.max(leaf - 1, 1)), x0 = 450 - (leaf - 1) * dx / 2, dy = Math.min(110, 380 / Math.max(depth, 1));
    var out = {}; Object.keys(pos).forEach(function (n) { out[n] = [x0 + pos[n][0] * dx, 50 + pos[n][1] * dy]; });
    return out;
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-tog]"), function (box) {
    var c = CASES[box.getAttribute("data-tog")], svg = box.querySelector("svg"), cur = {}, lines = [], groups = {};
    Object.keys(c.nodes).forEach(function (n) { cur[n] = c.nodes[n].slice(); });
    svg.setAttribute("viewBox", "0 0 900 470");
    c.edges.forEach(function (e) { var l = el("line", { "class": "tg-edge" }); svg.appendChild(l); lines.push({ e: e, l: l }); });
    Object.keys(c.nodes).forEach(function (n) {
      var g = el("g", { "class": "tg-node" + (n === c.root ? " root" : "") });
      g.appendChild(el("circle", { r: 22 }));
      var t = el("text", { "text-anchor": "middle", y: 7 }); t.textContent = n; g.appendChild(t);
      svg.appendChild(g); groups[n] = g;
    });
    function draw() {
      lines.forEach(function (o) { var a = cur[o.e[0]], b = cur[o.e[1]]; o.l.setAttribute("x1", a[0]); o.l.setAttribute("y1", a[1]); o.l.setAttribute("x2", b[0]); o.l.setAttribute("y2", b[1]); });
      Object.keys(groups).forEach(function (n) { groups[n].setAttribute("transform", "translate(" + cur[n][0] + "," + cur[n][1] + ")"); });
    }
    function tween(target) {
      var from = {}, t0 = null, reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      Object.keys(cur).forEach(function (n) { from[n] = cur[n].slice(); });
      function step(ts) {
        if (t0 === null) { t0 = ts; }
        var k = reduce ? 1 : Math.min(1, (ts - t0) / 1100), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        Object.keys(cur).forEach(function (n) { cur[n] = [from[n][0] + (target[n][0] - from[n][0]) * e, from[n][1] + (target[n][1] - from[n][1]) * e]; });
        draw(); if (k < 1) { requestAnimationFrame(step); }
      }
      requestAnimationFrame(step);
    }
    draw();
    var res = box.querySelector(".tog-result"), redraw = box.querySelector(".tog-redraw"), back = box.querySelector(".tog-back");
    var info = classify(c);
    box.querySelector(".tog-check").addEventListener("click", function () {
      var pick = box.querySelector("input:checked");
      if (!pick) { res.textContent = "Choose an answer first."; return; }
      var ok = pick.value === info.type, half = info.type === "bst" && pick.value === "binary";
      res.className = "ws-result tog-result " + (ok ? "right" : half ? "part" : "wrong");
      res.innerHTML = (ok ? "<strong>Right.</strong> " : half ? "<strong>True, but be more precise.</strong> " : "<strong>Not quite.</strong> ") + info.why +
        (info.type === "graph" ? "" : " The odd layout doesn't matter. Press <strong>Redraw as a tree</strong> to hang it from its root, " + c.root + ".");
      if (info.type === "graph") {
        lines.forEach(function (o) { var inC = c.cycle.some(function (e) { return (e[0] === o.e[0] && e[1] === o.e[1]) || (e[0] === o.e[1] && e[1] === o.e[0]); }); o.l.classList.toggle("cyc", inC); });
      } else if (redraw && back.disabled) { redraw.disabled = false; }
    });
    if (redraw) {
      redraw.addEventListener("click", function () { tween(treeLayout(c)); redraw.disabled = true; back.disabled = false; });
      back.addEventListener("click", function () { tween(c.nodes); back.disabled = true; redraw.disabled = false; });
    }
  });
})();
(function () {
  var btns = document.querySelectorAll("[data-tog-show]");
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener("click", function () {
      var n = b.getAttribute("data-tog-show");
      Array.prototype.forEach.call(btns, function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      Array.prototype.forEach.call(document.querySelectorAll(".tog-case[id^='tog-']"), function (c) { c.hidden = c.id !== "tog-" + n; });
    });
  });
})();
