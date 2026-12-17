/*
  Merge sort step-through animation
  OCR A-level Computer Science (H446) 2.3.1

  OCR has not published merge sort code, so this follows the department's
  own OCR-style version (below). The tree shows one row per level of
  splitting; each call's part of the list is a box in its row.

  How it works: the whole sort is worked out in advance as a list of
  "steps" (snapshots). The controls simply move forwards and backwards
  through that list, so stepping back is always exact.
*/
(function () {
  "use strict";

  var PSEUDOCODE = [
    "procedure mergeSort(items, low, high)",
    "    if low < high then",
    "        mid = (low + high) DIV 2",
    "        mergeSort(items, low, mid)",
    "        mergeSort(items, mid + 1, high)",
    "        merge(items, low, mid, high)",
    "    endif",
    "endprocedure",
    "",
    "procedure merge(items, low, mid, high)",
    "    array temp[high - low + 1]",
    "    i = low",
    "    j = mid + 1",
    "    k = 0",
    "    while i <= mid AND j <= high",
    "        if items[i] <= items[j] then",
    "            temp[k] = items[i]",
    "            i = i + 1",
    "        else",
    "            temp[k] = items[j]",
    "            j = j + 1",
    "        endif",
    "        k = k + 1",
    "    endwhile",
    "    while i <= mid",
    "        temp[k] = items[i]",
    "        i = i + 1",
    "        k = k + 1",
    "    endwhile",
    "    while j <= high",
    "        temp[k] = items[j]",
    "        j = j + 1",
    "        k = k + 1",
    "    endwhile",
    "    for k = 0 to high - low",
    "        items[low + k] = temp[k]",
    "    next k",
    "endprocedure"
  ];

  // Milliseconds between steps for speed settings 1 to 5
  var SPEEDS = [1800, 1200, 800, 450, 200];
  var SPEED_NAMES = ["Very slow", "Slow", "Medium", "Fast", "Very fast"];

  function $(id) { return document.getElementById(id); }
  var els = {
    stage: $("stage"), status: $("status"), code: $("code"), codeScroll: $("code-scroll"), stack: $("callstack"),
    play: $("play"), back: $("back"), forward: $("forward"), reset: $("reset"), speed: $("speed"),
    random: $("random"), form: $("custom-form"), custom: $("custom"), error: $("custom-error"),
    desc: $("descending"), diagram: $("exam-diagram"),
    low: $("stat-low"), high: $("stat-high"), mid: $("stat-mid"), i: $("stat-i"), j: $("stat-j"), k: $("stat-k"),
    comp: $("stat-comp"), step: $("stat-step")
  };

  var descending = false;
  var mode = "rows";     // "rows" = row by row, like the exam diagram; "code" = the order the recursive code runs
  var values = [];
  var steps = [];
  var current = 0;
  var timer = null;
  var nodeEls = {};
  var sheet = null;

  function before(a, b) { return descending ? a >= b : a <= b; }
  function q(v) { return typeof v === "string" ? "\"" + v + "\"" : String(v); }
  function opText() { return descending ? ">=" : "<="; }

  /* ---------- Build the list of steps ---------- */

  function buildSteps(vals, order_mode) {
    var items = vals.slice();
    var out = [];
    var nodes = {};        // box key (see layout) -> { state, cells: [{v, cls, tag}] }
    var order = [];        // keys in the order the calls were made
    var frames = [];
    var comparisons = 0;
    var vars = { low: null, high: null, mid: null, i: null, j: null, k: null };

    var lay = layout(vals.length);
    function group(lo, hi) { return "(" + items.slice(lo, hi + 1).map(q).join(", ") + ")"; }

    function makeBox(kk, st) {
      if (nodes[kk]) { return kk; }
      var b = lay.boxes[kk];
      nodes[kk] = { state: st || (b.lo === b.hi ? "sorted" : "waiting"),
        cells: items.slice(b.lo, b.hi + 1).map(function (v) { return { v: v, cls: "", tag: "" }; }) };
      order.push(kk);
      return kk;
    }
    // Single items: draw every copy of the item down to row r (they are carried down the diamond)
    function carryLeaves(r) {
      for (var x = 0; x < vals.length; x++) {
        lay.leafKeys(x).forEach(function (kk) { if (lay.boxes[kk].row <= r && lay.boxes[kk].row >= lay.leafDepth[x]) { makeBox(kk); } });
      }
    }

    function state(extra) {
      var copy = {};
      order.forEach(function (kk) {
        var n = nodes[kk];
        copy[kk] = { state: n.state, cells: n.cells.map(function (c) { return { v: c.v, cls: c.cls, tag: c.tag }; }) };
      });
      var s = {
        nodes: copy, order: order.slice(),
        active: frames.length ? [frames[frames.length - 1].key] : [],
        stack: frames.map(function (f) { return f.label; }),
        low: vars.low, high: vars.high, mid: vars.mid, i: vars.i, j: vars.j, k: vars.k,
        comparisons: comparisons, lines: [], message: ""
      };
      for (var e in extra) { s[e] = extra[e]; }
      return s;
    }

    function clearMarks(n) { n.cells.forEach(function (c) { c.cls = c.cls === "used" ? "used" : ""; c.tag = ""; }); }

    function mergeSort(low, high, depth) {
      var kk;
      if (low < high) { kk = makeBox(lay.splitKey(low, high)); }
      else { lay.leafKeys(low).forEach(function (lk) { makeBox(lk); }); kk = lay.leafKeys(low)[0]; }
      frames.push({ key: kk, label: "mergeSort(items, " + low + ", " + high + ")" });
      vars.low = low; vars.high = high; vars.mid = null; vars.i = vars.j = vars.k = null;
      var go = low < high;
      out.push(state({ lines: [1, 2],
        message: "mergeSort(items, " + low + ", " + high + ") is called. Is low < high? " + low + " < " + high + " is " +
          (go ? "True, so this part has more than one item and must be split."
              : "False. This part holds one item, " + q(items[low]) + ", and a list of one item is already sorted. This is the base case.") }));
      if (go) {
        var mid = Math.floor((low + high) / 2);
        vars.mid = mid;
        out.push(state({ lines: [3],
          message: "mid = (" + low + " + " + high + ") DIV 2 = " + mid + ". The left half is positions " + low + " to " + mid +
            " and the right half is positions " + (mid + 1) + " to " + high + "." }));
        out.push(state({ lines: [4], message: "Sort the left half with a recursive call: mergeSort(items, " + low + ", " + mid + ")." }));
        mergeSort(low, mid, depth + 1);
        vars.low = low; vars.high = high; vars.mid = mid; vars.i = vars.j = vars.k = null;
        out.push(state({ lines: [5], message: "Back in mergeSort(items, " + low + ", " + high + "). Now sort the right half: mergeSort(items, " + (mid + 1) + ", " + high + ")." }));
        mergeSort(mid + 1, high, depth + 1);
        vars.low = low; vars.high = high; vars.mid = mid; vars.i = vars.j = vars.k = null;
        out.push(state({ lines: [6], message: "Both halves are sorted. Merge them: merge(items, " + low + ", " + mid + ", " + high + ")." }));
        merge(low, mid, high);
      }
      frames.pop();
    }

    function merge(low, mid, high) {
      var mk = makeBox(lay.mergeKey(low, high), "merging");
      var parent = nodes[mk];
      var L = nodes[lay.outKey(low, mid)], R = nodes[lay.outKey(mid + 1, high)];
      frames.push({ key: mk, label: "merge(items, " + low + ", " + mid + ", " + high + ")" });
      parent.cells.forEach(function (c) { c.v = ""; c.cls = "blank"; c.tag = ""; });
      var temp = [];
      var i = low, j = mid + 1, k = 0;
      vars.i = i; vars.j = j; vars.k = k;
      function tags() {
        clearMarks(L); clearMarks(R);
        parent.cells.forEach(function (c) { c.tag = ""; if (c.cls === "copied") { c.cls = ""; } });
        if (i <= mid) { L.cells[i - low].tag = "i"; }
        if (j <= high) { R.cells[j - mid - 1].tag = "j"; }
        if (k < parent.cells.length) { parent.cells[k].tag = "k"; }
        vars.i = i; vars.j = j; vars.k = k;
      }
      tags();
      out.push(state({ lines: [10, 11, 12, 13, 14],
        message: "merge starts with an empty temp array of " + (high - low + 1) + " spaces. i = " + i + " (front of the left half), j = " + j +
          " (front of the right half) and k = 0 (next space in temp)." }));

      function take(fromLeft, lines, why) {
        var src = fromLeft ? L.cells[i - low] : R.cells[j - mid - 1];
        var v = fromLeft ? items[i] : items[j];
        temp[k] = v;
        parent.cells[k].v = v; parent.cells[k].cls = "copied";
        src.cls = "used";
        var msg = why + "temp[" + k + "] = " + q(v) + ".";
        if (fromLeft) { i++; } else { j++; }
        k++;
        // show the new pointer positions, but keep the copied cell highlighted
        clearMarks(L); clearMarks(R);
        parent.cells.forEach(function (c, idx) { c.tag = ""; if (c.cls === "copied" && idx !== k - 1) { c.cls = ""; } });
        if (i <= mid) { L.cells[i - low].tag = "i"; }
        if (j <= high) { R.cells[j - mid - 1].tag = "j"; }
        if (k < parent.cells.length) { parent.cells[k].tag = "k"; }
        vars.i = i; vars.j = j; vars.k = k;
        out.push(state({ lines: lines, message: msg }));
      }

      while (i <= mid && j <= high) {
        comparisons++;
        var a = items[i], b = items[j];
        var leftFirst = before(a, b);
        tags();
        L.cells[i - low].cls = "compare"; R.cells[j - mid - 1].cls = "compare";
        out.push(state({ lines: [15, 16],
          message: "Compare the front items: is items[" + i + "] " + opText() + " items[" + j + "]? " + q(a) + " " + opText() + " " + q(b) + " is " +
            (leftFirst ? "True, so the left item goes into temp next." : "False, so the right item goes into temp next.") }));
        take(leftFirst, leftFirst ? [17, 18, 23] : [20, 21, 23], "Copy " + q(leftFirst ? a : b) + " into the next space in temp: ");
      }
      while (i <= mid) {
        take(true, [25, 26, 27, 28], "The right half is used up, so copy the rest of the left half: ");
      }
      while (j <= high) {
        take(false, [30, 31, 32, 33], "The left half is used up, so copy the rest of the right half: ");
      }
      for (var c = 0; c <= high - low; c++) { items[low + c] = temp[c]; }
      // The two halves have been used up; show them normally again so the finished diagram reads like the worksheet
      L.cells.concat(R.cells).forEach(function (cell) { cell.cls = ""; cell.tag = ""; });
      parent.cells.forEach(function (cell) { cell.cls = ""; cell.tag = ""; });
      parent.state = "sorted";
      vars.i = vars.j = null; vars.k = null;
      out.push(state({ lines: [35, 36, 37],
        message: "Copy temp back into items[" + low + "] to items[" + high + "]. This part is now sorted: " + temp.map(q).join(", ") + "." }));
      frames.pop();
    }

    function rowByRow() {
      var n = vals.length;
      makeBox(lay.splitKey(0, n - 1));
      out.push(state({ lines: [1, 2], active: [lay.splitKey(0, n - 1)],
        message: "Row by row: start with the whole list " + group(0, n - 1) + ". It holds more than one item (low < high), so it must be split in half." }));
      // Split every part in a row, then the next row, until every item is on its own
      lay.levels.forEach(function (row, d) {
        var made = [];
        row.forEach(function (pr) {
          var m = Math.floor((pr[0] + pr[1]) / 2);
          [[pr[0], m], [m + 1, pr[1]]].forEach(function (h) {
            if (h[0] < h[1]) { makeBox(lay.splitKey(h[0], h[1])); }
          });
          made.push(group(pr[0], m) + " " + group(m + 1, pr[1]));
        });
        carryLeaves(d + 1);
        var single = row.length < Math.pow(2, d) ? " Any part that is already a single item just moves down." : "";
        out.push(state({ lines: [2, 3, 4, 5], active: row.map(function (pr) { return lay.splitKey(pr[0], pr[1]); }),
          message: "Split " + (row.length === 1 ? "the list" : "every part with more than one item") +
            " in half, using mid = (low + high) DIV 2: " + made.join("   ") + "." + (d > 0 ? single : "") }));
      });
      out.push(state({ lines: [1, 2],
        message: "Every item is now on its own. A list of one item is already sorted (the base case, low < high is False). Now merge back down the page, one row at a time." }));
      // Merge from the deepest row back to the full list
      for (var d = lay.levels.length - 1; d >= 0; d--) {
        var row = lay.levels[d];
        carryLeaves(2 * lay.B - d - 1);
        var size = row.map(function (pr) { return pr[1] - pr[0] + 1; });
        out.push(state({ lines: [6], active: row.map(function (pr) { return lay.outKey(pr[0], Math.floor((pr[0] + pr[1]) / 2)); })
            .concat(row.map(function (pr) { return lay.outKey(Math.floor((pr[0] + pr[1]) / 2) + 1, pr[1]); })),
          message: "Merge the next row: " + (row.length === 1 ? "one merge makes the whole list." :
            row.length + " merges, making groups of " + size.join(", ") + (size.every(function (z) { return z === 2; }) ? " (pairs)" : "") +
            ". Each merge joins two sorted parts into one sorted part.") + (row.length < Math.pow(2, d) ? " A part with nothing to merge with yet just moves down." : "") }));
        row.forEach(function (pr) {
          var m = Math.floor((pr[0] + pr[1]) / 2);
          vars.low = pr[0]; vars.high = pr[1]; vars.mid = m; vars.i = vars.j = vars.k = null;
          merge(pr[0], m, pr[1]);
        });
        vars.low = vars.high = vars.mid = null;
      }
    }

    out.push(state({ lines: [],
      message: "The main program calls mergeSort(items, 0, " + (vals.length - 1) + ") to sort the whole list, " +
        (descending ? "into descending order." : "into ascending order.") }));
    out.pop();   // the first call makes its own first step
    if (order_mode === "code") {
      mergeSort(0, vals.length - 1, 0);
    } else {
      rowByRow();
    }
    vars.low = vars.high = vars.mid = vars.i = vars.j = vars.k = null;
    out.push(state({ lines: [],
      message: "Finished! The list is sorted: " + items.map(q).join(", ") + ". It took " + comparisons +
        (comparisons === 1 ? " comparison." : " comparisons.") }));
    return out;
  }

  /* ---------- Drawing ---------- */

  // The shape of the diamond for a list of n items.
  // Split rows go down the page (row d = depth d), every single item sits on the
  // middle row B, then merge rows go on down the page (a part at depth d is merged on row 2B - d).
  // A single item that is reached early is carried straight down until it is needed.
  function layout(n) {
    var lay = { B: 0, boxes: {}, order: [], edges: [], levels: [], leafDepth: [], sep: [] };
    (function plan(lo, hi, d) {
      lay.B = Math.max(lay.B, d);
      if (lo < hi) {
        (lay.levels[d] = lay.levels[d] || []).push([lo, hi]);
        var m = Math.floor((lo + hi) / 2);
        lay.sep[m + 1] = d;
        plan(lo, m, d + 1); plan(m + 1, hi, d + 1);
      } else { lay.leafDepth[lo] = d; }
    })(0, n - 1, 0);
    var B = lay.B;
    lay.rows = 2 * B + 1;
    function k(row, lo, hi) { return "r" + row + ":" + lo + "-" + hi; }
    lay.splitKey = function (lo, hi) { return k(depthOf(lo, hi), lo, hi); };
    lay.mergeKey = function (lo, hi) { return k(2 * B - depthOf(lo, hi), lo, hi); };
    lay.leafKeys = function (x) {
      var out = [];
      for (var r = lay.leafDepth[x]; r <= 2 * B - lay.leafDepth[x]; r++) { out.push(k(r, x, x)); }
      return out;
    };
    lay.outKey = function (lo, hi) { return lo === hi ? k(2 * B - lay.leafDepth[lo], lo, lo) : lay.mergeKey(lo, hi); };
    var depths = {};
    function depthOf(lo, hi) { return depths[lo + "-" + hi]; }
    // Horizontal positions, in "cell widths". Gaps are wider where the list was split higher up.
    var x = [], pos = 0;
    for (var i = 0; i < n; i++) {
      if (i > 0) { pos += 0.3 + 0.45 * (B - 1 - lay.sep[i]); }
      x.push(pos + 0.5); pos += 1;
    }
    lay.width = pos;
    function add(row, lo, hi) {
      var kk = k(row, lo, hi);
      var c = (x[lo] + x[hi]) / 2, w = hi - lo + 1;
      lay.boxes[kk] = { lo: lo, hi: hi, row: row, left: (c - w / 2) / pos * 100, width: w / pos * 100, centre: c / pos * 100 };
      lay.order.push(kk);
      return kk;
    }
    (function build(lo, hi, d) {
      depths[lo + "-" + hi] = d;
      if (lo === hi) {
        var keys = [];
        for (var r = d; r <= 2 * B - d; r++) { keys.push(add(r, lo, lo)); }
        for (var e = 1; e < keys.length; e++) { lay.edges.push([keys[e - 1], keys[e]]); }
        return [keys[0], keys[keys.length - 1]];
      }
      var sk = add(d, lo, hi);
      var m = Math.floor((lo + hi) / 2);
      var L = build(lo, m, d + 1), R = build(m + 1, hi, d + 1);
      var mk = add(2 * B - d, lo, hi);
      lay.edges.push([sk, L[0]], [sk, R[0]], [L[1], mk], [R[1], mk]);
      return [sk, mk];
    })(0, n - 1, 0);
    return lay;
  }

  // Draw the empty diamond into a container. makeCell(boxKey, index) returns each cell element.
  function drawDiamond(container, lay, makeCell) {
    container.innerHTML = "";
    container.classList.add("diamond");
    var pitch = lay.rows <= 5 ? 52 : lay.rows <= 7 ? 46 : 40;
    var cellH = pitch - 22;
    container.style.height = (lay.rows * pitch - (pitch - cellH - 8)) + "px";
    container.style.setProperty("--cell-h", cellH + "px");
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "ms-arrows");
    svg.setAttribute("aria-hidden", "true");
    container.appendChild(svg);
    var boxEls = {}, edgeEls = [];
    lay.order.forEach(function (kk) {
      var b = lay.boxes[kk];
      var el = document.createElement("div");
      el.className = "ms-node";
      el.style.left = b.left + "%";
      el.style.width = b.width + "%";
      el.style.top = (b.row * pitch) + "px";
      for (var c = b.lo; c <= b.hi; c++) { el.appendChild(makeCell(kk, c - b.lo)); }
      container.appendChild(el);
      boxEls[kk] = el;
    });
    lay.edges.forEach(function (e) {
      var line = document.createElementNS(svgNS, "line");
      svg.appendChild(line);
      edgeEls.push({ from: e[0], to: e[1], el: line });
    });
    var longest = 1;
    container.__vals && container.__vals.forEach(function (v) { longest = Math.max(longest, String(v).length); });
    function place() {
      var W = container.clientWidth;
      var cellW = W / lay.width - 4;
      container.style.setProperty("--cell-font", Math.max(9, Math.min(15, cellW / (longest * 0.7 + 0.8), cellH * 0.62)) + "px");
      svg.setAttribute("width", W);
      svg.setAttribute("height", container.clientHeight);
      edgeEls.forEach(function (ed) {
        var a = lay.boxes[ed.from], b = lay.boxes[ed.to];
        var x1 = a.centre / 100 * W, x2 = b.centre / 100 * W;
        var y1 = a.row * pitch + cellH + 8 + 1, y2 = b.row * pitch - 1;
        // plain joining lines (no arrowheads): start a little way towards the child
        if (Math.abs(x2 - x1) > 4) { x1 += Math.sign(x2 - x1) * Math.min(6, Math.abs(x2 - x1) / 4); }
        ed.el.setAttribute("x1", x1); ed.el.setAttribute("y1", y1);
        ed.el.setAttribute("x2", x2); ed.el.setAttribute("y2", y2);
      });
    }
    place();
    return { boxEls: boxEls, edgeEls: edgeEls, place: place };
  }

  var diamond = null;
  function setupStage() {
    var lay = layout(values.length);
    els.stage.__vals = values;
    diamond = drawDiamond(els.stage, lay, function () {
      var cell = document.createElement("div");
      cell.className = "ms-cell";
      return cell;
    });
    nodeEls = diamond.boxEls;
  }
  window.addEventListener("resize", function () { if (diamond) { diamond.place(); } if (sheet) { sheet.place(); } });

  function show(el, value, prev) {
    var text = value === null || value === undefined ? "–" : String(value);
    el.textContent = text;
    var before = prev === undefined || prev === null ? "–" : String(prev);
    el.classList.toggle("changed", current > 0 && text !== before);
  }

  function render() {
    var s = steps[current];
    var p = current > 0 ? steps[current - 1] : {};

    Object.keys(nodeEls).forEach(function (kk) {
      var el = nodeEls[kk];
      var nd = s.nodes[kk];
      el.classList.toggle("hidden", !nd);
      if (!nd) { return; }
      el.classList.toggle("active", s.active.indexOf(kk) !== -1);
      el.classList.toggle("sorted", nd.state === "sorted");
      Array.prototype.forEach.call(el.children, function (cellEl, idx) {
        var c = nd.cells[idx];
        cellEl.className = "ms-cell" + (c.cls ? " " + c.cls : "");
        cellEl.textContent = c.v === "" ? "" : String(c.v);
        if (c.tag) {
          var t = document.createElement("span");
          t.className = "tag";
          t.textContent = c.tag;
          cellEl.appendChild(t);
        }
      });
    });

    diamond.edgeEls.forEach(function (ed) {
      ed.el.classList.toggle("hidden", !(s.nodes[ed.from] && s.nodes[ed.to]));
    });
    var described = s.order.map(function (kk) {
      var nd = s.nodes[kk];
      return "row " + (parseInt(kk.slice(1), 10) + 1) + ": " + nd.cells.map(function (c) { return c.v === "" ? "empty" : c.v; }).join(" ");
    });
    els.stage.setAttribute("aria-label", "Merge sort diagram. " + described.join(". "));

    els.stack.innerHTML = "";
    var mainLi = document.createElement("li");
    mainLi.textContent = "main program";
    els.stack.appendChild(mainLi);
    s.stack.forEach(function (label) {
      var li = document.createElement("li");
      li.textContent = label;
      els.stack.appendChild(li);
    });

    var firstActive = null;
    Array.prototype.forEach.call(els.code.children, function (li) {
      var on = s.lines.indexOf(parseInt(li.getAttribute("data-line"), 10)) !== -1;
      li.classList.toggle("active", on);
      if (on && !firstActive) { firstActive = li; }
    });
    // Keep the current line in view inside the code box (without moving the page)
    if (firstActive) {
      var box = els.codeScroll;
      var top = firstActive.offsetTop - box.offsetTop;
      if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 60) {
        box.scrollTop = Math.max(0, top - box.clientHeight / 3);
      }
    }

    els.status.textContent = s.message;
    show(els.low, s.low, p.low);
    show(els.high, s.high, p.high);
    show(els.mid, s.mid, p.mid);
    show(els.i, s.i, p.i);
    show(els.j, s.j, p.j);
    show(els.k, s.k, p.k);
    els.comp.textContent = s.comparisons;
    els.step.textContent = current + " / " + (steps.length - 1);

    els.back.disabled = current === 0;
    els.forward.disabled = current === steps.length - 1;
  }

  /* ---------- Exam-style diagram ---------- */

  function examDiagram(container, vals) {
    var sorted = function (arr) {
      return arr.slice().sort(function (a, b) {
        if (a === b) { return 0; }
        return (descending ? a > b : a < b) ? -1 : 1;
      });
    };
    // Split levels: each group splits at (low + high) DIV 2, so the left half gets any extra item
    var levels = [[vals.slice()]];
    while (levels[levels.length - 1].some(function (g) { return g.length > 1; })) {
      var next = [];
      levels[levels.length - 1].forEach(function (g) {
        if (g.length === 1) { next.push(g); return; }
        var mid = Math.floor((g.length - 1) / 2);
        next.push(g.slice(0, mid + 1));
        next.push(g.slice(mid + 1));
      });
      levels.push(next);
    }
    container.innerHTML = "";
    function row(groups, label, cls) {
      var r = document.createElement("div");
      r.className = "ed-row" + (cls ? " " + cls : "");
      var l = document.createElement("span");
      l.className = "ed-label" + (cls && cls.indexOf("merge") !== -1 ? " merge" : "");
      l.textContent = label;
      r.appendChild(l);
      groups.forEach(function (g) {
        var box = document.createElement("span");
        box.className = "ed-group";
        g.forEach(function (v) {
          var c = document.createElement("span");
          c.textContent = v;
          box.appendChild(c);
        });
        r.appendChild(box);
      });
      container.appendChild(r);
    }
    levels.forEach(function (groups, d) { row(groups, d === 0 ? "Start" : "Split", ""); });
    for (var d = levels.length - 2; d >= 0; d--) {
      row(levels[d].map(sorted), "Merge", "merge-row" + (d === 0 ? " final" : ""));
    }
  }

  /* ---------- Blank worksheet ---------- */

  var wsEl = $("worksheet"), wsResult = $("ws-result");
  var wsInputs = [];
  function norm(v) { return String(v).trim().toLowerCase(); }
  var wsVals = [], wsDesc = false;
  // The answer for every box, worked out straight from the list (split rows keep the original order)
  function sheetAnswer(lay, kk, vals, desc) {
    var b = lay.boxes[kk];
    var part = vals.slice(b.lo, b.hi + 1);
    if (b.lo === b.hi || b.row < lay.B) { return part; }
    return part.map(function (v, idx) { return { v: v, idx: idx }; }).sort(function (x, y) {
      if (x.v === y.v) { return x.idx - y.idx; }
      return (desc ? x.v > y.v : x.v < y.v) ? -1 : 1;
    }).map(function (o) { return o.v; });
  }
  function buildSheet(vals, desc) {
    if (!wsEl) { return; }
    wsVals = vals; wsDesc = desc;
    $("ws-list").value = vals.join(", ");
    document.querySelector('input[name="ws-order"][value="' + (desc ? "desc" : "asc") + '"]').checked = true;
    $("ws-title").textContent = "Merge sort into " + (desc ? "descending" : "ascending") + " order: " + vals.join(", ");
    var lay = layout(vals.length);
    wsInputs = [];
    wsEl.__vals = vals;
    sheet = drawDiamond(wsEl, lay, function (kk, idx) {
      var answer = sheetAnswer(lay, kk, vals, desc)[idx];
      if (lay.boxes[kk].row === 0) {
        var fixed = document.createElement("div");
        fixed.className = "ms-cell given";
        fixed.textContent = answer;
        return fixed;
      }
      var inp = document.createElement("input");
      inp.type = "text";
      inp.className = "ms-cell ws-input";
      inp.setAttribute("autocomplete", "off");
      inp.setAttribute("spellcheck", "false");
      inp.setAttribute("aria-label", "Row " + (lay.boxes[kk].row + 1) + ", box " + (idx + 1));
      inp.addEventListener("input", function () { inp.classList.remove("right", "wrong"); wsResult.textContent = ""; });
      wsInputs.push({ el: inp, answer: answer });
      return inp;
    });
    wsResult.textContent = "";
    // The rows version underneath matches the worksheet
    var keep = descending;
    descending = desc;
    examDiagram(els.diagram, vals);
    descending = keep;
  }
  if (wsEl) {
    $("ws-check").addEventListener("click", function () {
      var right = 0, blank = 0;
      wsInputs.forEach(function (w) {
        var v = norm(w.el.value);
        w.el.classList.remove("right", "wrong");
        if (v === "") { blank++; return; }
        var ok = v === norm(w.answer);
        if (ok) { right++; }
        w.el.classList.add(ok ? "right" : "wrong");
      });
      wsResult.textContent = right + " of " + wsInputs.length + " boxes correct" + (blank ? " (" + blank + " still empty)." : ".") +
        (right === wsInputs.length ? " Well done!" : "");
    });
    $("ws-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var result = parseCustom($("ws-list").value);
      if (typeof result === "string") { $("ws-error").textContent = result; return; }
      $("ws-error").textContent = "";
      buildSheet(result, document.querySelector('input[name="ws-order"]:checked').value === "desc");
    });
    $("ws-random").addEventListener("click", function () {
      $("ws-error").textContent = "";
      var size = 5 + Math.floor(Math.random() * 6), list = [];
      for (var r = 0; r < size; r++) { list.push(1 + Math.floor(Math.random() * 99)); }
      buildSheet(list, document.querySelector('input[name="ws-order"]:checked').value === "desc");
    });
    $("ws-copy").addEventListener("click", function () {
      $("ws-error").textContent = "";
      buildSheet(values.slice(), descending);
    });
    $("ws-clear").addEventListener("click", function () {
      wsInputs.forEach(function (w) { w.el.value = ""; w.el.classList.remove("right", "wrong"); });
      wsResult.textContent = "";
    });
    $("ws-show").addEventListener("click", function () {
      wsInputs.forEach(function (w) { w.el.value = w.answer; w.el.classList.remove("right", "wrong"); });
      wsResult.textContent = "Answers shown. Press Clear to try again.";
    });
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
    steps = buildSteps(vals, mode);
    current = 0;
    setupStage();
    els.custom.value = vals.join(", ");
    render();
    lockRun();
    stop();
  }

  function randomList() {
    var size = 8, list = [];
    for (var i = 0; i < size; i++) { list.push(1 + Math.floor(Math.random() * 99)); }
    return list;
  }

  // Whole numbers, or words (sorted alphabetically). Not a mixture.
  function parseCustom(text) {
    var parts = text.split(/\s*,\s*|\s+/).filter(function (p) { return p !== ""; });
    if (parts.length < 2 || parts.length > 10) { return "Please enter between 2 and 10 items."; }
    var allNums = parts.every(function (p) { return /^\d+$/.test(p); });
    if (allNums) {
      var nums = parts.map(function (p) { return parseInt(p, 10); });
      if (nums.some(function (n) { return n < 1 || n > 99; })) { return "Numbers must be between 1 and 99."; }
      return nums;
    }
    if (parts.some(function (p) { return /^\d+$/.test(p); })) { return "Use all numbers or all words, not a mixture."; }
    if (parts.some(function (p) { return p.length > 10; })) { return "Keep each word to 10 letters or fewer."; }
    return parts.map(function (p) { return p.toLowerCase(); });
  }

  function setDescending(on) {
    descending = on;
    els.desc.checked = on;
    showCode();
  }

  function jumpToLine(line) {
    stop();
    for (var x = 0; x < steps.length; x++) {
      if (steps[x].lines.indexOf(line) !== -1) { current = x; break; }
    }
    render();
    stop();
    $("vis-h").parentNode.scrollIntoView({ behavior: "smooth", block: "start" });
  }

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
    PSEUDOCODE.forEach(function (line, idx) {
      if (idx === 15 && descending) { line = line.replace("<=", ">="); }
      var li = codeLine(line);
      li.setAttribute("data-line", idx + 1);
      if (idx === 15 && descending) { li.classList.add("edited"); }
      els.code.appendChild(li);
    });
  }
  showCode();

  // Draw the fixed diagrams in the exam answers
  Array.prototype.forEach.call(document.querySelectorAll("[data-diagram]"), function (el) {
    var vals = parseCustom(el.getAttribute("data-diagram"));
    var keep = descending;
    descending = el.getAttribute("data-diagram-desc") === "1";
    examDiagram(el, vals);
    descending = keep;
  });

  function loadFrom(btn) {
    setDescending(btn.getAttribute("data-desc") === "1");
    els.error.textContent = "";
    load(parseCustom(btn.getAttribute("data-list") || btn.getAttribute("data-load")));
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-list]"), function (btn) {
    btn.addEventListener("click", function () { loadFrom(btn); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-load]"), function (btn) {
    btn.addEventListener("click", function () { loadFrom(btn); jumpToLine(1); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-jump]"), function (btn) {
    btn.addEventListener("click", function () { jumpToLine(parseInt(btn.getAttribute("data-jump"), 10)); });
  });

  function setMode(m) {
    mode = m;
    document.body.setAttribute("data-order", m);
    Array.prototype.forEach.call(document.querySelectorAll("[data-order-btn]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-order-btn") === m));
    });
    load(values);
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-order-btn]"), function (b) {
    b.addEventListener("click", function () { setMode(b.getAttribute("data-order-btn")); });
  });
  document.body.setAttribute("data-order", mode);

  els.desc.addEventListener("change", function () { setDescending(els.desc.checked); load(values); });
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

  load([8, 3, 11, 6, 2, 14, 5, 9]);
  buildSheet(values.slice(), descending);
})();
