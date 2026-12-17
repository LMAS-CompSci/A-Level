/*
  Dynamic stack tab: the stack is built from linked nodes (data + pointer),
  using the same pictures as the linked list page. top = index of the top
  node, -1 when empty. Spare nodes are kept in a free list.
*/
(function () {
  "use strict";

  var SIZE = 8;
  var CODE = {
    push: [
      "function push(value)",
      "    if freeListPointer == -1 then",
      "        print(\"No memory left\")",
      "        return false",
      "    endif",
      "    newNode = freeListPointer",
      "    freeListPointer = pointer[newNode]",
      "    data[newNode] = value",
      "    pointer[newNode] = top",
      "    top = newNode",
      "    return true",
      "endfunction"
    ],
    pop: [
      "function pop()",
      "    if top == -1 then",
      "        print(\"Stack is Empty\")",
      "        return false",
      "    endif",
      "    value = data[top]",
      "    oldTop = top",
      "    top = pointer[top]",
      "    pointer[oldTop] = freeListPointer",
      "    freeListPointer = oldTop",
      "    return value",
      "endfunction"
    ]
  };
  var NOTE = {
    push: "No <code>max</code> to check: a new node is taken from free memory, points to the old top node, and becomes the new top.",
    pop: "<code>top</code> moves to the node below. The old top node's memory goes back on the free list, ready to be reused."
  };
  var SPEEDS = [1800, 1200, 800, 450, 200];

  function $(id) { return document.getElementById(id); }
  var els = {
    lanes: $("d-lanes"), arr: $("d-arr"), out: $("d-out"), status: $("d-status"), code: $("d-code"), main: $("d-main-code"), note: $("d-code-note"),
    top: $("d-stat-top"), free: $("d-stat-free"), items: $("d-stat-items"), step: $("d-stat-step"),
    play: $("d-play"), back: $("d-back"), forward: $("d-forward"), reset: $("d-reset"), speed: $("d-speed"),
    value: $("d-op-value"), error: $("d-op-error")
  };
  var state = null, op = null, steps = [], current = 0, timer = null;

  function q(v) { return typeof v === "number" ? String(v) : "\"" + v + "\""; }
  function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function copy(s) { return { data: s.data.slice(), ptr: s.ptr.slice(), top: s.top, free: s.free, out: s.out.slice() }; }
  function chain(ptr, start) {
    var seen = {}, list = [], i = start;
    while (i !== -1 && !seen[i]) { seen[i] = true; list.push(i); i = ptr[i]; }
    return list;
  }

  // Bottom item first. Nodes go in scattered slots, as they would in memory.
  var SLOTS = [3, 0, 5, 1, 6, 2, 7, 4];
  function fresh(vals) {
    var s = { data: [], ptr: [], top: -1, free: -1, out: [] }, i;
    for (i = 0; i < SIZE; i++) { s.data.push(null); s.ptr.push(-1); }
    vals.forEach(function (v, k) { var ix = SLOTS[k]; s.data[ix] = v; s.ptr[ix] = s.top; s.top = ix; });
    var spare = SLOTS.slice(vals.length).sort(function (a, b) { return a - b; });
    spare.forEach(function (ix, k) { s.ptr[ix] = k + 1 < spare.length ? spare[k + 1] : -1; });
    s.free = spare.length ? spare[0] : -1;
    return s;
  }

  function buildSteps(s0, o) {
    var s = copy(s0), out = [], v = { newNode: null, oldTop: null }, ch = [];
    function snap(lines, msg, extra) {
      var x = copy(s); x.v = { newNode: v.newNode, oldTop: v.oldTop }; x.lines = lines; x.msg = msg; x.ch = ch; x.main = false;
      if (extra) { Object.keys(extra).forEach(function (k) { x[k] = extra[k]; }); }
      out.push(x); ch = [];
    }
    if (!o) { snap([], "Type a value and press push, or press pop."); return out; }
    if (o.kind === "push") {
      snap([], "The main program calls push(" + q(o.value) + ").", { main: true });
      snap([1], "push starts. value = " + q(o.value) + ".");
      if (s.free === -1) {
        snap([2], "freeListPointer = -1: there is no free memory for a new node.");
        s.out.push("No memory left");
        snap([3], "Print \"No memory left\". A dynamic stack only fills up when the memory runs out.", { err: true });
        snap([4], "Return false.");
        snap([12], "Finished.");
        return out;
      }
      snap([2], "freeListPointer = " + s.free + ", so there is free memory.");
      v.newNode = s.free;
      snap([6], "newNode = " + v.newNode + ". Take a node from free memory.");
      s.free = s.ptr[v.newNode]; ch = ["free"];
      snap([7], "freeListPointer = pointer[" + v.newNode + "] = " + s.free + ".");
      s.data[v.newNode] = o.value; ch = ["d" + v.newNode];
      snap([8], "data[" + v.newNode + "] = " + q(o.value) + ". The node holds the value but is not on the stack yet.");
      s.ptr[v.newNode] = s.top; ch = ["p" + v.newNode];
      snap([9], "pointer[" + v.newNode + "] = top = " + s.top + ". The new node points to the old top node" + (s.top === -1 ? " (null: the stack was empty, so it will be the bottom node)." : "."));
      s.top = v.newNode; ch = ["top"];
      snap([10], "top = newNode = " + v.newNode + ". The new node is now the top of the stack.");
      snap([11], "Return true.");
      v.newNode = null;
      snap([12], "Finished. Nothing was moved: only two pointers changed.");
      return out;
    }
    snap([], "The main program calls pop() and prints what it returns.", { main: true });
    snap([1], "pop starts.");
    if (s.top === -1) {
      snap([2], "top = -1 (null), so the stack is empty.");
      s.out.push("Stack is Empty");
      snap([3], "Print \"Stack is Empty\". This is an underflow.", { err: true });
      s.out.push("false");
      snap([4], "Return false. The main program prints it.");
      snap([12], "Finished.");
      return out;
    }
    snap([2], "top = " + s.top + ", so the stack is not empty.");
    var val = s.data[s.top];
    snap([6], "value = data[" + s.top + "] = " + q(val) + ", the top item.");
    v.oldTop = s.top;
    snap([7], "oldTop = " + v.oldTop + ". Remember the old top node so its memory can be given back.");
    s.top = s.ptr[v.oldTop]; ch = ["top"];
    snap([8], "top = pointer[" + v.oldTop + "] = " + s.top + ". top now points to the node below" + (s.top === -1 ? " (null: the stack is now empty)." : "."));
    s.ptr[v.oldTop] = s.free; ch = ["p" + v.oldTop];
    snap([9], "pointer[" + v.oldTop + "] = freeListPointer = " + s.free + ".");
    s.free = v.oldTop; ch = ["free"];
    snap([10], "freeListPointer = " + v.oldTop + ". The node's memory is free again: the stack has shrunk.");
    s.out.push(String(val));
    snap([11], "Return " + q(val) + ". The main program prints it.");
    v.oldTop = null;
    snap([12], "Finished.");
    return out;
  }

  function ptrCell(p, link) { return p === -1 ? "null" : link ? "<span class=\"dot\" aria-label=\"points to " + p + "\"></span>" : "<span class=\"dot\"></span><small>" + p + "</small>"; }
  function nodeHtml(x, i, cls, link, first) {
    var tag = x.v.newNode === i ? "<span class=\"n-tag newn\">newNode</span>" : x.v.oldTop === i ? "<span class=\"n-tag prev\">oldTop</span>" : "";
    return "<div class=\"ll-node " + cls + "\"><span class=\"n-i\">[" + i + "]</span>" + (first ? "<span class=\"n-head\" aria-hidden=\"true\">top</span>" : "") + tag +
      "<span class=\"n-d" + (x.ch.indexOf("d" + i) !== -1 ? " ch" : "") + "\">" + (x.data[i] === null ? "" : esc(x.data[i])) + "</span>" +
      "<span class=\"n-p" + (x.ch.indexOf("p" + i) !== -1 ? " ch" : "") + "\">" + ptrCell(x.ptr[i], link) + "</span></div>";
  }
  function lane(x, kind, label, val, list, moved, sub) {
    var cls = kind === "list" ? "in" : kind;
    var h = "<div class=\"lane " + (kind === "list" ? "" : kind) + "\"><div class=\"lane-lab\">" + label +
      (val === null ? "" : "<b class=\"" + (moved ? "moved" : "") + "\">= " + val + " &rarr;</b>") + (sub ? "<span>" + sub + "</span>" : "") + "</div>";
    list.forEach(function (i, k) { h += "<span class=\"pair\">" + (k > 0 ? "<span class=\"arrow\" aria-hidden=\"true\"></span>" : "") + nodeHtml(x, i, cls, k + 1 < list.length && x.ptr[i] === list[k + 1], kind === "list" && k === 0) + "</span>"; });
    if (kind !== "loose") { if (!list.length) { h += "<span class=\"null-end\">null (empty)</span>"; } }
    return h + "</div>";
  }
  function render() {
    var x = steps[current];
    var inStack = chain(x.ptr, x.top), inFree = chain(x.ptr, x.free), loose = [], i;
    for (i = 0; i < SIZE; i++) { if (inStack.indexOf(i) === -1 && inFree.indexOf(i) === -1) { loose.push(i); } }
    var h = lane(x, "list", "top", x.top, inStack, x.ch.indexOf("top") !== -1, "top item first");
    if (loose.length) { h += lane(x, "loose", "Not linked in<br>yet", null, loose, false); }
    h += lane(x, "free", "freeListPointer", x.free, inFree, x.ch.indexOf("free") !== -1);
    els.lanes.innerHTML = h;
    els.lanes.setAttribute("aria-label", "The stack, top first: " + (inStack.length ? inStack.map(function (k) { return x.data[k]; }).join(", ") : "empty") + ". top = " + x.top + ".");
    var cls = function (k) { return inStack.indexOf(k) !== -1 ? "in" : inFree.indexOf(k) !== -1 ? "free" : ""; };
    var t = "<thead><tr><th scope=\"row\">index</th>";
    for (i = 0; i < SIZE; i++) { t += "<th scope=\"col\">" + i + "</th>"; }
    t += "</tr></thead><tbody><tr><th scope=\"row\">data</th>";
    for (i = 0; i < SIZE; i++) { t += "<td class=\"" + cls(i) + " d" + (x.ch.indexOf("d" + i) !== -1 ? " ch" : "") + "\">" + (x.data[i] === null ? "" : esc(x.data[i])) + "</td>"; }
    t += "</tr><tr><th scope=\"row\">pointer</th>";
    for (i = 0; i < SIZE; i++) { t += "<td class=\"" + cls(i) + (x.ch.indexOf("p" + i) !== -1 ? " ch" : "") + "\">" + x.ptr[i] + "</td>"; }
    els.arr.innerHTML = t + "</tr></tbody>";
    els.out.innerHTML = x.out.slice(-8).map(function (s, k, a) {
      return "<li" + (k === a.length - 1 && current > 0 && steps[current - 1].out.length < x.out.length ? " class=\"new\"" : "") + ">" + esc(s) + "</li>";
    }).join("") || "<li class=\"none\">Nothing yet</li>";
    Array.prototype.forEach.call(els.code.children, function (li, idx) { li.classList.toggle("active", x.lines.indexOf(idx + 1) !== -1); });
    if (els.main.firstChild) { els.main.firstChild.classList.toggle("active", x.main); }
    els.status.textContent = x.msg;
    els.status.classList.toggle("err", !!x.err);
    els.top.textContent = x.top;
    els.free.textContent = x.free;
    els.items.textContent = inStack.length;
    els.step.textContent = current + " / " + (steps.length - 1);
    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
  }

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
  function showCode() {
    var kind = op ? op.kind : "push";
    els.code.innerHTML = "";
    CODE[kind].forEach(function (l) { els.code.appendChild(codeLine(l)); });
    els.main.innerHTML = "";
    els.main.appendChild(codeLine(!op ? "push(value)" : op.kind === "push" ? "push(" + q(op.value) + ")" : "print(pop())"));
    els.note.innerHTML = NOTE[kind];
  }

  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
    els.play.textContent = current === steps.length - 1 && steps.length > 1 ? "Replay" : "Play";
    els.play.setAttribute("aria-pressed", "false");
  }
  function tick() {
    if (current < steps.length - 1) { current++; render(); timer = setTimeout(tick, SPEEDS[els.speed.value - 1]); } else { stop(); }
  }
  function play() {
    if (current === steps.length - 1) { current = 0; render(); }
    els.play.textContent = "Pause"; els.play.setAttribute("aria-pressed", "true");
    timer = setTimeout(tick, 250);
  }
  function togglePlay() { if (timer) { stop(); } else { play(); } }
  function stepForward() { stop(); if (current < steps.length - 1) { current++; render(); } stop(); }
  function stepBack() { stop(); if (current > 0) { current--; render(); } stop(); }
  function reset() { stop(); current = 0; render(); stop(); }
  // Reserve each box's tallest height for the whole run (lock-heights.js)
  function lockRun() {
    if (!window.lockHeights) { return; }
    var keep = current;
    window.lockHeights(steps.length, function (k) { current = k; render(); }, function () { current = keep; render(); }, "d-play");
  }
  function run(o) {
    stop();
    if (steps.length) { state = copy(steps[steps.length - 1]); }
    op = o; showCode();
    steps = buildSteps(state, op);
    current = 0; render(); lockRun(); stop();
    if (o) { play(); }
  }
  function start(vals) { stop(); steps = []; op = null; state = fresh(vals); run(null); }
  function parseValue(t) {
    t = t.trim();
    if (!t) { return { err: "Type a value to push." }; }
    if (/^-?\d+$/.test(t)) { var n = parseInt(t, 10); if (Math.abs(n) > 99999) { return { err: "Use a smaller number." }; } return { v: n }; }
    if (t.length > 8 || /\s/.test(t)) { return { err: "Use one word of 8 characters or fewer." }; }
    return { v: t };
  }

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  $("d-op-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = parseValue(els.value.value);
    if (p.err) { els.error.textContent = p.err; return; }
    els.error.textContent = ""; run({ kind: "push", value: p.v });
  });
  $("d-op-pop").addEventListener("click", function () { els.error.textContent = ""; run({ kind: "pop" }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-dstart]"), function (b) {
    b.addEventListener("click", function () { var t = b.getAttribute("data-dstart"); start(t ? t.split(/\s*,\s*/) : []); });
  });

  // Hide or show the code (same body class as the shared hide-code.js)
  $("d-hide-code").addEventListener("click", function () { document.body.classList.add("code-hidden"); $("d-show-code").focus(); });
  $("d-show-code").addEventListener("click", function () { document.body.classList.remove("code-hidden"); $("d-hide-code").focus(); });

  // Tabs
  var tabs = [$("tab-static"), $("tab-dyn")];
  var dynOn = false;
  function pick(dyn) {
    dynOn = dyn;
    tabs.forEach(function (t, k) {
      var on = (k === 1) === dyn;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    $("anim-area").hidden = dyn;
    $("static-setup").hidden = dyn;
    $("dyn-wrap").hidden = !dyn;
    if (dyn) { $("play").textContent === "Pause" && $("play").click(); } else { stop(); }
  }
  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { pick(k === 1); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); var n = tabs[1 - k]; n.focus(); pick(n === tabs[1]); }
    });
  });
  // When this tab is showing, the keyboard drives this animation, not the static one.
  window.addEventListener("keydown", function (e) {
    if (!dynOn) { return; }
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (tag === "button" && e.target.getAttribute("role") === "tab") { return; }
    var k = e.key;
    if ((k === " " && tag !== "button") || k === "ArrowRight" || k === "ArrowLeft" || k === "r" || k === "R") {
      e.preventDefault(); e.stopImmediatePropagation();
      if (k === " ") { togglePlay(); } else if (k === "ArrowRight") { stepForward(); } else if (k === "ArrowLeft") { stepBack(); } else { reset(); }
    }
  }, true);

  start(["Red", "Blue", "Green"]);

  // Diagram style: simple boxes (default) or data | pointer boxes
  Array.prototype.forEach.call(document.querySelectorAll("[data-boxes]"), function (b) {
    b.addEventListener("click", function () {
      var split = b.getAttribute("data-boxes") === "split";
      document.body.classList.toggle("split-boxes", split);
      Array.prototype.forEach.call(document.querySelectorAll("[data-boxes]"), function (o) { o.setAttribute("aria-pressed", (o.getAttribute("data-boxes") === "split") === split ? "true" : "false"); });
    });
  });
})();
