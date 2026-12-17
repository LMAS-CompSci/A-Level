/*
  Insertion sort step-through animation
  OCR A-level Computer Science (H446) 2.3.1

  Two versions, chosen with the tabs:
  - "swap": the department's version. The item is moved left by swapping
    it with its neighbour until it is in place.
  - "shift": the item is copied into temp once, bigger items are shifted
    one place right, then temp is put into the gap.

  How it works: the whole sort is worked out in advance as a list of
  "steps" (snapshots). The controls simply move forwards and backwards
  through that list, so stepping back is always exact.
*/
(function () {
  "use strict";

  var VERSIONS = {
    swap: {
      code: [
        "function InsertionSort(ListToSort)",
        "    for sortCount = 1 to ListToSort.length-1",
        "        listIndex = sortCount",
        "        while listIndex > 0 AND ListToSort[listIndex] < ListToSort[listIndex-1]",
        "            temp = ListToSort[listIndex]",
        "            ListToSort[listIndex] = ListToSort[listIndex-1]",
        "            ListToSort[listIndex -1] = temp",
        "            listIndex = listIndex-1",
        "        endwhile",
        "    next sortCount",
        "    return ListToSort",
        "endfunction"
      ],
      moveLabel: "Swaps",
      note: "This is the version we use in class. The item moves left by swapping places with its neighbour, one place at a time, until it is in the right place."
    },
    shift: {
      code: [
        "function InsertionSort(ListToSort)",
        "    for sortCount = 1 to ListToSort.length-1",
        "        temp = ListToSort[sortCount]",
        "        listIndex = sortCount",
        "        while listIndex > 0 AND temp < ListToSort[listIndex-1]",
        "            ListToSort[listIndex] = ListToSort[listIndex-1]",
        "            listIndex = listIndex-1",
        "        endwhile",
        "        ListToSort[listIndex] = temp",
        "    next sortCount",
        "    return ListToSort",
        "endfunction"
      ],
      moveLabel: "Shifts",
      note: "This version copies the item into temp once, shifts each bigger item one place to the right, then puts temp into the gap. It makes the same comparisons as the swap version, but fewer assignments."
    }
  };

  // Milliseconds between steps for speed settings 1 to 5
  var SPEEDS = [1800, 1200, 800, 450, 200];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  var els = {
    area: $("anim-area"),
    note: $("version-note"),
    tabSwap: $("tab-swap"),
    tabShift: $("tab-shift"),
    stage: $("stage"),
    status: $("status"),
    code: $("code"),
    play: $("play"),
    back: $("back"),
    forward: $("forward"),
    reset: $("reset"),
    speed: $("speed"),
    random: $("random"),
    form: $("custom-form"),
    custom: $("custom"),
    error: $("custom-error"),
    sortCount: $("stat-sortcount"),
    listIndex: $("stat-listindex"),
    temp: $("stat-temp"),
    comp: $("stat-comp"),
    swap: $("stat-swap"),
    swapLabel: $("stat-swap-label"),
    step: $("stat-step")
  };

  var mode = "swap";
  var values = [5, 1, 4, 2, 8, 3];
  var steps = [];
  var current = 0;
  var timer = null;
  var barEls = {};   // bar element for each item id
  var boundaryEl = null, ghostEl = null, tempSlotEl = null;
  var maxValue = 1;

  /* ---------- Build the list of steps ---------- */

  // slots: the bar at each position (null for the gap left by temp)
  function snapshot(slots, extra) {
    var s = {
      slots: slots.map(function (it) { return it ? { id: it.id, value: it.value } : null; }),
      liftedId: -1,        // shift version: the item held in temp
      ghost: null,         // shift version: { pos, value } old copy left in the list
      compareIds: [],
      moveIds: [],
      currentId: -1,       // the item being inserted
      sortedUpTo: -1,      // positions 0..sortedUpTo are the sorted part
      allSorted: false,
      lines: [],
      message: "",
      sortCount: null,
      listIndex: null,
      temp: null,
      comparisons: 0,
      moves: 0
    };
    for (var k in extra) { s[k] = extra[k]; }
    return s;
  }

  function finish(out, list, extra) {
    var c = extra.comparisons, m = extra.moves;
    extra.lines = [11, 12];
    extra.sortedUpTo = list.length - 1;
    extra.allSorted = true;
    extra.message = "The for loop has finished, so the sorted list is returned. It took " + c +
      (c === 1 ? " comparison and " : " comparisons and ") + m + " " +
      (mode === "swap" ? (m === 1 ? "swap." : "swaps.") : (m === 1 ? "shift." : "shifts."));
    out.push(snapshot(list, extra));
  }

  function buildSwapSteps(vals) {
    var list = vals.map(function (v, i) { return { id: i, value: v }; });
    var out = [];
    var len = list.length;
    var comparisons = 0, swaps = 0, temp = null;

    function state(extra) {
      var base = { comparisons: comparisons, moves: swaps, temp: temp };
      for (var k in extra) { base[k] = extra[k]; }
      return snapshot(list, base);
    }

    out.push(state({
      lines: [1],
      message: "Start: ListToSort has " + len + " items, at positions 0 to " + (len - 1) +
        ". On its own, the item at position 0 is a sorted list of one item."
    }));

    for (var sortCount = 1; sortCount <= len - 1; sortCount++) {
      var listIndex = sortCount;
      var item = list[listIndex];
      out.push(state({
        lines: [2, 3], sortCount: sortCount, listIndex: listIndex,
        currentId: item.id, sortedUpTo: sortCount - 1,
        message: "sortCount = " + sortCount + ", so listIndex = " + sortCount + ". The next item to insert is " +
          item.value + ". Positions 0 to " + (sortCount - 1) + " are the sorted part."
      }));

      while (true) {
        if (!(listIndex > 0)) {
          out.push(state({
            lines: [4], sortCount: sortCount, listIndex: listIndex,
            currentId: item.id, sortedUpTo: sortCount - 1,
            message: "Is listIndex > 0? 0 > 0 is False, so the whole AND condition is False and the loop stops. " +
              "The second part is not checked, which is just as well: ListToSort[-1] does not exist. " +
              item.value + " has reached the front of the list."
          }));
          break;
        }

        comparisons++;
        var a = list[listIndex].value, b = list[listIndex - 1].value;
        var less = a < b;
        out.push(state({
          lines: [4], sortCount: sortCount, listIndex: listIndex,
          compareIds: [list[listIndex - 1].id, list[listIndex].id], currentId: item.id, sortedUpTo: sortCount - 1,
          message: "Is listIndex > 0? " + listIndex + " > 0 is True. Is ListToSort[" + listIndex + "] < ListToSort[" +
            (listIndex - 1) + "]? " + a + " < " + b + " is " + (less ? "True" : "False") + ". " +
            (less ? "Both parts are True, so we go into the loop."
                  : "So the condition is False and the loop stops. " + a + " is in the right place.")
        }));
        if (!less) { break; }

        temp = a;
        var t = list[listIndex];
        list[listIndex] = list[listIndex - 1];
        list[listIndex - 1] = t;
        swaps++;
        out.push(state({
          lines: [5, 6, 7], sortCount: sortCount, listIndex: listIndex,
          moveIds: [list[listIndex - 1].id, list[listIndex].id], currentId: item.id, sortedUpTo: sortCount - 1,
          message: "Swap using temp: temp = " + temp + ", ListToSort[" + listIndex + "] becomes " + b +
            ", then ListToSort[" + (listIndex - 1) + "] becomes temp (" + temp + ")."
        }));

        listIndex--;
        out.push(state({
          lines: [8], sortCount: sortCount, listIndex: listIndex,
          currentId: item.id, sortedUpTo: sortCount - 1,
          message: "listIndex goes down by 1 to " + listIndex + ", so we follow " + temp +
            " to its new position and check again."
        }));
      }

      out.push(state({
        lines: [9, 10], sortCount: sortCount, listIndex: listIndex,
        sortedUpTo: sortCount,
        message: item.value + " has been inserted at position " + listIndex + ". Positions 0 to " +
          sortCount + " are now in order" + (sortCount < len - 1 ? ". On to the next value of sortCount." : ".")
      }));
    }

    finish(out, list, { comparisons: comparisons, moves: swaps, temp: temp,
      sortCount: len - 1, listIndex: out[out.length - 1].listIndex });
    return out;
  }

  function buildShiftSteps(vals) {
    var list = vals.map(function (v, i) { return { id: i, value: v }; });
    var out = [];
    var len = list.length;
    var comparisons = 0, shifts = 0, temp = null;
    var lifted = null, ghost = null;

    function state(extra) {
      var base = {
        comparisons: comparisons, moves: shifts, temp: temp,
        liftedId: lifted ? lifted.id : -1,
        ghost: ghost ? { pos: ghost.pos, value: ghost.value } : null
      };
      for (var k in extra) { base[k] = extra[k]; }
      return snapshot(list, base);
    }

    out.push(state({
      lines: [1],
      message: "Start: ListToSort has " + len + " items, at positions 0 to " + (len - 1) +
        ". On its own, the item at position 0 is a sorted list of one item."
    }));

    for (var sortCount = 1; sortCount <= len - 1; sortCount++) {
      var item = list[sortCount];
      out.push(state({
        lines: [2], sortCount: sortCount, currentId: item.id, sortedUpTo: sortCount - 1,
        message: "sortCount = " + sortCount + ". The next item to insert is " + item.value +
          ". Positions 0 to " + (sortCount - 1) + " are the sorted part."
      }));

      temp = item.value;
      lifted = item;
      list[sortCount] = null;
      ghost = { pos: sortCount, value: item.value };
      out.push(state({
        lines: [3], sortCount: sortCount, currentId: item.id, sortedUpTo: sortCount - 1,
        message: "Copy " + temp + " into temp. ListToSort[" + sortCount + "] still holds " + temp +
          " (the dashed outline), but that copy can now be overwritten."
      }));

      var listIndex = sortCount;
      out.push(state({
        lines: [4], sortCount: sortCount, listIndex: listIndex, currentId: item.id, sortedUpTo: sortCount - 1,
        message: "listIndex = " + listIndex + ". This is the position of the gap where temp might go."
      }));

      while (true) {
        if (!(listIndex > 0)) {
          out.push(state({
            lines: [5], sortCount: sortCount, listIndex: listIndex, currentId: item.id, sortedUpTo: sortCount - 1,
            message: "Is listIndex > 0? 0 > 0 is False, so the whole AND condition is False and the loop stops. " +
              "The second part is not checked, which is just as well: ListToSort[-1] does not exist. " +
              "The gap is at the front of the list."
          }));
          break;
        }

        comparisons++;
        var b = list[listIndex - 1].value;
        var less = temp < b;
        out.push(state({
          lines: [5], sortCount: sortCount, listIndex: listIndex,
          compareIds: [list[listIndex - 1].id, item.id], currentId: item.id, sortedUpTo: sortCount - 1,
          message: "Is listIndex > 0? " + listIndex + " > 0 is True. Is temp < ListToSort[" + (listIndex - 1) + "]? " +
            temp + " < " + b + " is " + (less ? "True" : "False") + ". " +
            (less ? "Both parts are True, so " + b + " needs to shift right."
                  : "So the condition is False and the loop stops. temp belongs in the gap at position " + listIndex + ".")
        }));
        if (!less) { break; }

        var moved = list[listIndex - 1];
        list[listIndex] = moved;
        list[listIndex - 1] = null;
        ghost = { pos: listIndex - 1, value: moved.value };
        shifts++;
        out.push(state({
          lines: [6], sortCount: sortCount, listIndex: listIndex,
          moveIds: [moved.id], currentId: item.id, sortedUpTo: sortCount - 1,
          message: "ListToSort[" + listIndex + "] = ListToSort[" + (listIndex - 1) + "]: copy " + moved.value +
            " one place right. Position " + (listIndex - 1) + " still holds an old copy of " + moved.value +
            ", which can now be overwritten."
        }));

        listIndex--;
        out.push(state({
          lines: [7], sortCount: sortCount, listIndex: listIndex, currentId: item.id, sortedUpTo: sortCount - 1,
          message: "listIndex goes down by 1 to " + listIndex + ". The gap has moved one place left."
        }));
      }

      list[listIndex] = item;
      lifted = null;
      ghost = null;
      out.push(state({
        lines: [8, 9], sortCount: sortCount, listIndex: listIndex,
        moveIds: [item.id], currentId: item.id, sortedUpTo: sortCount - 1,
        message: "ListToSort[" + listIndex + "] = temp: put " + temp + " into the gap at position " + listIndex + "."
      }));

      out.push(state({
        lines: [10], sortCount: sortCount, listIndex: listIndex, sortedUpTo: sortCount,
        message: "Positions 0 to " + sortCount + " are now in order" +
          (sortCount < len - 1 ? ". On to the next value of sortCount." : ".")
      }));
    }

    finish(out, list, { comparisons: comparisons, moves: shifts, temp: temp,
      sortCount: len - 1, listIndex: out[out.length - 1].listIndex });
    return out;
  }

  /* ---------- Drawing ---------- */

  function setupStage(vals) {
    els.stage.innerHTML = "";
    barEls = {};
    maxValue = Math.max.apply(null, vals);

    tempSlotEl = document.createElement("div");
    tempSlotEl.className = "tempslot";
    tempSlotEl.setAttribute("aria-hidden", "true");
    var tl = document.createElement("span");
    tl.textContent = "temp";
    tempSlotEl.appendChild(tl);
    els.stage.appendChild(tempSlotEl);

    ghostEl = document.createElement("div");
    ghostEl.className = "ghost";
    ghostEl.setAttribute("aria-hidden", "true");
    els.stage.appendChild(ghostEl);

    vals.forEach(function (v, i) {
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

    boundaryEl = document.createElement("div");
    boundaryEl.className = "boundary";
    boundaryEl.setAttribute("aria-hidden", "true");
    els.stage.appendChild(boundaryEl);
  }

  function heightFor(value) { return Math.max(12, (value / maxValue) * 88) + "%"; }

  function show(el, value, prev) {
    var text = value === null ? "–" : String(value);
    el.textContent = text;
    var before = prev === undefined || prev === null ? "–" : String(prev);
    el.classList.toggle("changed", current > 0 && text !== before);
  }

  function render() {
    var s = steps[current];
    var p = current > 0 ? steps[current - 1] : {};
    var count = s.slots.length;
    var shift = mode === "shift";
    var gapPct = 1.5, tempGapPct = shift ? 5 : 0;
    var cols = count + (shift ? 1 : 0);
    var widthPct = (100 - gapPct * (count - 1) - tempGapPct) / cols;
    function leftOf(pos) { return pos * (widthPct + gapPct); }
    var tempLeft = leftOf(count) - gapPct + tempGapPct;

    function place(bar, it, left, label) {
      var inMove = s.moveIds.indexOf(it.id) !== -1;
      var inCompare = s.compareIds.indexOf(it.id) !== -1;
      bar.style.left = left + "%";
      bar.style.width = widthPct + "%";
      bar.style.height = heightFor(it.value);
      bar.querySelector(".val").textContent = it.value;
      bar.querySelector(".idx").textContent = label;
      bar.classList.toggle("compare", inCompare && !inMove);
      bar.classList.toggle("swap", inMove);
      bar.classList.toggle("current", it.id === s.currentId);
      bar.classList.toggle("sorted", s.allSorted);
      return inMove || inCompare;
    }

    s.slots.forEach(function (it, pos) {
      if (!it) { return; }
      var busy = place(barEls[it.id], it, leftOf(pos), "[" + pos + "]");
      barEls[it.id].classList.toggle("sortedpart",
        !s.allSorted && !busy && pos <= s.sortedUpTo && it.id !== s.currentId);
    });
    if (s.liftedId !== -1) {
      var liftedBar = barEls[s.liftedId];
      place(liftedBar, { id: s.liftedId, value: s.temp }, tempLeft, "");
      liftedBar.classList.remove("sortedpart");
    }

    tempSlotEl.style.display = shift ? "" : "none";
    tempSlotEl.style.left = tempLeft + "%";
    tempSlotEl.style.width = widthPct + "%";

    if (s.ghost) {
      ghostEl.style.opacity = "1";
      ghostEl.style.left = leftOf(s.ghost.pos) + "%";
      ghostEl.style.width = widthPct + "%";
      ghostEl.style.height = heightFor(s.ghost.value);
      ghostEl.textContent = s.ghost.value;
      var gi = document.createElement("span");
      gi.className = "idx";
      gi.textContent = "[" + s.ghost.pos + "]";
      ghostEl.appendChild(gi);
    } else {
      ghostEl.style.opacity = "0";
    }

    // Dashed line just after the sorted part
    if (s.sortedUpTo >= 0 && !s.allSorted) {
      boundaryEl.style.opacity = "1";
      boundaryEl.style.left = (leftOf(s.sortedUpTo + 1) - gapPct / 2) + "%";
    } else {
      boundaryEl.style.opacity = "0";
    }

    var listText = s.slots.map(function (it, pos) {
      if (it) { return it.value; }
      return s.ghost && s.ghost.pos === pos ? s.ghost.value : "?";
    }).join(", ");
    els.stage.setAttribute("aria-label", "ListToSort: " + listText + (shift && s.liftedId !== -1 ? ". temp: " + s.temp : ""));

    Array.prototype.forEach.call(els.code.children, function (li, i) {
      li.classList.toggle("active", s.lines.indexOf(i + 1) !== -1);
    });

    els.status.textContent = s.message;
    show(els.sortCount, s.sortCount, p.sortCount);
    show(els.listIndex, s.listIndex, p.listIndex);
    show(els.temp, s.temp, p.temp);
    els.comp.textContent = s.comparisons;
    els.swap.textContent = s.moves;
    els.step.textContent = current + " / " + (steps.length - 1);

    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
  }

  function showCode() {
    els.code.innerHTML = "";
    VERSIONS[mode].code.forEach(function (line) {
      var li = document.createElement("li");
      // Keep each word together (e.g. "length-1") so lines only wrap at spaces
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
    els.code.setAttribute("aria-label", "Insertion sort pseudocode, " + mode + " version. The current line is highlighted.");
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
    steps = mode === "swap" ? buildSwapSteps(vals) : buildShiftSteps(vals);
    current = 0;
    setupStage(vals);
    render();
    lockRun();
    stop();
  }

  function setMode(m, focus) {
    mode = m;
    var tabs = { swap: els.tabSwap, shift: els.tabShift };
    Object.keys(tabs).forEach(function (k) {
      tabs[k].setAttribute("aria-selected", k === m ? "true" : "false");
      tabs[k].tabIndex = k === m ? 0 : -1;
    });
    if (focus) { tabs[m].focus(); }
    document.body.setAttribute("data-mode", m);
    els.area.setAttribute("aria-labelledby", tabs[m].id);
    els.note.textContent = VERSIONS[m].note;
    els.swapLabel.textContent = VERSIONS[m].moveLabel;
    showCode();
    load(values);
    try { history.replaceState(null, "", "#" + m + "-version"); } catch (e) { /* not allowed here */ }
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

  els.tabSwap.addEventListener("click", function () { setMode("swap"); });
  els.tabShift.addEventListener("click", function () { setMode("shift"); });
  [els.tabSwap, els.tabShift].forEach(function (tab) {
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        e.stopPropagation();
        setMode(mode === "swap" ? "shift" : "swap", true);
      }
    });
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
    if (e.target.getAttribute && e.target.getAttribute("role") === "tab") { return; }
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepForward(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepBack(); }
    else if (e.key === "r" || e.key === "R") { reset(); }
  });

  setMode(location.hash === "#shift-version" ? "shift" : "swap");
})();
