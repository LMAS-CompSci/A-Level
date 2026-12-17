/*
  Circular queue enqueue / dequeue step-through animation
  OCR A-level Computer Science (H446) 1.4.2
  Original animation and teaching content by Andy; restyled for the site.

  How it works: every operation is worked out in advance as a list of
  "frames" (snapshots). The controls move forwards and backwards through
  that list, so stepping back is always exact.
*/
(function () {
  "use strict";

  var N = 6;
  var CODE = {
    enq: ["procedure enqueue(item)", "    if size == queue.length then", "        print(\"Queue is full\")  // or return False", "    else", "        rear = (rear + 1) MOD queue.length", "        queue[rear] = item", "        size = size + 1", "    endif", "endprocedure"],
    deq: ["function dequeue()", "    if size == 0 then", "        return null", "    else", "        item = queue[front]", "        front = (front + 1) MOD queue.length", "        size = size - 1", "        return item", "    endif", "endfunction"]
  };
  var MS = [
    "Checks whether the queue is full",
    "…by comparing size with the capacity (or a pointer test)",
    "…if full, returns False or reports an error",
    "Increments the rear pointer",
    "Wraps rear back to 0 when it passes the last index (MOD)",
    "Adds the item at the rear position"
  ];
  var SPEEDS = [2600, 2100, 1700, 1200, 700];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }

  var S, frames, ops, i = 0, timer = null;
  function snap() { return { q: S.q.slice(), front: S.front, rear: S.rear, size: S.size, fa: S.fa, ra: S.ra }; }
  function add(o) { var f = snap(); f.marks = []; f.op = ops.length - 1; for (var k in o) { f[k] = o[k]; } frames.push(f); }

  /* ---------- Build the frames ---------- */

  function enqueue(item) {
    ops.push({ label: "enqueue(\"" + item + "\")", start: frames.length });
    var m = [];
    add({ code: "enq", line: 0, item: item, calc: "enqueue(\"" + item + "\")", say: "enqueue(\"" + item + "\") is called. Before anything is stored, the procedure must check there is room." });
    var full = S.size === N;
    m.push(0, 1);
    add({ code: "enq", line: 1, item: item, marks: m.slice(), now: 1,
      calc: "size == queue.length  →  " + S.size + " == " + N + "  →  " + (full ? "True" : "False"),
      say: full ? "size is " + N + ", the same as the array length, so the queue is full."
                : "Is the queue full? size is " + S.size + " and the array holds " + N + ", so there is space. Stating this check earns marks by itself." });
    if (full) {
      m.push(2);
      add({ code: "enq", line: 2, item: item, bad: true, marks: m.slice(), now: 2, calc: "\"" + item + "\" rejected: \"Queue is full\"",
        say: "The item is rejected. Notice that front and rear alone cannot spot this: (rear + 1) MOD " + N + " = front is also true when the queue is empty. That is why we keep size." });
      return;
    }
    var old = S.rear, nr = (old + 1) % N, wrap = old + 1 === N;
    S.rear = nr; S.ra += 60; m.push(3, 4);
    add({ code: "enq", line: 4, item: item, hot: nr, marks: m.slice(), now: wrap ? 4 : 3,
      calc: "rear = (" + old + " + 1) MOD " + N + " = " + (old + 1) + " MOD " + N + " = " + nr,
      say: wrap ? "rear was on the last index, " + (N - 1) + ". " + N + " MOD " + N + " = 0, so rear wraps back to the start of the array. This is the step most students leave out."
                : "Move rear on one place. MOD changes nothing this time, but it is the part that makes the queue circular, so it should be in the answer." });
    S.q[nr] = item; m.push(5);
    add({ code: "enq", line: 5, item: item, hot: nr, pop: nr, marks: m.slice(), now: 5, calc: "queue[" + nr + "] = \"" + item + "\"", say: "Store the item in the slot rear now points to." });
    S.size++;
    add({ code: "enq", line: 6, item: item, marks: m.slice(), calc: "size = " + (S.size - 1) + " + 1 = " + S.size, say: "Add 1 to size so the next full check is accurate." });
  }

  function dequeue() {
    ops.push({ label: "dequeue()", start: frames.length });
    add({ code: "deq", line: 0, calc: "dequeue()", say: "dequeue() removes the oldest item: the one front points to." });
    var empty = S.size === 0;
    add({ code: "deq", line: 1, calc: "size == 0  →  " + S.size + " == 0  →  " + (empty ? "True" : "False"), say: empty ? "size is 0, so there is nothing to remove." : "Check the queue is not empty. size is " + S.size + "." });
    if (empty) { add({ code: "deq", line: 2, bad: true, calc: "return null", say: "Nothing to remove, so return null. This mirrors the full check in enqueue()." }); return; }
    var f = S.front, it = S.q[f];
    add({ code: "deq", line: 4, hot: f, calc: "item = queue[" + f + "] = \"" + it + "\"", say: "Read the item at front." });
    S.front = (f + 1) % N; S.fa += 60;
    add({ code: "deq", line: 5, hot: S.front, calc: "front = (" + f + " + 1) MOD " + N + " = " + S.front,
      say: "Move front on one place, using MOD so it can wrap as well. Slot " + f + " is free again. Nothing else in the array moves: only front changes." });
    S.size--;
    add({ code: "deq", line: 6, calc: "size = " + (S.size + 1) + " - 1 = " + S.size, say: "size goes down by 1." });
    add({ code: "deq", line: 7, calc: "return \"" + it + "\"", say: "Return \"" + it + "\". There is room again, so the next enqueue can reuse a freed slot." });
  }

  function build() {
    S = { q: [null, null, "A", "B", "C", null], front: 2, rear: 4, size: 3, fa: 120, ra: 240 };
    frames = []; ops = [];
    ops.push({ label: "Start", start: 0 });
    add({ code: "enq", line: -1, calc: "", say: "The queue holds A, B and C in slots 2 to 4. front (2) points at the oldest item and rear (4) at the newest. Press Step to call enqueue(\"D\")." });
    ["D", "E", "F", "G"].forEach(enqueue); dequeue(); enqueue("G");
  }

  /* ---------- Dial (clock face) ---------- */

  var dial = $("dial");
  function pol(r, a) { return [200 + r * Math.cos((a - 90) * Math.PI / 180), 200 + r * Math.sin((a - 90) * Math.PI / 180)]; }
  function seg(k) {
    var a1 = k * 60 - 27, a2 = k * 60 + 27, R = 150, r = 92;
    var p1 = pol(R, a1), p2 = pol(R, a2), p3 = pol(r, a2), p4 = pol(r, a1);
    return "M" + p1 + "A" + R + " " + R + " 0 0 1 " + p2 + "L" + p3 + "A" + r + " " + r + " 0 0 0 " + p4 + "Z";
  }
  function hand(id, len, lab) {
    return "<g class=\"hand\" id=\"" + id + "\"><line x1=\"200\" y1=\"200\" x2=\"200\" y2=\"" + (200 - len + 15) + "\" stroke-width=\"5\" stroke-linecap=\"round\"/>" +
      "<g class=\"tag\" id=\"" + id + "t\"><circle cx=\"200\" cy=\"" + (200 - len) + "\" r=\"16\"/><text x=\"200\" y=\"" + (200 - len + 6) + "\" text-anchor=\"middle\" font-size=\"17\" font-weight=\"700\">" + lab + "</text></g></g>";
  }
  dial.innerHTML = "<g id=\"segs\"></g><g id=\"labs\"></g><circle class=\"ring\" cx=\"200\" cy=\"200\" r=\"174\"/>" +
    hand("hF", 72, "F") + hand("hR", 48, "R") + "<circle class=\"hub\" cx=\"200\" cy=\"200\" r=\"7\"/>" +
    "<text class=\"wrapnote\" id=\"wrapnote\" x=\"200\" y=\"22\" text-anchor=\"middle\" opacity=\"0\">MOD wraps 5 → 0</text>";
  $("idx").innerHTML = Array.from({ length: N }, function (_, k) { return "<span>[" + k + "]</span>"; }).join("");

  /* ---------- Draw one frame ---------- */

  function render(dir) {
    var f = frames[i], p = frames[i - 1] || f;
    function inQ(k) { return ((k - f.front + N) % N) < f.size; }
    $("segs").innerHTML = f.q.map(function (v, k) {
      return "<path class=\"seg" + (inQ(k) ? " on" : "") + (f.hot === k ? " hot" : "") + "\" d=\"" + seg(k) + "\"/>";
    }).join("");
    $("labs").innerHTML = f.q.map(function (v, k) {
      var xy = pol(121, k * 60), ixy = pol(188, k * 60);
      return "<text class=\"ix\" x=\"" + ixy[0] + "\" y=\"" + (ixy[1] + 5) + "\" text-anchor=\"middle\">[" + k + "]</text>" +
        (v != null ? "<text class=\"val" + (inQ(k) ? "" : " old") + (dir > 0 && f.pop === k ? " popin" : "") + "\" x=\"" + xy[0] + "\" y=\"" + (xy[1] + 10) + "\" text-anchor=\"middle\">" + esc(v) + "</text>" : "");
    }).join("");
    $("hF").style.transform = "rotate(" + f.fa + "deg)"; $("hFt").style.transform = "rotate(" + (-f.fa) + "deg)";
    $("hR").style.transform = "rotate(" + f.ra + "deg)"; $("hRt").style.transform = "rotate(" + (-f.ra) + "deg)";

    var wrapped = (f.code === "enq" && f.line === 4 && f.rear === 0) || (f.code === "deq" && f.line === 5 && f.front === 0);
    $("wrapnote").setAttribute("opacity", wrapped ? 1 : 0);
    $("wrapA").classList.toggle("on", wrapped);
    $("wrapT").textContent = "MOD sends " + (f.code === "deq" ? "front" : "rear") + " from [5] back to [0]";

    $("cells").innerHTML = f.q.map(function (v, k) {
      return "<div class=\"cell" + (inQ(k) ? " on" : v != null ? " old" : "") + (f.hot === k ? " hot" : "") + "\">" + (v != null ? esc(v) : "") + "</div>";
    }).join("");
    var both = f.front === f.rear;
    $("mkF").style.left = (f.front * 100 / N) + "%"; $("mkR").style.left = (f.rear * 100 / N) + "%";
    $("mkF").classList.toggle("both", both); $("mkR").classList.toggle("both", both);
    var desc = "Queue array: " + f.q.map(function (v, k) { return "[" + k + "] " + (inQ(k) ? v : v != null ? v + " (old value, not in the queue)" : "empty"); }).join(", ") + ". front is " + f.front + ", rear is " + f.rear + ".";
    $("strip").setAttribute("aria-label", desc); $("dial").setAttribute("aria-label", desc);

    $("code").innerHTML = CODE[f.code].map(function (t, k) { return "<li" + (k === f.line ? " class=\"active\"" : "") + ">" + esc(t) + "</li>"; }).join("");
    var c = $("calc"); c.textContent = f.calc; c.classList.remove("bad");
    if (f.bad) { if (dir > 0) { void c.offsetWidth; } c.classList.add("bad"); }
    $("say").textContent = f.say;

    var V = [["front", f.front], ["rear", f.rear], ["size", f.size], ["queue.length", N]];
    if (f.item && f.code === "enq") { V.push(["item", "\"" + f.item + "\""]); }
    $("vars").innerHTML = V.map(function (nv) {
      var chg = i > 0 && p[nv[0]] !== undefined && p[nv[0]] !== nv[1];
      return "<div" + (chg ? " class=\"chg\"" : "") + "><dt>" + nv[0] + "</dt><dd>" + esc(nv[1]) + "</dd></div>";
    }).join("");

    if (f.code === "enq" && f.line >= 0) {
      var got = f.marks.length, cap = Math.min(5, got);
      $("ms").innerHTML = "<h3>Mark points for part (b)</h3><ul>" + MS.map(function (t, k) {
        var has = f.marks.indexOf(k) !== -1;
        return "<li class=\"" + (has ? "got" : "") + (f.now === k ? " now" : "") + "\"><i>" + (has ? "✓" : "") + "</i><span>" + t + "</span></li>";
      }).join("") + "</ul><p class=\"tally\">Points described so far: " + got + " → " + cap + " of 5 marks. A full answer only needs five of the six.</p>";
    } else if (f.code === "deq") {
      $("ms").innerHTML = "<h3>Not in part (b)</h3><p class=\"tally\">dequeue() is shown so students see front move and wrap too. The same guard, move, MOD pattern would earn marks in a dequeue question.</p>";
    } else {
      $("ms").innerHTML = "<h3>Mark points for part (b)</h3><ul>" + MS.map(function (t) { return "<li><i></i><span>" + t + "</span></li>"; }).join("") +
        "</ul><p class=\"tally\">Points light up as each step is carried out. 1 mark each, maximum 5.</p>";
    }

    $("prog").textContent = "Step " + (i + 1) + " of " + frames.length + ".";
    $("ops").innerHTML = ops.map(function (o, k) {
      return "<button type=\"button\" class=\"op" + (k === f.op ? " cur" : k < f.op ? " done" : "") + "\" data-s=\"" + o.start + "\"" + (k === f.op ? " aria-current=\"step\"" : "") + ">" + esc(o.label) + "</button>";
    }).join("");
    $("back").disabled = i === 0; $("forward").disabled = i === frames.length - 1;
  }

  /* ---------- Controls ---------- */

  function go(n) { var d = n > i ? 1 : -1; i = Math.max(0, Math.min(frames.length - 1, n)); render(d); }
  function stop() { clearInterval(timer); timer = null; $("play").textContent = "Play"; }
  function delay() { return SPEEDS[$("speed").value - 1]; }
  function play() {
    if (timer) { stop(); return; }
    if (i === frames.length - 1) { go(0); }
    $("play").textContent = "Pause";
    timer = setInterval(function () { if (i >= frames.length - 1) { stop(); return; } go(i + 1); }, delay());
  }
  function custom(fn) {
    stop();
    var f = frames[i];
    frames = frames.slice(0, i + 1);
    ops = ops.filter(function (o) { return o.start <= i; });
    S = { q: f.q.slice(), front: f.front, rear: f.rear, size: f.size, fa: f.fa, ra: f.ra };
    fn(); go(i + 1); play();
  }
  // Reserve each box's tallest height for the whole run (lock-heights.js)
  function lockRun() {
    if (!window.lockHeights) { return; }
    var keep = i;
    window.lockHeights(frames.length, function (k) { i = k; render(0); }, function () { i = keep; render(0); }, "play");
  }
  function reset() { stop(); build(); go(0); lockRun(); }

  $("forward").onclick = function () { stop(); go(i + 1); };
  $("back").onclick = function () { stop(); go(i - 1); };
  $("play").onclick = play;
  $("reset").onclick = reset;
  $("speed").oninput = function () {
    $("speed").setAttribute("aria-valuetext", SPEED_NAMES[$("speed").value - 1]);
    if (timer) { stop(); play(); }
  };
  $("ops").onclick = function (e) { var b = e.target.closest(".op"); if (b) { stop(); go(+b.dataset.s); } };
  $("try-form").onsubmit = function (e) {
    e.preventDefault();
    var v = $("item").value.trim().slice(0, 3) || "X";
    custom(function () { enqueue(v); });
  };
  $("deq").onclick = function () { custom(dequeue); };
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); play(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stop(); go(i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stop(); go(i - 1); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  function setView(v) {
    document.body.classList.toggle("v-straight", v === "s");
    document.body.classList.toggle("v-clock", v === "c");
    $("vS").setAttribute("aria-pressed", v === "s");
    $("vC").setAttribute("aria-pressed", v === "c");
    $("cap").textContent = v === "s" ? "The array as it sits in memory. The last index leads back to the first."
                                     : "The same six-element array, drawn as a ring and as it sits in memory.";
    try { localStorage.setItem("cqView", v); } catch (err) { /* private browsing */ }
  }
  $("vS").onclick = function () { setView("s"); };
  $("vC").onclick = function () { setView("c"); };
  var v0 = "s"; try { v0 = localStorage.getItem("cqView") || "s"; } catch (err) { /* ignore */ }
  setView(v0);

  build(); render(1); lockRun();
})();
