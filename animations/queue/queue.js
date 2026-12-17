/*
  Linear queue in a static array.
  Version "free": Andy's flashcard code (head = first item, tail = next free space, both start at 0).
  Version "item": tail points to the last item (starts at -1).
  Each step is a full snapshot, so stepping back is exact.
*/
(function () {
  "use strict";

  var CODE = {
    free: {
      enqueue: [
        "function enqueue(value)",
        "",
        "    if tail == max then",
        "        print(\"Queue is full\")",
        "        return false",
        "    else",
        "        queue[tail] = value",
        "        tail = tail + 1",
        "        return true",
        "    endif",
        "",
        "endfunction"
      ],
      dequeue: [
        "function dequeue()",
        "",
        "    if head == tail then",
        "        print(\"Queue is Empty\")",
        "        return false",
        "    else",
        "        value = queue[head]",
        "        head = head + 1",
        "        return value",
        "    endif",
        "",
        "endfunction"
      ],
      peek: [
        "function peek()",
        "",
        "    if head == tail then",
        "        print(\"Queue is Empty\")",
        "        return false",
        "    else",
        "        return queue[head]",
        "    endif",
        "",
        "endfunction"
      ]
    },
    item: {
      enqueue: [
        "function enqueue(value)",
        "",
        "    if tail == max - 1 then",
        "        print(\"Queue is full\")",
        "        return false",
        "    else",
        "        tail = tail + 1",
        "        queue[tail] = value",
        "        return true",
        "    endif",
        "",
        "endfunction"
      ],
      dequeue: [
        "function dequeue()",
        "",
        "    if head > tail then",
        "        print(\"Queue is Empty\")",
        "        return false",
        "    else",
        "        value = queue[head]",
        "        head = head + 1",
        "        return value",
        "    endif",
        "",
        "endfunction"
      ],
      peek: [
        "function peek()",
        "",
        "    if head > tail then",
        "        print(\"Queue is Empty\")",
        "        return false",
        "    else",
        "        return queue[head]",
        "    endif",
        "",
        "endfunction"
      ]
    }
  };
  var NOTE = {
    free: "<code>head</code> points to the <strong>first item</strong>. <code>tail</code> points to the <strong>next free space</strong>. Both start at 0, so <code>head == tail</code> means empty.",
    item: "<code>tail</code> starts at &minus;1 and points to the <strong>last item</strong>. Compare lines 3, 7 and 8 with the other version."
  };
  var SPEEDS = [1800, 1200, 800, 450, 200];

  function $(id) { return document.getElementById(id); }
  var els = {
    q: $("qarr"), note: $("q-note"), out: $("out"), status: $("status"), code: $("code"), main: $("main-code"), cnote: $("code-note"),
    head: $("stat-head"), tail: $("stat-tail"), items: $("stat-items"), max: $("stat-max"), step: $("stat-step"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    value: $("op-value"), error: $("op-error")
  };

  var version = "free";
  var state = null, op = null, steps = [], current = 0, timer = null;

  function count(s) { return version === "free" ? s.tail - s.head : s.tail - s.head + 1; }
  function lastFree(s) { return version === "free" ? s.tail : s.tail + 1; }   // index after the last item
  function q(v) { return typeof v === "number" ? String(v) : "\"" + v + "\""; }
  function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function copy(s) { return { arr: s.arr.slice(), head: s.head, tail: s.tail, max: s.max, out: s.out.slice() }; }

  // vals = items in the queue; gone = items already dequeued (left in the array)
  function fresh(vals, max, gone) {
    gone = gone || [];
    var arr = [], all = gone.concat(vals);
    for (var i = 0; i < max; i++) { arr.push(i < all.length ? all[i] : null); }
    var end = all.length;
    return { arr: arr, head: gone.length, tail: version === "free" ? end : end - 1, max: max, out: [] };
  }

  /* ---------- Steps ---------- */

  function buildSteps(s0, o) {
    var s = copy(s0), out = [], hl = -1, changed = -1, moved = "";
    var free = version === "free";
    function snap(lines, msg, extra) {
      var x = copy(s); x.lines = lines; x.msg = msg; x.hl = hl; x.changed = changed; x.moved = moved; x.main = false;
      if (extra) { Object.keys(extra).forEach(function (k) { x[k] = extra[k]; }); }
      out.push(x); changed = -1; moved = "";
    }
    if (!o) { snap([], "Type a value and press enqueue, or press dequeue or peek."); return out; }
    if (o.kind === "enqueue") {
      var v = o.value;
      snap([], "The main program calls enqueue(" + q(v) + ").", { main: true });
      snap([1], "enqueue starts.");
      var full = free ? s.tail === s.max : s.tail === s.max - 1;
      snap([3], "Is the queue full? " + (full ? "Yes: the tail has reached the end of the array." : "No: there is space after the last item."));
      if (full) {
        s.out.push("Queue is full");
        var waste = s.head;
        snap([4], "Print \"Queue is full\". This is an overflow." + (waste ? " But " + waste + (waste === 1 ? " space" : " spaces") + " at the start of the array " + (waste === 1 ? "is" : "are") + " empty: a linear queue can't reuse them." : ""), { err: true });
        snap([5], "Return false. Nothing has changed.");
      } else if (free) {
        s.arr[s.tail] = v; hl = s.tail; changed = s.tail;
        snap([6, 7], "Store " + q(v) + " in the space the tail points to: the next free space.");
        s.tail++; moved = "tail";
        snap([8], "Add 1 to the tail. The items already in the queue don't move. It points to the next free space again" + (s.tail === s.max ? " (past the end of the array: the queue is now full)." : "."));
        hl = -1;
        snap([9], "Return true: the item joined the back of the queue.");
      } else {
        s.tail++; moved = "tail";
        snap([6, 7], "Add 1 to the tail, to the space for the new item.");
        s.arr[s.tail] = v; hl = s.tail; changed = s.tail;
        snap([8], "Store " + q(v) + " there. The tail points to it: it is the last item.");
        hl = -1;
        snap([9], "Return true: the item joined the back of the queue.");
      }
    } else {
      var isDeq = o.kind === "dequeue";
      snap([], "The main program calls " + o.kind + "() and prints what it returns.", { main: true });
      snap([1], o.kind + " starts.");
      var empty = free ? s.head === s.tail : s.head > s.tail;
      snap([3], "Is the queue empty? " + (empty ? (free ? "Yes: head and tail point to the same space." : "Yes: the head has gone past the tail.") : "No."));
      if (empty) {
        s.out.push("Queue is Empty");
        snap([4], "Print \"Queue is Empty\". This is an underflow: there is nothing to " + (isDeq ? "remove." : "look at."), { err: true });
        s.out.push("false");
        snap([5], "Return false. The main program prints it.");
      } else {
        hl = s.head;
        var val = s.arr[s.head];
        if (isDeq) {
          snap([6, 7], "value = the item at the head: " + q(val) + ", the item that has waited longest.");
          s.head++; moved = "head";
          snap([8], "Add 1 to the head. Nothing in the array moves: only the head pointer changes. " + q(val) + " is still in the array, but it is no longer in the queue. A linear queue never uses that space again.");
          s.out.push(String(val)); hl = -1;
          snap([9], "Return " + q(val) + ". The main program prints it.");
        } else {
          s.out.push(String(val));
          snap([6, 7], "Return the item at the head: " + q(val) + ". The head does not move, so it stays in the queue.");
          hl = -1;
        }
      }
    }
    snap([o.kind === "peek" ? 10 : 12], "Finished. The queue holds " + count(s) + (count(s) === 1 ? " item." : " items."));
    return out;
  }

  /* ---------- Drawing ---------- */

  function render() {
    var x = steps[current], free = version === "free", n = count(x), end = lastFree(x);
    var h = "";
    var ghostL = !free && x.tail === -1;
    h += colHtml(-1, null, ghostL ? "ghost" : "off", x);
    for (var i = 0; i < x.max; i++) {
      var cls = i >= x.head && i < end ? "in" : (i < x.head ? (x.arr[i] !== null ? "stale" : "waste") : "empty");
      if (i === x.hl) { cls += " current"; }
      if (i === x.changed) { cls += " changed"; }
      h += colHtml(i, x.arr[i], cls, x);
    }
    h += colHtml(x.max, null, (free && x.tail === x.max) || x.head === x.max ? "ghost" : "off", x);
    els.q.innerHTML = h;
    els.q.setAttribute("aria-label", "The queue, front first: " + (n ? x.arr.slice(x.head, end).join(", ") : "empty") + ". head = " + x.head + ", tail = " + x.tail + ".");
    var wasted = x.head;
    els.note.textContent = wasted ? wasted + (wasted === 1 ? " space" : " spaces") + " before the head can't be used again in a linear queue (shaded)." : "";
    els.note.classList.toggle("warn", wasted > 0 && end === x.max);
    els.out.innerHTML = x.out.slice(-8).map(function (t, k, a) {
      return "<li" + (k === a.length - 1 && current > 0 && steps[current - 1].out.length < x.out.length ? " class=\"new\"" : "") + ">" + esc(t) + "</li>";
    }).join("") || "<li class=\"none\">Nothing yet</li>";
    Array.prototype.forEach.call(els.code.children, function (li, idx) { li.classList.toggle("active", x.lines.indexOf(idx + 1) !== -1); });
    if (els.main.firstChild) { els.main.firstChild.classList.toggle("active", x.main); }
    els.status.textContent = x.msg;
    els.status.classList.toggle("err", !!x.err);
    els.head.textContent = x.head;
    els.tail.textContent = x.tail;
    els.items.textContent = n;
    els.max.textContent = x.max;
    els.step.textContent = current + " / " + (steps.length - 1);
    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
  }
  function colHtml(i, v, cls, x) {
    var ptrs = "";
    if (i === x.head) { ptrs += "<span class=\"q-ptr head" + (x.moved === "head" ? " moved" : "") + "\">head = " + x.head + "</span>"; }
    if (i === x.tail) { ptrs += "<span class=\"q-ptr" + (x.moved === "tail" ? " moved" : "") + "\">tail = " + x.tail + "</span>"; }
    if (cls === "off") { return "<div class=\"q-col ghost-off\">" + (ptrs ? "<span class=\"q-i\"></span><span class=\"q-c\"></span><div class=\"q-ptrs\">" + ptrs + "</div>" : "") + "</div>"; }
    var ghost = cls === "ghost";
    return "<div class=\"q-col\"><span class=\"q-i\">" + (ghost ? "" : i) + "</span><span class=\"q-c " + cls + "\">" +
      (ghost ? "outside the array" : v === null ? "" : esc(v)) + "</span><div class=\"q-ptrs\">" + ptrs + "</div></div>";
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
  function showCode() {
    var kind = op ? op.kind : "enqueue";
    els.code.innerHTML = "";
    CODE[version][kind].forEach(function (l) { els.code.appendChild(codeLine(l)); });
    els.main.innerHTML = "";
    els.main.appendChild(codeLine(!op ? "enqueue(value)" : op.kind === "enqueue" ? "enqueue(" + q(op.value) + ")" : "print(" + op.kind + "())"));
    els.cnote.innerHTML = NOTE[version];
  }

  /* ---------- Controls ---------- */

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
    window.lockHeights(steps.length, function (k) { current = k; render(); }, function () { current = keep; render(); }, "play");
  }
  function run(o) {
    stop();
    if (steps.length) { state = copy(steps[steps.length - 1]); }
    op = o; showCode();
    steps = buildSteps(state, op);
    current = 0; render(); lockRun(); stop();
    if (o) { play(); }
  }
  function start(vals, max, gone) { stop(); steps = []; op = null; state = fresh(vals, max, gone); run(null); }
  function setVersion(v) {
    if (v === version) { return; }
    var l = steps.length ? steps[steps.length - 1] : state;
    var vals = l.arr.slice(l.head, lastFree(l)), gone = l.arr.slice(0, l.head);
    version = v;
    document.body.setAttribute("data-version", v);
    Array.prototype.forEach.call(document.querySelectorAll("[data-version-btn]"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-version-btn") === v ? "true" : "false");
    });
    start(vals, l.max, gone);
  }
  function parseValue(t) {
    t = t.trim();
    if (!t) { return { err: "Type a value to enqueue." }; }
    if (/^-?\d+$/.test(t)) { var n = parseInt(t, 10); if (Math.abs(n) > 99999) { return { err: "Use a smaller number." }; } return { v: n }; }
    if (t.length > 7 || /\s/.test(t)) { return { err: "Use one word of 7 characters or fewer." }; }
    return { v: t };
  }

  /* ---------- Trace table ---------- */

  var TRACE = { start: ["Red", "Blue"], max: 5, ops: ["enqueue(\"Green\")", "dequeue()", "enqueue(\"Pink\")", "enqueue(\"Gold\")", "dequeue()", "enqueue(\"Grey\")"] };
  var traceVer = "free";
  function traceAnswers() {
    var head = 0, end = TRACE.start.length, arr = TRACE.start.slice(), ans = [];
    TRACE.ops.forEach(function (o) {
      var m = /^enqueue\("(.*)"\)$/.exec(o), said = "";
      if (m) { if (end === TRACE.max) { said = "Queue is full"; } else { arr[end] = m[1]; end++; } }
      else if (head === end) { said = "Queue is Empty"; } else { said = arr[head]; head++; }
      ans.push({ label: o, contents: arr.slice(head, end).join(", "), head: String(head), tail: String(traceVer === "free" ? end : end - 1), out: said });
    });
    return ans;
  }
  function norm(t) { return String(t).toLowerCase().replace(/["']/g, "").split(/\s*,\s*|\s+/).filter(Boolean).join(","); }
  function setupTrace() {
    var t0 = traceVer === "free" ? TRACE.start.length : TRACE.start.length - 1;
    $("trace-ver-text").textContent = traceVer === "free" ? "the next free space" : "the last item";
    $("trace-tail0").textContent = t0;
    var rows = "<tr class=\"given\"><th scope=\"row\">Start</th><td>" + TRACE.start.join(", ") + "</td><td>0</td><td>" + t0 + "</td><td></td></tr>";
    TRACE.ops.forEach(function (o, k) {
      rows += "<tr data-k=\"" + k + "\"><th scope=\"row\">" + esc(o) + "</th>" +
        "<td><input type=\"text\" data-f=\"contents\" aria-label=\"Queue after " + esc(o) + "\" autocomplete=\"off\"></td>" +
        "<td><input type=\"text\" data-f=\"head\" aria-label=\"head after " + esc(o) + "\" autocomplete=\"off\"></td>" +
        "<td><input type=\"text\" data-f=\"tail\" aria-label=\"tail after " + esc(o) + "\" autocomplete=\"off\"></td>" +
        "<td><input type=\"text\" data-f=\"out\" aria-label=\"Output after " + esc(o) + "\" autocomplete=\"off\"></td></tr>";
    });
    $("trace-body").innerHTML = rows;
    $("trace-result").textContent = "";
  }
  function traceCheck() {
    var ans = traceAnswers(), right = 0, total = 0;
    Array.prototype.forEach.call(document.querySelectorAll("#trace-body tr[data-k] input"), function (inp) {
      var a = ans[+inp.closest("tr").getAttribute("data-k")], f = inp.getAttribute("data-f");
      var ok = norm(inp.value) === norm(a[f]);
      inp.classList.toggle("right", ok); inp.classList.toggle("wrong", !ok);
      total++; if (ok) { right++; }
    });
    $("trace-result").textContent = right + " out of " + total + " correct.";
  }

  /* ---------- Read the code, then trace ---------- */

  var SPOT = [
    {
      title: "Case A", name: "jobs", hp: "front", tp: "rear", hv: 2, tv: 5, arr: ["J1", "J2", "J3", "J4", "J5", "", ""],
      code: ["function addJob(newJob)", "    if rear == 7 then", "        return false", "    else", "        jobs[rear] = newJob", "        rear = rear + 1", "        return true", "    endif", "endfunction"],
      ops: "removeJob(), addJob(\"J6\")",
      conv: "free", why: "addJob stores the job at jobs[rear] and then adds 1, so rear points to the next free space. J1 and J2 are old values: front = 2, so J3 is first in the queue.",
      qs: [
        { label: "Job returned by removeJob()", ans: "J3" },
        { label: "Index where J6 is stored", ans: "5" },
        { label: "Final value of rear", ans: "6" }
      ]
    },
    {
      title: "Case B", name: "orders", hp: "headPtr", tp: "tailPtr", hv: 1, tv: 3, arr: [12, 7, 30, 5, "", ""],
      code: ["function join(order)", "    if tailPtr == 5 then", "        return false", "    else", "        tailPtr = tailPtr + 1", "        orders[tailPtr] = order", "        return true", "    endif", "endfunction"],
      ops: "join(18), join(4), join(2)",
      conv: "item", why: "join adds 1 to tailPtr before storing, and the queue is full when tailPtr == 5 (the last index), so tailPtr points to the last item. 12 is an old value: headPtr = 1.",
      qs: [
        { label: "Value returned by join(2)", ans: "false" },
        { label: "Final value of tailPtr", ans: "5" },
        { label: "Number of items in the queue at the end", ans: "5" }
      ]
    },
    {
      title: "Case C", name: "queue", hp: "head", tp: "tail", hv: 3, tv: 5, arr: ["P", "Q", "R", "S", "T"],
      code: ["function enqueue(value)", "    if tail == 5 then", "        print(\"Queue is full\")", "        return false", "    else", "        queue[tail] = value", "        tail = tail + 1", "        return true", "    endif", "endfunction"],
      ops: "enqueue(\"U\")",
      conv: "free", why: "enqueue stores at queue[tail] and then adds 1, so tail points to the next free space. tail = 5 = the size of the array, so the queue is full, even though indexes 0 to 2 only hold old values. This is why circular queues exist.",
      qs: [
        { label: "Value returned by enqueue(\"U\")", ans: "false" },
        { label: "Number of items in the queue", ans: "2" },
        { label: "Number of spaces that can't be reused", ans: "3" }
      ]
    }
    ,{
      title: "Case D", name: "readings", hp: "head", tp: "tail", hv: -1, tv: -1, arr: ["", "", "", "", ""],
      code: ["function enqueue(value)", "    if tail >= 4 then", "        return false", "    endif", "    if head == -1 then", "        head = 0", "        tail = 0", "    else", "        tail = tail + 1", "    endif", "    readings[tail] = value", "    return true", "endfunction"],
      ops: "enqueue(5), enqueue(8)",
      conv: "item", why: "Here an empty queue has BOTH pointers at -1. The first enqueue sets both to 0, and after that tail goes up by 1 before storing, so tail points to the last item.",
      qs: [
        { label: "Value of head at the end", ans: "0" },
        { label: "Index where 8 is stored", ans: "1" },
        { label: "Value of tail at the end", ans: "1" }
      ]
    }
  ];
  function setupSpot() {
    $("spot").innerHTML = SPOT.map(function (c, k) {
      var head = "", cells = "";
      c.arr.forEach(function (v, i) { head += "<th scope=\"col\">" + i + "</th>"; cells += "<td>" + esc(v) + "</td>"; });
      var qs = c.qs.map(function (qq, n) { return "<label>" + qq.label + " <input type=\"text\" data-q=\"" + n + "\" autocomplete=\"off\"></label>"; }).join("");
      return "<fieldset class=\"case\" data-k=\"" + k + "\"><legend>" + c.title + "</legend><div class=\"case-body q\">" +
        "<div><table class=\"mini-q\" aria-label=\"Array " + c.name + "\"><caption class=\"visually-hidden\">" + c.name + "</caption><tr>" + head + "</tr><tr>" + cells + "</tr></table>" +
        "<p class=\"case-ptrs\">" + c.hp + " = " + c.hv + " &nbsp; " + c.tp + " = " + c.tv + "</p></div>" +
        "<pre class=\"case-code\">" + c.code.map(esc).join("\n") + "</pre>" +
        "<div class=\"case-q\"><p class=\"case-ops\">Operations, in order: <code>" + esc(c.ops) + "</code></p>" +
        "<p>" + c.tp + " points to:</p>" +
        "<label><input type=\"radio\" name=\"case" + k + "\" value=\"item\"> the last item</label>" +
        "<label><input type=\"radio\" name=\"case" + k + "\" value=\"free\"> the next free space</label>" +
        qs + "<p class=\"spot-fb\" aria-live=\"polite\"></p></div></div></fieldset>";
    }).join("");
  }
  function spotCheck() {
    var right = 0, total = 0;
    Array.prototype.forEach.call(document.querySelectorAll("#spot .case"), function (fs) {
      var c = SPOT[+fs.getAttribute("data-k")], allOk = true;
      var pick = fs.querySelector("input[type=radio]:checked");
      var okConv = !!pick && pick.value === c.conv;
      total++; if (okConv) { right++; } else { allOk = false; }
      fs.querySelectorAll("input[type=radio]").forEach(function (r) { r.parentNode.classList.toggle("wrong", r.checked && !okConv); r.parentNode.classList.toggle("right", r.checked && okConv); });
      Array.prototype.forEach.call(fs.querySelectorAll("input[type=text]"), function (inp) {
        var ok = norm(inp.value) === norm(c.qs[+inp.getAttribute("data-q")].ans);
        inp.classList.toggle("right", ok); inp.classList.toggle("wrong", !ok);
        total++; if (ok) { right++; } else { allOk = false; }
      });
      fs.classList.toggle("right", allOk); fs.classList.toggle("wrong", !allOk);
      fs.querySelector(".spot-fb").textContent = allOk ? "All correct. " + c.why : c.why;
    });
    $("spot-result").textContent = right + " out of " + total + " answers correct.";
  }

  /* ---------- Wiring ---------- */

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.speed.addEventListener("input", function () { els.speed.setAttribute("aria-valuetext", ["Very slow", "Slow", "Medium", "Fast", "Very fast"][els.speed.value - 1]); });
  $("op-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = parseValue(els.value.value);
    if (p.err) { els.error.textContent = p.err; return; }
    els.error.textContent = ""; run({ kind: "enqueue", value: p.v });
  });
  $("op-dequeue").addEventListener("click", function () { els.error.textContent = ""; run({ kind: "dequeue" }); });
  $("op-peek").addEventListener("click", function () { els.error.textContent = ""; run({ kind: "peek" }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-version-btn]"), function (b) {
    b.addEventListener("click", function () { setVersion(b.getAttribute("data-version-btn")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-start]"), function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-start"), g = b.getAttribute("data-gone");
      var m = +$("max").value;
      if (b.hasAttribute("data-max")) { m = +b.getAttribute("data-max"); $("max").value = String(m); }
      start(t ? t.split(/\s*,\s*/) : [], m, g ? g.split(/\s*,\s*/) : []);
    });
  });
  $("max").addEventListener("change", function () { start(["Red", "Blue", "Green"].slice(0, +$("max").value), +$("max").value); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-trace-ver]"), function (b) {
    b.addEventListener("click", function () {
      traceVer = b.getAttribute("data-trace-ver");
      Array.prototype.forEach.call(document.querySelectorAll("[data-trace-ver]"), function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      setupTrace();
    });
  });
  $("trace-check").addEventListener("click", traceCheck);
  $("trace-clear").addEventListener("click", setupTrace);
  $("trace-show").addEventListener("click", function () {
    var ans = traceAnswers();
    Array.prototype.forEach.call(document.querySelectorAll("#trace-body tr[data-k] input"), function (inp) {
      inp.value = ans[+inp.closest("tr").getAttribute("data-k")][inp.getAttribute("data-f")];
    });
    traceCheck();
  });
  $("trace-load").addEventListener("click", function () {
    setVersion(traceVer); $("max").value = "5"; start(TRACE.start.slice(), 5);
    $("anim-area").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("spot-check").addEventListener("click", spotCheck);
  $("spot-clear").addEventListener("click", function () {
    Array.prototype.forEach.call(document.querySelectorAll("#spot input"), function (i) { if (i.type === "radio") { i.checked = false; } else { i.value = ""; } i.classList.remove("right", "wrong"); });
    Array.prototype.forEach.call(document.querySelectorAll("#spot .case, #spot label"), function (f) { f.classList.remove("right", "wrong"); });
    Array.prototype.forEach.call(document.querySelectorAll("#spot .spot-fb"), function (f) { f.textContent = ""; });
    $("spot-result").textContent = "";
  });
  $("circ-load").addEventListener("click", function () {
    setVersion("free"); $("max").value = "5"; start(["S", "T"], 5, ["P", "Q", "R"]);
    els.value.value = "U";
    $("anim-area").scrollIntoView({ behavior: "smooth", block: "start" });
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


  /* ---------- Checkable answers in the exam questions ---------- */
  function n2(t) { return String(t).trim().toLowerCase().replace(/["']/g, ""); }
  function fillOk(inp) {
    var got = inp.hasAttribute("data-list") ? norm(inp.value) : n2(inp.value);
    return inp.getAttribute("data-a").split("|").some(function (a) {
      if (a === "~") { return got === ""; }
      if (a === "null") { return got === "-1" || got === "null"; }
      return got === a;
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-fill]"), function (box) {
    var ins = box.querySelectorAll("input[data-a]");
    Array.prototype.forEach.call(ins, function (i) { i.setAttribute("autocomplete", "off"); i.type = "text"; });
    box.querySelector(".fill-check").addEventListener("click", function () {
      var right = 0;
      Array.prototype.forEach.call(ins, function (i) { var ok = fillOk(i); i.classList.toggle("right", ok); i.classList.toggle("wrong", !ok); if (ok) { right++; } });
      box.querySelector(".fill-result").textContent = right + " out of " + ins.length + " correct.";
    });
    box.querySelector(".fill-show").addEventListener("click", function () {
      Array.prototype.forEach.call(ins, function (i) {
        var a = i.getAttribute("data-a").split("|")[0];
        if (a === "~") { i.value = ""; return; }
        i.value = i.hasAttribute("data-list") ? a.split(",").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(", ") : a;
      });
      box.querySelector(".fill-check").click();
    });
  });
  $("sq-check").addEventListener("click", function () {
    var rows = document.querySelectorAll("#sq tbody tr"), right = 0;
    Array.prototype.forEach.call(rows, function (tr) {
      var pick = tr.querySelector("input:checked"), ok = pick && pick.value === tr.getAttribute("data-answer");
      tr.classList.toggle("right", !!ok); tr.classList.toggle("wrong", !!pick && !ok); if (ok) { right++; }
    });
    $("sq-result").textContent = right + " out of " + rows.length + " correct.";
  });
  setupTrace();
  setupSpot();
  start(["Red", "Blue", "Green"], 6);
})();
