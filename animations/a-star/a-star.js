/*
  A* search step-through
  OCR A-level Computer Science (H446) 2.3.1

  The whole search is worked out in advance as a list of "steps"
  (snapshots); the controls move through that list, so stepping back is
  always exact.

  Tie rule: if two unvisited nodes have the same total
  (distance travelled + heuristic), the one with the lower heuristic is
  chosen (it is estimated to be closer to the goal). If that is also a tie,
  alphabetical order is used.
*/
(function () {
  "use strict";

  var METHOD = [
    "Pick the unvisited node with the lowest distance travelled + heuristic",
    "Is it the goal? If so, stop and follow the previous nodes back",
    "Mark it as visited",
    "For each neighbour not already visited, work out the distance travelled to it",
    "New node: fill in its row. Shorter route: cross out and update. Otherwise: no change"
  ];

  /* Graphs. Positions are rough; they are scaled to fit the drawing. */
  var GRAPHS = {
    g1: {
      name: "Graph 1",
      start: "A", goal: "H",
      h: { A: 18, B: 14, C: 15, D: 11, E: 8, F: 5, G: 7, H: 0 },
      pos: { A: [50, 170], B: [190, 70], C: [190, 275], D: [320, 170], E: [450, 70], F: [450, 275], G: [600, 30], H: [600, 200] },
      edges: [["A", "B", 6], ["A", "C", 4], ["B", "D", 5], ["C", "D", 9], ["B", "E", 11], ["D", "E", 4], ["D", "F", 7],
        ["C", "F", 15], ["E", "H", 9], ["F", "H", 5], ["E", "G", 3], ["G", "H", 8]]
    },
    card: {
      name: "Revision card graph",
      start: "A", goal: "Z",
      h: { A: 21, B: 14, C: 18, D: 18, E: 5, F: 8, Z: 0 },
      pos: { A: [278, 420], B: [422, 330], C: [390, 453], D: [367, 548], E: [515, 388], F: [506, 490], Z: [620, 448] },
      edges: [["A", "B", 9], ["A", "C", 4], ["A", "D", 7], ["B", "E", 11], ["C", "E", 17], ["C", "F", 12], ["D", "F", 14],
        ["E", "Z", 5], ["F", "Z", 9]]
    },
    exam: {
      name: "Exam-style question graph",
      start: "A", goal: "G",
      h: { A: 70, B: 50, C: 45, D: 38, E: 40, F: 20, G: 0 },
      pos: { A: [485, 128], B: [382, 65], C: [432, 228], D: [337, 150], E: [225, 78], F: [293, 267], G: [225, 205] },
      edges: [["A", "B", 16], ["A", "C", 25], ["B", "D", 30], ["B", "E", 22], ["C", "D", 9], ["D", "F", 18], ["E", "G", 47], ["F", "G", 24]]
    },
    tree: {
      name: "Tree",
      start: "A", goal: "H",
      h: { A: 9, B: 5, C: 12, D: 10, E: 3, F: 15, G: 14, H: 0 },
      pos: { A: [300, 30], B: [170, 120], C: [430, 120], D: [100, 220], E: [240, 220], F: [380, 220], G: [500, 220], H: [240, 310] },
      edges: [["A", "B", 4], ["A", "C", 3], ["B", "D", 5], ["B", "E", 2], ["C", "F", 6], ["C", "G", 4], ["E", "H", 3]]
    },
    bad: {
      name: "Misleading heuristic",
      start: "A", goal: "Z",
      h: { A: 4, B: 10, C: 1, Z: 0 },
      pos: { A: [50, 150], B: [220, 50], C: [220, 250], Z: [390, 150] },
      edges: [["A", "B", 2], ["B", "Z", 2], ["A", "C", 2], ["C", "Z", 3]]
    }
  };

  var SPEEDS = [2600, 1800, 1200, 700, 300];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  var els = {
    stage: $("stage"), status: $("status"),
    open: $("open-list"), closed: $("closed-list"), tbody: $("astar-body"), route: $("route-out"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    cur: $("stat-current"), nd: $("stat-new"), osize: $("stat-open"), csize: $("stat-closed"), step: $("stat-step"),
    method: $("method-steps")
  };

  var graph = null;
  var steps = [];
  var current = 0;
  var timer = null;
  var nodeEls = {};
  var edgeEls = {};

  /* ---------- Graph helpers ---------- */

  function ekey(a, b) { return a < b ? a + "-" + b : b + "-" + a; }

  function prepare(g) {
    var nodes = Object.keys(g.h).sort();
    var adj = {};
    nodes.forEach(function (n) { adj[n] = []; });
    g.edges.forEach(function (e) {
      adj[e[0]].push({ n: e[1], w: e[2] });
      adj[e[1]].push({ n: e[0], w: e[2] });
    });
    nodes.forEach(function (n) { adj[n].sort(function (x, y) { return x.n < y.n ? -1 : 1; }); });
    return { name: g.name, start: g.start, goal: g.goal, h: g.h, pos: g.pos, edges: g.edges, nodes: nodes, adj: adj };
  }

  /* ---------- Work out every step in advance ---------- */

  function buildSteps(g) {
    var out = [];
    var dist = {}, prev = {}, rows = [], rowOf = {};
    var open = [], closed = [];
    var cur = null, nb = null, newD = null, edge = null, path = null;

    function hist(n) { return rows[rowOf[n]]; }
    function snap(lines, msg, k, extra) {
      extra = extra || {};
      out.push({
        lines: lines, message: msg, method: k || 0,
        open: open.slice(), closed: closed.slice(), current: cur, neighbour: nb,
        newD: newD, edge: edge, path: path ? path.slice() : null,
        rows: rows.map(function (r) { return { n: r.n, h: r.h.slice() }; }),
        changed: extra.changed || null, pick: extra.pick || null, skip: extra.skip || false
      });
    }
    function total(n) { return dist[n] + g.h[n]; }
    function lowest() {
      var best = null;
      open.forEach(function (n) {
        if (best === null || total(n) < total(best) ||
            (total(n) === total(best) && (g.h[n] < g.h[best] || (g.h[n] === g.h[best] && n < best)))) { best = n; }
      });
      return best;
    }
    function addRow(n) { rowOf[n] = rows.length; rows.push({ n: n, h: [{ d: dist[n], p: prev[n] }] }); }

    snap([], "Press Play or Step to start. A* will search from " + g.start + " to " + g.goal + ". Each node's heuristic (in italics) is an estimate of its distance to " + g.goal + ".", 0);

    dist[g.start] = 0; prev[g.start] = null;
    snap([2, 3], "The unvisited list (nodes found but not visited yet) and the visited list both start empty.", 0);
    addRow(g.start);
    snap([4, 5], "The start node, " + g.start + ", has travelled 0 so far and has no previous node. Its row in the table: 0 + " + g.h[g.start] + " = " + total(g.start) + ".", 5, { changed: g.start });
    open.push(g.start);
    snap([6], g.start + " is added to the unvisited list.", 0);

    var guard = 0;
    while (open.length && guard++ < 200) {
      nb = null; newD = null; edge = null;
      var totals = open.slice().sort().map(function (n) { return n + " " + total(n); }).join(", ");
      cur = lowest();
      var tied = open.filter(function (n) { return n !== cur && total(n) === total(cur); });
      var tieMsg = tied.length ? " " + tied.join(" and ") + (tied.length > 1 ? " also have" : " also has") + " a total of " + total(cur) + ", so the lower heuristic wins: " + cur + " (" + g.h[cur] + ") is estimated to be closer to " + g.goal + "." : "";
      snap([7, 8], "Totals of the unvisited nodes: " + totals + ". The lowest is " + cur + " (" + total(cur) + ")." + tieMsg, 1, { pick: cur });
      if (cur === g.goal) {
        path = [cur];
        while (prev[path[0]] !== null) { path.unshift(prev[path[0]]); }
        snap([9, 10], cur + " is the goal, so the search stops. Follow the previous nodes back from " + g.goal + ": " +
          path.slice().reverse().join(" ← ") + ". Final path " + path.join(", ") + ", distance " + dist[g.goal] + ".", 2);
        return out;
      }
      snap([9], "Is " + cur + " the goal (" + g.goal + ")? No, so keep searching.", 2);
      open.splice(open.indexOf(cur), 1);
      closed.push(cur);
      snap([12, 13], cur + " is marked as visited. It moves from the unvisited list to the visited list, and its distance (" + dist[cur] + ") will not change again.", 3);

      var list = g.adj[cur];
      for (var i = 0; i < list.length; i++) {
        nb = list[i].n; edge = ekey(cur, nb); newD = null;
        if (closed.indexOf(nb) !== -1) {
          snap([14, 15, 16], "Neighbour " + nb + " has already been visited, so it is skipped.", 4, { skip: true });
          continue;
        }
        newD = dist[cur] + list[i].w;
        snap([15, 16, 17], "Neighbour " + nb + ": distance travelled via " + cur + " = " + dist[cur] + " + " + list[i].w + " = " + newD + ".", 4);
        if (open.indexOf(nb) === -1) {
          dist[nb] = newD; prev[nb] = cur;
          addRow(nb);
          open.push(nb);
          snap([18, 19, 20, 21], nb + " is new, so it gets a row: distance travelled " + newD + ", heuristic " + g.h[nb] + ", total " + newD + " + " + g.h[nb] + " = " + total(nb) + ", previous node " + cur + ". " + nb + " joins the unvisited list.", 5, { changed: nb });
        } else if (newD < dist[nb]) {
          var old = dist[nb], oldP = prev[nb];
          dist[nb] = newD; prev[nb] = cur;
          hist(nb).h.push({ d: newD, p: cur });
          snap([22, 23, 24], newD + " is shorter than " + old + " (via " + oldP + "), so cross out " + nb + "'s old values. New distance travelled " + newD + ", total " + newD + " + " + g.h[nb] + " = " + total(nb) + ", previous node " + cur + ".", 5, { changed: nb });
        } else {
          snap([22], newD + " is not shorter than " + nb + "'s current distance travelled (" + dist[nb] + "), so nothing changes.", 5);
        }
      }
      nb = null; newD = null; edge = null;
    }
    cur = null;
    snap([29], "There are no unvisited nodes left and the goal was never reached, so there is no route.", 0);
    return out;
  }

  /* ---------- Drawing the graph ---------- */

  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) { parent.appendChild(e); }
    return e;
  }

  // Scale positions to fit a W x H box
  function fit(g, W, H, pad) {
    var xs = g.nodes.map(function (n) { return g.pos[n][0]; });
    var ys = g.nodes.map(function (n) { return g.pos[n][1]; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var s = Math.min((W - 2 * pad) / Math.max(maxX - minX, 1), (H - 2 * pad) / Math.max(maxY - minY, 1));
    var offX = (W - (maxX - minX) * s) / 2, offY = (H - (maxY - minY) * s) / 2;
    var p = {};
    g.nodes.forEach(function (n) { p[n] = [offX + (g.pos[n][0] - minX) * s, offY + (g.pos[n][1] - minY) * s]; });
    return p;
  }

  function drawGraph(g, container, opts) {
    opts = opts || {};
    var W = 640, H = opts.height || 240, R = 19;
    var p = fit(g, W, H, 36);
    container.innerHTML = "";
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, "class": "as-svg", focusable: "false", "aria-hidden": "true" }, container);
    var nodesOut = {}, edgesOut = {};
    g.edges.forEach(function (e) {
      var a = p[e[0]], b = p[e[1]];
      var grp = svgEl("g", { "class": "as-edge" }, svg);
      svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, grp);
      // weight label just off the middle of the edge
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / len, ny = dx / len;
      if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }   // always above / left of the line
      var lx = mx + nx * 13, ly = my + ny * 13;
      svgEl("rect", { x: lx - 13, y: ly - 10, width: 26, height: 19, rx: 3, "class": "as-wbg" }, grp);
      var t = svgEl("text", { x: lx, y: ly + 4, "text-anchor": "middle", "class": "as-w" }, grp);
      t.textContent = String(e[2]);
      edgesOut[ekey(e[0], e[1])] = grp;
    });
    g.nodes.forEach(function (n) {
      var grp = svgEl("g", { "class": "as-node" + (n === g.start ? " start" : "") + (n === g.goal ? " goal" : "") }, svg);
      if (n === g.goal) { svgEl("circle", { cx: p[n][0], cy: p[n][1], r: R + 5, "class": "as-goal-ring" }, grp); }
      svgEl("circle", { cx: p[n][0], cy: p[n][1], r: R, "class": "as-dot" }, grp);
      var t = svgEl("text", { x: p[n][0], y: p[n][1] + 6, "text-anchor": "middle", "class": "as-label" }, grp);
      t.textContent = n;
      // put the heuristic where it is furthest from this node's edges
      var best = null, bestScore = -1;
      [[0, 1], [0.75, 0.75], [-0.75, 0.75], [1, 0], [-1, 0], [0, -1], [0.75, -0.75], [-0.75, -0.75]].forEach(function (d) {
        var len = Math.sqrt(d[0] * d[0] + d[1] * d[1]);
        var cx = p[n][0] + d[0] / len * (R + 13), cy = p[n][1] + d[1] / len * (R + 13);
        if (cx < 10 || cx > W - 10 || cy < 10 || cy > H - 6) { return; }
        var score = Infinity;
        g.edges.forEach(function (e) {
          var a = p[e[0]], b = p[e[1]];
          var ex = b[0] - a[0], ey = b[1] - a[1], L = ex * ex + ey * ey || 1;
          var t = Math.max(0, Math.min(1, ((cx - a[0]) * ex + (cy - a[1]) * ey) / L));
          var dx = cx - (a[0] + t * ex), dy = cy - (a[1] + t * ey);
          score = Math.min(score, Math.sqrt(dx * dx + dy * dy));
        });
        if (d[1] > 0) { score += 4; }   // slight preference for below, like exam papers
        if (score > bestScore) { bestScore = score; best = [cx, cy]; }
      });
      var ht = svgEl("text", { x: best[0], y: best[1] + 5, "text-anchor": "middle", "class": "as-h" }, grp);
      ht.textContent = String(g.h[n]);
      nodesOut[n] = grp;
    });
    return { nodes: nodesOut, edges: edgesOut };
  }

  /* ---------- Rendering a step ---------- */

  function cellHist(vals) {
    // vals: list of strings; all but the last are crossed out
    return vals.map(function (v, i) {
      return i < vals.length - 1 ? "<s>" + v + "</s>" : "<span class=\"now\">" + v + "</span>";
    }).join(" ");
  }

  function render() {
    var s = steps[current];
    var g = graph;
    g.nodes.forEach(function (n) {
      var cls = "as-node" + (n === g.start ? " start" : "") + (n === g.goal ? " goal" : "");
      if (s.closed.indexOf(n) !== -1) { cls += " closed"; }
      else if (s.open.indexOf(n) !== -1) { cls += " open"; }
      if (s.current === n) { cls += " current"; }
      if (s.neighbour === n) { cls += " neighbour"; }
      if (s.path && s.path.indexOf(n) !== -1) { cls += " on-path"; }
      nodeEls[n].setAttribute("class", cls);
    });
    Object.keys(edgeEls).forEach(function (k) {
      var cls = "as-edge";
      if (s.edge === k) { cls += s.skip ? " skip" : " looking"; }
      if (s.path) {
        for (var i = 0; i + 1 < s.path.length; i++) { if (ekey(s.path[i], s.path[i + 1]) === k) { cls += " on-path"; } }
      }
      edgeEls[k].setAttribute("class", cls);
    });

    // Table: one row per node, in the order they were found
    els.tbody.innerHTML = "";
    s.rows.forEach(function (r) {
      var tr = document.createElement("tr");
      var st = s.closed.indexOf(r.n) !== -1 ? "closed" : "open";
      tr.className = st + (s.current === r.n ? " current" : "") + (s.pick === r.n ? " pick" : "") +
        (s.changed === r.n ? " changed" : "") + (s.neighbour === r.n ? " neighbour" : "");
      var ds = r.h.map(function (x) { return String(x.d); });
      var ts = r.h.map(function (x) { return String(x.d + graph.h[r.n]); });
      var ps = r.h.map(function (x) { return x.p === null ? "–" : x.p; });
      tr.innerHTML = "<th scope=\"row\">" + r.n + (st === "closed" ? " <span class=\"tick\" aria-label=\"visited\">✓</span>" : "") + "</th>" +
        "<td>" + cellHist(ds) + "</td><td>" + graph.h[r.n] + "</td><td>" + cellHist(ts) + "</td><td>" + cellHist(ps) + "</td>";
      els.tbody.appendChild(tr);
    });
    var blanks = graph.nodes.length - s.rows.length;
    for (var b = 0; b < blanks; b++) {
      var e = document.createElement("tr");
      e.className = "blank";
      e.innerHTML = "<th scope=\"row\">&nbsp;</th><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td>";
      els.tbody.appendChild(e);
    }

    chips(els.open, s.open.slice().sort().map(function (n) {
      var r = s.rows.filter(function (x) { return x.n === n; })[0];
      var last = r.h[r.h.length - 1];
      return { t: n + " " + (last.d + graph.h[n]), on: s.pick === n };
    }));
    chips(els.closed, s.closed.map(function (n) { return { t: n, on: false }; }));
    els.route.textContent = s.path ? s.path.join(", ") + "   (distance " + s.rows.filter(function (x) { return x.n === graph.goal; })[0].h.slice(-1)[0].d + ")" : "";

    Array.prototype.forEach.call(els.method.children, function (li, i) { li.classList.toggle("on", s.method === i + 1); });

    els.status.textContent = s.message;
    els.cur.textContent = s.current || "–";
    els.nd.textContent = s.newD === null ? "–" : String(s.newD);
    els.osize.textContent = String(s.open.length);
    els.csize.textContent = String(s.closed.length);
    els.step.textContent = current + " / " + (steps.length - 1);
    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
    els.stage.setAttribute("aria-label", "Graph " + graph.name + ". Unvisited: " + (s.open.join(", ") || "empty") + ". Visited: " + (s.closed.join(", ") || "empty") + ".");
  }

  function chips(list, items) {
    list.innerHTML = "";
    if (!items.length) {
      var e = document.createElement("li");
      e.className = "empty";
      e.textContent = "empty";
      list.appendChild(e);
      return;
    }
    items.forEach(function (it) {
      var li = document.createElement("li");
      li.textContent = it.t;
      if (it.on) { li.className = "on"; }
      list.appendChild(li);
    });
  }

  /* ---------- Keep the layout still ----------
     Render every step once, note the tallest commentary and list boxes, and
     give them that height, so the page does not jump while it runs. */
  var steady = [els.status, document.querySelector(".ds-panel")];
  function fixHeights() {
    var keep = current;
    steady.forEach(function (el) { el.style.minHeight = ""; });
    var max = steady.map(function () { return 0; });
    for (current = 0; current < steps.length; current++) {
      render();
      steady.forEach(function (el, i) { max[i] = Math.max(max[i], el.getBoundingClientRect().height); });
    }
    current = keep;
    steady.forEach(function (el, i) { el.style.minHeight = Math.ceil(max[i]) + "px"; });
    render();    // Then lock every other box in the panels too (lock-heights.js)
    if (window.lockHeights) {
      window.lockHeights(steps.length, function (k) { current = k; render(); }, function () { current = keep; render(); }, "play");
    }
  }
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { if (steps.length) { fixHeights(); } }, 150);
  });

  /* ---------- Controls ---------- */

  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
    els.play.textContent = current === steps.length - 1 ? "Replay" : "Play";
    els.play.setAttribute("aria-pressed", "false");
  }
  function tick() {
    if (current < steps.length - 1) { current++; render(); timer = setTimeout(tick, SPEEDS[els.speed.value - 1]); }
    else { stop(); }
  }
  function play() {
    if (current === steps.length - 1) { current = 0; render(); }
    els.play.textContent = "Pause";
    els.play.setAttribute("aria-pressed", "true");
    timer = setTimeout(tick, 300);
  }
  function togglePlay() { if (timer) { stop(); } else { play(); } }
  function stepForward() { stop(); if (current < steps.length - 1) { current++; render(); } stop(); }
  function stepBack() { stop(); if (current > 0) { current--; render(); } stop(); }
  function reset() { stop(); current = 0; render(); stop(); }

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.speed.addEventListener("input", function () {
    els.speed.setAttribute("aria-valuetext", SPEED_NAMES[els.speed.value - 1]);
  });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  /* ---------- Loading graphs ---------- */

  var presetKey = "g1";

  function load(g, key) {
    stop();
    graph = prepare(g);
    presetKey = key || null;
    var drawn = drawGraph(graph, els.stage);
    nodeEls = drawn.nodes; edgeEls = drawn.edges;
    steps = buildSteps(graph);
    current = 0;
    fixHeights();
    stop();
    Array.prototype.forEach.call(document.querySelectorAll("[data-graph]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-graph") === key));
    });
    $("edges").value = g.edges.map(function (e) { return e[0] + "-" + e[1] + " " + e[2]; }).join(", ");
    $("heurs").value = Object.keys(g.h).sort().map(function (n) { return n + " " + g.h[n]; }).join(", ");
    $("start-node").value = g.start;
    $("goal-node").value = g.goal;
    $("graph-error").textContent = "";
    $("predict-result").innerHTML = "";
    $("predict-path").value = ""; $("predict-dist").value = "";
    $("graph-name").textContent = graph.name;
    buildFill($("try-fill"), graph, steps);
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-graph]"), function (b) {
    b.addEventListener("click", function () { load(GRAPHS[b.getAttribute("data-graph")], b.getAttribute("data-graph")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-load-graph]"), function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-load-graph");
      load(GRAPHS[k], k);
      $("anim-area").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Custom graph: "A-B 6, A-C 4" and "A 18, B 14"
  $("graph-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var err = $("graph-error");
    var edgeText = $("edges").value.trim(), hText = $("heurs").value.trim();
    var edges = [], h = {}, seen = {}, problem = "";
    edgeText.split(",").forEach(function (part) {
      part = part.trim();
      if (!part || problem) { return; }
      var m = /^([A-Za-z])\s*-\s*([A-Za-z])\s*[: ]\s*(\d{1,3})$/.exec(part);
      if (!m) { problem = "I couldn't read the edge \"" + part + "\". Type each edge like A-B 6."; return; }
      var a = m[1].toUpperCase(), c = m[2].toUpperCase(), w = parseInt(m[3], 10);
      if (a === c) { problem = "An edge must join two different nodes (" + part + ")."; return; }
      if (seen[ekey(a, c)]) { problem = "The edge " + a + "-" + c + " is typed twice."; return; }
      if (w < 1) { problem = "Each weight must be at least 1."; return; }
      seen[ekey(a, c)] = true;
      edges.push([a, c, w]);
    });
    if (!problem && !edges.length) { problem = "Type at least one edge, like A-B 6."; }
    if (!problem) {
      hText.split(",").forEach(function (part) {
        part = part.trim();
        if (!part || problem) { return; }
        var m = /^([A-Za-z])\s*[:= ]\s*(\d{1,3})$/.exec(part);
        if (!m) { problem = "I couldn't read the heuristic \"" + part + "\". Type each one like A 18."; return; }
        h[m[1].toUpperCase()] = parseInt(m[2], 10);
      });
    }
    var nodes = {};
    edges.forEach(function (e) { nodes[e[0]] = true; nodes[e[1]] = true; });
    var list = Object.keys(nodes).sort();
    if (!problem && list.length > 10) { problem = "Use 10 nodes or fewer, so the table fits."; }
    if (!problem) {
      var missing = list.filter(function (n) { return h[n] === undefined; });
      if (missing.length) { problem = "Give a heuristic for every node. Missing: " + missing.join(", ") + "."; }
      Object.keys(h).forEach(function (n) { if (!nodes[n] && !problem) { problem = "Node " + n + " has a heuristic but no edges."; } });
    }
    var s = $("start-node").value.trim().toUpperCase(), gl = $("goal-node").value.trim().toUpperCase();
    if (!problem && !nodes[s]) { problem = "The start node must be one of the nodes in the graph."; }
    if (!problem && !nodes[gl]) { problem = "The goal node must be one of the nodes in the graph."; }
    if (!problem && s === gl) { problem = "The start and goal must be different nodes."; }
    if (problem) { err.textContent = problem; return; }

    // Keep the layout of the current graph if every node already has a place
    var pos = {}, keep = graph && list.every(function (n) { return graph.pos[n]; });
    if (keep) {
      list.forEach(function (n) { pos[n] = graph.pos[n]; });
    } else {
      list.forEach(function (n, i) {
        var a = Math.PI - (2 * Math.PI * i) / list.length;
        pos[n] = [320 + 260 * Math.cos(a), 150 - 120 * Math.sin(a)];
      });
    }
    load({ name: "Your graph", start: s, goal: gl, h: h, pos: pos, edges: edges }, null);
  });

  /* ---------- Predict first ---------- */

  function parsePath(t) { return (t.toUpperCase().match(/[A-Z]/g) || []).join(""); }

  $("predict-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var last = steps[steps.length - 1];
    var box = $("predict-result");
    if (!last.path) { box.innerHTML = "<p>There is no route from the start to the goal in this graph.</p>"; return; }
    var real = last.path.join(""), dist = last.rows.filter(function (r) { return r.n === graph.goal; })[0].h.slice(-1)[0].d;
    var you = parsePath($("predict-path").value), yd = parseInt($("predict-dist").value, 10);
    if (!you) { box.innerHTML = "<p>Type the path first, e.g. A, B, D.</p>"; return; }
    var okP = you === real, okD = yd === dist;
    var html = "<p>Path: " + (okP ? "<span class=\"good\">correct</span>" : "<span class=\"bad\">not quite</span>") +
      ". Distance: " + (okD ? "<span class=\"good\">correct</span>" : "<span class=\"bad\">not quite</span>") + ".</p>";
    if (!okP || !okD) {
      html += "<p class=\"tip\">Press Play to see how A* finds it. Watch the unvisited list: A* always visits the node with the lowest <strong>total</strong>, not the shortest edge.</p>";
    } else {
      html += "<p>Well done. Press Play to check that you would also fill the table in the same way.</p>";
    }
    box.innerHTML = html;
  });

  /* ---------- Fill-in tables (try it yourself + exam-style question) ---------- */

  // Final values for each node that was found
  function answers(g, st) {
    var last = st[st.length - 1];
    var a = {};
    last.rows.forEach(function (r) {
      var f = r.h[r.h.length - 1];
      a[r.n] = { d: f.d, h: g.h[r.n], t: f.d + g.h[r.n], p: f.p === null ? "" : f.p, hist: r.h };
    });
    var dist = last.path ? a[g.goal].d : null;
    return { rows: a, order: last.rows.map(function (r) { return r.n; }), path: last.path ? last.path.join("") : "", dist: dist };
  }

  // the last number typed, so "46 34" or "46/34" (crossed-out value first) counts as 34
  function lastNum(t) { var m = String(t).match(/\d+/g); return m ? parseInt(m[m.length - 1], 10) : null; }
  function lastLetter(t) { var m = String(t).toUpperCase().match(/[A-Z]/g); return m ? m[m.length - 1] : ""; }

  function buildFill(box, gRaw, st) {
    var g = gRaw.nodes ? gRaw : prepare(gRaw);
    st = st || buildSteps(g);
    var ans = answers(g, st);
    var startRow = ans.rows[g.start];
    var blankRows = g.nodes.length - 1;
    var id = box.id;
    var html = "<table class=\"trace astar-fill\"><colgroup><col class=\"c-node\"><col><col><col><col></colgroup>" +
      "<thead><tr><th scope=\"col\">Node</th><th scope=\"col\">Distance travelled</th><th scope=\"col\">Heuristic</th><th scope=\"col\">Distance travelled + Heuristic</th><th scope=\"col\">Previous node</th></tr></thead><tbody>" +
      "<tr class=\"given\"><th scope=\"row\">" + g.start + "</th><td>" + startRow.d + "</td><td>" + startRow.h + "</td><td>" + startRow.t + "</td><td>–</td></tr>";
    for (var i = 0; i < blankRows; i++) {
      html += "<tr>" + ["node", "d", "h", "t", "p"].map(function (c) {
        return "<td><input type=\"text\" autocomplete=\"off\" data-c=\"" + c + "\" aria-label=\"Row " + (i + 2) + " " +
          { node: "node", d: "distance travelled", h: "heuristic", t: "distance travelled plus heuristic", p: "previous node" }[c] + "\"></td>";
      }).join("") + "</tr>";
    }
    html += "</tbody></table>" +
      "<div class=\"fill-final\"><label>Final path: <input type=\"text\" autocomplete=\"off\" data-final=\"path\" placeholder=\"e.g. A, B, C\"></label>" +
      "<label>Distance: <input type=\"text\" autocomplete=\"off\" data-final=\"dist\" inputmode=\"numeric\"></label></div>" +
      "<div class=\"ws-buttons\"><button type=\"button\" class=\"btn small\" data-act=\"check\">Check</button>" +
      "<button type=\"button\" class=\"btn small\" data-act=\"clear\">Clear</button>" +
      "<button type=\"button\" class=\"btn small\" data-act=\"show\">Show answers</button>" +
      "<span class=\"ws-result\" aria-live=\"polite\"></span></div>" +
      "<ul class=\"fill-notes\" aria-live=\"polite\"></ul>";
    box.innerHTML = html;
    var result = box.querySelector(".ws-result"), notes = box.querySelector(".fill-notes");
    var rowsEl = Array.prototype.slice.call(box.querySelectorAll("tbody tr:not(.given)"));

    function clearMarks() {
      Array.prototype.forEach.call(box.querySelectorAll("input"), function (inp) { inp.classList.remove("right", "wrong"); });
      result.textContent = ""; notes.innerHTML = "";
    }
    box.addEventListener("input", function (e) { e.target.classList.remove("right", "wrong"); });
    box.querySelector("[data-act=clear]").addEventListener("click", function () {
      Array.prototype.forEach.call(box.querySelectorAll("input"), function (inp) { inp.value = ""; });
      clearMarks();
    });
    box.querySelector("[data-act=show]").addEventListener("click", function () {
      clearMarks();
      var others = ans.order.filter(function (n) { return n !== g.start; });
      rowsEl.forEach(function (tr, i) {
        var n = others[i], r = n ? ans.rows[n] : null;
        var get = function (c) { return tr.querySelector("[data-c=" + c + "]"); };
        if (!r) { ["node", "d", "h", "t", "p"].forEach(function (c) { get(c).value = ""; }); return; }
        get("node").value = n;
        get("d").value = r.hist.map(function (x) { return x.d; }).join(" → ");
        get("h").value = r.h;
        get("t").value = r.hist.map(function (x) { return x.d + r.h; }).join(" → ");
        get("p").value = r.hist.map(function (x) { return x.p; }).join(" → ");
      });
      box.querySelector("[data-final=path]").value = ans.path.split("").join(", ");
      box.querySelector("[data-final=dist]").value = ans.dist === null ? "" : ans.dist;
      result.textContent = "Rows are in the order the nodes were found. An arrow shows a value that was crossed out and updated.";
    });
    box.querySelector("[data-act=check]").addEventListener("click", function () {
      clearMarks();
      var right = 0, total = 0, used = {}, msgs = [];
      rowsEl.forEach(function (tr) {
        var get = function (c) { return tr.querySelector("[data-c=" + c + "]"); };
        var n = lastLetter(get("node").value);
        var empty = ["node", "d", "h", "t", "p"].every(function (c) { return get(c).value.trim() === ""; });
        if (empty) { return; }
        var r = ans.rows[n];
        if (!n || !r) {
          get("node").classList.add("wrong");
          if (n && g.h[n] !== undefined) { msgs.push(n + " is never found, so it does not get a row."); }
          return;
        }
        if (used[n]) { get("node").classList.add("wrong"); msgs.push(n + " has more than one row. When a shorter route is found, cross out and update the same row."); return; }
        used[n] = true;
        get("node").classList.add("right");
        var ok = true;
        [["d", r.d], ["h", r.h], ["t", r.t]].forEach(function (pair) {
          var good = lastNum(get(pair[0]).value) === pair[1];
          get(pair[0]).classList.add(good ? "right" : "wrong");
          if (!good) { ok = false; }
        });
        var pGood = lastLetter(get("p").value) === r.p;
        get("p").classList.add(pGood ? "right" : "wrong");
        if (!pGood) { ok = false; }
        if (!ok && r.hist.length > 1 && lastNum(get("d").value) === r.hist[0].d) {
          msgs.push(n + " was first found with distance " + r.hist[0].d + " via " + r.hist[0].p + ", but a shorter route (" + r.d + " via " + r.p + ") was found later. Cross out the old values and write the new ones.");
        }
      });
      ans.order.forEach(function (n) {
        if (n === g.start) { return; }
        total++;
        if (used[n]) {
          var tr = rowsEl.filter(function (t) { return lastLetter(t.querySelector("[data-c=node]").value) === n; })[0];
          if (!tr.querySelector("input.wrong")) { right++; }
        } else { msgs.push("You haven't got a row for " + n + " yet."); }
      });
      var pIn = box.querySelector("[data-final=path]"), dIn = box.querySelector("[data-final=dist]");
      var pOk = parsePath(pIn.value) === ans.path, dOk = lastNum(dIn.value) === ans.dist;
      pIn.classList.add(pOk ? "right" : "wrong"); dIn.classList.add(dOk ? "right" : "wrong");
      result.textContent = right + " of " + total + " rows correct. Final path " + (pOk ? "correct" : "not right yet") + ", distance " + (dOk ? "correct" : "not right yet") + ".";
      notes.innerHTML = msgs.slice(0, 4).map(function (m) { return "<li>" + m + "</li>"; }).join("");
    });
  }

  /* ---------- Figures for questions ---------- */

  Array.prototype.forEach.call(document.querySelectorAll("[data-fig]"), function (box) {
    drawGraph(prepare(GRAPHS[box.getAttribute("data-fig")]), box, { height: 280 });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-fill]"), function (box) {
    buildFill(box, GRAPHS[box.getAttribute("data-fill")]);
  });

  /* ---------- Start ---------- */
  els.method.innerHTML = METHOD.map(function (t) { return "<li>" + t + "</li>"; }).join("");
  load(GRAPHS.g1, "g1");
})();
