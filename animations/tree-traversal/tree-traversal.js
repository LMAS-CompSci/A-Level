/*
  Breadth-first and depth-first (post-order) traversal step-through
  OCR A-level Computer Science (H446) 2.3.1

  OCR has not published traversal code, so this follows our own OCR-style
  versions (below). The whole traversal is worked out in advance as a list
  of "steps" (snapshots); the controls move through that list, so stepping
  back is always exact.
*/
(function () {
  "use strict";

  var CODE = {
    bfs: [
      "procedure breadthFirst(root)",
      "    q = new Queue()",
      "    q.enqueue(root)",
      "    while q.isEmpty() == false",
      "        node = q.dequeue()",
      "        print(getData(node))",
      "        for i = 0 to node.children().length - 1",
      "            q.enqueue(node.children()[i])",
      "        next i",
      "    endwhile",
      "endprocedure"
    ],
    stack: [
      "procedure depthFirst(root)",
      "    s = new Stack()",
      "    s.push(root)",
      "    while s.isEmpty() == false",
      "        node = s.peek()",
      "        if node.left() != null AND node.left().visited == false then",
      "            s.push(node.left())",
      "        elseif node.right() != null AND node.right().visited == false then",
      "            s.push(node.right())",
      "        else",
      "            node = s.pop()",
      "            print(getData(node))",
      "            node.visited = true",
      "        endif",
      "    endwhile",
      "endprocedure"
    ],
    gbfs: [
      "procedure breadthFirst(start)",
      "    q = new Queue()",
      "    start.visited = true",
      "    q.enqueue(start)",
      "    while q.isEmpty() == false",
      "        node = q.dequeue()",
      "        print(getData(node))",
      "        for i = 0 to node.neighbours().length - 1",
      "            nb = node.neighbours()[i]",
      "            if nb.visited == false then",
      "                nb.visited = true",
      "                q.enqueue(nb)",
      "            endif",
      "        next i",
      "    endwhile",
      "endprocedure"
    ],
    gstack: [
      "procedure depthFirst(start)",
      "    s = new Stack()",
      "    start.visited = true",
      "    s.push(start)",
      "    while s.isEmpty() == false",
      "        node = s.peek()",
      "        nb = firstUnvisited(node)",
      "        if nb != null then",
      "            nb.visited = true",
      "            s.push(nb)",
      "        else",
      "            node = s.pop()",
      "            print(getData(node))",
      "        endif",
      "    endwhile",
      "endprocedure"
    ],
    dfs: [
      "procedure depthFirst(node)",
      "    if node.left() != null then",
      "        depthFirst(node.left())",
      "    endif",
      "    if node.right() != null then",
      "        depthFirst(node.right())",
      "    endif",
      "    print(getData(node))",
      "endprocedure"
    ]
  };
  var MAIN = { bfs: "breadthFirst(root)", dfs: "depthFirst(root)", stack: "depthFirst(root)", gbfs: "breadthFirst(start)", gstack: "depthFirst(start)" };

  var SPEEDS = [1800, 1200, 800, 450, 200];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  var els = {
    stage: $("stage"), status: $("status"), code: $("code"), main: $("main-code"), console: $("console"),
    queue: $("queue"), stack: $("callstack"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    random: $("random"), form: $("custom-form"), custom: $("custom"), error: $("custom-error"),
    node: $("stat-node"), size: $("stat-size"), depth: $("stat-depth"), out: $("stat-out"), step: $("stat-step"),
    predictForm: $("predict-form"), predict: $("predict"), predictResult: $("predict-result"), predictKind: $("predict-kind"),
    traceBody: $("trace-body"), traceResult: $("trace-result")
  };

  var mode = "bfs";
  var dfsVersion = "stack";   // "stack" = explicit stack, "dfs" = recursive
  var structure = "tree";     // "tree" or "graph"
  function codeKey() {
    if (structure === "graph") { return mode === "bfs" ? "gbfs" : "gstack"; }
    return mode === "bfs" ? "bfs" : dfsVersion;
  }
  var tree = null;        // { nodes: [{id, v, left, right, depth, x}], root }
  var treeValues = [];
  var steps = [];
  var current = 0;
  var timer = null;
  var nodeEls = {};

  function q(v) { return String(v); }

  /* ---------- Build the tree ---------- */

  // Binary search tree from values added in order. children = [left, right] without the nulls.
  function buildTree(vals) {
    var nodes = [];
    vals.forEach(function (v) {
      var n = { id: nodes.length, v: v, left: null, right: null, depth: 0 };
      nodes.push(n);
      if (n.id === 0) { return; }
      var cur = nodes[0], d = 0;
      for (;;) {
        d++;
        if (v < cur.v) {
          if (cur.left === null) { cur.left = n.id; break; }
          cur = nodes[cur.left];
        } else {
          if (cur.right === null) { cur.right = n.id; break; }
          cur = nodes[cur.right];
        }
      }
      n.depth = d;
    });
    nodes.forEach(function (n) { n.children = [n.left, n.right].filter(function (c) { return c !== null; }); });
    // x position = in-order position, so the tree never overlaps
    var pos = 0;
    (function inorder(id) {
      if (id === null) { return; }
      inorder(nodes[id].left);
      nodes[id].x = pos++;
      inorder(nodes[id].right);
    })(0);
    // Like the exam diagrams: every level halves the width, and each node keeps its own slot
    // whether or not its sibling exists (so a missing child leaves a gap). Very deep trees
    // would be too cramped like this, so they keep the in-order layout.
    var maxD = 0;
    nodes.forEach(function (n) { maxD = Math.max(maxD, n.depth); });
    if (maxD <= 4) {
      (function slot(id, d, k) {
        if (id === null) { return; }
        nodes[id].x = (k + 0.5) * Math.pow(2, maxD - d) - 0.5;
        slot(nodes[id].left, d + 1, 2 * k);
        slot(nodes[id].right, d + 1, 2 * k + 1);
      })(0, 0, 0);
      return { binary: true, nodes: nodes, root: 0, cols: Math.pow(2, maxD), values: vals };
    }
    return { binary: true, nodes: nodes, root: 0, cols: nodes.length, values: vals };
  }

  // Any tree, from parent-child pairs. The first parent is the root; children keep the order given.
  function buildGeneralTree(pairs) {
    if (typeof pairs === "string") { return pairs; }
    var nodes = [], byLabel = {};
    function get(l) {
      if (!(l in byLabel)) { byLabel[l] = nodes.length; nodes.push({ id: nodes.length, v: l, children: [], parent: null, depth: 0, left: null, right: null }); }
      return byLabel[l];
    }
    var rootId = get(pairs[0][0]);
    for (var k = 0; k < pairs.length; k++) {
      var pa = get(pairs[k][0]), ch = get(pairs[k][1]);
      if (ch === rootId || nodes[ch].parent !== null) { return "Each node can only have one parent, and nothing can point back to the root (" + pairs[k].join("-") + ")."; }
      if (pa === ch) { return "A node cannot be its own child."; }
      nodes[ch].parent = pa;
      nodes[pa].children.push(ch);
    }
    var seen = 0;
    (function walk(id, d) { seen++; nodes[id].depth = d; nodes[id].children.forEach(function (c) { walk(c, d + 1); }); })(rootId, 0);
    if (seen !== nodes.length) { return "Every node must be joined to the tree, starting from the first parent (" + pairs[0][0] + ")."; }
    // leaves in columns; a parent sits above the middle of its children
    var col = 0;
    (function place(id) {
      var n = nodes[id];
      if (!n.children.length) { n.x = col++; return; }
      n.children.forEach(place);
      n.x = (nodes[n.children[0]].x + nodes[n.children[n.children.length - 1]].x) / 2;
    })(rootId);
    return { binary: false, nodes: nodes, root: rootId, cols: col, pairs: pairs };
  }

  function bfsOrder(t) {
    var out = [], queue = [t.root];
    while (queue.length) {
      var id = queue.shift();
      out.push(id);
      t.nodes[id].children.forEach(function (c) { queue.push(c); });
    }
    return out;
  }
  function order(t, kind) {
    var out = [];
    (function walk(id) {
      var n = t.nodes[id];
      if (kind === "pre") { out.push(id); }
      if (kind === "in") {
        if (n.left !== null) { walk(n.left); }
        out.push(id);
        if (n.right !== null) { walk(n.right); }
        return;
      }
      n.children.forEach(walk);
      if (kind === "post") { out.push(id); }
    })(t.root);
    return out;
  }

  /* ---------- Graphs ---------- */

  // edges: [["A","B"], ...]; pos: optional {A: [x, y]} with x, y from 0 to 1
  function buildGraph(edges, pos, startLabel) {
    var labels = [];
    edges.forEach(function (e) { e.forEach(function (l) { if (labels.indexOf(l) === -1) { labels.push(l); } }); });
    var sorted = labels.slice().sort();
    var nodes = sorted.map(function (l, k) {
      var p = pos && pos[l] ? pos[l] : [0.5 + 0.42 * Math.cos(2 * Math.PI * k / sorted.length - Math.PI / 2),
        0.5 + 0.42 * Math.sin(2 * Math.PI * k / sorted.length - Math.PI / 2)];
      return { id: k, v: l, gx: p[0], gy: p[1] };
    });
    var adj = {};
    nodes.forEach(function (n) { adj[n.id] = []; });
    edges.forEach(function (e) {
      var a = sorted.indexOf(e[0]), b = sorted.indexOf(e[1]);
      if (adj[a].indexOf(b) === -1) { adj[a].push(b); adj[b].push(a); }
    });
    // neighbours are always taken in alphabetical order
    Object.keys(adj).forEach(function (k) { adj[k].sort(function (x, y) { return nodes[x].v < nodes[y].v ? -1 : 1; }); });
    return { isGraph: true, nodes: nodes, adj: adj, root: sorted.indexOf(startLabel || edges[0][0]), edges: edges };
  }
  function parentOf(t, id) {
    for (var k = 0; k < t.nodes.length; k++) { if (t.nodes[k].children.indexOf(id) !== -1) { return k; } }
    return null;
  }
  function neighbours(t, id) {
    if (t.isGraph) { return t.adj[id]; }
    return t.nodes[id].children;
  }

  /* ---------- Build the list of steps ---------- */

  function buildSteps(t, m) {
    var out = [];
    var state = {};            // id -> "" | "waiting" | "done"
    var output = [];
    var queue = [];
    var frames = [];
    var cur = null;
    var phase = "";
    var card = null;     // which step of the revision card is happening: { k: 1-4, node: label }
    t.nodes.forEach(function (n) { state[n.id] = ""; });
    function V(id) { return q(t.nodes[id].v); }

    function snap(lines, message, extra) {
      var s = {
        lines: lines, message: message, state: Object.assign({}, state), current: cur,
        output: output.slice(), queue: queue.slice(), stack: frames.slice(), mainLine: false, phase: phase,
        card: card ? { k: card.k, node: card.node } : null
      };
      for (var e in extra) { s[e] = extra[e]; }
      out.push(s);
    }

    if (m === "bfs") {
      snap([], "The main program calls breadthFirst(root). The root of this tree is " + V(t.root) + ".", { mainLine: true });
      snap([1], "breadthFirst starts at the root, " + V(t.root) + ".");
      snap([2], "Make an empty queue, q. Nodes wait in the queue until it is their turn to be visited.");
      queue.push(t.root); state[t.root] = "waiting";
      snap([3], "Add the root, " + V(t.root) + ", to the back of the queue.");
      while (queue.length) {
        cur = null;
        snap([4], "Is the queue empty? No, it holds " + queue.length + (queue.length === 1 ? " node" : " nodes") + ", so go round the loop again.");
        var id = queue.shift();
        cur = id;
        snap([5], "Take the node at the front of the queue: node = " + V(id) + ".");
        state[id] = "done"; output.push(id);
        var dep = 0, up = id;
        while (up !== t.root && dep < 9) { up = parentOf(t, up); dep++; }
        card = { k: Math.min(dep + 1, 4), node: V(id) + ">" + (dep ? V(parentOf(t, id)) : "") };
        snap([6], "Output " + V(id) + ". It is the " + ordinal(output.length) + " node to be visited.");
        var kids = t.nodes[id].children;
        if (!kids.length) {
          snap([7], V(id) + " has no children, so the for loop runs zero times and nothing is added.");
        } else {
          kids.forEach(function (c, k) {
            queue.push(c); state[c] = "waiting";
            snap([7, 8], (k === 0 ? V(id) + "'s children, from left to right, are " + kids.map(V).join(", ") + ". " : "") +
              "Add " + V(c) + " to the back of the queue.");
          });
        }
      }
      cur = null;
      snap([4], "Is the queue empty? Yes, so the loop stops.");
      snap([11], "Finished! Breadth-first output: " + output.map(V).join(", ") + ". Each level was visited from left to right before the next level down.");
    } else if (m === "gbfs") {
      var start = t.root;
      snap([], "The main program calls breadthFirst(" + V(start) + "). Neighbours are always taken in alphabetical order.", { mainLine: true });
      snap([1], "breadthFirst starts at " + V(start) + ".");
      snap([2], "Make an empty queue, q.");
      state[start] = "waiting";
      snap([3], "Mark " + V(start) + " as visited, so it can never be added to the queue again.");
      queue.push(start);
      snap([4], "Add " + V(start) + " to the back of the queue.");
      while (queue.length) {
        cur = null;
        snap([5], "Is the queue empty? No, so go round the loop again.");
        var gid = queue.shift(); cur = gid;
        snap([6], "Take the node at the front of the queue: node = " + V(gid) + ".");
        state[gid] = "done"; output.push(gid);
        snap([7], "Output " + V(gid) + ". It is the " + ordinal(output.length) + " node to be visited.");
        var nbs = t.adj[gid];
        snap([8], V(gid) + "'s neighbours, in alphabetical order, are " + nbs.map(V).join(", ") + ". Check each one.");
        nbs.forEach(function (nb) {
          if (state[nb] === "") {
            state[nb] = "waiting"; queue.push(nb);
            snap([9, 10, 11, 12], V(nb) + " has not been visited. Mark it as visited and add it to the back of the queue.");
          } else {
            snap([9, 10], V(nb) + " is already visited, so it is skipped. Without this check it would go in the queue twice.");
          }
        });
      }
      cur = null;
      snap([5], "Is the queue empty? Yes, so the loop stops.");
      snap([16], "Finished! Breadth-first output: " + output.map(V).join(", ") + ". Every node one edge from " + V(start) + " came before any node two edges away.");
    } else if (m === "gstack") {
      var gs = t.root;
      snap([], "The main program calls depthFirst(" + V(gs) + "). firstUnvisited(node) gives the first neighbour, in alphabetical order, that has not been visited (or null).", { mainLine: true });
      snap([1], "depthFirst starts at " + V(gs) + ".");
      snap([2], "Make an empty stack, s.");
      state[gs] = "waiting";
      snap([3], "Mark " + V(gs) + " as visited.");
      frames.push(V(gs)); phase = "down";
      snap([4], "Push " + V(gs) + " onto the stack.");
      var gst = [gs];
      while (gst.length) {
        cur = null;
        snap([5], "Is the stack empty? No, so go round the loop again.");
        var gtop = gst[gst.length - 1]; cur = gtop;
        snap([6], "Peek at the top of the stack: node = " + V(gtop) + ".");
        var unv = t.adj[gtop].filter(function (x) { return state[x] === ""; });
        if (unv.length) {
          var nb2 = unv[0];
          snap([7], V(gtop) + "'s neighbours are " + t.adj[gtop].map(V).join(", ") + ". The first one not yet visited is " + V(nb2) + ".");
          state[nb2] = "waiting"; gst.push(nb2); frames.push(V(nb2)); phase = "down";
          snap([8, 9, 10], "Go down: mark " + V(nb2) + " as visited and push it onto the stack.");
        } else {
          phase = "back";
          snap([7, 8, 11], "Every neighbour of " + V(gtop) + " (" + t.adj[gtop].map(V).join(", ") + ") has been visited, so firstUnvisited returns null. Time to backtrack.");
          gst.pop(); frames.pop(); state[gtop] = "done"; output.push(gtop);
          snap([12, 13], "Pop " + V(gtop) + " and output it." + (gst.length ? " The top of the stack is now " + V(gst[gst.length - 1]) + ", the node we came from: this is backtracking." : " The stack is now empty."));
        }
      }
      cur = null; phase = "";
      snap([5], "Is the stack empty? Yes, so the loop stops.");
      snap([16], "Finished! Depth-first (post-order) output: " + output.map(V).join(", ") + ". " + V(gs) + " was pushed first, so it was popped and output last.");
    } else if (m === "stack") {
      snap([], "The main program calls depthFirst(root). The root of this tree is " + V(t.root) + ".", { mainLine: true });
      snap([1], "depthFirst starts at the root, " + V(t.root) + ". The stack will hold the path from the root down to the node we are at.");
      snap([2], "Make an empty stack, s.");
      frames.push(V(t.root)); state[t.root] = "waiting"; phase = "down";
      card = { k: 1, node: V(t.root) + ">root" };
      snap([3], "Push the root, " + V(t.root) + ", onto the stack.");
      var stk = [t.root];
      while (stk.length) {
        cur = null;
        snap([4], "Is the stack empty? No, so go round the loop again.");
        var top = stk[stk.length - 1], tn = t.nodes[top];
        cur = top;
        if (phase === "back") { card = { k: 3, node: V(top) }; }
        snap([5], "Peek at the top of the stack: node = " + V(top) + ". Peek looks at it without removing it.");
        if (tn.left !== null && state[tn.left] !== "done") {
          stk.push(tn.left); frames.push(V(tn.left)); state[tn.left] = "waiting"; phase = "down";
          card = { k: 1, node: V(tn.left) };
          snap([6, 7], V(top) + " has a left child, " + V(tn.left) + ", that has not been visited. Go down: push " + V(tn.left) + " onto the stack.");
        } else if (tn.right !== null && state[tn.right] !== "done") {
          card = { k: phase === "back" ? 3 : 1, node: phase === "back" ? V(top) + ">" + V(tn.right) : V(tn.right) };
          stk.push(tn.right); frames.push(V(tn.right)); state[tn.right] = "waiting"; phase = "down";
          snap([6, 8, 9], (tn.left === null ? V(top) + " has no left child" : V(top) + "'s left child is already visited") +
            ", but its right child, " + V(tn.right) + ", has not been visited. Go down: push " + V(tn.right) + " onto the stack.");
        } else {
          var leaf = tn.left === null && tn.right === null;
          phase = "back";
          card = { k: leaf ? 2 : 3, node: V(top) + (leaf ? "" : ">none") };
          snap([6, 8, 10], V(top) + " has no children left to visit (" + (tn.left === null && tn.right === null ? "it is a leaf" : "they are all visited") + "), so it is time to backtrack.");
          stk.pop(); frames.pop();
          snap([11], "Pop " + V(top) + " off the stack." + (stk.length ? " The top of the stack is now " + V(stk[stk.length - 1]) + ", the node we came down from: this is backtracking." : " The stack is now empty."));
          state[top] = "done"; output.push(top);
          snap([12], "Output " + V(top) + ". It is the " + ordinal(output.length) + " node to be output.");
          snap([13], "Mark " + V(top) + " as visited, so it will not be pushed again.");
        }
      }
      cur = null; phase = ""; card = { k: 4, node: "" };
      snap([4], "Is the stack empty? Yes, so the loop stops.");
      snap([16], "Finished! Depth-first (post-order) output: " + output.map(V).join(", ") + ". The root was the last node popped, so it was output last.");
    } else {
      snap([], "The main program calls depthFirst(root). The root of this tree is " + V(t.root) + ".", { mainLine: true });
      (function call(id) {
        frames.push("depthFirst(" + V(id) + ")");
        state[id] = "waiting"; cur = id; phase = "down";
        snap([1], "depthFirst(" + V(id) + ") is called. It goes on the top of the call stack.");
        var n = t.nodes[id];
        if (n.left !== null) {
          card = { k: 1, node: V(id) };
          snap([2, 3], V(id) + " has a left child, " + V(n.left) + ". Before " + V(id) + " can be output, its whole left subtree must be done: call depthFirst(" + V(n.left) + ").");
          call(n.left);
          cur = id; phase = "back";
          snap([3], "Back in depthFirst(" + V(id) + "): its left subtree is finished.");
        } else {
          snap([2], V(id) + " has no left child, so there is no left subtree to do.");
        }
        if (n.right !== null) {
          phase = "down";
          card = { k: 2, node: V(id) };
          snap([5, 6], V(id) + " has a right child, " + V(n.right) + ". Next do its whole right subtree: call depthFirst(" + V(n.right) + ").");
          call(n.right);
          cur = id; phase = "back";
          snap([6], "Back in depthFirst(" + V(id) + "): its right subtree is finished.");
        } else {
          snap([5], V(id) + " has no right child, so there is no right subtree to do.");
        }
        state[id] = "done"; output.push(id); phase = "back";
        card = { k: 3, node: V(id) };
        snap([8], "Both subtrees of " + V(id) + " are done, so now output " + V(id) + ". It is the " + ordinal(output.length) + " node to be output.");
        snap([9], "depthFirst(" + V(id) + ") ends and is removed from the top of the call stack.");
        frames.pop();
        cur = null;
      })(t.root);
      phase = "";
      snap([], "Finished! Depth-first (post-order) output: " + output.map(V).join(", ") + ". Every node came after both of its subtrees, so the root came last.", { mainLine: true });
    }
    return out;
  }

  function ordinal(n) {
    var s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  /* ---------- Drawing ---------- */

  var SVG = "http://www.w3.org/2000/svg";
  function setupStage(t0, target) {
    var t = t0 || tree;
    target = target || els.stage;
    if (t.isGraph) { setupGraph(t); return; }
    var n = t.cols;
    var maxD = 0;
    t.nodes.forEach(function (nd) { maxD = Math.max(maxD, nd.depth); });
    var gapX = 60, gapY = 74, r = 20;
    var W = Math.max(n, 7) * gapX * (t.binary ? 1 : 1.15), H = maxD * gapY + 2 * r + 12;
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "tt-svg");
    svg.style.maxHeight = Math.min(H, 330) + "px";
    function px(nd) { return (nd.x + 0.5) * W / n; }
    function py(nd) { return r + 6 + nd.depth * gapY; }
    t.nodes.forEach(function (nd) {
      nd.children.forEach(function (c) {
        var line = document.createElementNS(SVG, "line");
        line.setAttribute("x1", px(nd)); line.setAttribute("y1", py(nd));
        line.setAttribute("x2", px(t.nodes[c])); line.setAttribute("y2", py(t.nodes[c]));
        line.setAttribute("class", "tt-edge");
        svg.appendChild(line);
      });
    });
    var map = {};
    var longest = 1;
    t.nodes.forEach(function (nd) { longest = Math.max(longest, String(nd.v).length); });
    t.nodes.forEach(function (nd) {
      var g = document.createElementNS(SVG, "g");
      g.setAttribute("class", "tt-node");
      g.setAttribute("transform", "translate(" + px(nd) + "," + py(nd) + ")");
      var c = document.createElementNS(SVG, "circle");
      c.setAttribute("r", r);
      var txt = document.createElementNS(SVG, "text");
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("dy", "0.35em");
      txt.setAttribute("font-size", longest > 3 ? Math.max(8, 15 - (longest - 3) * 1.6) : 15);
      txt.textContent = nd.v;
      var badge = document.createElementNS(SVG, "text");
      badge.setAttribute("class", "tt-badge");
      badge.setAttribute("x", r - 2); badge.setAttribute("y", -r + 4);
      badge.setAttribute("text-anchor", "start");
      g.appendChild(c); g.appendChild(txt); g.appendChild(badge);
      svg.appendChild(g);
      map[nd.id] = { g: g, badge: badge };
    });
    if (target === els.stage) { nodeEls = map; } else { g0(map); }
    target.innerHTML = "";
    target.appendChild(svg);
    function g0(m) { Object.keys(m).forEach(function (k) { m[k].g.setAttribute("class", "tt-node"); }); }
  }

  function setupGraph(t) {
    var W = 460, H = 300, r = 20, m = 28;
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "tt-svg");
    svg.style.maxHeight = "270px";
    function px(nd) { return m + nd.gx * (W - 2 * m); }
    function py(nd) { return m + nd.gy * (H - 2 * m); }
    t.nodes.forEach(function (nd) {
      t.adj[nd.id].forEach(function (c) {
        if (c < nd.id) { return; }
        var line = document.createElementNS(SVG, "line");
        line.setAttribute("x1", px(nd)); line.setAttribute("y1", py(nd));
        line.setAttribute("x2", px(t.nodes[c])); line.setAttribute("y2", py(t.nodes[c]));
        line.setAttribute("class", "tt-edge");
        svg.appendChild(line);
      });
    });
    nodeEls = {};
    t.nodes.forEach(function (nd) {
      var g = document.createElementNS(SVG, "g");
      g.setAttribute("transform", "translate(" + px(nd) + "," + py(nd) + ")");
      var c = document.createElementNS(SVG, "circle");
      c.setAttribute("r", r);
      var txt = document.createElementNS(SVG, "text");
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("dy", "0.35em");
      txt.setAttribute("font-size", 15);
      txt.textContent = nd.v;
      var badge = document.createElementNS(SVG, "text");
      badge.setAttribute("class", "tt-badge");
      badge.setAttribute("x", r - 2); badge.setAttribute("y", -r + 4);
      g.appendChild(c); g.appendChild(txt); g.appendChild(badge);
      svg.appendChild(g);
      nodeEls[nd.id] = { g: g, badge: badge };
    });
    els.stage.innerHTML = "";
    els.stage.appendChild(svg);
  }

  // Andy's revision card wording (lightly corrected, agreed 16 Dec 2026)
  var CARD = {
    bfs: ["Visit root node", "Visit all direct children (left to right)",
      "Visit all children of first child, then all children of the second child, and so on",
      "Repeat for each level down, until every node has been visited"],
    stack: ["Push each node onto the stack (starting with root node) when it is first found",
      "Continue until a leaf node is reached, mark that node as visited (output it) and pop it off the stack",
      "This backtracks to the parent node, now on top of the stack: if it has an unvisited child, select it (push it); if not, mark it as visited (output it) and pop the stack again",
      "Repeat until all nodes have been marked as visited"],
    dfs: ["Traverse the left subtree", "Traverse the right subtree", "Visit the root node",
      "Repeat steps 1 to 3 for each child visited"]
  };
  function renderCard(s) {
    var box = $("card-steps");
    var stackCard = mode === "dfs" && dfsVersion === "stack";
    var list = stackCard ? CARD.stack : CARD[mode];
    box.className = "card-steps" + (stackCard ? " wide3" : "");
    var k = s.card ? s.card.k : 0;
    box.innerHTML = list.map(function (t, i) {
      return "<li" + (i + 1 === k ? " class=\"on\"" : "") + ">" + t + "</li>";
    }).join("");
    $("card-title").textContent = mode === "bfs" ? "Revision card: breadth-first (uses a queue)" :
      stackCard ? "Revision card: using a stack for backtracking" : "Revision card: depth-first (uses a stack)";
    var note = "", n = s.card ? s.card.node.split(">") : [];
    if (s.card) {
      if (mode === "bfs") {
        note = k === 1 ? "Step 1: visit the root node, " + n[0] + "." :
          k === 2 ? "Step 2: " + n[0] + " is a direct child of the root." :
          k === 3 ? "Step 3: " + n[0] + " is a child of " + n[1] + ". The children of the first child come first, then the second child's, and so on." :
          "Step 4: " + n[0] + " is on the next level down. Each level is finished before the next one starts.";
      } else if (stackCard) {
        note = k === 1 ? (n[1] === "root" ? "Step 1: start by pushing the root node, " + n[0] + "." : "Step 1: " + n[0] + " has just been found, so push it onto the stack.") :
          k === 2 ? "Step 2: " + n[0] + " is a leaf node, so mark it as visited (output it) and pop it off the stack." :
          k === 3 ? (n[1] === "none" ? "Step 3: " + n[0] + " has no unvisited children, so mark it as visited (output it) and pop the stack again." :
            n[1] ? "Step 3: " + n[0] + " has an unvisited child, " + n[1] + ", so select it (push it)." :
            "Step 3: we have backtracked to " + n[0] + ", now on top of the stack. Does it have an unvisited child?") :
          "Step 4: every node has been marked as visited, so the traversal is finished.";
      } else {
        note = k === 1 ? "Step 1: traverse the left subtree of " + n[0] + " (steps 1 to 3 are repeated inside it)." :
          k === 2 ? "Step 2: traverse the right subtree of " + n[0] + " (steps 1 to 3 are repeated inside it)." :
          "Step 3: both subtrees of " + n[0] + " are done, so visit the root node, " + n[0] + ".";
      }
    }
    $("card-note").textContent = note;
  }

  function chips(list, items, cls) {
    list.innerHTML = "";
    if (!items.length) {
      var e = document.createElement("li");
      e.className = "empty";
      e.textContent = "empty";
      list.appendChild(e);
      return;
    }
    items.forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      list.appendChild(li);
    });
  }

  function render() {
    var s = steps[current];
    var V = function (id) { return q(tree.nodes[id].v); };
    tree.nodes.forEach(function (nd) {
      var el = nodeEls[nd.id];
      var st = s.state[nd.id];
      el.g.setAttribute("class", "tt-node" + (st ? " " + st : "") + (s.current === nd.id ? " current" : ""));
      var pos = s.output.indexOf(nd.id);
      el.badge.textContent = pos === -1 ? "" : String(pos + 1);
    });
    els.stage.setAttribute("aria-label", "Tree. Output so far: " + (s.output.length ? s.output.map(V).join(", ") : "none") + ".");
    chips(els.queue, s.queue.map(V));
    chips(els.stack, s.stack);
    renderCard(s);
    var ph = $("phase");
    ph.className = "phase" + (s.phase ? " " + s.phase : "");
    ph.textContent = s.phase === "down" ? "Going down: pushing onto the stack" :
      s.phase === "back" ? "Backtracking: popping off the stack" : "";

    Array.prototype.forEach.call(els.code.children, function (li, idx) {
      li.classList.toggle("active", s.lines.indexOf(idx + 1) !== -1);
    });
    els.main.firstChild.classList.toggle("active", s.mainLine);

    els.status.textContent = s.message;
    els.console.textContent = s.output.map(V).join(", ");
    els.node.textContent = s.current === null ? "–" : V(s.current);
    els.size.textContent = s.queue.length;
    els.depth.textContent = s.stack.length;
    els.step.textContent = current + " / " + (steps.length - 1);
    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
  }

  /* ---------- Code panel ---------- */

  function codeLine(line) {
    var li = document.createElement("li");
    line.split(/( +)/).forEach(function (part) {
      if (part === "") { return; }
      if (/^ +$/.test(part)) { li.appendChild(document.createTextNode(part)); return; }
      var word = document.createElement("span");
      word.className = "word";
      word.textContent = part;
      li.appendChild(word);
    });
    var indent = line.length - line.replace(/^ +/, "").length;
    li.style.paddingLeft = "calc(2.3em + " + (indent + 4) + "ch)";
    li.style.textIndent = "calc(-2.3em - " + (indent + 4) + "ch)";
    return li;
  }
  function showCode() {
    els.code.innerHTML = "";
    CODE[codeKey()].forEach(function (line) { els.code.appendChild(codeLine(line)); });
    els.main.innerHTML = "";
    els.main.appendChild(codeLine(MAIN[codeKey()]));
  }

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

  // Reserve each box's tallest height for the whole run (lock-heights.js)
  function lockRun() {
    if (!window.lockHeights) { return; }
    var keep = current;
    window.lockHeights(steps.length, function (k) { current = k; render(); }, function () { current = keep; render(); }, "play");
  }
  function rebuild() {
    stop();
    if (mode === "dfs" && !dfsAllowed()) { mode = "bfs"; setTabs(); }
    steps = buildSteps(tree, codeKey());
    document.body.setAttribute("data-structure", tree.isGraph ? "graph" : tree.binary ? "binary" : "general");
    $("tab-dfs").setAttribute("aria-disabled", String(!dfsAllowed()));
    $("stack-label").textContent = dfsVersion === "stack" ? "Stack" : "Call stack";
    document.body.setAttribute("data-dfs", dfsVersion);
    Array.prototype.forEach.call(document.querySelectorAll("[data-dfs-btn]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-dfs-btn") === dfsVersion));
    });
    current = 0;
    showCode();
    render();
    lockRun();
    stop();
    els.predictResult.innerHTML = "";
    els.predictKind.textContent = mode === "bfs" ? "breadth-first" : "depth-first (post-order)";
  }

  function load(vals) {
    treeValues = vals;
    tree = buildTree(vals);
    els.custom.value = vals.join(", ");
    afterLoad();
  }
  function loadGraph(g) {
    tree = g;
    $("edges").value = g.edges.map(function (e) { return e.join("-"); }).join(", ");
    afterLoad();
  }
  function afterLoad() {
    els.predict.value = "";
    setupStage();
    buildTrace();
    rebuild();
  }

  function dfsAllowed() { return tree.isGraph || tree.binary; }
  function setTabs() {
    document.body.setAttribute("data-mode", mode);
    ["bfs", "dfs"].forEach(function (k) {
      var tab = $("tab-" + k);
      tab.setAttribute("aria-selected", String(k === mode));
      tab.tabIndex = k === mode ? 0 : -1;
    });
    $("anim-area").setAttribute("aria-labelledby", "tab-" + mode);
  }
  function setMode(m) {
    if (m === "dfs" && !dfsAllowed()) { $("gt-note").classList.add("flash"); setTimeout(function () { $("gt-note").classList.remove("flash"); }, 900); return; }
    mode = m;
    document.body.setAttribute("data-mode", m);
    ["bfs", "dfs"].forEach(function (k) {
      var tab = $("tab-" + k);
      tab.setAttribute("aria-selected", String(k === m));
      tab.tabIndex = k === m ? 0 : -1;
    });
    $("anim-area").setAttribute("aria-labelledby", "tab-" + m);
    rebuild();
  }

  // Whole numbers, or words. All different. Not a mixture.
  function parseCustom(text) {
    var parts = text.split(/\s*,\s*|\s+/).filter(function (p) { return p !== ""; });
    if (parts.length < 2 || parts.length > 12) { return "Please enter between 2 and 12 values."; }
    var vals;
    if (parts.every(function (p) { return /^\d+$/.test(p); })) {
      vals = parts.map(function (p) { return parseInt(p, 10); });
      if (vals.some(function (n) { return n > 999; })) { return "Numbers must be 999 or less."; }
    } else if (parts.some(function (p) { return /^\d+$/.test(p); })) {
      return "Use all numbers or all words, not a mixture.";
    } else {
      if (parts.some(function (p) { return p.length > 6; })) { return "Keep each word to 6 letters or fewer, so it fits in a node."; }
      vals = parts.map(function (p) { return p.length === 1 ? p.toUpperCase() : p.toLowerCase(); });
    }
    var seen = {};
    for (var i = 0; i < vals.length; i++) {
      if (seen[vals[i]]) { return "Each value must be different: " + vals[i] + " appears more than once."; }
      seen[vals[i]] = true;
    }
    return vals;
  }

  function randomTree() {
    var size = 6 + Math.floor(Math.random() * 5), pool = [], vals = [];
    for (var i = 1; i <= 99; i++) { pool.push(i); }
    while (vals.length < size) { vals.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); }
    return vals;
  }

  /* ---------- Predict first ---------- */

  function checkPrediction(e) {
    e.preventDefault();
    var guess = els.predict.value.split(/\s*,\s*|\s+/).filter(function (p) { return p !== ""; })
      .map(function (p) { return p.toLowerCase(); });
    var V = function (id) { return String(tree.nodes[id].v).toLowerCase(); };
    var last = steps[steps.length - 1];
    var right = last.output.map(V);
    var html;
    if (!guess.length) {
      html = "<p>Type the nodes in the order you think they will be output.</p>";
    } else if (guess.join() === right.join()) {
      html = "<p class=\"good\">Correct! Press Play to watch it happen.</p>";
    } else {
      var firstWrong = 0;
      while (firstWrong < guess.length && guess[firstWrong] === right[firstWrong]) { firstWrong++; }
      html = "<p class=\"bad\">Not quite. " + (firstWrong > 0 ? "The first " + firstWrong + " " + (firstWrong === 1 ? "is" : "are") + " right. " : "") +
        (firstWrong < right.length ? "Check the node in position " + (firstWrong + 1) + "." : "You have too many nodes.") + "</p>";
      var tip = "";
      var g = guess.join();
      // the order nodes were first reached (pushed or queued)
      var reached = [];
      steps.forEach(function (st) { Object.keys(st.state).forEach(function (k) { if (st.state[k] && reached.indexOf(+k) === -1) { reached.push(+k); } }); });
      if (mode === "dfs") {
        if (!tree.isGraph && g === order(tree, "pre").map(V).join()) { tip = "That is <strong>pre-order</strong>: each node before its subtrees. Post-order outputs a node only <strong>after</strong> both of its subtrees, so the root comes last."; }
        else if (tree.isGraph && g === reached.map(V).join()) { tip = "That is the order the nodes are first <strong>pushed</strong>. Post-order outputs a node when it is <strong>popped</strong>, after everything beyond it is done."; }
        else if (!tree.isGraph && g === order(tree, "in").map(V).join()) { tip = "That is <strong>in-order</strong> (left, node, right), which puts a binary search tree in order. Post-order is left, right, <strong>then</strong> the node."; }
        else if (guess[guess.length - 1] !== right[right.length - 1]) { tip = "In post-order the starting node, " + right[right.length - 1] + ", is always output last."; }
      } else {
        if (guess[0] !== right[0]) { tip = "Breadth-first always starts with " + (tree.isGraph ? "the start node, " : "the root, ") + right[0] + "."; }
        else if (guess.slice().sort().join() === right.slice().sort().join()) {
          tip = tree.isGraph ? "Check the order you took the neighbours in: they are always taken in <strong>alphabetical</strong> order, and a node is only queued once."
            : "Finish a whole level, from <strong>left to right</strong>, before you move down to the next level.";
        }
      }
      if (guess.length < right.length && !tip) { tip = "Every node is output exactly once: there are " + right.length + " nodes."; }
      if (tip) { html += "<p class=\"tip\">Tip: " + tip + "</p>"; }
    }
    els.predictResult.innerHTML = html;
  }

  /* ---------- Exam practice: trace the queue ---------- */

  var traceRows = [];
  function buildTrace() {
    traceRows = [];
    els.traceBody.innerHTML = "";
    var queue = [tree.root], seen = {};
    seen[tree.root] = true;
    var V = function (id) { return String(tree.nodes[id].v); };
    while (queue.length) {
      var id = queue.shift();
      neighbours(tree, id).forEach(function (c) { if (!seen[c]) { seen[c] = true; queue.push(c); } });
      var tr = document.createElement("tr");
      var a = document.createElement("td"), b = document.createElement("td");
      var ia = document.createElement("input"), ib = document.createElement("input");
      [ia, ib].forEach(function (inp, k) {
        inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false;
        inp.setAttribute("aria-label", "Row " + (traceRows.length + 1) + (k ? ": queue afterwards" : ": node dequeued"));
        inp.addEventListener("input", function () { inp.classList.remove("right", "wrong"); els.traceResult.textContent = ""; });
      });
      a.appendChild(ia); b.appendChild(ib); tr.appendChild(a); tr.appendChild(b);
      els.traceBody.appendChild(tr);
      traceRows.push({ node: ia, queue: ib, nodeAns: V(id), queueAns: queue.map(V).join(", ") });
    }
    els.traceResult.textContent = "";
  }
  function normList(s) { return s.split(/\s*,\s*|\s+/).filter(function (p) { return p !== ""; }).join(",").toLowerCase(); }
  $("trace-check").addEventListener("click", function () {
    var right = 0, total = 0;
    traceRows.forEach(function (r) {
      [[r.node, r.nodeAns], [r.queue, r.queueAns]].forEach(function (pair) {
        total++;
        var ok = normList(pair[0].value) === normList(pair[1]);
        if (ok) { right++; }
        pair[0].classList.remove("right", "wrong");
        pair[0].classList.add(ok ? "right" : "wrong");
      });
    });
    els.traceResult.textContent = right + " of " + total + " boxes correct." + (right === total ? " Well done!" : "");
  });
  $("trace-clear").addEventListener("click", function () {
    traceRows.forEach(function (r) { [r.node, r.queue].forEach(function (i) { i.value = ""; i.classList.remove("right", "wrong"); }); });
    els.traceResult.textContent = "";
  });
  $("trace-show").addEventListener("click", function () {
    traceRows.forEach(function (r) { r.node.value = r.nodeAns; r.queue.value = r.queueAns; r.node.classList.remove("right", "wrong"); r.queue.classList.remove("right", "wrong"); });
    els.traceResult.textContent = "Answers shown. Press Clear to try again.";
  });

  /* ---------- Start up ---------- */

  Array.prototype.forEach.call(document.querySelectorAll("[data-dfs-btn]"), function (b) {
    b.addEventListener("click", function () { dfsVersion = b.getAttribute("data-dfs-btn"); rebuild(); });
  });
  $("show-backtrack").addEventListener("click", function () {
    if (tree.isGraph || !tree.binary) { load([50, 30, 70, 20, 40, 60, 80]); }
    dfsVersion = "stack";
    setMode("dfs");
    for (var x = 0; x < steps.length; x++) { if (steps[x].phase === "back") { current = x; break; } }
    render(); stop();
    $("vis-h").parentNode.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  var GRAPHS = {
    g1: { edges: "A-B, A-C, B-D, C-D, C-E, D-F, E-F", pos: { A: [0, 0.5], B: [0.3, 0.05], C: [0.3, 0.95], D: [0.65, 0.05], E: [0.65, 0.95], F: [1, 0.5] } },
    g2: { edges: "A-B, A-D, B-C, B-E, D-E, E-F, C-F, F-G", pos: { A: [0, 0.1], B: [0.4, 0.1], C: [0.8, 0.1], D: [0, 0.9], E: [0.4, 0.9], F: [0.8, 0.9], G: [1, 0.5] } }
  };
  function parseEdges(text) {
    var parts = text.split(/\s*,\s*/).filter(function (p) { return p !== ""; });
    if (!parts.length) { return "Type some edges, such as A-B, A-C."; }
    var edges = [];
    for (var k = 0; k < parts.length; k++) {
      var m = parts[k].match(/^([A-Za-z0-9]{1,3})\s*-\s*([A-Za-z0-9]{1,3})$/);
      if (!m) { return "Write each edge as two node names joined by a dash, such as A-B (" + parts[k] + ")."; }
      edges.push([m[1].toUpperCase(), m[2].toUpperCase()]);
    }
    var labels = {};
    edges.forEach(function (e) { labels[e[0]] = 1; labels[e[1]] = 1; });
    if (Object.keys(labels).length > 12) { return "Use 12 nodes or fewer."; }
    return edges;
  }
  function setStructure(st) {
    structure = st;
    Array.prototype.forEach.call(document.querySelectorAll("[data-struct-btn]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-struct-btn") === st));
    });
    if (st === "graph") { loadGraph(buildGraph(parseEdges(GRAPHS.g1.edges), GRAPHS.g1.pos)); }
    else { load([50, 30, 70, 20, 40, 60, 80]); }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-struct-btn]"), function (b) {
    b.addEventListener("click", function () { setStructure(b.getAttribute("data-struct-btn")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-graph]"), function (b) {
    b.addEventListener("click", function () { var g = GRAPHS[b.getAttribute("data-graph")]; $("edges-error").textContent = ""; loadGraph(buildGraph(parseEdges(g.edges), g.pos)); });
  });
  $("graph-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var r = parseEdges($("edges").value);
    if (typeof r === "string") { $("edges-error").textContent = r; return; }
    $("edges-error").textContent = "";
    loadGraph(buildGraph(r));
  });
  function loadPairs(text) {
    var r = parseEdges(text);
    if (typeof r === "string") { return r; }
    var t = buildGeneralTree(r);
    if (typeof t === "string") { return t; }
    tree = t;
    els.custom.value = r.map(function (e) { return e.join("-"); }).join(", ");
    afterLoad();
    return null;
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-pairs]"), function (b) {
    b.addEventListener("click", function () { els.error.textContent = ""; loadPairs(b.getAttribute("data-pairs")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-pairs-fig]"), function (el) {
    setupStage(buildGeneralTree(parseEdges(el.getAttribute("data-pairs-fig"))), el);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-load-pairs]"), function (b) {
    b.addEventListener("click", function () {
      if (structure !== "tree") { setStructure("tree"); }
      loadPairs(b.getAttribute("data-load-pairs"));
      setMode("bfs");
      $("vis-h").parentNode.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  $("tab-bfs").addEventListener("click", function () { setMode("bfs"); });
  $("tab-dfs").addEventListener("click", function () { setMode("dfs"); });
  $("tab-bfs").parentNode.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      var next = mode === "bfs" ? "dfs" : "bfs";
      setMode(next);
      $("tab-" + next).focus();
    }
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-tree]"), function (btn) {
    btn.addEventListener("click", function () { els.error.textContent = ""; load(parseCustom(btn.getAttribute("data-tree"))); });
  });
  els.form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (els.custom.value.indexOf("-") !== -1) {
      var err = loadPairs(els.custom.value);
      els.error.textContent = err || "";
      return;
    }
    var result = parseCustom(els.custom.value);
    if (typeof result === "string") { els.error.textContent = result; return; }
    els.error.textContent = "";
    load(result);
  });
  els.random.addEventListener("click", function () { els.error.textContent = ""; load(randomTree()); });
  els.predictForm.addEventListener("submit", checkPrediction);
  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.speed.addEventListener("input", function () {
    els.speed.setAttribute("aria-valuetext", SPEED_NAMES[els.speed.value - 1]);
  });
  // Which traversal? tick table
  $("which-check").addEventListener("click", function () {
    var rows = document.querySelectorAll("#which tbody tr"), right = 0;
    Array.prototype.forEach.call(rows, function (tr) {
      var pick = tr.querySelector("input:checked");
      var ok = pick && pick.value === tr.getAttribute("data-answer");
      tr.classList.toggle("right", !!ok); tr.classList.toggle("wrong", !!pick && !ok);
      if (ok) { right++; }
    });
    $("which-result").textContent = right + " out of " + rows.length + " correct.";
  });
  $("which-clear").addEventListener("click", function () {
    Array.prototype.forEach.call(document.querySelectorAll("#which input"), function (i) { i.checked = false; });
    Array.prototype.forEach.call(document.querySelectorAll("#which tbody tr"), function (tr) { tr.classList.remove("right", "wrong"); });
    $("which-result").textContent = "";
  });

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight" && e.target.getAttribute("role") !== "tab") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft" && e.target.getAttribute("role") !== "tab") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  load([50, 30, 70, 20, 40, 60, 80]);
})();
