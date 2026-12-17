/*
  Binary search step-through animation
  OCR A-level Computer Science (H446) 2.3.1

  Follows OCR's binary search pseudocode line by line.

  How it works: the whole search is worked out in advance as a list of
  "steps" (snapshots). The controls simply move forwards and backwards
  through that list, so stepping back is always exact.
*/
(function () {
  "use strict";

  var PSEUDOCODE = [
    "function BinarySearch(searchList, searchItem)",
    "    startPointer = 0",
    "    endPointer = searchList.length-1",
    "    while startPointer <= endPointer",
    "        midPoint = (startPointer + endPointer) DIV 2",
    "        print(\"Mid-point Checked: \" + searchList[midPoint])",
    "        if searchList[midPoint] < searchItem then",
    "            startPointer = midPoint + 1",
    "        elseif searchList[midPoint] > searchItem then",
    "            endPointer = midPoint - 1",
    "        elseif searchList[midPoint] == searchItem then",
    "            return \"Item found @ \" + midPoint",
    "        endif",
    "    endwhile",
    "    return \"Item not found\"",
    "endfunction"
  ];

  // Milliseconds between steps for speed settings 1 to 5
  var SPEEDS = [1800, 1200, 800, 450, 200];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  var els = {
    stage: $("stage"),
    item: $("search-item"),
    status: $("status"),
    code: $("code"),
    console: $("console"),
    play: $("play"),
    back: $("back"),
    forward: $("forward"),
    reset: $("reset"),
    speed: $("speed"),
    random: $("random"),
    form: $("custom-form"),
    custom: $("custom"),
    target: $("target"),
    error: $("custom-error"),
    start: $("stat-start"),
    end: $("stat-end"),
    mid: $("stat-mid"),
    checks: $("stat-checks"),
    step: $("stat-step"),
    predictForm: $("predict-form"),
    predict: $("predict"),
    predictItem: $("predict-item"),
    predictResult: $("predict-result")
  };

  var list = [];
  var searchItem = 0;
  var steps = [];
  var current = 0;
  var timer = null;
  var cellEls = [], idxEls = [], ptrEls = {};

  /* ---------- Build the list of steps ---------- */

  function buildSteps(searchList, item) {
    var out = [];
    var start = null, end = null, mid = null;
    var checks = 0;
    var output = [];
    var returned = null;
    var found = -1;
    var ranges = [];        // start and end before each mid-point is checked
    out.ranges = ranges;

    function state(extra) {
      var s = {
        start: start, end: end, mid: mid, checks: checks,
        output: output.slice(), returned: returned, found: found,
        lines: [], message: "", checking: false, midGuess: null
      };
      for (var k in extra) { s[k] = extra[k]; }
      return s;
    }

    out.push(state({
      lines: [1],
      message: "Search the list of " + searchList.length + " items for " + item + ". The list is in order, smallest first, so binary search can be used."
    }));

    start = 0;
    end = searchList.length - 1;
    out.push(state({
      lines: [2, 3],
      message: "startPointer = 0 and endPointer = " + end + " (the last position). At first the whole list could hold " + item + "."
    }));

    while (true) {
      var going = start <= end;
      out.push(state({
        lines: [4],
        message: "Is startPointer <= endPointer? " + start + " <= " + end + " is " + (going ? "True" : "False") + ". " +
          (going ? "There are still items left to search, so go round the loop."
                 : "The pointers have crossed, so there is nothing left to search. The loop stops.")
      }));
      if (!going) { break; }

      var total = start + end;
      if (total % 2 === 1) {
        // Odd total: show the tempting answer first, then what DIV really gives
        out.push(state({
          lines: [5], midGuess: total / 2,
          message: "midPoint = (" + start + " + " + end + ") DIV 2. Careful: " + total + " / 2 = " + (total / 2) +
            ", but there is no position " + (total / 2) + " in a list! Positions are whole numbers."
        }));
        mid = Math.floor(total / 2);
        out.push(state({
          lines: [5],
          message: "DIV does not make a decimal. " + total + " DIV 2 = " + mid + " remainder 1 (2 × " + mid + " = " + (2 * mid) + ", with 1 left over). " +
            "DIV keeps the " + mid + " and throws the remainder away, so midPoint = " + mid + ", not " + (mid + 1) + "."
        }));
      } else {
        mid = total / 2;
        out.push(state({
          lines: [5],
          message: "midPoint = (" + start + " + " + end + ") DIV 2 = " + total + " DIV 2 = " + mid +
            ". " + total + " is even, so there is no remainder this time."
        }));
      }
      ranges.push({ start: start, end: end });

      checks++;
      var v = searchList[mid];
      output.push("Mid-point Checked: " + v);
      out.push(state({
        lines: [6], checking: true,
        message: "Print the value at the mid-point: searchList[" + mid + "] = " + v + "."
      }));

      if (v < item) {
        out.push(state({
          lines: [7], checking: true,
          message: "Is " + v + " < " + item + "? True. So " + item + " can only be to the right of the mid-point."
        }));
        start = mid + 1;
        out.push(state({
          lines: [8],
          message: "startPointer = midPoint + 1 = " + start + ". Everything from position " + mid + " leftwards is ruled out."
        }));
      } else if (v > item) {
        out.push(state({
          lines: [7, 9], checking: true,
          message: "Is " + v + " < " + item + "? False. Is " + v + " > " + item + "? True. So " + item + " can only be to the left of the mid-point."
        }));
        end = mid - 1;
        out.push(state({
          lines: [10],
          message: "endPointer = midPoint - 1 = " + end + ". Everything from position " + mid + " rightwards is ruled out."
        }));
      } else {
        out.push(state({
          lines: [7, 9, 11], checking: true,
          message: "Is " + v + " < " + item + "? False. Is " + v + " > " + item + "? False. Is " + v + " == " + item + "? True."
        }));
        found = mid;
        returned = "Item found @ " + mid;
        out.push(state({
          lines: [12],
          message: "Found it! Return \"Item found @ " + mid + "\". The function ends straight away, after checking " +
            checks + (checks === 1 ? " mid-point." : " mid-points.")
        }));
        return out;
      }
    }

    returned = "Item not found";
    out.push(state({
      lines: [14, 15],
      message: item + " is not in the list. Return \"Item not found\" after checking " +
        checks + (checks === 1 ? " mid-point." : " mid-points.")
    }));
    return out;
  }

  /* ---------- Drawing ---------- */

  function setupStage() {
    els.stage.innerHTML = "";
    cellEls = []; idxEls = []; ptrEls = {};
    var cols = list.length + 2;      // one spare column each side for pointers that go past the ends
    var w = 100 / cols;
    list.forEach(function (v, i) {
      var idx = document.createElement("div");
      idx.className = "idx";
      idx.textContent = "[" + i + "]";
      idx.style.left = ((i + 1) * w) + "%";
      idx.style.width = w + "%";
      var cell = document.createElement("div");
      cell.className = "cell";
      cell.textContent = v;
      cell.style.left = ((i + 1) * w + w * 0.06) + "%";
      cell.style.width = (w * 0.88) + "%";
      els.stage.appendChild(idx);
      els.stage.appendChild(cell);
      idxEls.push(idx);
      cellEls.push(cell);
    });
    ["start", "mid", "end"].forEach(function (name) {
      var p = document.createElement("div");
      p.className = "ptr " + name + " hidden";
      p.setAttribute("aria-hidden", "true");
      p.style.width = w + "%";
      els.stage.appendChild(p);
      ptrEls[name] = p;
    });
  }

  // On narrow screens show index numbers without brackets so they fit
  function fitIndexes() {
    var narrow = els.stage.clientWidth / (list.length + 2) < 30;
    idxEls.forEach(function (el, i) { el.textContent = narrow ? String(i) : "[" + i + "]"; });
  }
  window.addEventListener("resize", fitIndexes);

  function placePointer(name, label, value) {
    var p = ptrEls[name];
    if (value === null) { p.classList.add("hidden"); return; }
    var w = 100 / (list.length + 2);
    p.classList.remove("hidden");
    p.style.left = ((value + 1) * w) + "%";
    p.textContent = label + " " + value;
  }

  function show(el, value, prev) {
    var text = value === null ? "–" : String(value);
    el.textContent = text;
    var before = prev === undefined || prev === null ? "–" : String(prev);
    el.classList.toggle("changed", current > 0 && text !== before);
  }

  function render() {
    var s = steps[current];
    var p = current > 0 ? steps[current - 1] : {};

    cellEls.forEach(function (cell, i) {
      var inRange = s.start === null || (i >= s.start && i <= s.end);
      var isFound = i === s.found;
      cell.classList.toggle("found", isFound);
      cell.classList.toggle("compare", !isFound && s.checking && i === s.mid);
      cell.classList.toggle("out", !isFound && !(s.checking && i === s.mid) && !inRange);
    });
    placePointer("start", "start", s.start);
    placePointer("end", "end", s.end);
    if (s.midGuess !== null) {
      placePointer("mid", "mid", s.midGuess);
      ptrEls.mid.textContent = "mid " + s.midGuess + "?";
      ptrEls.mid.classList.add("guess");
    } else {
      placePointer("mid", "mid", s.mid);
      ptrEls.mid.classList.remove("guess");
    }

    var inRangeVals = s.start === null ? list : list.slice(Math.max(0, s.start), s.end + 1);
    els.stage.setAttribute("aria-label", "searchList: " + list.join(", ") +
      (s.start !== null ? ". Still being searched: " + (inRangeVals.length ? inRangeVals.join(", ") : "nothing") : ""));

    Array.prototype.forEach.call(els.code.children, function (li, i) {
      li.classList.toggle("active", s.lines.indexOf(i + 1) !== -1);
    });

    els.console.textContent = s.output.join("\n");
    if (s.returned !== null) {
      var r = document.createElement("span");
      r.className = "ret";
      r.textContent = (s.output.length ? "\n" : "") + "Returned: \"" + s.returned + "\"";
      els.console.appendChild(r);
    }

    els.status.textContent = s.message;
    show(els.start, s.start, p.start);
    show(els.end, s.end, p.end);
    show(els.mid, s.mid, p.mid);
    els.checks.textContent = s.checks;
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
  function load(vals, item) {
    stop();
    list = vals;
    searchItem = item;
    els.item.textContent = item;
    els.custom.value = vals.join(", ");
    els.target.value = item;
    els.predictItem.textContent = item;
    els.predict.value = "";
    els.predictResult.innerHTML = "";
    steps = buildSteps(list, item);
    current = 0;
    setupStage();
    fitIndexes();
    render();
    lockRun();
    stop();
  }

  function randomList() {
    var size = 16, pool = [];
    for (var n = 1; n <= 99; n++) { pool.push(n); }
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    var vals = pool.slice(0, size).sort(function (a, b) { return a - b; });
    // About one search in four is for a number that is not in the list
    var item = Math.random() < 0.25 ? pool[size] : vals[Math.floor(Math.random() * size)];
    return { vals: vals, item: item };
  }

  function parseNumber(text) {
    if (!/^\d+$/.test(text)) { return null; }
    var n = parseInt(text, 10);
    return n >= 1 && n <= 99 ? n : null;
  }

  function parseCustom(text, targetText) {
    var parts = text.split(/[\s,]+/).filter(function (p) { return p !== ""; });
    if (!parts.length) { parts = list.map(String); }
    if (parts.length < 2 || parts.length > 16) { return "Please enter between 2 and 16 numbers."; }
    var nums = [];
    for (var i = 0; i < parts.length; i++) {
      var n = parseNumber(parts[i]);
      if (n === null) { return "\"" + parts[i] + "\" is not a whole number from 1 to 99."; }
      if (nums.length && n < nums[nums.length - 1]) {
        return "Binary search only works on a sorted list. Put your numbers in order, smallest first.";
      }
      nums.push(n);
    }
    var item = parseNumber(targetText.trim());
    if (item === null) { return "Enter a whole number from 1 to 99 to search for."; }
    return { vals: nums, item: item };
  }

  /* ---------- Predict the values checked ---------- */

  // The values printed at each mid-point, in order
  function actualChecks() {
    var last = steps[steps.length - 1];
    return last.output.map(function (line) { return parseInt(line.replace(/\D+/g, ""), 10); });
  }

  function addEl(parent, tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) { el.className = cls; }
    if (text !== undefined) { el.textContent = text; }
    parent.appendChild(el);
    return el;
  }

  function markPrediction(text) {
    var res = els.predictResult;
    res.innerHTML = "";
    var parts = text.split(/[\s,]+/).filter(function (p) { return p !== ""; });
    if (!parts.length) { addEl(res, "p", "input-error", "Type the values you think will be checked, separated by commas."); return; }
    var guess = [];
    for (var i = 0; i < parts.length; i++) {
      if (!/^\d+$/.test(parts[i])) { addEl(res, "p", "input-error", "\"" + parts[i] + "\" is not a whole number."); return; }
      guess.push(parseInt(parts[i], 10));
    }

    var actual = actualChecks();
    var marks = addEl(res, "ul", "marks");
    marks.setAttribute("aria-label", "Your prediction, marked");
    var right = 0;
    var longest = Math.max(guess.length, actual.length);
    for (var k = 0; k < longest; k++) {
      if (k >= guess.length) {
        addEl(marks, "li", "missing", "?").title = "You missed a value here";
      } else if (guess[k] === actual[k]) {
        right++;
        addEl(marks, "li", "ok", "✓ " + guess[k]);
      } else {
        addEl(marks, "li", "bad", "✗ " + guess[k]);
      }
    }

    // Did they round up instead of using DIV? Look at the first value they got wrong.
    var roundedUp = false;
    for (var m = 0; m < Math.min(guess.length, actual.length); m++) {
      if (guess[m] !== actual[m]) {
        var r = steps.ranges[m];
        var total = r.start + r.end;
        roundedUp = total % 2 === 1 && guess[m] === list[(total + 1) / 2];
        break;
      }
    }

    var allRight = right === actual.length && guess.length === actual.length;
    var summary;
    if (allRight) {
      summary = "All correct! " + actual.length + (actual.length === 1 ? " value is" : " values are") + " checked. Press Play to see why.";
    } else {
      summary = (right === actual.length ? "All " + right + " checked values are right, but"
                                         : right + " of " + actual.length + " in the right place.") +
        (right === actual.length ? "" : " The values checked are " + actual.join(", ") + ".");
      if (guess.length > actual.length) {
        summary += (right === actual.length ? " you" : " You") + " listed too many: the search stops after " + actual.length + (actual.length === 1 ? " check." : " checks.");
      } else if (guess.length < actual.length) {
        summary += " You listed too few.";
      }
      summary += " Step through the animation to see where it went differently.";
    }
    addEl(res, "p", "", summary);
    if (roundedUp) {
      var rr = steps.ranges[m];
      addEl(res, "p", "", "Tip: for check " + (m + 1) + ", startPointer = " + rr.start + " and endPointer = " + rr.end +
        ". (" + rr.start + " + " + rr.end + ") / 2 = " + ((rr.start + rr.end) / 2) + ", and it looks like you rounded that up to " +
        ((rr.start + rr.end + 1) / 2) + ". But DIV never makes a decimal to round: " + (rr.start + rr.end) + " DIV 2 = " +
        Math.floor((rr.start + rr.end) / 2) + " remainder 1, and the remainder is thrown away. So midPoint = " +
        Math.floor((rr.start + rr.end) / 2) + ".");
    }
    if (!allRight && guess.indexOf(searchItem) !== -1 && actual.indexOf(searchItem) === -1) {
      addEl(res, "p", "", "Tip: " + searchItem + " is never checked, because it is not in the list. Only the values at the mid-points are printed.");
    }
  }

  /* ---------- Start up ---------- */

  PSEUDOCODE.forEach(function (line) {
    var li = document.createElement("li");
    // Keep each word together so lines only wrap at spaces
    line.split(/( +)/).forEach(function (part) {
      if (part === "") { return; }
      if (/^ +$/.test(part)) { li.appendChild(document.createTextNode(part)); return; }
      var word = document.createElement("span");
      word.className = "word";
      word.textContent = part;
      li.appendChild(word);
    });
    // Hanging indent: wrapped parts of a long line sit 4 characters in from its start
    var indent = line.length - line.replace(/^ +/, "").length;
    li.style.paddingLeft = "calc(2.3em + " + (indent + 4) + "ch)";
    li.style.textIndent = "calc(-2.3em - " + (indent + 4) + "ch)";
    els.code.appendChild(li);
  });

  els.predictForm.addEventListener("submit", function (e) {
    e.preventDefault();
    markPrediction(els.predict.value);
  });

  els.play.addEventListener("click", togglePlay);
  els.forward.addEventListener("click", stepForward);
  els.back.addEventListener("click", stepBack);
  els.reset.addEventListener("click", reset);
  els.random.addEventListener("click", function () {
    els.error.textContent = "";
    var r = randomList();
    load(r.vals, r.item);
  });
  els.speed.addEventListener("input", function () {
    els.speed.setAttribute("aria-valuetext", SPEED_NAMES[els.speed.value - 1]);
  });
  els.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var result = parseCustom(els.custom.value, els.target.value);
    if (typeof result === "string") { els.error.textContent = result; return; }
    els.error.textContent = "";
    load(result.vals, result.item);
  });

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  load([3, 7, 12, 18, 21, 26, 33, 40, 45, 52, 58, 64, 71, 80, 86, 92], 58);
})();
