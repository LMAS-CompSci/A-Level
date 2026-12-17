/*
  Linked list stored in two arrays (data and pointer) with a head pointer
  and a free list. Ordered (alphabetical). -1 is the null pointer.
  Each step is a full snapshot, so stepping back is exact.
*/
(function () {
  "use strict";

  var SIZE = 8;
  var CODE = {
    add: [
      "function addItem(item)",
      "    if freeListPointer == -1 then",
      "        print(\"List is full\")",
      "        return false",
      "    endif",
      "    newNode = freeListPointer",
      "    freeListPointer = pointer[newNode]",
      "    data[newNode] = item",
      "    previous = -1",
      "    current = headPointer",
      "    while current != -1 AND data[current] < item",
      "        previous = current",
      "        current = pointer[current]",
      "    endwhile",
      "    pointer[newNode] = current",
      "    if previous == -1 then",
      "        headPointer = newNode",
      "    else",
      "        pointer[previous] = newNode",
      "    endif",
      "    return true",
      "endfunction"
    ],
    remove: [
      "function removeItem(item)",
      "    previous = -1",
      "    current = headPointer",
      "    while current != -1 AND data[current] != item",
      "        previous = current",
      "        current = pointer[current]",
      "    endwhile",
      "    if current == -1 then",
      "        print(\"Item not found\")",
      "        return false",
      "    endif",
      "    if previous == -1 then",
      "        headPointer = pointer[current]",
      "    else",
      "        pointer[previous] = pointer[current]",
      "    endif",
      "    pointer[current] = freeListPointer",
      "    freeListPointer = current",
      "    return true",
      "endfunction"
    ],
    search: [
      "function searchList(item)",
      "    current = headPointer",
      "    while current != -1",
      "        if data[current] == item then",
      "            return current",
      "        endif",
      "        current = pointer[current]",
      "    endwhile",
      "    return -1",
      "endfunction"
    ],
    head: [
      "function addAtHead(item)",
      "    if freeListPointer == -1 then",
      "        print(\"List is full\")",
      "        return false",
      "    endif",
      "    newNode = freeListPointer",
      "    freeListPointer = pointer[newNode]",
      "    data[newNode] = item",
      "    pointer[newNode] = headPointer",
      "    headPointer = newNode",
      "    return true",
      "endfunction"
    ],
    output: [
      "procedure outputList()",
      "    current = headPointer",
      "    while current != -1",
      "        print(data[current])",
      "        current = pointer[current]",
      "    endwhile",
      "endprocedure"
    ]
  };
  var NOTE = {
    add: "Kept in <strong>alphabetical order</strong>. Take a node from the <strong>free list</strong>, then walk <code>previous</code> and <code>current</code> along to find its place.",
    remove: "Find the item, link the node before it past it, then put the removed node on the front of the <strong>free list</strong>.",
    head: "Not every linked list is kept in order. Here the new node simply goes at the <strong>head</strong>: it points to the old first node, and headPointer points to it.",
    search: "A linked list can only be searched by following the pointers from <code>headPointer</code>, one node at a time: a <strong>linear search</strong>.",
    output: "Follow the pointers from <code>headPointer</code> until the null pointer (&minus;1), printing each item. This is called <strong>traversing</strong> the list."
  };
  var SPEEDS = [1800, 1200, 800, 450, 200];

  function $(id) { return document.getElementById(id); }
  var els = {
    lanes: $("lanes"), arr: $("arr"), out: $("out"), status: $("status"), code: $("code"), main: $("main-code"), note: $("code-note"),
    head: $("stat-head"), free: $("stat-free"), cur: $("stat-cur"), prev: $("stat-prev"), step: $("stat-step"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    value: $("op-value"), error: $("op-error")
  };

  var state = null;          // { data, ptr, head, free, out } before the current operation
  var op = null;             // { kind, value }
  var steps = [], current = 0, timer = null;

  function q(v) { return typeof v === "number" ? String(v) : "\"" + v + "\""; }
  function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function less(a, b) { return typeof a === "number" && typeof b === "number" ? a < b : String(a) < String(b); }
  function copy(s) { return { data: s.data.slice(), ptr: s.ptr.slice(), head: s.head, free: s.free, out: s.out.slice() }; }

  // Follow pointers from a start index; stops on null or a repeat.
  function chain(ptr, start) {
    var seen = {}, list = [], i = start;
    while (i !== -1 && i !== undefined && !seen[i]) { seen[i] = true; list.push(i); i = ptr[i]; }
    return list;
  }

  /* Build a state: vals go into the given slots (or 0, 1, 2...), linked in sorted order. */
  function build(vals, slots, stale) {
    var s = { data: [], ptr: [], head: -1, free: -1, out: [] }, i;
    for (i = 0; i < SIZE; i++) { s.data.push(null); s.ptr.push(-1); }
    slots = slots || vals.map(function (_, k) { return k; });
    vals.forEach(function (v, k) { s.data[slots[k]] = v; });
    var order = slots.slice().sort(function (a, b) { var x = s.data[a], y = s.data[b]; return less(x, y) ? -1 : less(y, x) ? 1 : 0; });
    order.forEach(function (ix, k) { s.ptr[ix] = k + 1 < order.length ? order[k + 1] : -1; });
    s.head = order.length ? order[0] : -1;
    var freeSlots = [];
    for (i = 0; i < SIZE; i++) { if (slots.indexOf(i) === -1) { freeSlots.push(i); } }
    freeSlots.forEach(function (ix, k) { s.ptr[ix] = k + 1 < freeSlots.length ? freeSlots[k + 1] : -1; });
    s.free = freeSlots.length ? freeSlots[0] : -1;
    if (stale) { Object.keys(stale).forEach(function (k) { s.data[+k] = stale[k]; }); }
    return s;
  }

  /* ---------- Steps ---------- */

  function buildSteps(s0, o) {
    var s = copy(s0), out = [];
    var v = { current: null, previous: null, newNode: null };
    var ch = [];             // cells changed in this step: "d3", "p3", "head", "free"
    function snap(lines, msg, extra) {
      var x = copy(s);
      x.v = { current: v.current, previous: v.previous, newNode: v.newNode };
      x.lines = lines; x.msg = msg; x.ch = ch; x.main = false;
      if (extra) { Object.keys(extra).forEach(function (k) { x[k] = extra[k]; }); }
      out.push(x); ch = [];
    }
    if (!o) { snap([], "Type an item and press add, remove or search, or press output list."); return out; }
    var item = o.value;

    if (o.kind === "output") {
      snap([], "The main program calls outputList().", { main: true });
      snap([1], "outputList starts.");
      v.current = s.head;
      snap([2], s.head === -1 ? "Start at the head. The list is empty." : "Start at the head: the first node.");
      var guard = 0;
      while (true) {
        if (v.current === -1 || guard++ > SIZE + 1) { snap([3], "The null pointer: the end of the list, so the loop stops."); break; }
        snap([3], "Not the end of the list yet, so go round the loop.");
        s.out.push(String(s.data[v.current]));
        snap([4], "Print " + q(s.data[v.current]) + ".");
        var nx = s.ptr[v.current];
        snap([5], nx === -1 ? "Follow the pointer: it is null, so this was the last node." : "Follow the pointer to the next node.", { hop: true });
        v.current = nx;
        out[out.length - 1].v.current = nx;
      }
      snap([7], "Finished. The items came out in pointer order, not index order.");
      return out;
    }

    if (o.kind === "search") {
      snap([], "The main program calls searchList(" + q(item) + ") and prints what it returns.", { main: true });
      snap([1], "searchList starts. item = " + q(item) + ".");
      v.current = s.head;
      snap([2], "Start at the head: the first node.");
      var checks = 0, g2 = 0;
      while (true) {
        if (v.current === -1 || g2++ > SIZE + 1) {
          snap([3], "The end of the list: every node has been checked.");
          s.out.push("-1");
          snap([9], "Return -1: " + q(item) + " is not in the list. It took " + checks + (checks === 1 ? " comparison." : " comparisons."));
          break;
        }
        snap([3], "Not the end of the list yet, so go round the loop.");
        checks++;
        var hit = s.data[v.current] === item;
        snap([4], "Is " + q(s.data[v.current]) + " the item we want? " + (hit ? "Yes." : "No."));
        if (hit) {
          s.out.push(String(v.current));
          snap([5], "Found it. Return its index. It took " + checks + (checks === 1 ? " comparison." : " comparisons."));
          break;
        }
        var n2 = s.ptr[v.current];
        snap([7], "Follow the pointer to the next node.", { hop: true });
        v.current = n2; out[out.length - 1].v.current = n2;
      }
      v.current = null;
      snap([10], "Finished. A search must follow the pointers one node at a time.");
      return out;
    }

    if (o.kind === "head") {
      snap([], "The main program calls addAtHead(" + q(item) + ").", { main: true });
      snap([1], "addAtHead starts. item = " + q(item) + ".");
      if (s.free === -1) {
        snap([2], "The free list is empty: there is no free node.");
        s.out.push("List is full");
        snap([3], "Print \"List is full\".", { err: true });
        snap([4], "Return false. Nothing has changed.");
        snap([12], "Finished.");
        return out;
      }
      snap([2], "The free list is not empty, so there is a free node.");
      v.newNode = s.free;
      snap([6], "Take the first node from the free list.");
      s.free = s.ptr[v.newNode]; ch = ["free"];
      snap([7], "The free list now starts at the next free node.");
      s.data[v.newNode] = item; ch = ["d" + v.newNode];
      snap([8], "Store " + q(item) + " in the new node.");
      s.ptr[v.newNode] = s.head; ch = ["p" + v.newNode];
      snap([9], "The new node points to the old first node" + (s.head === -1 ? " (null: the list was empty)." : "."));
      s.head = v.newNode; ch = ["head"];
      snap([10], "The head now points to the new node, so it is first. No other node changed.");
      snap([11], "Return true.");
      v.newNode = null;
      snap([12], "Finished. Adding at the head never needs a search, so it is O(1).");
      return out;
    }

    if (o.kind === "add") {
      snap([], "The main program calls addItem(" + q(item) + ").", { main: true });
      snap([1], "addItem starts. item = " + q(item) + ".");
      var full = s.free === -1;
      snap([2], "Is the free list empty? " + (full ? "Yes: there is no space for a new node." : "No."));
      if (full) {
        s.out.push("List is full");
        snap([3], "Print \"List is full\". Every node in the array is in use.", { err: true });
        snap([4], "Return false. Nothing has changed.");
        snap([22], "Finished.");
        return out;
      }
      v.newNode = s.free;
      snap([6], "Take the first node from the free list.");
      s.free = s.ptr[v.newNode]; ch = ["free"];
      snap([7], "The free list now starts at the next free node" + (s.free === -1 ? " (there are none left)." : "."));
      s.data[v.newNode] = item; ch = ["d" + v.newNode];
      snap([8], "Store " + q(item) + " in the new node. It is not linked into the list yet.");
      v.previous = -1;
      snap([9], "previous starts as null: there is no node before the start of the list.");
      v.current = s.head;
      snap([10], "current starts at the head: the first node.");
      var g3 = 0;
      while (true) {
        var stop = v.current === -1 || g3++ > SIZE + 1;
        if (stop) { snap([11], "The end of the list, so the loop stops. The new node goes at the end."); break; }
        var lt = less(s.data[v.current], item);
        snap([11], q(s.data[v.current]) + (lt ? " comes before " : " does not come before ") + q(item) + (lt ? ", so keep going." : ", so stop: the new node goes before it."));
        if (!lt) { break; }
        v.previous = v.current;
        snap([12], "previous moves up to this node.");
        var n3 = s.ptr[v.current];
        v.current = n3;
        snap([13], "current follows the pointer to the next node.", { hop: true });
      }
      s.ptr[v.newNode] = v.current; ch = ["p" + v.newNode];
      snap([15], "The new node points to " + (v.current === -1 ? "null: it will be the last node." : q(s.data[v.current]) + ", the node that should come after it."));
      if (v.previous === -1) {
        snap([16], "previous is null, so the new node goes at the start of the list.");
        s.head = v.newNode; ch = ["head"];
        snap([17], "The head now points to the new node, so it is first.");
      } else {
        snap([16], "previous is a node, so the new node goes after " + q(s.data[v.previous]) + ".");
        s.ptr[v.previous] = v.newNode; ch = ["p" + v.previous];
        snap([19], q(s.data[v.previous]) + " now points to the new node: it is linked in.");
      }
      snap([21], "Return true.");
      v.current = null; v.previous = null; v.newNode = null;
      snap([22], "Finished. Nothing was moved in the array: only pointers changed.");
      return out;
    }

    // remove
    snap([], "The main program calls removeItem(" + q(item) + ").", { main: true });
    snap([1], "removeItem starts. item = " + q(item) + ".");
    v.previous = -1;
    snap([2], "previous starts as null.");
    v.current = s.head;
    snap([3], "current starts at the head: the first node.");
    var g4 = 0;
    while (true) {
      if (v.current === -1 || g4++ > SIZE + 1) { snap([4], "The end of the list, so the loop stops."); break; }
      var found = s.data[v.current] === item;
      snap([4], q(s.data[v.current]) + (found ? " is the item, so the loop stops." : " is not the item, so keep going."));
      if (found) { break; }
      v.previous = v.current;
      snap([5], "previous moves up to this node.");
      var n4 = s.ptr[v.current];
      v.current = n4;
      snap([6], "current follows the pointer to the next node.", { hop: true });
    }
    if (v.current === -1) {
      snap([8], "current reached the end, so the item was not found.");
      s.out.push("Item not found");
      snap([9], "Print \"Item not found\".", { err: true });
      snap([10], "Return false. Nothing has changed.");
      v.current = null; v.previous = null;
      snap([20], "Finished.");
      return out;
    }
    snap([8], "current is on the item, so it was found.");
    if (v.previous === -1) {
      snap([12], "previous is null, so the item is the first node.");
      s.head = s.ptr[v.current]; ch = ["head"];
      snap([13], "The head now points to the next node, so the list skips " + q(item) + ".");
    } else {
      snap([12], "previous is on " + q(s.data[v.previous]) + ", the node before it.");
      s.ptr[v.previous] = s.ptr[v.current]; ch = ["p" + v.previous];
      snap([15], q(s.data[v.previous]) + " now points past " + q(item) + ", so the list skips it.");
    }
    s.ptr[v.current] = s.free; ch = ["p" + v.current];
    snap([17], "The removed node points to the old front of the free list.");
    s.free = v.current; ch = ["free"];
    snap([18], "The free list pointer now points to the removed node, ready for it to be reused.");
    snap([19], "Return true.");
    var gone = v.current;
    v.current = null; v.previous = null;
    snap([20], "Finished. " + q(item) + " is still in the data array, but no pointer from the head reaches it, so it is not in the list.");
    return out;
  }

  /* ---------- Drawing ---------- */

  function ptrCell(p, link) { return p === -1 ? "null" : link ? "<span class=\"dot\" aria-label=\"points to " + p + "\"></span>" : "<span class=\"dot\"></span><small>" + p + "</small>"; }
  function nodeHtml(x, i, cls, link, first) {
    var tags = "";
    if (x.v.newNode === i) { tags = "<span class=\"n-tag newn\">newNode</span>"; }
    if (x.v.previous === i) { tags = "<span class=\"n-tag prev\">previous</span>"; }
    if (x.v.current === i) { tags = "<span class=\"n-tag\">current</span>"; }
    var d = x.data[i] === null ? "" : esc(x.data[i]);
    return "<div class=\"ll-node " + cls + (x.v.current === i ? " cur" : "") + "\"><span class=\"n-i\">[" + i + "]</span>" + (first ? "<span class=\"n-head\" aria-hidden=\"true\">head</span>" : "") + tags +
      "<span class=\"n-d" + (x.ch.indexOf("d" + i) !== -1 ? " ch" : "") + "\">" + d + "</span>" +
      "<span class=\"n-p" + (x.ch.indexOf("p" + i) !== -1 ? " ch" : "") + "\">" + ptrCell(x.ptr[i], link) + "</span></div>";
  }
  function laneHtml(x, kind, label, list) {
    var cls = kind === "list" ? "in" : "loose";
    var h = "<div class=\"lane " + (kind === "list" ? "main" : kind) + "\">" + (label ? "<div class=\"lane-lab\">" + label + "</div>" : "") + "<div class=\"lane-row\">";
    list.forEach(function (i, k) {
      h += "<span class=\"pair\">" + (k > 0 ? "<span class=\"arrow\" aria-hidden=\"true\"></span>" : "");
      h += nodeHtml(x, i, cls, k + 1 < list.length && x.ptr[i] === list[k + 1], kind === "list" && k === 0) + "</span>";
    });
    if (kind === "list" && !list.length) { h += "<span class=\"null-end\">head is null: the list is empty</span>"; }
    return h + "</div></div>";
  }
  // The free list as a slim strip of indexes
  function freeStrip(x, list) {
    var h = "<div class=\"free-strip" + (x.ch.indexOf("free") !== -1 ? " moved" : "") + "\"><span class=\"fs-lab\">Free list:</span>";
    list.forEach(function (i, k) { h += (k ? "<span class=\"fs-arrow\">&rarr;</span>" : "") + "<span class=\"fs-chip\">[" + i + "]</span>"; });
    return h + (list.length ? "<span class=\"fs-arrow\">&rarr;</span>" : "") + "<span class=\"fs-null\">null</span></div>";
  }
  function render() {
    var x = steps[current];
    var inList = chain(x.ptr, x.head), inFree = chain(x.ptr, x.free), loose = [];
    for (var i = 0; i < SIZE; i++) { if (inList.indexOf(i) === -1 && inFree.indexOf(i) === -1) { loose.push(i); } }
    var h = laneHtml(x, "list", "", inList);
    if (loose.length) { h += laneHtml(x, "loose", "Not linked in yet:", loose); }
    h += freeStrip(x, inFree);
    els.lanes.innerHTML = h;
    // keep the node being looked at in view when the list is wider than the panel
    var row = els.lanes.querySelector(".lane.main .lane-row");
    if (row && row.scrollWidth > row.clientWidth) {
      var focus = row.querySelector(".ll-node.cur") || row.querySelector(".ch") || row.querySelector(".n-tag");
      var pair = focus ? focus.closest(".pair") : null;
      row.scrollLeft = pair ? Math.max(0, pair.offsetLeft - row.clientWidth / 2 + pair.offsetWidth / 2) : 0;
    }
    els.lanes.setAttribute("aria-label", "The list in pointer order: " + (inList.length ? inList.map(function (k) { return x.data[k]; }).join(", ") : "empty") + ". headPointer = " + x.head + ", freeListPointer = " + x.free + ".");

    // the array view
    var cls = function (k) { return inList.indexOf(k) !== -1 ? "in" : inFree.indexOf(k) !== -1 ? "free" : ""; };
    var t = "<thead><tr><th scope=\"row\">index</th>";
    for (i = 0; i < SIZE; i++) { t += "<th scope=\"col\">" + i + "</th>"; }
    t += "</tr></thead><tbody><tr><th scope=\"row\">data</th>";
    for (i = 0; i < SIZE; i++) { t += "<td class=\"" + cls(i) + " d" + (x.v.current === i ? " cur" : "") + (x.ch.indexOf("d" + i) !== -1 ? " ch" : "") + "\">" + (x.data[i] === null ? "" : esc(x.data[i])) + "</td>"; }
    t += "</tr><tr><th scope=\"row\">pointer</th>";
    for (i = 0; i < SIZE; i++) { t += "<td class=\"" + cls(i) + (x.ch.indexOf("p" + i) !== -1 ? " ch" : "") + "\">" + x.ptr[i] + "</td>"; }
    t += "</tr><tr class=\"tags\"><td class=\"blank\"></td>";
    for (i = 0; i < SIZE; i++) {
      t += "<td>" + (x.v.newNode === i ? "<span class=\"newn\">newNode</span>" : "") + (x.v.previous === i ? "<span class=\"prev\">previous</span>" : "") + (x.v.current === i ? "<span>current</span>" : "") + "</td>";
    }
    els.arr.innerHTML = t + "</tr></tbody>";

    els.out.innerHTML = x.out.slice(-8).map(function (s, k, a) {
      return "<li" + (k === a.length - 1 && current > 0 && steps[current - 1].out.length < x.out.length ? " class=\"new\"" : "") + ">" + esc(s) + "</li>";
    }).join("") || "<li class=\"none\">Nothing yet</li>";
    Array.prototype.forEach.call(els.code.children, function (li, idx) { li.classList.toggle("active", x.lines.indexOf(idx + 1) !== -1); });
    if (els.main.firstChild) { els.main.firstChild.classList.toggle("active", x.main); }
    els.status.textContent = x.msg;
    els.status.classList.toggle("err", !!x.err);
    els.head.textContent = x.head;
    els.free.textContent = x.free;
    els.cur.textContent = x.v.current === null ? "-" : x.v.current;
    els.prev.textContent = x.v.previous === null ? "-" : x.v.previous;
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
      var w = document.createElement("span"); w.className = "word"; w.textContent = part; li.appendChild(w);
    });
    if (line === "") { li.innerHTML = "&nbsp;"; }
    var indent = line.length - line.replace(/^ +/, "").length;
    li.style.paddingLeft = "calc(2.3em + " + (indent + 4) + "ch)";
    li.style.textIndent = "calc(-2.3em - " + (indent + 4) + "ch)";
    return li;
  }
  var notation = "arr";
  function fmt(l) {
    if (notation === "arr") { return l; }
    return l.replace(/\bdata\[([^\]]+)\]/g, "linkedList[$1].data").replace(/\bpointer\[([^\]]+)\]/g, "linkedList[$1].pointer");
  }
  function showCode() {
    var kind = op ? op.kind : "add";
    els.code.innerHTML = "";
    CODE[kind].forEach(function (l) { els.code.appendChild(codeLine(fmt(l))); });
    els.main.innerHTML = "";
    var call = !op ? "addItem(item)" : op.kind === "add" ? "addItem(" + q(op.value) + ")" : op.kind === "head" ? "addAtHead(" + q(op.value) + ")" : op.kind === "remove" ? "removeItem(" + q(op.value) + ")" :
      op.kind === "search" ? "print(searchList(" + q(op.value) + "))" : "outputList()";
    els.main.appendChild(codeLine(call));
    els.note.innerHTML = NOTE[kind];
  }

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
    timer = setTimeout(tick, 250);
  }
  function togglePlay() { if (timer) { stop(); } else { play(); } }
  function stepForward() { stop(); if (current < steps.length - 1) { current++; render(); } stop(); }
  function stepBack() { stop(); if (current > 0) { current--; render(); } stop(); }
  function reset() { stop(); current = 0; render(); stop(); }

  // A new operation starts from the result of the last one (even if it was not watched to the end).
  // Reserve each box's tallest height for the whole run (lock-heights.js)
  function lockRun() {
    if (!window.lockHeights) { return; }
    var keep = current;
    window.lockHeights(steps.length, function (k) { current = k; render(); }, function () { current = keep; render(); }, "play");
  }
  function run(o) {
    stop();
    if (steps.length) { state = copy(steps[steps.length - 1]); }
    op = o;
    showCode();
    steps = buildSteps(state, op);
    current = 0; render(); lockRun(); stop();
    if (o) { play(); }
  }
  function start(s) { stop(); steps = []; op = null; state = s; run(null); }
  function parseValue(t) {
    t = t.trim();
    if (!t) { return { err: "Type an item first." }; }
    if (/^-?\d+$/.test(t)) { var n = parseInt(t, 10); if (Math.abs(n) > 99999) { return { err: "Use a smaller number." }; } return { v: n }; }
    if (t.length > 8 || !/^[A-Za-z]+$/.test(t)) { return { err: "Use one word of 8 letters or fewer." }; }
    return { v: t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() };
  }
  function mixed(v) {
    var l = steps[steps.length - 1], inList = chain(l.ptr, l.head);
    return inList.some(function (i) { return typeof l.data[i] !== typeof v; });
  }

  var PRESETS = {
    fruit: function () { return build(["Fig", "Apple", "Mango", "Kiwi", "Pear"], [0, 1, 2, 3, 4], { 5: "Grape" }); },
    empty: function () { return build([], []); },
    full: function () { return build(["Lime", "Apple", "Plum", "Date", "Kiwi", "Fig", "Pear", "Cherry"]); }
  };

  /* ---------- Exported for the dynamic stack tab and tests ---------- */
  window.LL = { build: build, buildSteps: buildSteps, chain: chain };

  /* ---------- Worksheets ---------- */

  function norm(t) { return String(t).trim().toLowerCase().replace(/["']/g, ""); }
  function normList(t) { return String(t).toLowerCase().replace(/["']/g, "").split(/\s*,\s*|\s+/).filter(Boolean).join(","); }
  function isNull(t) { var n = norm(t); return n === "-1" || n === "null"; }
  function mark(inp, ok) { inp.classList.toggle("right", ok); inp.classList.toggle("wrong", !ok); return ok ? 1 : 0; }

  // 1. Follow the pointers
  function followSetup() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-follow]"), function (box) {
      var n = box.getAttribute("data-follow").split(",").length, h = "";
      for (var k = 0; k < n; k++) {
        h += (k ? "<span class=\"arrow\" aria-hidden=\"true\"></span>" : "") + "<div class=\"ll-node\">" + (k ? "" : "<span class=\"n-head\" aria-hidden=\"true\">head</span>") + "<span class=\"n-d\"><input type=\"text\" autocomplete=\"off\" aria-label=\"Node " + (k + 1) + " data\"></span><span class=\"n-p\">" + (k < n - 1 ? "<span class=\"dot\"></span>" : "null") + "</span></div>";
      }
      box.querySelector(".draw-row").innerHTML = h;
    });
  }
  function followCheck() {
    var right = 0, boxes = document.querySelectorAll("[data-follow]");
    Array.prototype.forEach.call(boxes, function (box) {
      var want = box.getAttribute("data-follow").split(/\s*,\s*/), allOk = true, any = false;
      Array.prototype.forEach.call(box.querySelectorAll("input"), function (inp, k) {
        if (inp.value.trim()) { any = true; }
        var ok = norm(inp.value) === want[k].toLowerCase(); mark(inp, ok); if (!ok) { allOk = false; }
      });
      if (allOk) { right++; }
      box.querySelector(".fb").textContent = allOk ? "Correct." : any ? box.getAttribute("data-hint") : "";
    });
    $("follow-result").textContent = right + " out of " + boxes.length + " lists correct.";
  }
  function d2tCheck() {
    var right = 0, ins = document.querySelectorAll("#d2t input, #d2t-head");
    Array.prototype.forEach.call(ins, function (inp) {
      var a = inp.getAttribute("data-a");
      right += mark(inp, a === "-1" ? isNull(inp.value) : norm(inp.value) === a);
    });
    $("d2t-result").textContent = right + " out of " + ins.length + " correct.";
  }

  // 2. Set the pointers (alphabetical)
  var SETP = { data: ["Leeds", "Bristol", "York", "Derby", "Hull"] };
  (function () {
    var s = build(SETP.data, [0, 1, 2, 3, 4]);
    SETP.head = s.head; SETP.ptr = s.ptr.slice(0, 5);
  })();
  function setpCheck() {
    var right = 0, total = 6;
    right += mark($("setp-head"), norm($("setp-head").value) === String(SETP.head));
    Array.prototype.forEach.call(document.querySelectorAll("#setp input[data-i]"), function (inp) {
      var want = SETP.ptr[+inp.getAttribute("data-i")];
      right += mark(inp, want === -1 ? isNull(inp.value) : norm(inp.value) === String(want));
    });
    $("setp-result").textContent = right + " out of " + total + " correct.";
  }

  // 3. Trace an add and a remove
  var TR = { size: 5, data: ["Cat", "Ant", "Dog", null, null], ptr: [2, 0, -1, 4, -1], head: 1, free: 3, ops: [["add", "Bee"], ["remove", "Cat"]] };
  function traceAnswers() {
    var s = { data: TR.data.slice(), ptr: TR.ptr.slice(), head: TR.head, free: TR.free, out: [] }, res = [];
    var save = SIZE; SIZE = TR.size;
    TR.ops.forEach(function (o) {
      var st = buildSteps(s, { kind: o[0], value: o[1] }), l = st[st.length - 1];
      s = copy(l); res.push(copy(l));
    });
    SIZE = save;
    return res;
  }
  function traceSetup() {
    var box = $("tr-snaps"), h = "";
    function table(id, s, given) {
      var t = "<table class=\"ll-table\"><colgroup><col class=\"c-i\"><col class=\"c-d\"><col class=\"c-p\"></colgroup><thead><tr><th scope=\"col\">Index</th><th scope=\"col\">data</th><th scope=\"col\">pointer</th></tr></thead><tbody>";
      for (var i = 0; i < TR.size; i++) {
        t += "<tr><th scope=\"row\">" + i + "</th>" + (given ?
          "<td>" + (s.data[i] === null ? "" : s.data[i]) + "</td><td>" + s.ptr[i] + "</td>" :
          "<td><input type=\"text\" data-t=\"" + id + "\" data-f=\"d\" data-i=\"" + i + "\" aria-label=\"data index " + i + "\" autocomplete=\"off\"></td><td><input type=\"text\" data-t=\"" + id + "\" data-f=\"p\" data-i=\"" + i + "\" aria-label=\"pointer index " + i + "\" autocomplete=\"off\"></td>") + "</tr>";
      }
      t += "</tbody></table>";
      t += given ? "<p class=\"vars-row\">headPointer = " + s.head + " &nbsp; freeListPointer = " + s.free + "</p>" :
        "<p class=\"vars-row\"><label>headPointer <input class=\"ptr-in\" data-t=\"" + id + "\" data-f=\"head\" autocomplete=\"off\"></label><label>freeListPointer <input class=\"ptr-in\" data-t=\"" + id + "\" data-f=\"free\" autocomplete=\"off\"></label></p>";
      return t;
    }
    h += "<div class=\"snap-box given\"><h3>At the start</h3>" + table("s", TR, true) + "</div>";
    TR.ops.forEach(function (o, k) {
      h += "<div class=\"snap-box\"><h3>After " + (o[0] === "add" ? "addItem" : "removeItem") + "(\"" + o[1] + "\")</h3>" + table(k, null, false) + "</div>";
    });
    box.innerHTML = h;
  }
  function traceCheck() {
    var ans = traceAnswers(), right = 0, total = 0;
    Array.prototype.forEach.call(document.querySelectorAll("#tr-snaps input"), function (inp) {
      var a = ans[+inp.getAttribute("data-t")], f = inp.getAttribute("data-f"), i = +inp.getAttribute("data-i"), ok;
      var val = norm(inp.value);
      if (f === "head") { ok = val === String(a.head); }
      else if (f === "free") { ok = a.free === -1 ? isNull(val) : val === String(a.free); }
      else if (f === "p") { ok = a.ptr[i] === -1 ? isNull(val) : val === String(a.ptr[i]); }
      else {
        var want = a.data[i] === null ? "" : a.data[i].toLowerCase();
        // a removed item may be left in place or rubbed out: both describe the same list
        var stale = want && a.data[i] !== null && TR.data.indexOf(a.data[i]) !== -1 && chain(a.ptr, a.head).indexOf(i) === -1;
        ok = val === want || (stale && val === "");
      }
      total++; right += mark(inp, ok);
    });
    $("tr-result").textContent = right + " out of " + total + " correct.";
  }
  function traceShow() {
    var ans = traceAnswers();
    Array.prototype.forEach.call(document.querySelectorAll("#tr-snaps input"), function (inp) {
      var a = ans[+inp.getAttribute("data-t")], f = inp.getAttribute("data-f"), i = +inp.getAttribute("data-i");
      inp.value = f === "head" ? a.head : f === "free" ? a.free : f === "p" ? a.ptr[i] : (a.data[i] === null ? "" : a.data[i]);
    });
    traceCheck();
  }

  function tickCheck(tableId, resultId) {
    var rows = document.querySelectorAll("#" + tableId + " tbody tr"), right = 0;
    Array.prototype.forEach.call(rows, function (tr) {
      var pick = tr.querySelector("input:checked");
      var ok = pick && pick.value === tr.getAttribute("data-answer");
      tr.classList.toggle("right", !!ok); tr.classList.toggle("wrong", !!pick && !ok);
      if (ok) { right++; }
    });
    $(resultId).textContent = right + " out of " + rows.length + " correct.";
  }
  function clearIn(sel) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (i) {
      if (i.type === "radio") { i.checked = false; } else { i.value = ""; }
      i.classList.remove("right", "wrong");
    });
  }

  /* ---------- Wiring ---------- */

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.speed.addEventListener("input", function () { els.speed.setAttribute("aria-valuetext", ["Very slow", "Slow", "Medium", "Fast", "Very fast"][els.speed.value - 1]); });
  function opClick(kind) {
    if (kind === "output") { els.error.textContent = ""; run({ kind: "output" }); return; }
    var p = parseValue(els.value.value);
    if (p.err) { els.error.textContent = p.err; return; }
    if (kind === "add" && mixed(p.v)) { els.error.textContent = "Keep to all words or all numbers, so the order makes sense."; return; }
    els.error.textContent = "";
    run({ kind: kind, value: p.v });
  }
  $("op-form").addEventListener("submit", function (e) { e.preventDefault(); opClick("add"); });
  $("op-remove").addEventListener("click", function () { opClick("remove"); });
  $("op-search").addEventListener("click", function () { opClick("search"); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-view]"), function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-view");
      document.body.setAttribute("data-ll-view", v);
      Array.prototype.forEach.call(document.querySelectorAll("[data-view]"), function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
    });
  });
  $("op-head").addEventListener("click", function () { opClick("head"); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-notation]"), function (b) {
    b.addEventListener("click", function () {
      notation = b.getAttribute("data-notation");
      Array.prototype.forEach.call(document.querySelectorAll("[data-notation]"), function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      showCode(); render();
    });
  });
  $("op-output").addEventListener("click", function () { opClick("output"); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-preset]"), function (b) {
    b.addEventListener("click", function () { start(PRESETS[b.getAttribute("data-preset")]()); });
  });
  $("follow-check").addEventListener("click", followCheck);
  $("follow-clear").addEventListener("click", function () { clearIn("[data-follow] input"); Array.prototype.forEach.call(document.querySelectorAll("[data-follow] .fb"), function (f) { f.textContent = ""; }); $("follow-result").textContent = ""; });
  $("setp-check").addEventListener("click", setpCheck);
  $("setp-clear").addEventListener("click", function () { clearIn("#setp input, #setp-head"); $("setp-result").textContent = ""; });
  $("setp-show").addEventListener("click", function () {
    $("setp-head").value = SETP.head;
    Array.prototype.forEach.call(document.querySelectorAll("#setp input[data-i]"), function (inp) { inp.value = SETP.ptr[+inp.getAttribute("data-i")]; });
    setpCheck();
  });
  $("tr-check").addEventListener("click", traceCheck);
  $("tr-clear").addEventListener("click", function () { clearIn("#tr-snaps input"); $("tr-result").textContent = ""; });
  $("tr-show").addEventListener("click", traceShow);
  $("tr-load").addEventListener("click", function () {
    var s = build(["Cat", "Ant", "Dog"], [0, 1, 2]);
    start(s);
    $("anim-area").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("ch-check").addEventListener("click", function () { tickCheck("ch", "ch-result"); });
  $("ch-clear").addEventListener("click", function () {
    clearIn("#ch input");
    Array.prototype.forEach.call(document.querySelectorAll("#ch tbody tr"), function (tr) { tr.classList.remove("right", "wrong"); });
    $("ch-result").textContent = "";
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-gaps]"), function (box) {
    box.querySelector(".gap-check").addEventListener("click", function () {
      var gaps = box.querySelectorAll(".gap"), right = 0;
      Array.prototype.forEach.call(gaps, function (g) {
        var got = g.value.replace(/\s+/g, "").toLowerCase();
        var ok = g.getAttribute("data-ans").split("|").some(function (a) { return a.replace(/\s+/g, "").toLowerCase() === got; });
        g.classList.toggle("right", ok); g.classList.toggle("wrong", !ok);
        if (ok) { right++; }
      });
      box.querySelector(".gap-result").textContent = right + " out of " + gaps.length + " gaps correct.";
    });
  });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  $("d2t-check").addEventListener("click", d2tCheck);
  $("d2t-clear").addEventListener("click", function () { clearIn("#d2t input, #d2t-head"); $("d2t-result").textContent = ""; });
  followSetup();
  traceSetup();
  start(PRESETS.fruit());

  // Diagram style: simple boxes (default) or data | pointer boxes
  Array.prototype.forEach.call(document.querySelectorAll("[data-boxes]"), function (b) {
    b.addEventListener("click", function () {
      var split = b.getAttribute("data-boxes") === "split";
      document.body.classList.toggle("split-boxes", split);
      Array.prototype.forEach.call(document.querySelectorAll("[data-boxes]"), function (o) { o.setAttribute("aria-pressed", (o.getAttribute("data-boxes") === "split") === split ? "true" : "false"); });
    });
  });

  // Tables to fill in: data-a holds the answer ("|" between alternatives, "null" = -1 or NULL, "~" = may be left blank)
  function fillOk(inp) {
    var got = norm(inp.value);
    return inp.getAttribute("data-a").split("|").some(function (a) {
      if (a === "~") { return got === ""; }
      if (a === "null") { return isNull(got); }
      return got === a.toLowerCase();
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-fill]"), function (box) {
    var ins = box.querySelectorAll("input[data-a]");
    Array.prototype.forEach.call(ins, function (i) { i.setAttribute("autocomplete", "off"); i.type = "text"; });
    box.querySelector(".fill-check").addEventListener("click", function () {
      var right = 0;
      Array.prototype.forEach.call(ins, function (i) { right += mark(i, fillOk(i)); });
      box.querySelector(".fill-result").textContent = right + " out of " + ins.length + " correct.";
    });
    box.querySelector(".fill-show").addEventListener("click", function () {
      Array.prototype.forEach.call(ins, function (i) {
        var a = i.getAttribute("data-a").split("|")[0];
        i.value = a === "~" ? "" : a === "null" ? "-1" : a.charAt(0).toUpperCase() + a.slice(1);
      });
      box.querySelector(".fill-check").click();
    });
  });
})();
