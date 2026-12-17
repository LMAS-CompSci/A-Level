/*
  Binary search trees: search, add a node, remove a node.
  The tree is kept as a 2D array of rows { left, data, right } with -1 for null,
  exactly as exam questions store it. Every step is a full snapshot, so
  stepping back is exact.
*/
(function () {
  "use strict";

  var CODE = {
    search: [
      "function search(node, target)",
      "    if node == null then",
      "        return false",
      "    endif",
      "    value = getData(node)",
      "    if value == target then",
      "        return true",
      "    elseif value > target then",
      "        return search(node.left(), target)",
      "    else",
      "        return search(node.right(), target)",
      "    endif",
      "endfunction"
    ],
    add: [
      "procedure addNode(newValue)",
      "    newNode = new Node(newValue)",
      "    if root == null then",
      "        root = newNode",
      "    else",
      "        current = root",
      "        placed = false",
      "        while placed == false",
      "            if newValue < getData(current) then",
      "                if current.left() == null then",
      "                    current.setLeft(newNode)",
      "                    placed = true",
      "                else",
      "                    current = current.left()",
      "                endif",
      "            else",
      "                if current.right() == null then",
      "                    current.setRight(newNode)",
      "                    placed = true",
      "                else",
      "                    current = current.right()",
      "                endif",
      "            endif",
      "        endwhile",
      "    endif",
      "endprocedure"
    ],
    remove: [
      "Find the node to remove: start at the root, go left if smaller, right if bigger",
      "If it is a leaf (no children): set its parent's pointer to null",
      "If it has one child: set its parent's pointer to that child",
      "If it has two children: go right once, then left as far as possible, to find the smallest value in its right subtree",
      "    Copy that smallest value into the node being removed",
      "    Remove the smallest value's old node instead (its parent now points to its right child, or null)",
      "The removed node's row in the array is now free to be reused"
    ]
  };
  var NOTE = {
    search: "Our own OCR-style version. <code>getData(node)</code> gives the value in a node. <code>node.left()</code> and <code>node.right()</code> give its children, or <code>null</code>.",
    add: "Our own OCR-style version. Values that are equal go right. <code>setLeft</code> and <code>setRight</code> change a node's pointers.",
    remove: "Removing a node is usually asked as a description, so here are the steps in words. Each step is highlighted as it happens."
  };
  var SPEEDS = [1800, 1200, 800, 450, 200];
  var SVG = "http://www.w3.org/2000/svg";

  function $(id) { return document.getElementById(id); }
  var els = {
    stage: $("stage"), arr: $("arr"), root: $("root-ptr"), status: $("status"),
    code: $("code"), main: $("main-code"), note: $("code-note"),
    checked: $("stat-checked"), n: $("stat-n"), levels: $("stat-levels"), step: $("stat-step"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    opForm: $("op-form"), opValue: $("op-value"), opLabel: $("op-label"), opGo: $("op-go"), opError: $("op-error")
  };

  var mode = "search";
  var base = null;          // the tree before the current operation
  var steps = [], current = 0, timer = null;
  var lastValue = { search: null, add: null, remove: null };

  /* ---------- Tree helpers ---------- */

  function clone(t) {
    return { root: t.root, rows: t.rows.map(function (r) { return r ? { left: r.left, data: r.data, right: r.right } : null; }) };
  }
  function less(a, b) { return typeof a === "number" ? a < b : String(a).toLowerCase() < String(b).toLowerCase(); }
  function same(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }
  function freeRow(t) { for (var i = 0; i < t.rows.length; i++) { if (!t.rows[i]) { return i; } } return t.rows.length; }
  function count(t) { return t.rows.filter(Boolean).length; }
  function levels(t) {
    return (function h(i) { return i === -1 ? 0 : 1 + Math.max(h(t.rows[i].left), h(t.rows[i].right)); })(t.root);
  }
  function insertQuiet(t, v) {
    var idx = freeRow(t);
    t.rows[idx] = { left: -1, data: v, right: -1 };
    if (t.root === -1) { t.root = idx; return; }
    var c = t.root;
    for (;;) {
      if (less(v, t.rows[c].data)) { if (t.rows[c].left === -1) { t.rows[c].left = idx; return; } c = t.rows[c].left; }
      else { if (t.rows[c].right === -1) { t.rows[c].right = idx; return; } c = t.rows[c].right; }
    }
  }
  function build(vals) { var t = { root: -1, rows: [] }; vals.forEach(function (v) { insertQuiet(t, v); }); return t; }
  function find(t, v) {
    var c = t.root;
    while (c !== -1) { if (same(t.rows[c].data, v)) { return c; } c = less(v, t.rows[c].data) ? t.rows[c].left : t.rows[c].right; }
    return -1;
  }

  /* ---------- Steps ---------- */

  function buildSteps(t0, m, value) {
    var t = clone(t0), out = [];
    var path = [], cur = -1, hit = -1, checked = 0, change = null, gone = -1;
    function snap(lines, msg, extra) {
      var s = { tree: clone(t), path: path.slice(), cur: cur, hit: hit, checked: checked, change: change, gone: gone,
        lines: lines, msg: msg, main: false };
      if (extra) { Object.keys(extra).forEach(function (k) { s[k] = extra[k]; }); }
      out.push(s);
      change = null;
    }
    function D(i) { return String(t.rows[i].data); }
    var v = value;

    if (value === null) {
      snap([], "Type a value in the box above the tree, then press the button.");
      return out;
    }

    if (m === "search") {
      snap([], "The main program calls search(root, " + v + "). The root is at index " + t.root + ".", { main: true });
      var node = t.root;
      for (;;) {
        cur = node;
        snap([1], node === -1 ? "search is called with node = null." : "search is called with the node at index " + node + ".");
        if (node === -1) {
          snap([2, 3], "The node is null: we have fallen off the bottom of the tree, so " + v + " is not in the tree. Return false.");
          break;
        }
        snap([2], "The node is not null, so carry on.");
        checked++;
        snap([5], "value = " + D(node) + ". That is " + checked + (checked === 1 ? " node" : " nodes") + " checked so far.");
        if (same(t.rows[node].data, v)) {
          hit = node;
          snap([6, 7], D(node) + " is the value we want. Return true: found after checking " + checked + (checked === 1 ? " node." : " nodes."));
          break;
        }
        path.push(node);
        if (less(v, t.rows[node].data)) {
          snap([6, 8, 9], D(node) + " is bigger than " + v + ", so " + v + " can only be in the left subtree. Follow the left pointer: " + t.rows[node].left + ".");
          node = t.rows[node].left;
        } else {
          snap([6, 8, 10, 11], D(node) + " is smaller than " + v + ", so " + v + " can only be in the right subtree. Follow the right pointer: " + t.rows[node].right + ".");
          node = t.rows[node].right;
        }
      }
      cur = -1;
      snap([13], hit !== -1 ? "Finished: " + v + " was found. Nodes checked: " + checked + "." :
        "Finished: " + v + " is not in the tree. Nodes checked: " + checked + ". The worst case is one node on every level.");
    } else if (m === "add") {
      snap([], "The main program calls addNode(" + v + ").", { main: true });
      var idx = freeRow(t);
      t.rows[idx] = { left: -1, data: v, right: -1 };
      hit = idx; change = { row: idx, field: "all" };
      snap([1, 2], "Make a new node for " + v + ". It goes in the first free row of the array, index " + idx + ", with both pointers set to -1 (null). It is not joined to the tree yet.", { floating: idx });
      if (t.root === -1) {
        t.root = idx; change = { row: -1, field: "root" };
        snap([3, 4], "The tree is empty, so the new node becomes the root: root = " + idx + ".");
      } else {
        snap([3, 5], "The tree is not empty.", { floating: idx });
        var c = t.root; cur = c;
        snap([6, 7], "Start at the root, index " + c + " (" + D(c) + "). placed = false.", { floating: idx });
        for (;;) {
          checked++;
          snap([8], "placed is false, so go round the loop.", { floating: idx });
          if (less(v, t.rows[c].data)) {
            if (t.rows[c].left === -1) {
              t.rows[c].left = idx; change = { row: c, field: "left" };
              snap([9, 10, 11], v + " is smaller than " + D(c) + ", and " + D(c) + " has no left child. Set its left pointer to " + idx + ": the new node joins the tree here.");
              snap([12], "placed = true, so the loop will stop.");
              break;
            }
            path.push(c);
            snap([9, 10, 13, 14], v + " is smaller than " + D(c) + ", so go left. " + D(c) + " already has a left child, at index " + t.rows[c].left + ".", { floating: idx });
            c = t.rows[c].left; cur = c;
          } else {
            if (t.rows[c].right === -1) {
              t.rows[c].right = idx; change = { row: c, field: "right" };
              snap([9, 16, 17, 18], v + " is not smaller than " + D(c) + ", and " + D(c) + " has no right child. Set its right pointer to " + idx + ": the new node joins the tree here.");
              snap([19], "placed = true, so the loop will stop.");
              break;
            }
            path.push(c);
            snap([9, 16, 17, 20, 21], v + " is bigger than " + D(c) + ", so go right. " + D(c) + " already has a right child, at index " + t.rows[c].right + ".", { floating: idx });
            c = t.rows[c].right; cur = c;
          }
        }
        path.push(c); cur = -1;
        snap([8, 24], "placed is true, so the loop stops.");
      }
      snap([26], "Finished: " + v + " has been added at index " + idx + ". The tree now has " + plural(levels(t), "level") + ".");
    } else {
      // remove
      var n = t.root, parent = -1, side = "";
      snap([1], "Remove " + v + ". First find it, starting at the root.");
      while (n !== -1 && !same(t.rows[n].data, v)) {
        checked++; cur = n;
        var goLeft = less(v, t.rows[n].data);
        snap([1], v + (goLeft ? " is smaller than " : " is bigger than ") + D(n) + ", so go " + (goLeft ? "left." : "right."));
        path.push(n); parent = n; side = goLeft ? "left" : "right";
        n = goLeft ? t.rows[n].left : t.rows[n].right;
      }
      if (n === -1) {
        cur = -1;
        snap([1], v + " is not in the tree, so there is nothing to remove.");
        return out;
      }
      checked++; cur = n; hit = n;
      snap([1], "Found " + v + " at index " + n + ".");
      var r = t.rows[n];
      function setParent(to) {
        if (parent === -1) { t.root = to; change = { row: -1, field: "root" }; }
        else { t.rows[parent][side] = to; change = { row: parent, field: side }; }
      }
      var who = parent === -1 ? "the root pointer" : D(parent) + "'s " + side + " pointer (index " + parent + ")";
      if (r.left === -1 && r.right === -1) {
        snap([2], D(n) + " is a leaf: it has no children.");
        setParent(-1);
        snap([2], "Set " + who + " to -1 (null). " + D(n) + " is no longer part of the tree.", { detached: n });
        t.rows[n] = null; gone = n; cur = -1; hit = -1;
        snap([7], "Index " + n + " is now a free row.");
      } else if (r.left === -1 || r.right === -1) {
        var child = r.left !== -1 ? r.left : r.right;
        snap([3], D(n) + " has one child, " + D(child) + " (index " + child + ").");
        setParent(child);
        snap([3], "Set " + who + " to " + child + ". " + D(child) + " (and anything below it) moves up into " + D(n) + "'s place.", { detached: n });
        t.rows[n] = null; gone = n; cur = -1; hit = -1;
        snap([7], "Index " + n + " is now a free row.");
      } else {
        snap([4], D(n) + " has two children. It is replaced by the smallest value in its right subtree, so every left value stays smaller and every right value stays bigger.");
        var sp = n, s = r.right; cur = s;
        snap([4], "Go right once, to " + D(s) + ".");
        while (t.rows[s].left !== -1) {
          path.push(s); sp = s; s = t.rows[s].left; cur = s;
          snap([4], "Go left, to " + D(s) + ".");
        }
        snap([4], D(s) + " has no left child, so it is the smallest value in the right subtree.");
        var old = D(n);
        t.rows[n].data = t.rows[s].data; change = { row: n, field: "data" };
        snap([5], "Copy " + D(s) + " into index " + n + ", in place of " + old + ".");
        var sideS = sp === n ? "right" : "left";
        t.rows[sp][sideS] = t.rows[s].right; change = { row: sp, field: sideS };
        snap([6], "Now remove " + D(s) + "'s old node (index " + s + "): set the " + sideS + " pointer at index " + sp + " to " + t.rows[s].right +
          (t.rows[s].right === -1 ? " (null)." : ", its right child."), { detached: s });
        t.rows[s] = null; gone = s; cur = -1;
        snap([7], "Index " + s + " is now a free row.");
      }
      snap([], "Finished: " + v + " has been removed. The tree has " + plural(count(t), "node") + " and " + plural(levels(t), "level") + ".");
    }
    return out;
  }

  /* ---------- Drawing ---------- */

  function layout(t) {
    var pos = {}, maxD = 0;
    (function walk(i, d) { if (i === -1) { return; } maxD = Math.max(maxD, d); walk(t.rows[i].left, d + 1); walk(t.rows[i].right, d + 1); })(t.root, 0);
    var cols;
    if (maxD <= 4) {
      cols = Math.pow(2, maxD);
      (function slot(i, d, k) {
        if (i === -1) { return; }
        pos[i] = { x: (k + 0.5) * Math.pow(2, maxD - d) - 0.5, d: d };
        slot(t.rows[i].left, d + 1, 2 * k); slot(t.rows[i].right, d + 1, 2 * k + 1);
      })(t.root, 0, 0);
    } else {
      var k = 0;
      (function ino(i, d) { if (i === -1) { return; } ino(t.rows[i].left, d + 1); pos[i] = { x: k++, d: d }; ino(t.rows[i].right, d + 1); })(t.root, 0);
      cols = k;
    }
    return { pos: pos, cols: Math.max(cols, 1), maxD: maxD };
  }

  function draw(s) {
    var t = s.tree, L = layout(t);
    var W = 640, r = 19, gapY = Math.min(66, 250 / Math.max(L.maxD, 1));
    var H = L.maxD * gapY + 2 * r + 14 + (s.floating !== undefined ? 0 : 0);
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "bst-svg");
    svg.style.maxHeight = Math.min(H, 300) + "px";
    function px(i) { return (L.pos[i].x + 0.5) * W / Math.max(L.cols, 7) + (L.cols < 7 ? (W - L.cols * W / 7) / 2 : 0); }
    function py(i) { return r + 7 + L.pos[i].d * gapY; }
    Object.keys(L.pos).forEach(function (k) {
      var i = +k, row = t.rows[i];
      ["left", "right"].forEach(function (f) {
        if (row[f] === -1 || !L.pos[row[f]]) { return; }
        var ln = document.createElementNS(SVG, "line");
        ln.setAttribute("x1", px(i)); ln.setAttribute("y1", py(i));
        ln.setAttribute("x2", px(row[f])); ln.setAttribute("y2", py(row[f]));
        var cls = "bst-edge";
        if (s.change && s.change.row === i && s.change.field === f) { cls += " changed"; }
        ln.setAttribute("class", cls);
        svg.appendChild(ln);
      });
    });
    var longest = 1;
    t.rows.forEach(function (row) { if (row) { longest = Math.max(longest, String(row.data).length); } });
    var fs = longest > 3 ? Math.max(8, 15 - (longest - 3) * 1.7) : 15;
    function nodeAt(i, x, y, extra) {
      var g = document.createElementNS(SVG, "g");
      var cls = "bst-node";
      if (s.path.indexOf(i) !== -1) { cls += " path"; }
      if (s.hit === i) { cls += " hit"; }
      if (s.cur === i) { cls += " current"; }
      if (extra) { cls += " " + extra; }
      g.setAttribute("class", cls);
      g.setAttribute("transform", "translate(" + x + "," + y + ")");
      var c = document.createElementNS(SVG, "circle"); c.setAttribute("r", r);
      var tx = document.createElementNS(SVG, "text");
      tx.setAttribute("text-anchor", "middle"); tx.setAttribute("dy", "0.35em"); tx.setAttribute("font-size", fs);
      tx.textContent = t.rows[i].data;
      var b = document.createElementNS(SVG, "text");
      b.setAttribute("class", "bst-idx"); b.setAttribute("x", r - 1); b.setAttribute("y", -r + 5);
      b.textContent = i;
      g.appendChild(c); g.appendChild(tx); g.appendChild(b);
      svg.appendChild(g);
    }
    Object.keys(L.pos).forEach(function (k) { var i = +k; if (i !== s.floating) { nodeAt(i, px(i), py(i), s.detached === i ? "detached" : ""); } });
    // A node that exists but is not joined to the tree yet (new node, or one being cut off)
    if (s.floating !== undefined && !L.pos[s.floating]) { nodeAt(s.floating, W - r - 8, r + 7, "floating"); }
    if (s.detached !== undefined && !L.pos[s.detached] && t.rows[s.detached]) { nodeAt(s.detached, W - r - 8, r + 7, "detached"); }
    els.stage.innerHTML = "";
    els.stage.appendChild(svg);
  }

  function drawArray(table, t, s) {
    var n = Math.max(t.rows.length, 1);
    var html = "<thead><tr><th scope=\"row\">Index</th>";
    for (var i = 0; i < n; i++) { html += "<th scope=\"col\" class=\"" + colCls(i) + "\">" + i + "</th>"; }
    html += "</tr></thead><tbody>";
    [["left", "Left"], ["data", "Data"], ["right", "Right"]].forEach(function (f) {
      html += "<tr><th scope=\"row\">" + f[1] + "</th>";
      for (var j = 0; j < n; j++) {
        var row = t.rows[j];
        var val = row ? row[f[0]] : "";
        var cls = colCls(j);
        if (s && s.change && s.change.row === j && (s.change.field === f[0] || s.change.field === "all")) { cls += " changed"; }
        if (!row) { cls += " free"; val = f[0] === "data" ? "free" : ""; }
        html += "<td class=\"" + cls + "\">" + esc(val) + "</td>";
      }
      html += "</tr>";
    });
    table.innerHTML = html + "</tbody>";
    function colCls(j) {
      if (!s) { return ""; }
      return j === s.cur ? "cur" : j === s.hit ? "hit" : s.path.indexOf(j) !== -1 ? "path" : "";
    }
  }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  function render() {
    var s = steps[current];
    draw(s);
    drawArray(els.arr, s.tree, s);
    els.root.textContent = s.tree.root;
    els.root.parentNode.classList.toggle("changed", !!(s.change && s.change.field === "root"));
    Array.prototype.forEach.call(els.code.children, function (li, idx) { li.classList.toggle("active", s.lines.indexOf(idx + 1) !== -1); });
    if (els.main.firstChild) { els.main.firstChild.classList.toggle("active", s.main); }
    els.status.textContent = s.msg;
    els.checked.textContent = s.checked;
    els.n.textContent = count(s.tree);
    els.levels.textContent = levels(s.tree);
    els.step.textContent = current + " / " + (steps.length - 1);
    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
    els.stage.setAttribute("aria-label", "Binary search tree with " + count(s.tree) + " nodes. " + s.msg);
  }

  /* ---------- Code panel ---------- */

  function codeLine(line) {
    var li = document.createElement("li");
    line.split(/( +)/).forEach(function (part) {
      if (part === "") { return; }
      if (/^ +$/.test(part)) { li.appendChild(document.createTextNode(part)); return; }
      var w = document.createElement("span"); w.className = "word"; w.textContent = part; li.appendChild(w);
    });
    var indent = line.length - line.replace(/^ +/, "").length;
    li.style.paddingLeft = "calc(2.3em + " + (indent + 4) + "ch)";
    li.style.textIndent = "calc(-2.3em - " + (indent + 4) + "ch)";
    return li;
  }
  function showCode(v) {
    els.code.innerHTML = "";
    els.code.classList.toggle("words", mode === "remove");
    CODE[mode].forEach(function (l) { els.code.appendChild(codeLine(l)); });
    els.main.innerHTML = "";
    if (mode === "search") { els.main.appendChild(codeLine("print(search(root, " + (v === null ? "target" : fmt(v)) + "))")); }
    if (mode === "add") { els.main.appendChild(codeLine("addNode(" + (v === null ? "newValue" : fmt(v)) + ")")); }
    els.note.innerHTML = NOTE[mode];
  }
  function fmt(v) { return typeof v === "number" ? String(v) : "\"" + v + "\""; }

  /* ---------- Controls ---------- */

  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
    els.play.textContent = current === steps.length - 1 && steps.length > 1 ? "Replay" : "Play";
    els.play.setAttribute("aria-pressed", "false");
  }
  function tick() {
    if (current < steps.length - 1) { current++; render(); timer = setTimeout(tick, SPEEDS[els.speed.value - 1]); }
    else { stop(); }
  }
  function play() {
    if (current === steps.length - 1) { current = 0; render(); }
    els.play.textContent = "Pause"; els.play.setAttribute("aria-pressed", "true");
    timer = setTimeout(tick, 300);
  }
  function togglePlay() { if (timer) { stop(); } else { play(); } }
  function stepForward() { stop(); if (current < steps.length - 1) { current++; render(); } stop(); }
  function stepBack() { stop(); if (current > 0) { current--; render(); } stop(); }
  function reset() { stop(); current = 0; render(); stop(); }

  // Keep whatever the last operation did, then set up a new one.
  function commit() { if (steps.length && current === steps.length - 1) { base = clone(steps[steps.length - 1].tree); } }
  // Reserve each box's tallest height for the whole run (lock-heights.js)
  function lockRun() {
    if (!window.lockHeights) { return; }
    var keep = current;
    window.lockHeights(steps.length, function (k) { current = k; render(); }, function () { current = keep; render(); }, "play");
  }
  function run(v, autoplay) {
    stop();
    lastValue[mode] = v;
    showCode(v);
    steps = buildSteps(base, mode, v);
    current = 0; render(); lockRun(); stop();
    if (autoplay) { play(); }
  }
  function loadTree(t) {
    stop(); base = t; steps = [];
    run(defaultValue(), false);
  }
  function defaultValue() {
    var vals = base.rows.filter(Boolean).map(function (r) { return r.data; });
    if (!vals.length) { return null; }
    var num = typeof vals[0] === "number";
    if (mode === "search") { return vals.slice().sort(function (a, b) { return less(a, b) ? -1 : 1; })[Math.floor(vals.length * 0.7)]; }
    if (mode === "add") {
      if (num) { for (var k = 45; k < 999; k += 1) { if (vals.indexOf(k) === -1) { return k; } } }
      var opts = ["Cherry", "Lemon", "Banana", "Olive"];
      for (var j = 0; j < opts.length; j++) { if (find(base, opts[j]) === -1) { return opts[j]; } }
      return null;
    }
    // remove: prefer a node with two children that is not the root
    for (var i = 0; i < base.rows.length; i++) {
      var r = base.rows[i];
      if (r && i !== base.root && r.left !== -1 && r.right !== -1) { return r.data; }
    }
    return base.rows[base.root] ? base.rows[base.root].data : null;
  }
  function setMode(m) {
    commit();
    mode = m;
    document.body.setAttribute("data-mode", m);
    ["search", "add", "remove"].forEach(function (k) {
      var tab = $("tab-" + k);
      tab.setAttribute("aria-selected", k === m ? "true" : "false");
      tab.tabIndex = k === m ? 0 : -1;
    });
    $("anim-area").setAttribute("aria-labelledby", "tab-" + m);
    els.opLabel.textContent = m === "search" ? "Search for" : m === "add" ? "Add" : "Remove";
    els.opGo.textContent = m === "search" ? "Search" : m === "add" ? "Add" : "Remove";
    els.opError.textContent = "";
    var v = defaultValue();
    els.opValue.value = v === null ? "" : v;
    run(v, false);
  }

  function parseOne(text) {
    text = text.trim();
    if (!text) { return { err: "Type a value first." }; }
    var vals = base.rows.filter(Boolean).map(function (r) { return r.data; });
    var numTree = vals.length ? typeof vals[0] === "number" : /^\d+$/.test(text);
    if (numTree) {
      if (!/^\d+$/.test(text)) { return { err: "This tree holds numbers. Type a whole number." }; }
      var n = parseInt(text, 10);
      if (n > 999) { return { err: "Use 999 or less." }; }
      return { v: n };
    }
    if (/^\d+$/.test(text)) { return { err: "This tree holds words. Type a word." }; }
    if (text.length > 6 || /\s/.test(text)) { return { err: "Use one word of 6 letters or fewer." }; }
    return { v: text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() };
  }

  function parseList(text) {
    var parts = text.split(/\s*,\s*|\s+/).filter(function (p) { return p !== ""; });
    if (parts.length < 2 || parts.length > 15) { return "Please enter between 2 and 15 values."; }
    var vals;
    if (parts.every(function (p) { return /^\d+$/.test(p); })) {
      vals = parts.map(function (p) { return parseInt(p, 10); });
      if (vals.some(function (x) { return x > 999; })) { return "Numbers must be 999 or less."; }
    } else if (parts.some(function (p) { return /^\d+$/.test(p); })) {
      return "Use all numbers or all words, not a mixture.";
    } else {
      if (parts.some(function (p) { return p.length > 6; })) { return "Keep each word to 6 letters or fewer, so it fits in a node."; }
      vals = parts.map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase(); });
    }
    var seen = {};
    for (var i = 0; i < vals.length; i++) {
      var key = String(vals[i]).toLowerCase();
      if (seen[key]) { return "Each value must be different: " + vals[i] + " appears more than once."; }
      seen[key] = true;
    }
    return vals;
  }

  /* ---------- Worksheet: draw the tree from the array ---------- */

  var WS = {
    root: 4,
    rows: [
      { left: -1, data: "Pear", right: -1 },
      { left: -1, data: "Date", right: -1 },
      { left: -1, data: "Lime", right: -1 },
      { left: 5, data: "Fig", right: 8 },
      { left: 3, data: "Mango", right: 7 },
      { left: -1, data: "Apple", right: 1 },
      { left: -1, data: "Grape", right: -1 },
      { left: 0, data: "Plum", right: -1 },
      { left: 6, data: "Kiwi", right: 2 }
    ]
  };
  function wsAnswers() {
    var ans = {};
    (function walk(i, slot) { if (i === -1) { return; } ans[slot] = WS.rows[i].data; walk(WS.rows[i].left, 2 * slot); walk(WS.rows[i].right, 2 * slot + 1); })(WS.root, 1);
    return ans;
  }
  // Exam papers usually show one row per index
  function drawArrayRows(table, t) {
    var html = "<thead><tr><th scope=\"col\">Index</th><th scope=\"col\">Left pointer</th><th scope=\"col\">Data</th><th scope=\"col\">Right pointer</th></tr></thead><tbody>";
    t.rows.forEach(function (r, i) {
      html += "<tr><th scope=\"row\">" + i + "</th><td>" + r.left + "</td><td>" + esc(r.data) + "</td><td>" + r.right + "</td></tr>";
    });
    table.innerHTML = html + "</tbody>";
  }
  function setupWorksheet() {
    drawArrayRows($("ws-arr"), WS);
    var box = $("slots");
    var W = 640, H = 230, svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "slot-lines");
    svg.setAttribute("aria-hidden", "true");
    function sx(slot) { var d = Math.floor(Math.log2(slot)), k = slot - Math.pow(2, d); return (k + 0.5) * W / Math.pow(2, d); }
    function sy(slot) { return 22 + Math.floor(Math.log2(slot)) * 62; }
    for (var s = 2; s <= 15; s++) {
      var ln = document.createElementNS(SVG, "line");
      ln.setAttribute("x1", sx(Math.floor(s / 2))); ln.setAttribute("y1", sy(Math.floor(s / 2)));
      ln.setAttribute("x2", sx(s)); ln.setAttribute("y2", sy(s));
      svg.appendChild(ln);
    }
    box.appendChild(svg);
    for (var t = 1; t <= 15; t++) {
      var inp = document.createElement("input");
      inp.type = "text"; inp.autocomplete = "off"; inp.className = "slot"; inp.setAttribute("data-slot", t);
      var d = Math.floor(Math.log2(t));
      inp.setAttribute("aria-label", t === 1 ? "Root" : "Level " + (d + 1) + ", position " + (t - Math.pow(2, d) + 1) + " from the left");
      inp.style.left = (sx(t) / W * 100) + "%";
      inp.style.top = (sy(t) / H * 100) + "%";
      box.appendChild(inp);
    }
  }
  function wsInputs() { return Array.prototype.slice.call(document.querySelectorAll("#slots .slot")); }
  function wsCheck() {
    var ans = wsAnswers(), right = 0, total = 0;
    wsInputs().forEach(function (inp) {
      var slot = +inp.getAttribute("data-slot"), want = ans[slot] || "", got = inp.value.trim();
      var ok = got.toLowerCase() === want.toLowerCase();
      inp.classList.toggle("right", ok && want !== "");
      inp.classList.toggle("wrong", !ok);
      if (want) { total++; if (ok) { right++; } }
    });
    var extra = wsInputs().filter(function (i) { return i.classList.contains("wrong") && !ans[+i.getAttribute("data-slot")]; }).length;
    $("ws-result").textContent = right + " of " + total + " nodes in the right place" + (extra ? ", and " + extra + " box" + (extra > 1 ? "es" : "") + " should be empty." : ".") +
      (right < total ? " Tip: start at index 4 (the root) and follow each pointer." : "");
  }

  /* ---------- Events ---------- */

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.speed.addEventListener("input", function () {
    els.speed.setAttribute("aria-valuetext", ["Very slow", "Slow", "Medium", "Fast", "Very fast"][els.speed.value - 1]);
  });
  ["search", "add", "remove"].forEach(function (k) { $("tab-" + k).addEventListener("click", function () { setMode(k); }); });
  $("tab-search").parentNode.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") { return; }
    e.preventDefault();
    var order = ["search", "add", "remove"], i = order.indexOf(mode);
    var next = order[(i + (e.key === "ArrowRight" ? 1 : 2)) % 3];
    setMode(next); $("tab-" + next).focus();
  });
  els.opForm.addEventListener("submit", function (e) {
    e.preventDefault();
    commit();
    var p = parseOne(els.opValue.value);
    if (p.err) { els.opError.textContent = p.err; return; }
    els.opError.textContent = "";
    if (mode === "add" && find(base, p.v) !== -1) { els.opError.textContent = p.v + " is already in the tree."; return; }
    if (mode === "add" && count(base) >= 15) { els.opError.textContent = "The tree is full for this page (15 nodes). Remove one first."; return; }
    run(p.v, true);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-build], [data-build-q]"), function (b) {
    b.addEventListener("click", function () {
      var vals = parseList(b.getAttribute("data-build") || b.getAttribute("data-build-q"));
      loadTree(build(vals));
      if (b.hasAttribute("data-build-q")) { $("anim-area").scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  });
  $("random").addEventListener("click", function () {
    var pool = [], vals = [], size = 7 + Math.floor(Math.random() * 5);
    for (var i = 1; i <= 99; i++) { pool.push(i); }
    while (vals.length < size) { vals.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); }
    $("custom").value = vals.join(", ");
    loadTree(build(vals));
  });
  $("custom-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var vals = parseList($("custom").value);
    if (typeof vals === "string") { $("custom-error").textContent = vals; return; }
    $("custom-error").textContent = "";
    loadTree(build(vals));
  });
  $("ws-check").addEventListener("click", wsCheck);
  $("ws-clear").addEventListener("click", function () { wsInputs().forEach(function (i) { i.value = ""; i.classList.remove("right", "wrong"); }); $("ws-result").textContent = ""; });
  $("ws-show").addEventListener("click", function () { var a = wsAnswers(); wsInputs().forEach(function (i) { i.value = a[+i.getAttribute("data-slot")] || ""; }); wsCheck(); });
  $("ws-load").addEventListener("click", function () {
    setModeQuiet("search"); loadTree(clone(WS));
    $("anim-area").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("q1c-show").addEventListener("click", function () {
    setModeQuiet("remove"); base = clone(WS); steps = [];
    els.opValue.value = "Kiwi"; run("Kiwi", false);
    $("anim-area").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  function setModeQuiet(m) {
    mode = m; document.body.setAttribute("data-mode", m);
    ["search", "add", "remove"].forEach(function (k) { var tab = $("tab-" + k); tab.setAttribute("aria-selected", k === m ? "true" : "false"); tab.tabIndex = k === m ? 0 : -1; });
    els.opLabel.textContent = m === "search" ? "Search for" : m === "add" ? "Add" : "Remove";
    els.opGo.textContent = m === "search" ? "Search" : m === "add" ? "Add" : "Remove";
  }
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight" && e.target.getAttribute("role") !== "tab") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft" && e.target.getAttribute("role") !== "tab") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  // Static diagram for an exam-style question: two-line labels
  function drawStatic(target, t) {
    var L = layout(t), W = 520, bw = 74, bh = 40, gapY = 64;
    var H = L.maxD * gapY + bh + 8;
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "bst-svg static-tree");
    function px(i) { return (L.pos[i].x + 0.5) * W / L.cols; }
    function py(i) { return 4 + bh / 2 + L.pos[i].d * gapY; }
    Object.keys(L.pos).forEach(function (k) {
      var i = +k;
      ["left", "right"].forEach(function (f) {
        var c = t.rows[i][f]; if (c === -1) { return; }
        var ln = document.createElementNS(SVG, "line");
        ln.setAttribute("x1", px(i)); ln.setAttribute("y1", py(i)); ln.setAttribute("x2", px(c)); ln.setAttribute("y2", py(c));
        ln.setAttribute("class", "bst-edge"); svg.appendChild(ln);
      });
    });
    Object.keys(L.pos).forEach(function (k) {
      var i = +k, g = document.createElementNS(SVG, "g");
      g.setAttribute("transform", "translate(" + px(i) + "," + py(i) + ")");
      g.setAttribute("class", "static-node");
      var r = document.createElementNS(SVG, "rect");
      r.setAttribute("x", -bw / 2); r.setAttribute("y", -bh / 2); r.setAttribute("width", bw); r.setAttribute("height", bh);
      g.appendChild(r);
      t.rows[i].label.forEach(function (line, n) {
        var tx = document.createElementNS(SVG, "text");
        tx.setAttribute("text-anchor", "middle"); tx.setAttribute("y", n === 0 ? -4 : 13);
        tx.textContent = line; g.appendChild(tx);
      });
      svg.appendChild(g);
    });
    target.appendChild(svg);
  }
  var PARCELS = { root: 0, rows: [
    { left: 1, right: 2, label: ["Parcel P", "Slot 8"] },
    { left: 3, right: 4, label: ["Parcel Q", "Slot 4"] },
    { left: 5, right: 6, label: ["Parcel R", "Slot 12"] },
    { left: -1, right: -1, label: ["Parcel S", "Slot 2"] },
    { left: -1, right: -1, label: ["Parcel T", "Slot 6"] },
    { left: 7, right: -1, label: ["Parcel U", "Slot 10"] },
    { left: -1, right: -1, label: ["Parcel V", "Slot 14"] },
    { left: -1, right: -1, label: ["Parcel W", "Slot 8"] }
  ] };
  drawStatic($("parcel-tree"), PARCELS);

  setupWorksheet();
  base = build([50, 30, 70, 20, 40, 60, 80]);
  var v0 = defaultValue();
  els.opValue.value = v0;
  run(v0, false);
})();
