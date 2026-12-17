/*
  Stacks: push, pop and peek on a stack stored in a static array.
  Version "free": Andy's code (top = next free space, starts at 0).
  Version "item": top points to the top item (starts at -1).
  Each step is a full snapshot, so stepping back is exact.
*/
(function () {
  "use strict";

  var CODE = {
    free: {
      push: [
        "function push(value)",
        "",
        "    if top == max then",
        "        print(\"Stack is full\")",
        "        return false",
        "    else",
        "        stack[top] = value",
        "        top = top + 1",
        "        return true",
        "    endif",
        "",
        "endfunction"
      ],
      pop: [
        "function pop()",
        "",
        "    if top == 0 then",
        "        print(\"Stack is Empty\")",
        "        return false",
        "    else",
        "        value = stack[top-1]",
        "        top = top - 1",
        "        return value",
        "    endif",
        "",
        "endfunction"
      ],
      peek: [
        "function peek()",
        "",
        "    if top == 0 then",
        "        print(\"Stack is Empty\")",
        "        return false",
        "    else",
        "        return stack[top-1]",
        "    endif",
        "",
        "endfunction"
      ]
    },
    item: {
      push: [
        "function push(value)",
        "",
        "    if top == max - 1 then",
        "        print(\"Stack is full\")",
        "        return false",
        "    else",
        "        top = top + 1",
        "        stack[top] = value",
        "        return true",
        "    endif",
        "",
        "endfunction"
      ],
      pop: [
        "function pop()",
        "",
        "    if top == -1 then",
        "        print(\"Stack is Empty\")",
        "        return false",
        "    else",
        "        value = stack[top]",
        "        top = top - 1",
        "        return value",
        "    endif",
        "",
        "endfunction"
      ],
      peek: [
        "function peek()",
        "",
        "    if top == -1 then",
        "        print(\"Stack is Empty\")",
        "        return false",
        "    else",
        "        return stack[top]",
        "    endif",
        "",
        "endfunction"
      ]
    }
  };
  var NOTE = {
    free: "<code>top</code> starts at 0 and points to the <strong>next free space</strong>, so it also equals the number of items. The array <code>stack</code> has <code>max</code> spaces, numbered from 0.",
    item: "<code>top</code> starts at &minus;1 and points to the <strong>top item</strong>. Compare lines 3, 7 and 8 with the other version."
  };
  var SPEEDS = [1800, 1200, 800, 450, 200];

  function $(id) { return document.getElementById(id); }
  var els = {
    stk: $("stk"), out: $("out"), status: $("status"), code: $("code"), main: $("main-code"), note: $("code-note"),
    top: $("stat-top"), items: $("stat-items"), max: $("stat-max"), step: $("stat-step"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    value: $("op-value"), error: $("op-error")
  };

  var version = "free";
  var state = null;          // { arr: [], top, max, out: [] } before the current operation
  var op = null;             // { kind, value }
  var steps = [], current = 0, timer = null;

  function count(s) { return version === "free" ? s.top : s.top + 1; }
  function q(v) { return typeof v === "number" ? String(v) : "\"" + v + "\""; }

  function fresh(vals, max) {
    var arr = [];
    for (var i = 0; i < max; i++) { arr.push(i < vals.length ? vals[i] : null); }
    return { arr: arr, top: version === "free" ? vals.length : vals.length - 1, max: max, out: [] };
  }

  /* ---------- Steps ---------- */

  function buildSteps(s0, o) {
    var s = { arr: s0.arr.slice(), top: s0.top, max: s0.max, out: s0.out.slice() };
    var out = [], hl = -1, changed = -1, ptr = false;
    function snap(lines, msg, extra) {
      var x = { arr: s.arr.slice(), top: s.top, max: s.max, out: s.out.slice(), lines: lines, msg: msg,
        hl: hl, changed: changed, ptr: ptr, main: false };
      if (extra) { Object.keys(extra).forEach(function (k) { x[k] = extra[k]; }); }
      out.push(x); changed = -1; ptr = false;
    }
    var free = version === "free";
    if (!o) { snap([], "Type a value and press push, or press pop or peek."); return out; }
    if (o.kind === "push") {
      var v = o.value;
      snap([], "The main program calls push(" + q(v) + ").", { main: true });
      snap([1], "push starts. value = " + q(v) + ".");
      var full = free ? s.top === s.max : s.top === s.max - 1;
      snap([3], "Is the stack full? top = " + s.top + " and " + (free ? "max = " + s.max : "max - 1 = " + (s.max - 1)) + ", so " + (full ? "yes." : "no."));
      if (full) {
        s.out.push("Stack is full");
        snap([4], "Print \"Stack is full\". This is an overflow: there is no space left in the array.", { err: true });
        snap([5], "Return false. Nothing has changed.");
      } else if (free) {
        s.arr[s.top] = v; hl = s.top; changed = s.top;
        snap([6, 7], "Store " + q(v) + " in stack[" + s.top + "], the next free space.");
        s.top++; ptr = true;
        snap([8], "Add 1 to top. top = " + s.top + ", the next free space. The items below don't move" + (s.top === s.max ? " (there are none left: the stack is now full)." : "."));
        snap([9], "Return true: the push worked.");
      } else {
        s.top++; ptr = true;
        snap([6, 7], "Add 1 to top. top = " + s.top + ", the space for the new item.");
        s.arr[s.top] = v; hl = s.top; changed = s.top;
        snap([8], "Store " + q(v) + " in stack[" + s.top + "]. top points to it: it is the top item.");
        snap([9], "Return true: the push worked.");
      }
    } else {
      var isPop = o.kind === "pop";
      snap([], isPop ? "The main program calls pop() and prints what it returns." : "The main program calls peek() and prints what it returns.", { main: true });
      snap([1], (isPop ? "pop" : "peek") + " starts.");
      var empty = free ? s.top === 0 : s.top === -1;
      snap([3], "Is the stack empty? top = " + s.top + ", so " + (empty ? "yes." : "no."));
      if (empty) {
        s.out.push("Stack is Empty");
        snap([4], "Print \"Stack is Empty\". This is an underflow: there is nothing to " + (isPop ? "pop." : "look at."), { err: true });
        s.out.push("false");
        snap([5], "Return false. The main program prints it.");
      } else {
        var at = free ? s.top - 1 : s.top;
        hl = at;
        if (isPop) {
          var val = s.arr[at];
          snap([6, 7], "value = stack[" + (free ? "top-1" : "top") + "] = stack[" + at + "] = " + q(val) + ", the top item.");
          s.top--; ptr = true;
          snap([8], "Take 1 from top. top = " + s.top + ". Nothing in the array moves: only the top pointer changes. " + q(val) + " is still in the array, but it is no longer part of the stack: the next push will overwrite it.");
          s.out.push(String(val)); hl = -1;
          snap([9], "Return " + q(val) + ". The main program prints it.");
        } else {
          s.out.push(String(s.arr[at]));
          snap([6, 7], "Return stack[" + (free ? "top-1" : "top") + "] = stack[" + at + "] = " + q(s.arr[at]) + ". top does not change, so the item stays on the stack.");
        }
      }
    }
    hl = -1;
    snap([o.kind === "peek" ? 10 : 12], "Finished. The stack holds " + count(s) + (count(s) === 1 ? " item." : " items."));
    return out;
  }

  /* ---------- Drawing ---------- */

  function render() {
    var x = steps[current];
    var free = version === "free", n = count(x);
    var rows = [];
    // ghost row above the array (top == max in the "free" version), then the array, then ghost row below (top == -1)
    rows.push(rowHtml(x.max, null, "ghost", x));
    for (var i = x.max - 1; i >= 0; i--) {
      var cls = i < n ? "in" : (x.arr[i] !== null ? "stale" : "empty");
      if (i === x.hl) { cls += " current"; }
      if (i === x.changed) { cls += " changed"; }
      rows.push(rowHtml(i, x.arr[i], cls, x));
    }
    rows.push(rowHtml(-1, null, "ghost", x));
    els.stk.innerHTML = rows.join("");
    els.stk.setAttribute("aria-label", "The stack, bottom to top: " + (n ? x.arr.slice(0, n).join(", ") : "empty") + ". top = " + x.top + ".");
    els.out.innerHTML = x.out.slice(-6).map(function (t, k, a) {
      return "<li" + (k === a.length - 1 && current > 0 && steps[current - 1].out.length < x.out.length ? " class=\"new\"" : "") + ">" + esc(t) + "</li>";
    }).join("") || "<li class=\"none\">Nothing yet</li>";
    Array.prototype.forEach.call(els.code.children, function (li, idx) { li.classList.toggle("active", x.lines.indexOf(idx + 1) !== -1); });
    if (els.main.firstChild) { els.main.firstChild.classList.toggle("active", x.main); }
    els.status.textContent = x.msg;
    els.status.classList.toggle("err", !!x.err);
    els.top.textContent = x.top;
    els.items.textContent = n;
    els.max.textContent = x.max;
    els.step.textContent = current + " / " + (steps.length - 1);
    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
  }
  function rowHtml(i, v, cls, x) {
    var isTop = i === x.top;
    var ghost = cls === "ghost";
    if (ghost && !isTop) { return "<div class=\"stk-r ghost-off\"><span class=\"stk-i\"></span><span class=\"stk-c\"></span><span class=\"stk-p\"></span></div>"; }
    return "<div class=\"stk-r\">" +
      "<span class=\"stk-i\">" + (ghost ? "" : i) + "</span>" +
      "<span class=\"stk-c " + cls + "\">" + (ghost ? "outside the array" : v === null ? "" : esc(v)) + "</span>" +
      "<span class=\"stk-p" + (isTop ? " on" + (x.ptr ? " moved" : "") : "") + "\">" + (isTop ? "&larr; top = " + x.top + "<small>" + (version === "free" ? "points at the next free space" : "points at the top item") + "</small>" : "") + "</span></div>";
  }
  function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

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
    var kind = op ? op.kind : "push";
    els.code.innerHTML = "";
    CODE[version][kind].forEach(function (l) { els.code.appendChild(codeLine(l)); });
    els.main.innerHTML = "";
    els.main.appendChild(codeLine(!op ? "push(value)" : op.kind === "push" ? "push(" + q(op.value) + ")" : "print(" + op.kind + "())"));
    els.note.innerHTML = NOTE[version];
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

  // Starting a new operation keeps the result of the last one (even if it was not watched to the end).
  // Reserve each box's tallest height for the whole run (lock-heights.js)
  function lockRun() {
    if (!window.lockHeights) { return; }
    var keep = current;
    window.lockHeights(steps.length, function (k) { current = k; render(); }, function () { current = keep; render(); }, "play");
  }
  function run(o) {
    stop();
    if (steps.length) { var l = steps[steps.length - 1]; state = { arr: l.arr.slice(), top: l.top, max: l.max, out: l.out.slice() }; }
    op = o;
    showCode();
    steps = buildSteps(state, op);
    current = 0; render(); lockRun(); stop();
    if (o) { play(); }
  }
  function start(vals, max) {
    stop(); steps = []; op = null;
    state = fresh(vals, max);
    run(null);
  }
  function setVersion(v) {
    if (v === version) { return; }
    // keep the same items; only the pointer convention changes
    var l = steps.length ? steps[steps.length - 1] : state;
    var n = count(l);
    version = v;
    document.body.setAttribute("data-version", v);
    Array.prototype.forEach.call(document.querySelectorAll("[data-version-btn]"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-version-btn") === v ? "true" : "false");
    });
    var vals = l.arr.slice(0, n);
    start(vals, l.max);
  }
  function parseValue(t) {
    t = t.trim();
    if (!t) { return { err: "Type a value to push." }; }
    if (/^-?\d+$/.test(t)) { var n = parseInt(t, 10); if (Math.abs(n) > 99999) { return { err: "Use a smaller number." }; } return { v: n }; }
    if (t.length > 8 || /\s/.test(t)) { return { err: "Use one word of 8 characters or fewer." }; }
    return { v: t };
  }

  /* ---------- Trace worksheet ---------- */

  var TRACE = { start: ["Red", "Blue"], max: 5, ops: ["push(\"Green\")", "pop()", "push(\"Pink\")", "push(\"Gold\")", "push(\"Grey\")", "push(\"Navy\")", "pop()"] };
  var traceVer = "free";
  function traceAnswers() {
    var st = TRACE.start.slice(), ans = [];
    TRACE.ops.forEach(function (o) {
      var m = /^push\("(.*)"\)$/.exec(o), said = "";
      if (m) { if (st.length === TRACE.max) { said = "Stack is full"; } else { st.push(m[1]); } }
      else if (!st.length) { said = "Stack is Empty"; } else { said = st.pop(); }
      ans.push({ label: o, stack: st.slice(), top: String(traceVer === "free" ? st.length : st.length - 1), out: said });
    });
    return ans;
  }
  function norm(t) { return String(t).toLowerCase().replace(/["']/g, "").split(/\s*,\s*|\s+/).filter(Boolean).join(","); }

  /* ---------- Stack snapshot strip (used by the trace and the calculator) ---------- */
  // cfg: { max, cols: [{ label, stack, top?, out?, given? }], showTop, showOut, outLabel }
  function makeStrip(box, cfg) {
    function render(readOnly) {
      box.innerHTML = cfg.cols.map(function (c, k) {
        var cells = "";
        for (var i = cfg.max - 1; i >= 0; i--) {
          var v = c.stack[i] === undefined ? "" : c.stack[i];
          cells += c.given || readOnly ?
            "<div class=\"snap-cell" + (v !== "" ? " in" : "") + "\">" + esc(v) + "</div>" :
            "<input class=\"snap-cell\" data-c=\"" + k + "\" data-i=\"" + i + "\" aria-label=\"" + esc(c.label) + ", position " + (i + 1) + " from the bottom\" autocomplete=\"off\">";
        }
        var extra = "";
        if (cfg.showTop) {
          extra += "<label class=\"snap-f\">top " + (c.given || readOnly ? "<b>" + esc(c.top) + "</b>" :
            "<input data-c=\"" + k + "\" data-f=\"top\" autocomplete=\"off\" aria-label=\"top after " + esc(c.label) + "\">") + "</label>";
        }
        if (cfg.showOut) {
          extra += "<label class=\"snap-f\">" + (cfg.outLabel || "output") + " " + (c.given || readOnly ? "<b>" + esc(c.out || "") + "</b>" :
            "<input data-c=\"" + k + "\" data-f=\"out\" autocomplete=\"off\" aria-label=\"Output after " + esc(c.label) + "\">") + "</label>";
        }
        return "<div class=\"snap" + (c.given ? " given" : "") + (c.cls ? " " + c.cls : "") + "\"><p class=\"snap-h\"><code>" + esc(c.label) + "</code></p>" +
          "<div class=\"snap-stack\">" + cells + "</div>" + extra + "</div>";
      }).join("");
    }
    function inputs() { return Array.prototype.slice.call(box.querySelectorAll("input")); }
    function want(inp) {
      var c = cfg.cols[+inp.getAttribute("data-c")];
      if (inp.hasAttribute("data-f")) { return c[inp.getAttribute("data-f")] || ""; }
      var v = c.stack[+inp.getAttribute("data-i")]; return v === undefined ? "" : v;
    }
    render(false);
    return {
      cfg: cfg,
      render: render,
      check: function () {
        var right = 0, total = 0;
        inputs().forEach(function (inp) {
          var ok = norm(inp.value) === norm(want(inp));
          inp.classList.toggle("right", ok && inp.value.trim() !== ""); inp.classList.toggle("wrong", !ok);
          total++; if (ok) { right++; }
        });
        return { right: right, total: total };
      },
      clear: function () { inputs().forEach(function (i) { i.value = ""; i.classList.remove("right", "wrong"); }); },
      show: function () { inputs().forEach(function (i) { i.value = want(i); }); }
    };
  }

  var traceStrip = null;
  function setupTrace() {
    var cols = [{ label: "Start", stack: TRACE.start.slice(), top: String(traceVer === "free" ? 2 : 1), out: "", given: true }].concat(traceAnswers());
    traceStrip = makeStrip($("trace-strip"), { max: TRACE.max, cols: cols, showTop: true, showOut: true, outLabel: "output" });
  }
  function traceCheck() {
    var r = traceStrip.check();
    $("trace-result").textContent = r.right + " out of " + r.total + " boxes correct." +
      (r.right < r.total ? " Tip: a push onto a full stack changes nothing, and pop returns the item it removes." : "");
  }

  /* ---------- Stack calculator ---------- */

  function calc(seq) {
    var st = [], cols = [], out = "", err = null;
    for (var n = 0; n < seq.length; n++) {
      var t = seq[n], cls = "";
      if (t === "R") {
        if (!st.length) { err = { at: n, msg: "R tries to pop from an empty stack: underflow." }; cols.push({ label: t, stack: st.slice(), cls: "bad" }); break; }
        out = String(st.pop()); cols.push({ label: t, stack: st.slice(), out: out });
        break;
      } else if (t === "M" || t === "T") {
        if (st.length < 2) {
          err = { at: n, msg: t + " needs to pop two values, but the stack only holds " + st.length + ". The " + (st.length ? "second" : "first") + " pop is from an empty stack: underflow." };
          cols.push({ label: t, stack: [], cls: "bad" }); break;
        }
        var first = st.pop(), second = st.pop();
        st.push(t === "M" ? first * second : second - first);
      } else {
        st.push(Number(t));
      }
      cols.push({ label: t, stack: st.slice(), cls: cls });
    }
    return { cols: cols, out: out, err: err };
  }
  function parseSeq(text) {
    var parts = text.toUpperCase().split(/[\s,]+/).filter(Boolean);
    if (!parts.length) { return "Type some inputs, e.g. 6 4 T 3 M R"; }
    if (parts.length > 10) { return "Use 10 inputs or fewer."; }
    for (var i = 0; i < parts.length; i++) {
      if (!/^(\d{1,3}|M|T|R)$/.test(parts[i])) { return "Use whole numbers (up to 999) and the letters M, T and R only."; }
    }
    return parts;
  }

  var calcStrip = null, runTimer = null;
  function setupCalc() {
    var r = calc(["6", "4", "T", "3", "M"]);
    r.cols[0].given = true;
    calcStrip = makeStrip($("calc-strip"), { max: 4, cols: r.cols });
    Array.prototype.forEach.call(document.querySelectorAll("#calc-out input"), function (inp) {
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("calc-out-check").click(); } });
    });
  }
  function runCalc() {
    if (runTimer) { clearTimeout(runTimer); runTimer = null; }
    var seq = parseSeq($("calc-seq").value);
    var res = $("calc-run-result");
    if (typeof seq === "string") { res.textContent = seq; return; }
    var r = calc(seq), shown = 0;
    var box = $("calc-run-strip");
    var strip = makeStrip(box, { max: Math.max(4, Math.min(8, maxDepth(r.cols))), cols: [] });
    res.textContent = "";
    (function next() {
      strip.cfg.cols = r.cols.slice(0, ++shown);
      strip.render(true);
      if (shown < r.cols.length) { runTimer = setTimeout(next, 650); return; }
      res.textContent = r.err ? "Problem at input " + (r.err.at + 1) + ": " + r.err.msg :
        r.out !== "" ? "Output: " + r.out : "The inputs ran out before an R, so nothing was output.";
      res.classList.toggle("err", !!r.err);
    })();
  }
  function maxDepth(cols) { var m = 0; cols.forEach(function (c) { m = Math.max(m, c.stack.length); }); return m; }

  /* ---------- Read the code, then trace ---------- */

  var SPOT = [
    {
      title: "Case A", name: "data", ptr: "sp", ptrVal: 3, arr: [12, 7, 30, 5, 19, ""],
      code: ["function pop()", "    if sp == -1 then", "        return false", "    else", "        item = data[sp]", "        sp = sp - 1", "        return item", "    endif", "endfunction"],
      ops: "pop(), pop(), push(44)",
      conv: "item", why: "sp == -1 means empty and pop reads data[sp], so sp points at the top item. Index 4 holds 19, but it is an old value: sp = 3, so the top item is 5.",
      qs: [
        { label: "Values returned by the two pops, in order", ans: "5, 30" },
        { label: "Index where 44 is stored", ans: "2" },
        { label: "Final value of sp", ans: "2" }
      ]
    },
    {
      title: "Case B", name: "orders", ptr: "nextSlot", ptrVal: 4, arr: ["A12", "B07", "C33", "D41", "E02", "", "", ""],
      code: ["function push(newOrder)", "    if nextSlot == 8 then", "        return false", "    else", "        orders[nextSlot] = newOrder", "        nextSlot = nextSlot + 1", "        return true", "    endif", "endfunction"],
      ops: "push(\"F19\"), push(\"G25\"), pop()",
      conv: "free", why: "push stores the item at orders[nextSlot] and then adds 1, so nextSlot points at the next free space. E02 is an old value: F19 overwrites it.",
      qs: [
        { label: "Index where F19 is stored", ans: "4" },
        { label: "Value returned by pop()", ans: "G25" },
        { label: "Final value of nextSlot", ans: "5" }
      ]
    },
    {
      title: "Case C", name: "stack", ptr: "topPointer", ptrVal: 5, arr: [3, 9, 4, 1, 6],
      code: ["function pop()", "    if topPointer == 0 then", "        return false", "    else", "        topPointer = topPointer - 1", "        return stack[topPointer]", "    endif", "endfunction"],
      ops: "push(2), pop(), pop()",
      conv: "free", why: "Empty is topPointer == 0, and pop moves the pointer down before reading, so topPointer points at the next free space. topPointer = 5 and the array has 5 spaces, so the stack is full and push(2) fails.",
      qs: [
        { label: "Value returned by push(2)", ans: "false" },
        { label: "Values returned by the two pops, in order", ans: "6, 1" },
        { label: "Final value of topPointer", ans: "3" }
      ]
    }
  ];
  function setupSpot() {
    $("spot").innerHTML = SPOT.map(function (c, k) {
      var rows = "";
      for (var i = c.arr.length - 1; i >= 0; i--) {
        rows += "<tr><th scope=\"row\">" + i + "</th><td>" + esc(c.arr[i]) + "</td></tr>";
      }
      var qs = c.qs.map(function (q, n) {
        return "<label class=\"case-a\">" + q.label + " <input type=\"text\" data-q=\"" + n + "\" autocomplete=\"off\"></label>";
      }).join("");
      return "<fieldset class=\"case\" data-k=\"" + k + "\"><legend>" + c.title + "</legend>" +
        "<div class=\"case-body\">" +
        "<div><table class=\"mini-stk plain\" aria-label=\"Array " + c.name + ", highest index first\"><caption>" + c.name + "</caption>" + rows + "</table>" +
        "<p class=\"case-ptr\">" + c.ptr + " = " + c.ptrVal + "</p></div>" +
        "<pre class=\"case-code\">" + c.code.map(esc).join("\n") + "</pre>" +
        "<div class=\"case-q\">" +
        "<p class=\"case-ops\">Operations, in order: <code>" + esc(c.ops) + "</code></p>" +
        "<p>" + c.ptr + " points to:</p>" +
        "<label><input type=\"radio\" name=\"case" + k + "\" value=\"item\"> the top item</label>" +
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

  /* ---------- Stack or queue ---------- */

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

  /* ---------- Put the code in order ---------- */

  var PUZ = CODE.free.pop.filter(function (l) { return l !== ""; });
  var puzOrder = [];
  function shuffle() {
    puzOrder = PUZ.map(function (l, i) { return i; });
    do {
      for (var i = puzOrder.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = puzOrder[i]; puzOrder[i] = puzOrder[j]; puzOrder[j] = t; }
    } while (puzOrder.every(function (v, k) { return v === k; }));
    drawPuzzle();
    $("pz-result").textContent = "";
  }
  function drawPuzzle(marks) {
    var ol = $("puzzle");
    ol.innerHTML = "";
    puzOrder.forEach(function (idx, pos) {
      var li = document.createElement("li");
      if (marks) { li.className = marks[pos] ? "right" : "wrong"; }
      var code = document.createElement("code");
      code.textContent = PUZ[idx];
      var up = document.createElement("button"); up.type = "button"; up.className = "btn small"; up.textContent = "▲";
      up.setAttribute("aria-label", "Move up: " + PUZ[idx].trim()); up.disabled = pos === 0;
      var dn = document.createElement("button"); dn.type = "button"; dn.className = "btn small"; dn.textContent = "▼";
      dn.setAttribute("aria-label", "Move down: " + PUZ[idx].trim()); dn.disabled = pos === puzOrder.length - 1;
      up.addEventListener("click", function () { move(pos, -1); });
      dn.addEventListener("click", function () { move(pos, 1); });
      li.appendChild(up); li.appendChild(dn); li.appendChild(code);
      ol.appendChild(li);
    });
  }
  function move(pos, d) {
    var t = puzOrder[pos]; puzOrder[pos] = puzOrder[pos + d]; puzOrder[pos + d] = t;
    drawPuzzle();
    var btns = $("puzzle").children[pos + d].querySelectorAll("button");
    (d < 0 ? btns[0] : btns[1]).focus();
  }
  function puzCheck() {
    // Lines with identical text (e.g. "endif" vs "endfunction" are different) count as right if the text matches
    var marks = puzOrder.map(function (idx, pos) { return PUZ[idx] === PUZ[pos]; });
    var right = marks.filter(Boolean).length;
    drawPuzzle(marks);
    $("pz-result").textContent = right === PUZ.length ? "All " + right + " lines in the right place!" : right + " out of " + PUZ.length + " lines in the right place.";
  }

  /* ---------- Events ---------- */

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.speed.addEventListener("input", function () {
    els.speed.setAttribute("aria-valuetext", ["Very slow", "Slow", "Medium", "Fast", "Very fast"][els.speed.value - 1]);
  });
  $("op-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = parseValue(els.value.value);
    if (p.err) { els.error.textContent = p.err; return; }
    els.error.textContent = "";
    run({ kind: "push", value: p.v });
  });
  $("op-pop").addEventListener("click", function () { els.error.textContent = ""; run({ kind: "pop" }); });
  $("op-peek").addEventListener("click", function () { els.error.textContent = ""; run({ kind: "peek" }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-version-btn]"), function (b) {
    b.addEventListener("click", function () { setVersion(b.getAttribute("data-version-btn")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-start]"), function (b) {
    b.addEventListener("click", function () {
      var vals = b.getAttribute("data-start").split(/\s*,\s*/).filter(Boolean);
      var max = +$("max").value;
      if (b.hasAttribute("data-full")) { vals = vals.slice(0, max); }
      else if (vals.length > max) { max = vals.length; $("max").value = String(max); }
      start(vals, max);
    });
  });
  $("max").addEventListener("change", function () {
    var l = steps.length ? steps[steps.length - 1] : state, max = +$("max").value;
    start(l.arr.slice(0, Math.min(count(l), max)), max);
  });
  $("trace-check").addEventListener("click", traceCheck);
  $("trace-clear").addEventListener("click", function () { traceStrip.clear(); $("trace-result").textContent = ""; });
  $("trace-show").addEventListener("click", function () { traceStrip.show(); traceCheck(); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-trace-ver]"), function (b) {
    b.addEventListener("click", function () {
      traceVer = b.getAttribute("data-trace-ver");
      Array.prototype.forEach.call(document.querySelectorAll("[data-trace-ver]"), function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      $("trace-ver-text").textContent = traceVer === "free" ? "the next free space" : "the top item";
      $("trace-top0").textContent = traceVer === "free" ? "2" : "1";
      setupTrace();
      $("trace-result").textContent = "";
    });
  });
  $("calc-check").addEventListener("click", function () {
    var r = calcStrip.check();
    $("calc-result").textContent = r.right + " out of " + r.total + " boxes correct." + (r.right < r.total ? " Remember: T pops the first value, then the second, and pushes second − first." : "");
  });
  $("calc-clear").addEventListener("click", function () { calcStrip.clear(); $("calc-result").textContent = ""; });
  $("calc-show").addEventListener("click", function () { calcStrip.show(); $("calc-check").click(); });
  $("calc-out-check").addEventListener("click", function () {
    var right = 0, rows = document.querySelectorAll("#calc-out tbody tr");
    Array.prototype.forEach.call(rows, function (tr) {
      var r = calc(tr.getAttribute("data-seq").split(" ")), inp = tr.querySelector("input");
      var ok = inp.value.trim() === r.out;
      inp.classList.toggle("right", ok); inp.classList.toggle("wrong", !ok);
      if (ok) { right++; }
    });
    $("calc-out-result").textContent = right + " out of " + rows.length + " correct.";
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-run]"), function (b) {
    b.addEventListener("click", function () { $("calc-seq").value = b.getAttribute("data-run"); runCalc(); });
  });
  $("calc-run-form").addEventListener("submit", function (e) { e.preventDefault(); runCalc(); });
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
  $("sq-check").addEventListener("click", function () { tickCheck("sq", "sq-result"); });
  $("sq-clear").addEventListener("click", function () {
    Array.prototype.forEach.call(document.querySelectorAll("#sq input"), function (i) { i.checked = false; });
    Array.prototype.forEach.call(document.querySelectorAll("#sq tbody tr"), function (tr) { tr.classList.remove("right", "wrong"); });
    $("sq-result").textContent = "";
  });
  $("pz-check").addEventListener("click", puzCheck);
  $("pz-shuffle").addEventListener("click", shuffle);
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  // Fill-the-gaps code questions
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

  setupTrace();
  setupSpot();
  setupCalc();
  shuffle();
  start(["Red", "Blue", "Green"], 6);
})();
