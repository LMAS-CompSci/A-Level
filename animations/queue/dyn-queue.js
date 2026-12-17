/*
  Dynamic queue tab: the queue is built from linked nodes (data + pointer).
  head = front node, tail = back node, both -1 when empty. Spare nodes are kept in a free list.
*/
(function () {
  "use strict";

  var SIZE = 8;
  var CODE = {
    enqueue: [
      "function enqueue(value)",
      "    if freeListPointer == -1 then",
      "        print(\"No memory left\")",
      "        return false",
      "    endif",
      "    newNode = freeListPointer",
      "    freeListPointer = pointer[newNode]",
      "    data[newNode] = value",
      "    pointer[newNode] = -1",
      "    if tail == -1 then",
      "        head = newNode",
      "    else",
      "        pointer[tail] = newNode",
      "    endif",
      "    tail = newNode",
      "    return true",
      "endfunction"
    ],
    dequeue: [
      "function dequeue()",
      "    if head == -1 then",
      "        print(\"Queue is Empty\")",
      "        return false",
      "    endif",
      "    value = data[head]",
      "    oldHead = head",
      "    head = pointer[head]",
      "    if head == -1 then",
      "        tail = -1",
      "    endif",
      "    pointer[oldHead] = freeListPointer",
      "    freeListPointer = oldHead",
      "    return value",
      "endfunction"
    ]
  };
  var NOTE = {
    enqueue: "A new node is taken from free memory and linked on <strong>after the tail</strong>. If the queue was empty, it becomes the head too.",
    dequeue: "The head moves to the next node. The old head node's memory goes back on the free list. If the queue is now empty, the tail becomes null too."
  };
  var SPEEDS = [1800, 1200, 800, 450, 200];

  function $(id) { return document.getElementById(id); }
  var els = {
    lanes: $("d-lanes"), arr: $("d-arr"), out: $("d-out"), status: $("d-status"), code: $("d-code"), main: $("d-main-code"), note: $("d-code-note"),
    head: $("d-stat-head"), tail: $("d-stat-tail"), free: $("d-stat-free"), items: $("d-stat-items"), step: $("d-stat-step"),
    play: $("d-play"), back: $("d-back"), forward: $("d-forward"), reset: $("d-reset"), speed: $("d-speed"),
    value: $("d-op-value"), error: $("d-op-error")
  };
  var state = null, op = null, steps = [], current = 0, timer = null;

  function q(v) { return typeof v === "number" ? String(v) : "\"" + v + "\""; }
  function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function copy(s) { return { data: s.data.slice(), ptr: s.ptr.slice(), head: s.head, tail: s.tail, free: s.free, out: s.out.slice() }; }
  function chain(ptr, start) {
    var seen = {}, list = [], i = start;
    while (i !== -1 && !seen[i]) { seen[i] = true; list.push(i); i = ptr[i]; }
    return list;
  }

  // Front item first. Nodes go in scattered slots, as they would in memory.
  var SLOTS = [3, 0, 5, 1, 6, 2, 7, 4];
  function fresh(vals) {
    var s = { data: [], ptr: [], head: -1, tail: -1, free: -1, out: [] }, i;
    for (i = 0; i < SIZE; i++) { s.data.push(null); s.ptr.push(-1); }
    vals.forEach(function (v, k) { var ix = SLOTS[k]; s.data[ix] = v; s.ptr[ix] = -1; if (s.tail === -1) { s.head = ix; } else { s.ptr[s.tail] = ix; } s.tail = ix; });
    var spare = SLOTS.slice(vals.length).sort(function (a, b) { return a - b; });
    spare.forEach(function (ix, k) { s.ptr[ix] = k + 1 < spare.length ? spare[k + 1] : -1; });
    s.free = spare.length ? spare[0] : -1;
    return s;
  }

  function buildSteps(s0, o) {
    var s = copy(s0), out = [], v = { newNode: null, oldHead: null }, ch = [];
    function snap(lines, msg, extra) {
      var x = copy(s); x.v = { newNode: v.newNode, oldHead: v.oldHead }; x.lines = lines; x.msg = msg; x.ch = ch; x.main = false;
      if (extra) { Object.keys(extra).forEach(function (k) { x[k] = extra[k]; }); }
      out.push(x); ch = [];
    }
    if (!o) { snap([], "Type a value and press enqueue, or press dequeue."); return out; }
    if (o.kind === "enqueue") {
      snap([], "The main program calls enqueue(" + q(o.value) + ").", { main: true });
      snap([1], "enqueue starts.");
      if (s.free === -1) {
        snap([2], "The free list is empty: there is no memory for a new node.");
        s.out.push("No memory left");
        snap([3], "Print \"No memory left\". A dynamic queue only fills up when the memory runs out.", { err: true });
        snap([4], "Return false.");
        snap([17], "Finished.");
        return out;
      }
      snap([2], "There is free memory.");
      v.newNode = s.free;
      snap([6], "Take a node from free memory.");
      s.free = s.ptr[v.newNode]; ch = ["free"];
      snap([7], "The free list now starts at the next free node.");
      s.data[v.newNode] = o.value; ch = ["d" + v.newNode];
      snap([8], "Store " + q(o.value) + " in the new node.");
      s.ptr[v.newNode] = -1; ch = ["p" + v.newNode];
      snap([9], "Its pointer is null: it will be the last node in the queue.");
      if (s.tail === -1) {
        snap([10], "The tail is null, so the queue was empty.");
        s.head = v.newNode; ch = ["head"];
        snap([11], "The head points to the new node: it is the front of the queue.");
      } else {
        snap([10], "The tail is not null, so the queue already has items.");
        var oldTailVal = s.data[s.tail];
        s.ptr[s.tail] = v.newNode; ch = ["p" + s.tail];
        snap([13], q(oldTailVal) + " (the old back node) now points to the new node: it is linked in.");
      }
      s.tail = v.newNode; ch = ["tail"];
      snap([15], "The tail points to the new node: it is the back of the queue.");
      snap([16], "Return true.");
      v.newNode = null;
      snap([17], "Finished. Nothing was moved and no space is wasted.");
      return out;
    }
    snap([], "The main program calls dequeue() and prints what it returns.", { main: true });
    snap([1], "dequeue starts.");
    if (s.head === -1) {
      snap([2], "The head is null, so the queue is empty.");
      s.out.push("Queue is Empty");
      snap([3], "Print \"Queue is Empty\". This is an underflow.", { err: true });
      s.out.push("false");
      snap([4], "Return false. The main program prints it.");
      snap([15], "Finished.");
      return out;
    }
    snap([2], "The head is not null, so the queue is not empty.");
    var val = s.data[s.head];
    snap([6], "value = " + q(val) + ", the item at the front.");
    v.oldHead = s.head;
    snap([7], "Remember the old head node so its memory can be given back.");
    s.head = s.ptr[v.oldHead]; ch = ["head"];
    snap([8], s.head === -1 ? "The head follows the pointer: it is null, so the queue is now empty." : "The head moves to the next node: " + q(s.data[s.head]) + " is now at the front.");
    if (s.head === -1) {
      snap([9], "The head is null, so the queue is empty.");
      s.tail = -1; ch = ["tail"];
      snap([10], "Set the tail to null as well.");
    } else {
      snap([9], "The head is not null, so the tail stays where it is.");
    }
    s.ptr[v.oldHead] = s.free; ch = ["p" + v.oldHead];
    snap([12], "The old head node points to the old front of the free list.");
    s.free = v.oldHead; ch = ["free"];
    snap([13], "The free list pointer now points to it: its memory is free again.");
    s.out.push(String(val));
    snap([14], "Return " + q(val) + ". The main program prints it.");
    v.oldHead = null;
    snap([15], "Finished.");
    return out;
  }

  function nodeHtml(x, i, cls, first, last) {
    var tag = x.v.newNode === i ? "<span class=\"n-tag newn\">newNode</span>" : x.v.oldHead === i ? "<span class=\"n-tag prev\">oldHead</span>" : "";
    var mark = first && last ? "head, tail" : first ? "head" : last ? "tail" : "";
    return "<div class=\"ll-node " + cls + "\"><span class=\"n-i\">[" + i + "]</span>" + (mark ? "<span class=\"n-head\" aria-hidden=\"true\">" + mark + "</span>" : "") + tag +
      "<span class=\"n-d" + (x.ch.indexOf("d" + i) !== -1 ? " ch" : "") + "\">" + (x.data[i] === null ? "" : esc(x.data[i])) + "</span>" +
      "<span class=\"n-p" + (x.ch.indexOf("p" + i) !== -1 ? " ch" : "") + "\">" + (x.ptr[i] === -1 ? "null" : "<span class=\"dot\"></span>") + "</span></div>";
  }
  function render() {
    var x = steps[current];
    var inQ = chain(x.ptr, x.head), inFree = chain(x.ptr, x.free), loose = [], i;
    for (i = 0; i < SIZE; i++) { if (inQ.indexOf(i) === -1 && inFree.indexOf(i) === -1) { loose.push(i); } }
    var h = "<div class=\"lane main\"><div class=\"lane-row\">";
    inQ.forEach(function (n, k) { h += "<span class=\"pair\">" + (k ? "<span class=\"arrow\" aria-hidden=\"true\"></span>" : "") + nodeHtml(x, n, "in", k === 0, n === x.tail) + "</span>"; });
    if (!inQ.length) { h += "<span class=\"null-end\">head and tail are null: the queue is empty</span>"; }
    h += "</div></div>";
    if (loose.length) {
      h += "<div class=\"lane loose\"><div class=\"lane-lab\">Not linked in yet:</div><div class=\"lane-row\">";
      loose.forEach(function (n) { h += "<span class=\"pair\">" + nodeHtml(x, n, "loose", false, x.tail === n && inQ.indexOf(n) === -1) + "</span>"; });
      h += "</div></div>";
    }
    h += "<div class=\"free-strip" + (x.ch.indexOf("free") !== -1 ? " moved" : "") + "\"><span class=\"fs-lab\">Free list:</span>";
    inFree.forEach(function (n, k) { h += (k ? "<span class=\"fs-arrow\">&rarr;</span>" : "") + "<span class=\"fs-chip\">[" + n + "]</span>"; });
    h += (inFree.length ? "<span class=\"fs-arrow\">&rarr;</span>" : "") + "<span class=\"fs-null\">null</span></div>";
    els.lanes.innerHTML = h;
    els.lanes.setAttribute("aria-label", "The queue, front first: " + (inQ.length ? inQ.map(function (k) { return x.data[k]; }).join(", ") : "empty") + ".");
    var cls = function (k) { return inQ.indexOf(k) !== -1 ? "in" : inFree.indexOf(k) !== -1 ? "free" : ""; };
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
    els.head.textContent = x.head;
    els.tail.textContent = x.tail;
    els.free.textContent = x.free;
    els.items.textContent = inQ.length;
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
    var kind = op ? op.kind : "enqueue";
    els.code.innerHTML = "";
    CODE[kind].forEach(function (l) { els.code.appendChild(codeLine(l)); });
    els.main.innerHTML = "";
    els.main.appendChild(codeLine(!op ? "enqueue(value)" : op.kind === "enqueue" ? "enqueue(" + q(op.value) + ")" : "print(dequeue())"));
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
    if (!t) { return { err: "Type a value to enqueue." }; }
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
    els.error.textContent = ""; run({ kind: "enqueue", value: p.v });
  });
  $("d-op-dequeue").addEventListener("click", function () { els.error.textContent = ""; run({ kind: "dequeue" }); });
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
