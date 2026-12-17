/*
  Dijkstra's shortest path step-through
  OCR A-level Computer Science (H446) 2.3.1

  The whole algorithm is worked out in advance as a list of "steps"
  (snapshots); the controls move through that list, so stepping back is
  always exact. Edges can be two-way ("both") or one-way ("one", from the
  first node to the second).

  Tie rule: if two unvisited nodes have the same distance travelled, the
  one first in alphabetical order is chosen.
*/
(function () {
  "use strict";

  var METHOD = [
    "Pick the unvisited node with the smallest distance travelled",
    "Mark it as visited",
    "For each neighbour you can travel to that is not visited, work out the distance travelled to it",
    "New node: fill in its row. Shorter route: cross out and update. Otherwise: no change",
    "When every node is visited, follow the previous nodes back from the goal"
  ];

  /* Graphs. Positions are rough; they are scaled to fit the drawing. */
  var GRAPHS = {
    g1: {
      name: "Graph 1",
      start: "A", goal: "G",
      pos: { A: [50, 150], B: [200, 50], C: [200, 250], D: [370, 60], E: [360, 260], F: [520, 220], G: [640, 120] },
      edges: [["A", "B", 7, "both"], ["A", "C", 3, "both"], ["B", "C", 2, "both"], ["B", "D", 4, "both"], ["C", "D", 8, "both"],
        ["C", "E", 6, "both"], ["D", "F", 5, "both"], ["E", "F", 4, "both"], ["D", "G", 9, "both"], ["F", "G", 3, "both"]]
    },
    card: {
      name: "Revision card graph",
      start: "A", goal: "H",
      pos: { A: [207, 405], B: [310, 388], C: [286, 481], D: [409, 451], E: [510, 390], F: [506, 516], G: [598, 516], H: [696, 429] },
      edges: [["A", "B", 1, "both"], ["A", "C", 2, "both"], ["B", "E", 4, "both"], ["C", "D", 1, "both"], ["D", "E", 1, "both"],
        ["C", "F", 3, "both"], ["E", "G", 2, "both"], ["F", "G", 2, "both"], ["G", "H", 4, "both"]]
    },
    tree: {
      name: "Tree",
      start: "A", goal: "H",
      pos: { A: [300, 30], B: [170, 120], C: [430, 120], D: [100, 220], E: [240, 220], F: [380, 220], G: [500, 220], H: [240, 310] },
      edges: [["A", "B", 4, "both"], ["A", "C", 3, "both"], ["B", "D", 5, "both"], ["B", "E", 2, "both"], ["C", "F", 6, "both"],
        ["C", "G", 4, "both"], ["E", "H", 3, "both"]]
    },
    oneway: {
      name: "One-way roads",
      start: "A", goal: "E",
      pos: { A: [50, 150], B: [200, 50], C: [200, 250], D: [350, 150], E: [500, 150] },
      edges: [["A", "B", 2, "one"], ["A", "C", 6, "one"], ["B", "D", 2, "one"], ["C", "D", 1, "both"], ["C", "E", 3, "one"],
        ["D", "E", 6, "one"], ["E", "B", 1, "one"]]
    },
    exam: {
      name: "Exam-style question graph",
      start: "A", goal: "H",
      pos: { A: [50, 170], B: [190, 60], C: [190, 280], D: [340, 80], E: [340, 285], F: [510, 70], G: [510, 190], H: [660, 300] },
      edges: [["A", "B", 6, "one"], ["A", "C", 2, "one"], ["C", "B", 3, "one"], ["B", "D", 7, "one"], ["C", "E", 9, "one"],
        ["D", "E", 2, "both"], ["D", "F", 4, "both"], ["E", "G", 6, "one"], ["F", "G", 8, "one"], ["G", "H", 4, "one"],
        ["F", "H", 15, "one"], ["H", "E", 1, "one"]]
    }
  };

  var SPEEDS = [2600, 1800, 1200, 700, 300];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  var els = {
    stage: $("stage"), status: $("status"),
    open: $("open-list"), closed: $("closed-list"), tbody: $("dj-body"), route: $("route-out"),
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
    var seen = {};
    g.edges.forEach(function (e) { seen[e[0]] = true; seen[e[1]] = true; });
    var nodes = Object.keys(seen).sort();
    var adj = {}, inOnly = {};
    nodes.forEach(function (n) { adj[n] = []; inOnly[n] = []; });
    g.edges.forEach(function (e) {
      adj[e[0]].push({ n: e[1], w: e[2] });
      if (e[3] === "one") { inOnly[e[1]].push(e[0]); } else { adj[e[1]].push({ n: e[0], w: e[2] }); }
    });
    nodes.forEach(function (n) { adj[n].sort(function (x, y) { return x.n < y.n ? -1 : 1; }); inOnly[n].sort(); });
    var directed = g.edges.some(function (e) { return e[3] === "one"; });
    return { name: g.name, start: g.start, goal: g.goal, pos: g.pos, edges: g.edges, nodes: nodes, adj: adj, inOnly: inOnly, directed: directed };
  }

  /* ---------- Work out every step in advance ---------- */

  function buildSteps(g) {
    var out = [];
    var dist = {}, prev = {}, rows = [], rowOf = {};
    var open = [], closed = [];
    var cur = null, nb = null, newD = null, edge = null, path = null;

    function hist(n) { return rows[rowOf[n]]; }
    function snap(msg, k, extra) {
      extra = extra || {};
      out.push({
        message: msg, method: k || 0,
        open: open.slice(), closed: closed.slice(), current: cur, neighbour: nb,
        newD: newD, edge: edge, path: path ? path.slice() : null,
        rows: rows.map(function (r) { return { n: r.n, h: r.h.slice() }; }),
        changed: extra.changed || null, pick: extra.pick || null, skip: extra.skip || false
      });
    }
    function lowest() {
      var best = null;
      open.forEach(function (n) {
        if (best === null || dist[n] < dist[best] || (dist[n] === dist[best] && n < best)) { best = n; }
      });
      return best;
    }
    function addRow(n) { rowOf[n] = rows.length; rows.push({ n: n, h: [{ d: dist[n], p: prev[n] }] }); }

    snap("Press Play or Step to start. Dijkstra's will find the shortest distance from " + g.start + " to every node it can reach, then the shortest path to " + g.goal + "." +
      (g.directed ? " Arrows show which way you can travel along each edge." : ""), 0);

    dist[g.start] = 0; prev[g.start] = null;
    addRow(g.start);
    open.push(g.start);
    snap("The start node, " + g.start + ", has travelled 0 and has no previous node. It is the only node in the unvisited list so far.", 4, { changed: g.start });

    var guard = 0;
    while (open.length && guard++ < 200) {
      nb = null; newD = null; edge = null;
      var ds = open.slice().sort().map(function (n) { return n + " " + dist[n]; }).join(", ");
      cur = lowest();
      var tied = open.filter(function (n) { return n !== cur && dist[n] === dist[cur]; });
      var tieMsg = tied.length ? " " + tied.join(" and ") + (tied.length > 1 ? " also have " : " also has ") + dist[cur] + ", so we take them in alphabetical order." : "";
      snap("Unvisited nodes found so far: " + ds + ". The smallest distance travelled is " + cur + " (" + dist[cur] + ")." + tieMsg, 1, { pick: cur });
      open.splice(open.indexOf(cur), 1);
      closed.push(cur);
      var list = g.adj[cur];
      var canGo = list.map(function (x) { return x.n; });
      var oneWayIn = g.inOnly[cur];
      snap(cur + " is marked as visited, so its distance (" + dist[cur] + ") is final. From " + cur + " you can travel to: " + (canGo.length ? canGo.join(", ") : "nowhere") + "." +
        (oneWayIn.length ? " The edge" + (oneWayIn.length > 1 ? "s" : "") + " from " + oneWayIn.join(" and ") + " only go" + (oneWayIn.length > 1 ? "" : "es") + " one way, into " + cur + ", so " + (oneWayIn.length > 1 ? "they" : "it") + " can't be used from here." : ""), 2);

      for (var i = 0; i < list.length; i++) {
        nb = list[i].n; edge = ekey(cur, nb); newD = null;
        if (closed.indexOf(nb) !== -1) {
          snap("Neighbour " + nb + " has already been visited, so it is skipped.", 3, { skip: true });
          continue;
        }
        newD = dist[cur] + list[i].w;
        snap("Neighbour " + nb + ": distance travelled via " + cur + " = " + dist[cur] + " + " + list[i].w + " = " + newD + ".", 3);
        if (open.indexOf(nb) === -1) {
          dist[nb] = newD; prev[nb] = cur;
          addRow(nb);
          open.push(nb);
          snap(nb + " is new, so it gets a row: distance travelled " + newD + ", previous node " + cur + ". " + nb + " joins the unvisited list.", 4, { changed: nb });
        } else if (newD < dist[nb]) {
          var old = dist[nb], oldP = prev[nb];
          dist[nb] = newD; prev[nb] = cur;
          hist(nb).h.push({ d: newD, p: cur });
          snap(newD + " is shorter than " + old + " (via " + oldP + "), so cross out " + nb + "'s old values. New distance travelled " + newD + ", previous node " + cur + ".", 4, { changed: nb });
        } else {
          snap(newD + " is not shorter than " + nb + "'s current distance travelled (" + dist[nb] + "), so nothing changes.", 4);
        }
      }
      nb = null; newD = null; edge = null;
    }
    cur = null;
    var missed = g.nodes.filter(function (n) { return closed.indexOf(n) === -1; });
    var missMsg = missed.length ? " (" + missed.join(", ") + (missed.length > 1 ? " can't be reached" : " can't be reached") + " from " + g.start + ".)" : "";
    if (dist[g.goal] === undefined) {
      snap("Every node that can be reached has been visited, but " + g.goal + " was never reached, so there is no route." + missMsg, 5);
      return out;
    }
    path = [g.goal];
    while (prev[path[0]] !== null) { path.unshift(prev[path[0]]); }
    snap("Every node that can be reached has been visited." + missMsg + " Follow the previous nodes back from " + g.goal + ": " +
      path.slice().reverse().join(" ← ") + ". Final path " + path.join(", ") + ", distance " + dist[g.goal] + ".", 5);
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
    var p = fit(g, W, H, 30);
    container.innerHTML = "";
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, "class": "as-svg", focusable: "false", "aria-hidden": "true" }, container);
    var nodesOut = {}, edgesOut = {};
    function head(grp, tip, ux, uy) {
      var s = 11, wdt = 5.5;
      var bx = tip[0] - ux * s, by = tip[1] - uy * s;
      svgEl("polygon", { points: tip[0] + "," + tip[1] + " " + (bx - uy * wdt) + "," + (by + ux * wdt) + " " + (bx + uy * wdt) + "," + (by - ux * wdt), "class": "as-arrow" }, grp);
    }
    g.edges.forEach(function (e) {
      var a = p[e[0]], b = p[e[1]];
      var grp = svgEl("g", { "class": "as-edge" }, svg);
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len;
      var a2 = [a[0] + ux * (R + 2), a[1] + uy * (R + 2)], b2 = [b[0] - ux * (R + 2), b[1] - uy * (R + 2)];
      if (g.directed) {
        svgEl("line", { x1: e[3] === "one" ? a[0] : a2[0] + ux * 8, y1: e[3] === "one" ? a[1] : a2[1] + uy * 8, x2: b2[0] - ux * 8, y2: b2[1] - uy * 8 }, grp);
        head(grp, b2, ux, uy);
        if (e[3] !== "one") { head(grp, a2, -ux, -uy); }
      } else {
        svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, grp);
      }
      // weight label just off the middle of the edge
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var nx = -uy, ny = ux;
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
      var ps = r.h.map(function (x) { return x.p === null ? "–" : x.p; });
      tr.innerHTML = "<th scope=\"row\">" + r.n + (st === "closed" ? " <span class=\"tick\" aria-label=\"visited\">✓</span>" : "") + "</th>" +
        "<td>" + cellHist(ds) + "</td><td>" + cellHist(ps) + "</td>";
      els.tbody.appendChild(tr);
    });
    var blanks = graph.nodes.length - s.rows.length;
    for (var b = 0; b < blanks; b++) {
      var e = document.createElement("tr");
      e.className = "blank";
      e.innerHTML = "<th scope=\"row\">&nbsp;</th><td>&nbsp;</td><td>&nbsp;</td>";
      els.tbody.appendChild(e);
    }

    chips(els.open, s.open.slice().sort().map(function (n) {
      var r = s.rows.filter(function (x) { return x.n === n; })[0];
      return { t: n + " " + r.h[r.h.length - 1].d, on: s.pick === n };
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

  function edgeText(e) { return e[0] + (e[3] === "one" ? ">" : "-") + e[1] + " " + e[2]; }

  function load(g, key) {
    stop();
    graph = prepare(g);
    var drawn = drawGraph(graph, els.stage);
    nodeEls = drawn.nodes; edgeEls = drawn.edges;
    steps = buildSteps(graph);
    current = 0;
    fixHeights();
    stop();
    Array.prototype.forEach.call(document.querySelectorAll("[data-graph]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-graph") === key));
    });
    $("edges").value = g.edges.map(edgeText).join(", ");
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

  // Custom graph: "A-B 6" is two-way, "A>B 6" is one-way from A to B
  $("graph-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var err = $("graph-error");
    var edges = [], seen = {}, problem = "";
    $("edges").value.trim().split(",").forEach(function (part) {
      part = part.trim();
      if (!part || problem) { return; }
      var m = /^([A-Za-z])\s*([->])\s*([A-Za-z])\s*[: ]\s*(\d{1,3})$/.exec(part);
      if (!m) { problem = "I couldn't read the edge \"" + part + "\". Type a two-way edge like A-B 6, or a one-way edge like A>B 6."; return; }
      var a = m[1].toUpperCase(), c = m[3].toUpperCase(), w = parseInt(m[4], 10);
      if (a === c) { problem = "An edge must join two different nodes (" + part + ")."; return; }
      if (seen[ekey(a, c)]) { problem = "There is more than one edge between " + a + " and " + c + ". Use A-B for a two-way edge."; return; }
      if (w < 1) { problem = "Each weight must be at least 1."; return; }
      seen[ekey(a, c)] = true;
      edges.push([a, c, w, m[2] === ">" ? "one" : "both"]);
    });
    if (!problem && !edges.length) { problem = "Type at least one edge, like A-B 6."; }
    var nodes = {};
    edges.forEach(function (e) { nodes[e[0]] = true; nodes[e[1]] = true; });
    var list = Object.keys(nodes).sort();
    if (!problem && list.length > 10) { problem = "Use 10 nodes or fewer, so the table fits."; }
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
    load({ name: "Your graph", start: s, goal: gl, pos: pos, edges: edges }, null);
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
      html += "<p class=\"tip\">Press Play to see how Dijkstra\'s finds it. Watch the unvisited list: it always visits the node with the smallest <strong>distance travelled so far</strong>, not the shortest edge.</p>";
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
      a[r.n] = { d: f.d, p: f.p === null ? "" : f.p, hist: r.h };
    });
    var dist = last.path ? a[g.goal].d : null;
    return { rows: a, order: last.rows.map(function (r) { return r.n; }), path: last.path ? last.path.join("") : "", dist: dist };
  }

  // the last number typed, so "46 34" or "46/34" (crossed-out value first) counts as 34
  function lastNum(t) { var m = String(t).match(/\d+/g); return m ? parseInt(m[m.length - 1], 10) : null; }
  function lastLetter(t) { var m = String(t).toUpperCase().match(/[A-Z]/g); return m ? m[m.length - 1] : ""; }

  // Like the exam table: no rows filled in, and a couple of spare rows.
  // A shorter route can be shown by crossing out in the same row ("6 5") or
  // by writing the node again on a new row: the last row for a node counts.
  function buildFill(box, gRaw, st) {
    var g = gRaw.nodes ? gRaw : prepare(gRaw);
    st = st || buildSteps(g);
    var ans = answers(g, st);
    var rowsWanted = g.nodes.length + 2;
    var html = "<table class=\"trace astar-fill dj-fill\"><colgroup><col class=\"c-node\"><col><col></colgroup>" +
      "<thead><tr><th scope=\"col\">Node</th><th scope=\"col\">Distance travelled</th><th scope=\"col\">Previous node</th></tr></thead><tbody>";
    for (var i = 0; i < rowsWanted; i++) {
      html += "<tr>" + ["node", "d", "p"].map(function (c) {
        return "<td><input type=\"text\" autocomplete=\"off\" data-c=\"" + c + "\" aria-label=\"Row " + (i + 1) + " " +
          { node: "node", d: "distance travelled", p: "previous node" }[c] + "\"></td>";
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
    var rowsEl = Array.prototype.slice.call(box.querySelectorAll("tbody tr"));
    function get(tr, c) { return tr.querySelector("[data-c=" + c + "]"); }

    function clearMarks() {
      Array.prototype.forEach.call(box.querySelectorAll("input"), function (inp) { inp.classList.remove("right", "wrong", "old"); });
      result.textContent = ""; notes.innerHTML = "";
    }
    box.addEventListener("input", function (e) { e.target.classList.remove("right", "wrong", "old"); });
    box.querySelector("[data-act=clear]").addEventListener("click", function () {
      Array.prototype.forEach.call(box.querySelectorAll("input"), function (inp) { inp.value = ""; });
      clearMarks();
    });
    box.querySelector("[data-act=show]").addEventListener("click", function () {
      clearMarks();
      rowsEl.forEach(function (tr, i) {
        var n = ans.order[i], r = n ? ans.rows[n] : null;
        if (!r) { ["node", "d", "p"].forEach(function (c) { get(tr, c).value = ""; }); return; }
        get(tr, "node").value = n;
        get(tr, "d").value = r.hist.map(function (x) { return x.d; }).join(" → ");
        get(tr, "p").value = r.hist.map(function (x) { return x.p === null ? "–" : x.p; }).join(" → ");
      });
      box.querySelector("[data-final=path]").value = ans.path.split("").join(", ");
      box.querySelector("[data-final=dist]").value = ans.dist === null ? "" : ans.dist;
      result.textContent = "Rows are in the order the nodes were found. An arrow shows a value that was crossed out and updated.";
    });
    box.querySelector("[data-act=check]").addEventListener("click", function () {
      clearMarks();
      var right = 0, total = 0, lastRow = {}, msgs = [];
      rowsEl.forEach(function (tr) {
        var empty = ["node", "d", "p"].every(function (c) { return get(tr, c).value.trim() === ""; });
        if (empty) { return; }
        var n = lastLetter(get(tr, "node").value);
        if (!n || !ans.rows[n]) {
          get(tr, "node").classList.add("wrong");
          if (n && g.nodes.indexOf(n) !== -1) { msgs.push(n + " can't be reached from " + g.start + ", so it does not get a row."); }
          return;
        }
        if (lastRow[n]) { ["node", "d", "p"].forEach(function (c) { get(lastRow[n], c).classList.add("old"); }); }
        lastRow[n] = tr;
      });
      Object.keys(lastRow).forEach(function (n) {
        var tr = lastRow[n], r = ans.rows[n], ok = true;
        get(tr, "node").classList.add("right");
        var dGood = lastNum(get(tr, "d").value) === r.d;
        get(tr, "d").classList.add(dGood ? "right" : "wrong");
        var pGood = lastLetter(get(tr, "p").value) === r.p;
        get(tr, "p").classList.add(pGood ? "right" : "wrong");
        ok = dGood && pGood;
        if (ok) { right++; }
        if (!ok && r.hist.length > 1 && lastNum(get(tr, "d").value) === r.hist[0].d) {
          msgs.push(n + " was first found with distance " + r.hist[0].d + " via " + r.hist[0].p + ", but a shorter route (" + r.d + " via " + r.p + ") was found later. Cross out the old values and write the new ones.");
        }
      });
      ans.order.forEach(function (n) {
        total++;
        if (!lastRow[n]) { msgs.push("You haven't got a row for " + n + " yet."); }
      });
      var pIn = box.querySelector("[data-final=path]"), dIn = box.querySelector("[data-final=dist]");
      var pOk = parsePath(pIn.value) === ans.path, dOk = lastNum(dIn.value) === ans.dist;
      pIn.classList.add(pOk ? "right" : "wrong"); dIn.classList.add(dOk ? "right" : "wrong");
      result.textContent = right + " of " + total + " nodes correct. Final path " + (pOk ? "correct" : "not right yet") + ", distance " + (dOk ? "correct" : "not right yet") + ".";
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
