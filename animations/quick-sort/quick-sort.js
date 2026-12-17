/*
  Quick sort step-through animation
  OCR A-level Computer Science (H446) 2.3.1

  Follows OCR's quick sort (last item as pivot) line by line, including the
  main program call, and shows the call stack so the recursion can be seen.

  How it works: the whole sort is worked out in advance as a list of
  "steps" (snapshots). The controls simply move forwards and backwards
  through that list, so stepping back is always exact.
*/
(function () {
  "use strict";

  var PSEUDOCODE = [
    "function partition(array, low, high)",
    "    pivot = array[high]",
    "    index = low - 1",
    "    for count = low to high-1",
    "        if array[count] < pivot then",
    "            index = index + 1",
    "            temp = array[index]",
    "            array[index] = array[count]",
    "            array[count] = temp",
    "        endif",
    "    next count",
    "    temp = array[index + 1]",
    "    array[index + 1] = array[high]",
    "    array[high] = temp",
    "    return index + 1",
    "endfunction",
    "",
    "function quickSort(array, low, high)",
    "    if low < high then",
    "        partitionIndex = partition(array, low, high)",
    "        quickSort(array, low, partitionIndex - 1)",
    "        quickSort(array, partitionIndex + 1, high)",
    "    endif",
    "endfunction"
  ];
  // Not part of OCR's code: how the program uses it. Shown in its own box so
  // the line numbers above match OCR's 01 to 24.
  var MAIN_CODE = [
    "quickSort(numbers, 0, numbers.length-1)",
    "print(numbers)"
  ];
  var L = { pivot: 2, index: 3, loop: [4, 5], swapIn: [6, 7, 8, 9], pivotSwap: [12, 13, 14], ret: 15,
            qsCall: 18, qsIf: 19, qsPart: 20, qsLeft: 21, qsRight: 22, qsReturn: [23, 24],
            mainCall: 101, mainPrint: 102 };

  // Milliseconds between steps for speed settings 1 to 5
  var SPEEDS = [1800, 1200, 800, 450, 200];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  var els = {
    stage: $("stage"), status: $("status"), code: $("code"), mainCode: $("main-code"), stack: $("callstack"), console: $("console"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    random: $("random"), form: $("custom-form"), custom: $("custom"), error: $("custom-error"),
    low: $("stat-low"), high: $("stat-high"), pivot: $("stat-pivot"), index: $("stat-index"),
    count: $("stat-count"), pi: $("stat-pi"), comp: $("stat-comp"), step: $("stat-step")
  };

  var descending = false;
  var pivotChoice = "last";   // "last" is OCR's code; "first" and "middle" add extra lines
  // Extra lines (not OCR's) that move the chosen pivot to the end, so the
  // rest of OCR's partition works unchanged. Line ids 201 to 204.
  var EXTRA = {
    first: ["    pivotIndex = low"],
    middle: ["    pivotIndex = (low + high) DIV 2"],
    move: ["    temp = array[pivotIndex]", "    array[pivotIndex] = array[high]", "    array[high] = temp"]
  };
  var values = [];
  var steps = [];
  var current = 0;
  var timer = null;
  var barEls = {}, rangeEl = null, idxPtr = null, cntPtr = null;
  var maxValue = 1;

  /* ---------- Build the list of steps ---------- */

  function buildSteps(values) {
    var op = descending ? ">" : "<";
    var word = descending ? "bigger" : "smaller";
    var a = values.map(function (v, i) { return { id: i, value: v }; });
    var n = a.length;
    var out = [];
    var frames = [];       // the call stack: { fn, low, high, pi, part, pivot, index, count }
    var finals = [];       // positions known to be in their final place
    var comparisons = 0;
    var printed = null;

    function frameText(f) {
      if (f.fn === "partition") {
        return { call: "partition(array, " + f.low + ", " + f.high + ")",
                 note: f.pivot === null ? "" : "pivot = " + f.pivot };
      }
      var note = "";
      if (f.pi !== null) {
        note = "partitionIndex = " + f.pi +
          (f.part === "left" ? ", sorting the left part" : f.part === "right" ? ", sorting the right part" : "");
      }
      return { call: "quickSort(array, " + f.low + ", " + f.high + ")", note: note };
    }

    function top(fn) {
      for (var i = frames.length - 1; i >= 0; i--) { if (!fn || frames[i].fn === fn) { return frames[i]; } }
      return null;
    }

    function state(extra) {
      var t = top();
      var p = t && t.fn === "partition" ? t : null;
      var q = top("quickSort");
      var s = {
        items: a.map(function (it) { return { id: it.id, value: it.value }; }),
        stack: frames.map(frameText).reverse(),
        finals: finals.slice(),
        low: t ? t.low : null, high: t ? t.high : null,
        pivot: p ? p.pivot : null, pivotPos: p && p.pivot !== null ? p.high : -1,
        index: p ? p.index : null, count: p ? p.count : null,
        pi: q ? q.pi : null,
        inPartition: !!p,
        compare: [], swap: [],
        comparisons: comparisons, printed: printed,
        lines: [], message: ""
      };
      for (var k in extra) { s[k] = extra[k]; }
      return s;
    }

    function partition(low, high) {
      var f = { fn: "partition", low: low, high: high, pivot: null, index: null, count: null };
      frames.push(f);
      if (pivotChoice !== "last") {
        var pIdx = pivotChoice === "first" ? low : Math.floor((low + high) / 2);
        out.push(state({ lines: [1, 201], pivotPos: -1, compare: [pIdx],
          message: "partition(array, " + low + ", " + high + ") starts. " +
            (pivotChoice === "first" ? "We want the FIRST item as the pivot: pivotIndex = low = " + low + "."
              : "We want the MIDDLE item as the pivot: pivotIndex = (" + low + " + " + high + ") DIV 2 = " + pIdx + ".") +
            " Its value is " + a[pIdx].value + "." }));
        var tp = a[pIdx]; a[pIdx] = a[high]; a[high] = tp;
        out.push(state({ lines: [202, 203, 204], swap: pIdx === high ? [high] : [pIdx, high],
          message: (pIdx === high ? "The chosen pivot is already at the end, so it is swapped with itself."
            : "Swap it with array[" + high + "] so the pivot " + a[high].value + " is at the end.") +
            " Now OCR's code from line 02 works exactly as before." }));
      }
      f.pivot = a[high].value;
      out.push(state({ lines: pivotChoice === "last" ? [1, L.pivot] : [L.pivot],
        message: "partition(array, " + low + ", " + high + ") starts. The pivot is the last item in this part: pivot = array[" + high + "] = " + f.pivot + "." }));
      f.index = low - 1;
      out.push(state({ lines: [L.index],
        message: "index = low - 1 = " + f.index + ". index marks the end of the \"" + word + " than pivot\" section, which is empty so far." }));

      for (var c = low; c <= high - 1; c++) {
        f.count = c;
        comparisons++;
        var v = a[c].value;
        var smaller = descending ? v > f.pivot : v < f.pivot;
        out.push(state({ lines: L.loop, compare: [c, high],
          message: "count = " + c + ". Is array[" + c + "] " + op + " pivot? " + v + " " + op + " " + f.pivot + " is " + (smaller ? "True" : "False") + ". " +
            (smaller ? "It belongs in the " + word + " section." : "Leave it where it is, in the \"not " + word + "\" section.") }));
        if (smaller) {
          f.index++;
          var i = f.index;
          var t = a[i]; a[i] = a[c]; a[c] = t;
          out.push(state({ lines: L.swapIn, swap: i === c ? [i] : [i, c],
            message: "index goes up to " + i + ". " +
              (i === c ? "index and count are both " + i + ", so array[" + i + "] is swapped with itself. Nothing moves."
                       : "Swap array[" + i + "] and array[" + c + "]: " + a[i].value + " moves into the " + word + " section and " + a[c].value + " moves to position " + c + ".") }));
        }
      }
      f.count = null;

      var p = f.index + 1;
      var t2 = a[p]; a[p] = a[high]; a[high] = t2;
      out.push(state({ lines: L.pivotSwap, swap: p === high ? [p] : [p, high], pivotPos: p,
        message: "The loop has finished. Swap the pivot into position index + 1 = " + p + "." +
          (p === high ? " It is already there, so it is swapped with itself." : "") +
          " Everything to its left is " + word + " and everything to its right is not." }));
      finals.push(p);
      out.push(state({ lines: [L.ret], pivotPos: -1,
        message: "Return index + 1 = " + p + ". The pivot " + a[p].value + " is now in its final place and will never move again." }));
      frames.pop();
      return p;
    }

    function quickSort(low, high) {
      var f = { fn: "quickSort", low: low, high: high, pi: null, part: null };
      frames.push(f);
      var go = low < high;
      if (low === high) { finals.push(low); }   // a part of one item is already in its final place
      out.push(state({ lines: [L.qsCall, L.qsIf],
        message: "quickSort(array, " + low + ", " + high + ") is called. Is low < high? " + low + " < " + high + " is " + (go ? "True" : "False") + ". " +
          (go ? "This part has more than one item, so it needs sorting."
              : low === high ? "This part has just one item, so it is already sorted. This is the base case."
                             : "This part is empty, so there is nothing to sort. This is also the base case.") }));
      if (go) {
        out.push(state({ lines: [L.qsPart], message: "Call partition(array, " + low + ", " + high + ") to put a pivot in its final place." }));
        var pi = partition(low, high);
        f.pi = pi;
        out.push(state({ lines: [L.qsPart], message: "Back in quickSort(array, " + low + ", " + high + "): partitionIndex = " + pi + "." }));
        f.part = "left";
        out.push(state({ lines: [L.qsLeft],
          message: "Sort the left part, positions " + low + " to " + (pi - 1) + ", with a recursive call: quickSort(array, " + low + ", " + (pi - 1) + ")." }));
        quickSort(low, pi - 1);
        f.part = "right";
        out.push(state({ lines: [L.qsRight],
          message: "Back in quickSort(array, " + low + ", " + high + "). Now sort the right part, positions " + (pi + 1) + " to " + high +
            ": quickSort(array, " + (pi + 1) + ", " + high + ")." }));
        quickSort(pi + 1, high);
        f.part = null;
      }
      out.push(state({ lines: L.qsReturn,
        message: "quickSort(array, " + low + ", " + high + ") reaches endfunction, so it finishes and is removed from the call stack. " +
          "It does not return a value: it has changed the list itself (sorted in place)." }));
      frames.pop();
    }

    out.push(state({ lines: [L.mainCall],
      message: "The main program calls quickSort(numbers, 0, " + (n - 1) + ") to sort the whole list, from position 0 to position " + (n - 1) + "." }));
    quickSort(0, n - 1);
    printed = "[" + a.map(function (it) { return it.value; }).join(", ") + "]";
    var all = a.map(function (_, i) { return i; });
    out.push(state({ lines: [L.mainPrint], finals: all,
      message: "Finished! quickSort returned nothing, but numbers has been sorted in place, so print(numbers) shows the sorted list. It took " + comparisons +
        (comparisons === 1 ? " comparison." : " comparisons.") }));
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
    rangeEl = document.createElement("div");
    rangeEl.className = "range";
    rangeEl.setAttribute("aria-hidden", "true");
    els.stage.appendChild(rangeEl);
    idxPtr = document.createElement("div");
    idxPtr.className = "qptr index hidden";
    idxPtr.setAttribute("aria-hidden", "true");
    cntPtr = document.createElement("div");
    cntPtr.className = "qptr count hidden";
    cntPtr.setAttribute("aria-hidden", "true");
    els.stage.appendChild(idxPtr);
    els.stage.appendChild(cntPtr);
  }

  function show(el, value, prev) {
    var text = value === null || value === undefined ? "–" : String(value);
    el.textContent = text;
    var before = prev === undefined || prev === null ? "–" : String(prev);
    el.classList.toggle("changed", current > 0 && text !== before);
  }

  function render() {
    var s = steps[current];
    var p = current > 0 ? steps[current - 1] : {};
    var count = s.items.length;
    var gapPct = 1.5;
    var cols = count + 1;                 // one spare column on the left for index = -1
    var widthPct = (100 - gapPct * cols) / cols;
    function leftOf(pos) { return (pos + 1) * (widthPct + gapPct); }

    s.items.forEach(function (it, pos) {
      var bar = barEls[it.id];
      var isFinal = s.finals.indexOf(pos) !== -1;
      var inRange = s.low !== null && pos >= s.low && pos <= s.high;
      var isCompare = s.compare.indexOf(pos) !== -1;
      var isSwap = s.swap.indexOf(pos) !== -1;
      var isPivot = pos === s.pivotPos;
      var less = s.inPartition && s.index !== null && pos >= s.low && pos <= s.index;
      var more = s.inPartition && s.index !== null && s.count !== null && pos > s.index && pos < s.count;
      bar.style.left = leftOf(pos) + "%";
      bar.style.width = widthPct + "%";
      bar.style.height = Math.max(12, (it.value / maxValue) * 88) + "%";
      bar.querySelector(".val").textContent = it.value;
      bar.querySelector(".idx").textContent = "[" + pos + "]";
      bar.classList.toggle("swap", isSwap);
      bar.classList.toggle("compare", isCompare && !isSwap && !isPivot);
      bar.classList.toggle("pivot", isPivot && !isSwap);
      bar.classList.toggle("less", less && !isSwap && !isCompare);
      bar.classList.toggle("more", more && !isSwap && !isCompare);
      bar.classList.toggle("sorted", isFinal && !isSwap && !isCompare && !isPivot);
      bar.classList.toggle("outside", s.low !== null && !inRange && !isFinal);
    });

    if (s.low !== null && s.low <= s.high) {
      rangeEl.style.opacity = "1";
      rangeEl.style.left = leftOf(s.low) + "%";
      rangeEl.style.width = (leftOf(s.high) - leftOf(s.low) + widthPct) + "%";
    } else {
      rangeEl.style.opacity = "0";
    }

    function placePtr(el, label, pos) {
      if (pos === null || pos === undefined) { el.classList.add("hidden"); return; }
      el.classList.remove("hidden");
      el.style.left = leftOf(pos) + "%";
      el.style.width = widthPct + "%";
      el.textContent = label;
    }
    placePtr(idxPtr, "index", s.index);
    placePtr(cntPtr, "count", s.count);
    var same = s.index !== null && s.index === s.count;
    idxPtr.classList.toggle("shift-left", same);
    cntPtr.classList.toggle("shift-right", same);

    els.stage.setAttribute("aria-label", "List: " + s.items.map(function (it) { return it.value; }).join(", ") +
      (s.low !== null ? ". Working on positions " + s.low + " to " + s.high : ""));

    // Call stack as a row, oldest call (the main program) on the left
    els.stack.innerHTML = "";
    var mainLi = document.createElement("li");
    mainLi.textContent = "main program";
    var mn = document.createElement("span");
    mn.className = "frame-note";
    mn.textContent = "quickSort(numbers, 0, " + (count - 1) + ")";
    mainLi.appendChild(mn);
    els.stack.appendChild(mainLi);
    s.stack.slice().reverse().forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = f.call;
      if (f.note) {
        var note = document.createElement("span");
        note.className = "frame-note";
        note.textContent = f.note;
        li.appendChild(note);
      }
      els.stack.appendChild(li);
    });

    Array.prototype.forEach.call(els.code.children, function (li) {
      li.classList.toggle("active", s.lines.indexOf(parseInt(li.getAttribute("data-line"), 10)) !== -1);
    });
    Array.prototype.forEach.call(els.mainCode.children, function (li, i) {
      li.classList.toggle("active", s.lines.indexOf(101 + i) !== -1);
    });

    els.console.textContent = s.printed || "";
    els.status.textContent = s.message;
    show(els.low, s.low, p.low);
    show(els.high, s.high, p.high);
    show(els.pivot, s.pivot, p.pivot);
    show(els.index, s.index, p.index);
    show(els.count, s.count, p.count);
    show(els.pi, s.pi, p.pi);
    els.comp.textContent = s.comparisons;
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
  function load(vals) {
    stop();
    values = vals;
    steps = buildSteps(values);
    current = 0;
    setupBars(values);
    els.custom.value = values.join(", ");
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
    if (parts.length < 2 || parts.length > 10) { return "Please enter between 2 and 10 numbers."; }
    var nums = [];
    for (var i = 0; i < parts.length; i++) {
      if (!/^\d+$/.test(parts[i])) { return "\"" + parts[i] + "\" is not a whole number."; }
      var n = parseInt(parts[i], 10);
      if (n < 1 || n > 99) { return "Numbers must be between 1 and 99."; }
      nums.push(n);
    }
    return nums;
  }

  /* ---------- Exam question helpers ---------- */

  // Jump to the first step that uses a line of the code, and bring the animation into view
  function jumpToLine(line) {
    stop();
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].lines.indexOf(line) !== -1) { current = i; break; }
    }
    render();
    stop();
    document.getElementById("vis-h").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-load]"), function (btn) {
    btn.addEventListener("click", function () {
      var vals = btn.getAttribute("data-load").split(/\s*,\s*/).map(Number);
      if (descBox.checked) { descBox.checked = false; descBox.dispatchEvent(new Event("change")); }
      load(vals);
      jumpToLine(1);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-jump]"), function (btn) {
    btn.addEventListener("click", function () { jumpToLine(parseInt(btn.getAttribute("data-jump"), 10)); });
  });

  Array.prototype.forEach.call(document.querySelectorAll("input[name=pivot]"), function (r) {
    r.addEventListener("change", function () {
      if (!r.checked) { return; }
      pivotChoice = r.value;
      document.body.setAttribute("data-pivot", pivotChoice);
      showCode();
      load(values);
    });
  });

  var descBox = document.getElementById("descending");
  document.getElementById("try-desc").addEventListener("click", function () {
    if (!descBox.checked) { descBox.checked = true; descBox.dispatchEvent(new Event("change")); }
    jumpToLine(5);
  });
  descBox.addEventListener("change", function () {
    descending = descBox.checked;
    document.body.classList.toggle("desc", descending);
    showCode();
    load(values);
  });

  /* ---------- Start up ---------- */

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
    if (line === "") { li.appendChild(document.createTextNode(" ")); }
    var indent = line.length - line.replace(/^ +/, "").length;
    li.style.paddingLeft = "calc(2.3em + " + (indent + 4) + "ch)";
    li.style.textIndent = "calc(-2.3em - " + (indent + 4) + "ch)";
    return li;
  }
  function showCode() {
    els.code.innerHTML = "";
    PSEUDOCODE.forEach(function (line, i) {
      if (i === 4 && descending) { line = line.replace("<", ">"); }
      var li = codeLine(line);
      li.setAttribute("data-line", i + 1);
      if (i === 4 && descending) { li.classList.add("edited"); }
      els.code.appendChild(li);
      if (i === 0 && pivotChoice !== "last") {
        EXTRA[pivotChoice].concat(EXTRA.move).forEach(function (extra, k) {
          var x = codeLine(extra);
          x.classList.add("extra");
          x.setAttribute("data-line", 201 + k);
          els.code.appendChild(x);
        });
      }
    });
  }
  showCode();
  MAIN_CODE.forEach(function (line) { els.mainCode.appendChild(codeLine(line)); });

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

  load([6, 3, 8, 1, 9, 2, 7, 5]);
})();
