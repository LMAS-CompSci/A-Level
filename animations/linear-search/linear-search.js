/*
  Linear search step-through animation
  OCR A-level Computer Science (H446) 2.3.1

  Follows the department's linear search pseudocode line by line.

  How it works: the whole search is worked out in advance as a list of
  "steps" (snapshots). The controls simply move forwards and backwards
  through that list, so stepping back is always exact.
*/
(function () {
  "use strict";

  var PSEUDOCODE = [
    "function LinearSearch(searchList, searchItem)",
    "    searchIndex = 0",
    "    while searchIndex <= searchList.length-1",
    "        if searchList[searchIndex] == searchItem then",
    "            return searchItem + \" found @ location \" + searchIndex",
    "        endif",
    "        searchIndex = searchIndex + 1",
    "    endwhile",
    "    return \"Not found\"",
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
    index: $("stat-index"),
    comp: $("stat-comp"),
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
  var cellEls = [], idxEls = [], ptrEl = null;

  /* ---------- Build the list of steps ---------- */

  function buildSteps(searchList, item) {
    var out = [];
    var index = null;
    var comparisons = 0;
    var returned = null;
    var found = -1;
    var last = searchList.length - 1;

    function state(extra) {
      var s = {
        index: index, comparisons: comparisons, returned: returned, found: found,
        lines: [], message: "", checking: false
      };
      for (var k in extra) { s[k] = extra[k]; }
      return s;
    }

    out.push(state({
      lines: [1],
      message: "Search the list of " + searchList.length + " items for " + item +
        ". The list does not need to be in order for a linear search."
    }));

    index = 0;
    out.push(state({ lines: [2], message: "searchIndex = 0, so we start at the first item in the list." }));

    while (true) {
      var going = index <= last;
      out.push(state({
        lines: [3],
        message: "Is searchIndex <= searchList.length-1? " + index + " <= " + last + " is " + (going ? "True" : "False") + ". " +
          (going ? "There are still items to check, so go round the loop."
                 : "searchIndex has gone past the last position, so every item has been checked. The loop stops.")
      }));
      if (!going) { break; }

      comparisons++;
      var v = searchList[index];
      var match = v === item;
      out.push(state({
        lines: [4], checking: true,
        message: "Is searchList[" + index + "] == " + item + "? " + v + " == " + item + " is " + (match ? "True." : "False.") +
          (match ? "" : " Not a match.")
      }));

      if (match) {
        found = index;
        returned = item + " found @ location " + index;
        out.push(state({
          lines: [5],
          message: "Found it! Return \"" + returned + "\". The function ends straight away, after " +
            comparisons + (comparisons === 1 ? " comparison." : " comparisons.")
        }));
        out.answer = comparisons;
        return out;
      }

      index++;
      out.push(state({
        lines: [7],
        message: "searchIndex = searchIndex + 1 = " + index + ", so move on to the next item."
      }));
    }

    returned = "Not found";
    out.push(state({
      lines: [8, 9],
      message: item + " is not in the list. Return \"Not found\" after " + comparisons +
        (comparisons === 1 ? " comparison." : " comparisons, one for every item in the list.")
    }));
    out.answer = comparisons;
    return out;
  }

  /* ---------- Drawing ---------- */

  function setupStage() {
    els.stage.innerHTML = "";
    cellEls = []; idxEls = [];
    var cols = list.length + 1;      // one spare column for searchIndex going past the end
    var w = 100 / cols;
    list.forEach(function (v, i) {
      var idx = document.createElement("div");
      idx.className = "idx";
      idx.style.left = (i * w) + "%";
      idx.style.width = w + "%";
      var cell = document.createElement("div");
      cell.className = "cell";
      cell.textContent = v;
      cell.style.left = (i * w + w * 0.06) + "%";
      cell.style.width = (w * 0.88) + "%";
      els.stage.appendChild(idx);
      els.stage.appendChild(cell);
      idxEls.push(idx);
      cellEls.push(cell);
    });
    ptrEl = document.createElement("div");
    ptrEl.className = "ptr index hidden";
    ptrEl.setAttribute("aria-hidden", "true");
    ptrEl.style.width = w + "%";
    els.stage.appendChild(ptrEl);
    fitIndexes();
  }

  // On narrow screens show index numbers without brackets so they fit
  function fitIndexes() {
    var narrow = els.stage.clientWidth / (list.length + 1) < 30;
    idxEls.forEach(function (el, i) { el.textContent = narrow ? String(i) : "[" + i + "]"; });
  }
  window.addEventListener("resize", fitIndexes);

  function render() {
    var s = steps[current];
    var p = current > 0 ? steps[current - 1] : {};

    cellEls.forEach(function (cell, i) {
      var isFound = i === s.found;
      var isChecking = s.checking && i === s.index;
      var checked = s.index !== null && (i < s.index || (i === s.index && s.checking && !isFound));
      cell.classList.toggle("found", isFound);
      cell.classList.toggle("compare", !isFound && isChecking);
      cell.classList.toggle("out", !isFound && !isChecking && checked);
    });

    if (s.index === null) {
      ptrEl.classList.add("hidden");
    } else {
      ptrEl.classList.remove("hidden");
      ptrEl.style.left = (s.index * (100 / (list.length + 1))) + "%";
      ptrEl.textContent = "searchIndex " + s.index;
    }

    els.stage.setAttribute("aria-label", "searchList: " + list.join(", ") +
      (s.index !== null ? ". searchIndex is " + s.index : ""));

    Array.prototype.forEach.call(els.code.children, function (li, i) {
      li.classList.toggle("active", s.lines.indexOf(i + 1) !== -1);
    });

    els.console.textContent = s.returned === null ? "" : "\"" + s.returned + "\"";

    els.status.textContent = s.message;
    var text = s.index === null ? "–" : String(s.index);
    els.index.textContent = text;
    els.index.classList.toggle("changed", current > 0 && text !== (p.index === null || p.index === undefined ? "–" : String(p.index)));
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
  function load(vals, item) {
    stop();
    list = vals;
    searchItem = item;
    els.item.textContent = item;
    els.predictItem.textContent = item;
    els.custom.value = vals.join(", ");
    els.target.value = item;
    els.predict.value = "";
    els.predictResult.innerHTML = "";
    steps = buildSteps(list, item);
    current = 0;
    setupStage();
    render();
    lockRun();
    stop();
  }

  function randomList() {
    var size = 12, vals = [];
    for (var i = 0; i < size; i++) { vals.push(1 + Math.floor(Math.random() * 99)); }
    var item;
    if (Math.random() < 0.25) {
      // About one search in four is for a number that is not in the list
      do { item = 1 + Math.floor(Math.random() * 99); } while (vals.indexOf(item) !== -1);
    } else {
      item = vals[Math.floor(Math.random() * size)];
    }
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
      nums.push(n);
    }
    var item = parseNumber(targetText.trim());
    if (item === null) { return "Enter a whole number from 1 to 99 to search for."; }
    return { vals: nums, item: item };
  }

  /* ---------- Predict the number of comparisons ---------- */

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
    text = text.trim();
    if (!/^\d+$/.test(text)) { addEl(res, "p", "input-error", "Type a whole number, for example 5."); return; }
    var guess = parseInt(text, 10);
    var answer = steps.answer;
    var foundAt = list.indexOf(searchItem);

    var marks = addEl(res, "ul", "marks");
    addEl(marks, "li", guess === answer ? "ok" : "bad", (guess === answer ? "✓ " : "✗ ") + guess);

    if (guess === answer) {
      addEl(res, "p", "", "Correct! " + answer + (answer === 1 ? " comparison is" : " comparisons are") + " made. Press Play to watch it.");
      return;
    }
    addEl(res, "p", "", "Not quite: " + answer + (answer === 1 ? " comparison is" : " comparisons are") + " made. Step through the animation to see each one.");
    if (foundAt !== -1 && guess === foundAt) {
      addEl(res, "p", "", "Tip: " + searchItem + " is at position " + foundAt + ", but positions start at 0. So it is item number " +
        (foundAt + 1) + " to be checked, which means " + (foundAt + 1) + " comparisons.");
    } else if (foundAt !== -1 && list.lastIndexOf(searchItem) !== foundAt &&
               (guess === list.lastIndexOf(searchItem) + 1 || guess === list.lastIndexOf(searchItem))) {
      addEl(res, "p", "", "Tip: " + searchItem + " is in the list more than once. The search stops at the first one it finds, at position " + foundAt + ".");
    } else if (foundAt === -1) {
      addEl(res, "p", "", "Tip: " + searchItem + " is not in the list, so every item has to be checked before the search can say \"Not found\".");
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

  load([27, 8, 61, 15, 42, 3, 90, 34, 56, 19, 73, 48], 56);
})();
