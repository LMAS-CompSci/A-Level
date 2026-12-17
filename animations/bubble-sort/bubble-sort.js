/*
  Bubble sort step-through animation
  OCR A-level Computer Science (H446) 2.3.1

  How it works: the whole sort is worked out in advance as a list of
  "steps" (snapshots). The controls simply move forwards and backwards
  through that list, so stepping back is always exact.
*/
(function () {
  "use strict";

  var PSEUDOCODE = [
    "procedure bubbleSort(items)",
    "    n = items.length",
    "    swapped = true",
    "    while swapped == true",
    "        swapped = false",
    "        for i = 0 to n - 2",
    "            if items[i] > items[i + 1] then",
    "                temp = items[i]",
    "                items[i] = items[i + 1]",
    "                items[i + 1] = temp",
    "                swapped = true",
    "            endif",
    "        next i",
    "        n = n - 1",
    "    endwhile",
    "endprocedure"
  ];

  // Milliseconds between steps for speed settings 1 to 5
  var SPEEDS = [1800, 1200, 800, 450, 200];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  var els = {
    stage: document.getElementById("stage"),
    status: document.getElementById("status"),
    code: document.getElementById("code"),
    play: document.getElementById("play"),
    back: document.getElementById("back"),
    forward: document.getElementById("forward"),
    reset: document.getElementById("reset"),
    speed: document.getElementById("speed"),
    random: document.getElementById("random"),
    form: document.getElementById("custom-form"),
    custom: document.getElementById("custom"),
    error: document.getElementById("custom-error"),
    pass: document.getElementById("stat-pass"),
    comp: document.getElementById("stat-comp"),
    swap: document.getElementById("stat-swap"),
    step: document.getElementById("stat-step")
  };

  var steps = [];
  var current = 0;
  var timer = null;
  var barEls = {};   // bar element for each item id
  var maxValue = 1;

  /* ---------- Build the list of steps ---------- */

  function snapshot(items, extra) {
    var s = {
      items: items.map(function (it) { return { id: it.id, value: it.value }; }),
      compare: [],
      swap: [],
      sorted: [],
      lines: [],
      message: "",
      pass: 0,
      comparisons: 0,
      swaps: 0
    };
    for (var k in extra) { s[k] = extra[k]; }
    return s;
  }

  function buildSteps(values) {
    var items = values.map(function (v, i) { return { id: i, value: v }; });
    var out = [];
    var n = items.length;
    var swapped = true;
    var pass = 0, comparisons = 0, swaps = 0;
    var sorted = [];

    out.push(snapshot(items, {
      lines: [1, 2, 3],
      message: "Start: the list has " + n + " items. We set n = " + n + " and swapped = true so the loop runs at least once."
    }));

    while (swapped) {
      pass++;
      swapped = false;
      out.push(snapshot(items, {
        lines: [4, 5], sorted: sorted.slice(), pass: pass, comparisons: comparisons, swaps: swaps,
        message: "Pass " + pass + " begins. Set swapped = false. We will compare positions 0 to " + (n - 1) + "."
      }));

      for (var i = 0; i <= n - 2; i++) {
        comparisons++;
        var a = items[i].value, b = items[i + 1].value;
        var needsSwap = a > b;
        out.push(snapshot(items, {
          lines: [6, 7], compare: [i, i + 1], sorted: sorted.slice(), pass: pass, comparisons: comparisons, swaps: swaps,
          message: "Compare items[" + i + "] = " + a + " with items[" + (i + 1) + "] = " + b + ". " +
            (needsSwap ? "Is " + a + " > " + b + "? Yes, so they need swapping."
                       : "Is " + a + " > " + b + "? No, so leave them where they are.")
        }));

        if (needsSwap) {
          var temp = items[i];
          items[i] = items[i + 1];
          items[i + 1] = temp;
          swaps++;
          swapped = true;
          out.push(snapshot(items, {
            lines: [8, 9, 10, 11], swap: [i, i + 1], sorted: sorted.slice(), pass: pass, comparisons: comparisons, swaps: swaps,
            message: "Swap them using temp. " + a + " moves to position " + (i + 1) + " and " + b + " moves to position " + i + ". Set swapped = true."
          }));
        }
      }

      sorted.push(n - 1);
      out.push(snapshot(items, {
        lines: [13, 14], sorted: sorted.slice(), pass: pass, comparisons: comparisons, swaps: swaps,
        message: "End of pass " + pass + ". " + items[n - 1].value + " is now in its final place at position " + (n - 1) +
          ", so n goes down to " + (n - 1) + ". " +
          (swapped ? "There was at least one swap, so we need another pass."
                   : "There were no swaps in this pass, so the list must be sorted.")
      }));
      n--;
    }

    var all = items.map(function (_, idx) { return idx; });
    out.push(snapshot(items, {
      lines: [15, 16], sorted: all, pass: pass, comparisons: comparisons, swaps: swaps,
      message: "Finished! The list is sorted after " + pass + (pass === 1 ? " pass, " : " passes, ") +
        comparisons + " comparisons and " + swaps + (swaps === 1 ? " swap." : " swaps.")
    }));
    return out;
  }

  /* ---------- Drawing ---------- */

  function setupBars(values) {
    els.stage.innerHTML = "";
    barEls = {};
    maxValue = Math.max.apply(null, values);
    values.forEach(function (v, i) {
      var bar = document.createElement("div");
      bar.className = "bar";
      bar.setAttribute("aria-hidden", "true");
      var label = document.createElement("span");
      label.className = "val";
      var idx = document.createElement("span");
      idx.className = "idx";
      bar.appendChild(label);
      bar.appendChild(idx);
      els.stage.appendChild(bar);
      barEls[i] = bar;
    });
  }

  function render() {
    var s = steps[current];
    var count = s.items.length;
    var gapPct = 1.5;
    var widthPct = (100 - gapPct * (count - 1)) / count;

    s.items.forEach(function (it, pos) {
      var bar = barEls[it.id];
      bar.style.left = (pos * (widthPct + gapPct)) + "%";
      bar.style.width = widthPct + "%";
      bar.style.height = Math.max(12, (it.value / maxValue) * 88) + "%";
      bar.querySelector(".val").textContent = it.value;
      bar.querySelector(".idx").textContent = "[" + pos + "]";
      bar.classList.toggle("compare", s.compare.indexOf(pos) !== -1);
      bar.classList.toggle("swap", s.swap.indexOf(pos) !== -1);
      bar.classList.toggle("sorted", s.sorted.indexOf(pos) !== -1 && s.swap.indexOf(pos) === -1 && s.compare.indexOf(pos) === -1);
    });

    els.stage.setAttribute("aria-label", "List: " + s.items.map(function (it) { return it.value; }).join(", "));

    Array.prototype.forEach.call(els.code.children, function (li, i) {
      li.classList.toggle("active", s.lines.indexOf(i + 1) !== -1);
    });

    els.status.textContent = s.message;
    els.pass.textContent = s.pass;
    els.comp.textContent = s.comparisons;
    els.swap.textContent = s.swaps;
    els.step.textContent = current + " / " + (steps.length - 1);

    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
  }

  /* ---------- Controls ---------- */

  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
    els.play.textContent = current === steps.length - 1 ? "Replay" : "Play";
    els.play.setAttribute("aria-pressed", "false");
  }

  function tick() {
    if (current < steps.length - 1) {
      current++;
      render();
      timer = setTimeout(tick, SPEEDS[els.speed.value - 1]);
    } else {
      stop();
    }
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
  function load(values) {
    stop();
    steps = buildSteps(values);
    current = 0;
    setupBars(values);
    render();
    lockRun();
    stop();
  }

  function randomList() {
    var size = 8, list = [];
    for (var i = 0; i < size; i++) { list.push(1 + Math.floor(Math.random() * 99)); }
    return list;
  }

  function parseCustom(text) {
    var parts = text.split(/[\s,]+/).filter(function (p) { return p !== ""; });
    if (parts.length < 2 || parts.length > 12) { return "Please enter between 2 and 12 numbers."; }
    var nums = [];
    for (var i = 0; i < parts.length; i++) {
      if (!/^\d+$/.test(parts[i])) { return "\"" + parts[i] + "\" is not a whole number."; }
      var n = parseInt(parts[i], 10);
      if (n < 1 || n > 99) { return "Numbers must be between 1 and 99."; }
      nums.push(n);
    }
    return nums;
  }

  /* ---------- Start up ---------- */

  PSEUDOCODE.forEach(function (line) {
    var li = document.createElement("li");
    li.textContent = line;
    els.code.appendChild(li);
  });

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.random.addEventListener("click", function () { els.error.textContent = ""; load(randomList()); });
  els.speed.addEventListener("input", function () {
    els.speed.setAttribute("aria-valuetext", SPEED_NAMES[els.speed.value - 1]);
  });
  els.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var result = parseCustom(els.custom.value);
    if (typeof result === "string") { els.error.textContent = result; return; }
    els.error.textContent = "";
    load(result);
  });

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  load([5, 1, 4, 2, 8, 3]);
})();
