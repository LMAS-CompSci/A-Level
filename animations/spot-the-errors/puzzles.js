/* Spot the errors: the puzzles.
   Each puzzle: code lines (with the errors in), the errors (line number,
   corrected line, extra accepted forms, error type, why), test data and a
   run(bug, test) function. bug(n) is true while the error on line n is
   still in the code. The tests and run functions are not shown on the page
   at the moment (Andy removed the "Run it" panel, 16 Dec 2026), but they are
   kept as a record of what each error does and could be shown again. */
(function () {
  "use strict";

  // ---------- small helpers for the runs ----------
  function Halt(kind, msg) { this.kind = kind; this.msg = msg; }
  function Ctx() { this.out = []; this.steps = 0; }
  Ctx.prototype.tick = function () {
    if (++this.steps > 4000) throw new Halt("loop", "It never stops: the loop keeps going round. Stopped after 4000 steps.");
  };
  Ctx.prototype.print = function (s) {
    if (this.out.length >= 60) throw new Halt("loop", "It never stops: it keeps printing. Stopped after 60 lines of output.");
    this.out.push({ t: "out", s: String(s) });
  };
  Ctx.prototype.note = function (s) { this.out.push({ t: "note", s: s }); };
  // Check an index is a whole number inside the array
  function at(arr, i, name) {
    if (typeof i !== "number" || Math.floor(i) !== i) {
      throw new Halt("crash", name + "[" + i + "]: " + i + " is not a whole number, so it cannot be an index.");
    }
    if (i < 0 || i >= arr.length) {
      throw new Halt("crash", name + "[" + i + "] does not exist: the indexes go from 0 to " + (arr.length - 1) + ".");
    }
    return arr[i];
  }
  function list(a) { return "[" + a.join(", ") + "]"; }
  function q(s) { return typeof s === "string" ? "\"" + s + "\"" : String(s); }

  // Shared linked list for the two linked list puzzles
  var LL = { data: ["Kiwi", "Fig", "Plum", "Apple", "Lime"], pointer: [4, 0, -1, 1, 2], head: 3 };
  var LL_TABLE = "<table class=\"mini-table\"><thead><tr><th scope=\"col\">Index</th><th scope=\"col\">data</th><th scope=\"col\">pointer</th></tr></thead><tbody>" +
    LL.data.map(function (d, i) { return "<tr><td>" + i + "</td><td>" + d + "</td><td>" + LL.pointer[i] + "</td></tr>"; }).join("") +
    "</tbody></table>";

  // Grids for the 2D grid puzzle
  var GRID_A = ["#..#.", ".##..", "..#.#", "#...#"];
  var GRID_B = ["#..##", ".#...", "..#.#", "##..#"];
  function gridHtml(g, label) {
    return "<table class=\"grid-table\" aria-label=\"" + label + "\"><caption>" + label + "</caption><tbody>" +
      g.map(function (r) { return "<tr>" + r.split("").map(function (c) { return "<td class=\"" + (c === "#" ? "on" : "") + "\">" + c + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table>";
  }

  var P = [];

  // =====================================================================
  P.push({
    id: "queue", group: "Data structures", title: "Queue: dequeue",
    anim: "../queue/", animName: "Queue animation",
    intro: "A linear queue is stored in the global array <code>queue</code>, which has 6 spaces. <code>head</code> holds the index of the item at the front. <code>tail</code> holds the index of the <strong>next free space</strong>. The queue is empty when <code>head</code> and <code>tail</code> are equal. The function <code>dequeue()</code> should remove and return the item at the front of the queue.",
    code: [
      "function dequeue()",
      "    if head != tail then",
      "        print(\"Queue is empty\")",
      "        return false",
      "    else",
      "        value = queue[tail]",
      "        head = head - 1",
      "        return value",
      "    endif",
      "endfunction"
    ],
    main: ["for go = 1 to 4", "    print(dequeue())", "next go"],
    errors: [
      { line: 2, fix: "if head == tail then", tag: "Wrong comparison", why: "The queue is empty when head and tail are <strong>equal</strong>. With <code>!=</code> it says a full queue is empty." },
      { line: 6, fix: "value = queue[head]", tag: "Wrong variable", why: "Items leave from the <strong>front</strong>, which is <code>head</code>. <code>tail</code> is the next free space, so it returns nothing." },
      { line: 7, fix: "head = head + 1", tag: "Wrong operator", why: "After an item leaves, <code>head</code> moves <strong>forward</strong> to the next item. Going down moves it off the front of the array." }
    ],
    tests: [
      { label: "Queue with 3 items", desc: "<code>queue = [\"Ali\", \"Bea\", \"Cal\", \"\", \"\", \"\"]</code>, <code>head = 0</code>, <code>tail = 3</code>. The main program calls <code>dequeue()</code> 4 times.",
        data: { q: ["Ali", "Bea", "Cal", "", "", ""], head: 0, tail: 3 } }
    ],
    run: function (bug, t, c) {
      var queue = t.data.q.slice(), head = t.data.head, tail = t.data.tail;
      function dequeue() {
        c.tick();
        if (bug(2) ? head !== tail : head === tail) {
          c.print("Queue is empty");
          return false;
        }
        var value = at(queue, bug(6) ? tail : head, "queue");
        head = bug(7) ? head - 1 : head + 1;
        return value;
      }
      for (var go = 1; go <= 4; go++) {
        var r = dequeue();
        c.print(r === "" ? "(an empty space)" : r);
        c.note("head = " + head + ", tail = " + tail);
      }
    }
  });

  // =====================================================================
  P.push({
    id: "list-print", group: "Data structures", title: "Linked list: print every item",
    anim: "../linked-list/", animName: "Linked list animation",
    intro: "A linked list is stored in two global arrays, <code>data</code> and <code>pointer</code>, indexes 0 to 4. <code>headPointer</code> holds the index of the first node, and <code>-1</code> is the null pointer. The procedure <code>printList()</code> should follow the pointers from the head and print every item in the list, or print <code>List is empty</code> if there are no nodes.",
    code: [
      "procedure printList()",
      "    current = headPointer - 1",
      "    if current == -1 then",
      "        print(\"List is full\")",
      "    else",
      "        while current != -1",
      "            print(data[pointer])",
      "            pointer[current] = current",
      "        endwhile",
      "    endif",
      "endprocedure"
    ],
    main: ["printList()"],
    errors: [
      { line: 2, fix: "current = headPointer", tag: "Wrong starting value", why: "<code>headPointer</code> already holds the index of the first node. Taking 1 away starts at the wrong node." },
      { line: 4, fix: "print(\"List is empty\")", tag: "Wrong message", why: "A head pointer of <code>-1</code> means there are <strong>no</strong> nodes, so the list is empty, not full." },
      { line: 7, fix: "print(data[current])", tag: "Wrong variable", why: "<code>pointer</code> is the whole array. The index of the node we are on is <code>current</code>." },
      { line: 8, fix: "current = pointer[current]", tag: "Assignment backwards", why: "We want to <strong>move</strong> <code>current</code> to the next node, so <code>current</code> goes on the left. As written it overwrites the list's pointer and never moves." }
    ],
    tests: [
      { label: "List of 5 items", desc: "<code>headPointer = 3</code>. In pointer order the list is Apple, Fig, Kiwi, Lime, Plum." + LL_TABLE, data: { head: 3 } },
      { label: "Empty list", desc: "<code>headPointer = -1</code>: there are no nodes in the list.", data: { head: -1 } }
    ],
    run: function (bug, t, c) {
      var data = LL.data.slice(), pointer = LL.pointer.slice(), headPointer = t.data.head;
      var current = bug(2) ? headPointer - 1 : headPointer;
      c.note("current = " + current);
      if (current === -1) {
        c.print(bug(4) ? "List is full" : "List is empty");
      } else {
        while (current !== -1) {
          c.tick();
          if (bug(7)) throw new Halt("crash", "data[pointer]: pointer is the whole array, not one index, so this cannot run.");
          c.print(at(data, current, "data"));
          if (bug(8)) { at(pointer, current, "pointer"); pointer[current] = current; c.note("pointer[" + current + "] is now " + current + ", but current has not moved"); }
          else { current = at(pointer, current, "pointer"); c.note("current = " + current); }
        }
      }
    }
  });

  // =====================================================================
  P.push({
    id: "list-search", group: "Data structures", title: "Linked list: search",
    anim: "../linked-list/", animName: "Linked list animation",
    intro: "The same linked list: global arrays <code>data</code> and <code>pointer</code>, <code>headPointer</code> holds the index of the first node and <code>-1</code> is the null pointer. The function <code>searchList(item)</code> should follow the pointers from the head and return the index of the node holding <code>item</code>, or <code>-1</code> if it is not in the list.",
    code: [
      "function searchList(item)",
      "    current = 0",
      "    while current == -1",
      "        if data[current] == item then",
      "            return current",
      "        else",
      "            return -1",
      "        endif",
      "    endwhile",
      "    return -1",
      "endfunction"
    ],
    main: ["print(searchList(target))"],
    errors: [
      { line: 2, fix: "current = headPointer", tag: "Wrong starting value", why: "A linked list must be followed from the <strong>head</strong>. Index 0 is not always the first node." },
      { line: 3, fix: "while current != -1", tag: "Wrong comparison", why: "The loop should keep going <strong>until</strong> it reaches the null pointer, so it runs while current is <strong>not</strong> -1." },
      { line: 7, fix: "current = pointer[current]", tag: "Returns too early", why: "If this node is not a match, move on to the next node. Returning -1 here gives up after checking only one node." }
    ],
    tests: [
      { label: "Search for Lime", desc: "<code>headPointer = 3</code>, <code>target = \"Lime\"</code> (index 4)." + LL_TABLE, data: { item: "Lime" } },
      { label: "Search for Fig", desc: "<code>target = \"Fig\"</code> (index 1), near the start of the list.", data: { item: "Fig" } },
      { label: "Search for Mango", desc: "<code>target = \"Mango\"</code>, which is not in the list.", data: { item: "Mango" } }
    ],
    run: function (bug, t, c) {
      var data = LL.data, pointer = LL.pointer, headPointer = LL.head, item = t.data.item;
      function searchList() {
        var current = bug(2) ? 0 : headPointer;
        c.note("current = " + current);
        while (bug(3) ? current === -1 : current !== -1) {
          c.tick();
          c.note("check data[" + current + "] = " + q(at(data, current, "data")));
          if (data[current] === item) return current;
          if (bug(7)) return -1;
          current = at(pointer, current, "pointer");
          c.note("current = " + current);
        }
        return -1;
      }
      c.print(searchList());
    }
  });

  // =====================================================================
  P.push({
    id: "scores", group: "Arrays and loops", title: "Mean, highest and lowest",
    intro: "The program asks the user for 8 test scores. Each score is a whole number from 0 to 100. It should then print the mean, the highest score and the lowest score.",
    code: [
      "total = 0",
      "highest = 0",
      "lowest = 0",
      "for count = 1 to 8",
      "    score = int(input(\"Enter score: \"))",
      "    total = total + count",
      "    if score > highest then",
      "        highest = score",
      "    endif",
      "    if score > lowest then",
      "        lowest = score",
      "    endif",
      "next count",
      "mean = total * 8",
      "print(\"Mean: \" + str(mean))",
      "print(\"Highest: \" + str(highest))",
      "print(\"Lowest: \" + str(lowest))"
    ],
    errors: [
      { line: 3, fix: "lowest = 100", test: function (s) { var m = /^lowest = (\d+)$/.exec(s); return !!m && +m[1] >= 100; },
        tag: "Wrong starting value", why: "<code>lowest</code> must start at least as big as any score (100 or more), so the first score entered replaces it. Starting at 0, no score is ever lower." },
      { line: 6, fix: "total = total + score", tag: "Wrong variable", why: "Add the <strong>score</strong> to the total, not the loop counter." },
      { line: 10, fix: "if score < lowest then", tag: "Wrong comparison", why: "A new lowest score is one that is <strong>less than</strong> the lowest so far." },
      { line: 14, fix: "mean = total / 8", tag: "Wrong operator", why: "The mean is the total <strong>divided</strong> by how many scores there are." }
    ],
    tests: [
      { label: "Scores set 1", desc: "The user enters 72, 45, 88, 61, 90, 39, 77, 56.", data: [72, 45, 88, 61, 90, 39, 77, 56] },
      { label: "Scores set 2", desc: "The user enters 55, 60, 48, 99, 100, 73, 81, 64.", data: [55, 60, 48, 99, 100, 73, 81, 64] }
    ],
    run: function (bug, t, c) {
      var total = 0, highest = 0, lowest = bug(3) ? 0 : 100;
      for (var count = 1; count <= 8; count++) {
        c.tick();
        var score = t.data[count - 1];
        c.note("Enter score: " + score);
        total = bug(6) ? total + count : total + score;
        if (score > highest) highest = score;
        if (bug(10) ? score > lowest : score < lowest) lowest = score;
      }
      var mean = bug(14) ? total * 8 : total / 8;
      c.print("Mean: " + mean);
      c.print("Highest: " + highest);
      c.print("Lowest: " + lowest);
    }
  });

  // =====================================================================
  P.push({
    id: "grid", group: "Arrays and loops", title: "2D grid: count the differences",
    intro: "Two small pictures are stored in the 2D arrays <code>gridA</code> and <code>gridB</code>. Each has 4 rows (indexes 0 to 3) and 5 columns (indexes 0 to 4), and each cell holds <code>\"#\"</code> or <code>\".\"</code>. The function <code>countDifferences</code> should return how many cells are different in the two pictures.",
    code: [
      "function countDifferences(gridA, gridB)",
      "    total = 1",
      "    for row = 0 to 4",
      "        for col = 0 to 4",
      "            if gridA[row, col] == gridB[row, col] then",
      "                total = total + 1",
      "            endif",
      "        next row",
      "    next row",
      "    return total",
      "endfunction"
    ],
    main: ["print(countDifferences(gridA, gridB))"],
    errors: [
      { line: 2, fix: "total = 0", tag: "Wrong starting value", why: "Nothing has been counted yet, so the total starts at <strong>0</strong>." },
      { line: 3, fix: "for row = 0 to 3", tag: "Off by one (loop end)", why: "There are 4 rows, so the indexes go from 0 to <strong>3</strong>. Row 4 does not exist." },
      { line: 5, fix: "if gridA[row, col] != gridB[row, col] then", tag: "Wrong comparison", why: "We are counting cells that are <strong>different</strong>, so use <code>!=</code>." },
      { line: 8, fix: "next col", tag: "Wrong keyword or structure", why: "The inner loop is <code>for col</code>, so it must close with <code>next col</code>. Each <code>next</code> matches its own <code>for</code>." }
    ],
    tests: [
      { label: "Two pictures", desc: "They differ in 3 cells." + "<div class=\"grids\">" + gridHtml(GRID_A, "gridA") + gridHtml(GRID_B, "gridB") + "</div>", data: null }
    ],
    run: function (bug, t, c) {
      if (bug(8)) throw new Halt("syntax", "It will not run: line 08 says next row, but the loop that is still open is for col.");
      var total = bug(2) ? 1 : 0, rows = bug(3) ? 4 : 3;
      for (var row = 0; row <= rows; row++) {
        for (var col = 0; col <= 4; col++) {
          c.tick();
          var a = at(at(GRID_A, row, "gridA").split(""), col, "gridA[" + row + "]");
          var b = at(at(GRID_B, row, "gridB").split(""), col, "gridB[" + row + "]");
          if (bug(5) ? a === b : a !== b) total++;
        }
        c.note("after row " + row + ": total = " + total);
      }
      c.print(total);
    }
  });

  // =====================================================================
  P.push({
    id: "tally", group: "Arrays and loops", title: "Frequency count in a 2D array",
    intro: "<code>tally</code> is a global 2D array with 4 rows and 2 columns. Column 0 holds a colour and column 1 holds how many times it has been picked: <code>tally[0, 0] = \"Red\"</code>, <code>tally[1, 0] = \"Blue\"</code>, <code>tally[2, 0] = \"Green\"</code>, <code>tally[3, 0] = \"Yellow\"</code>. The procedure <code>countColours(picks)</code> is given an array of colours. It should count how many times each colour appears, then print each colour with its count.",
    code: [
      "procedure countColours(picks)",
      "    for c = 0 to 3",
      "        tally[c, 1] = 0",
      "    next c",
      "    for p = 0 to picks.length",
      "        for c = 0 to 3",
      "            if picks[p] == tally[c, 1] then",
      "                tally[c, 1] = tally[1, c] + 1",
      "            endif",
      "        next c",
      "    next p",
      "    for c = 0 to 3",
      "        print(tally[c, 0] + \": \" + str(tally[c, 1]))",
      "    next c",
      "endprocedure"
    ],
    main: ["countColours(picks)"],
    errors: [
      { line: 5, fix: "for p = 0 to picks.length - 1", tag: "Off by one (loop end)", why: "Indexes start at 0, so the last one is <strong>length - 1</strong>." },
      { line: 7, fix: "if picks[p] == tally[c, 0] then", tag: "Wrong index", why: "The colour names are in <strong>column 0</strong>. Column 1 holds the counts." },
      { line: 8, fix: "tally[c, 1] = tally[c, 1] + 1", tag: "Wrong index", why: "Add 1 to <strong>this</strong> colour's count, <code>tally[c, 1]</code>. The row and column are swapped." }
    ],
    tests: [
      { label: "12 picks", desc: "<code>picks = [\"Red\", \"Blue\", \"Red\", \"Green\", \"Yellow\", \"Red\", \"Blue\", \"Green\", \"Red\", \"Blue\", \"Yellow\", \"Red\"]</code>",
        data: ["Red", "Blue", "Red", "Green", "Yellow", "Red", "Blue", "Green", "Red", "Blue", "Yellow", "Red"] }
    ],
    run: function (bug, t, c) {
      var picks = t.data, tally = [["Red", 0], ["Blue", 0], ["Green", 0], ["Yellow", 0]];
      var last = bug(5) ? picks.length : picks.length - 1;
      for (var p = 0; p <= last; p++) {
        var pick = at(picks, p, "picks");
        for (var cc = 0; cc <= 3; cc++) {
          c.tick();
          if (pick === tally[cc][bug(7) ? 1 : 0]) {
            if (bug(8)) {
              var v = at(at(tally, 1, "tally"), cc, "tally[1]");
              if (typeof v === "string") throw new Halt("crash", "tally[1, " + cc + "] is \"" + v + "\", a string, so 1 cannot be added to it.");
              tally[cc][1] = v + 1;
            } else {
              tally[cc][1] = tally[cc][1] + 1;
            }
          }
        }
      }
      c.note("all " + picks.length + " picks counted");
      for (var k = 0; k <= 3; k++) c.print(tally[k][0] + ": " + tally[k][1]);
    }
  });

  // =====================================================================
  var LIN = [27, 8, 61, 15, 42, 3, 90, 34, 56, 19, 73, 48];
  P.push({
    id: "linear", group: "Searching", title: "Linear search",
    anim: "../linear-search/", animName: "Linear search animation",
    intro: "The function <code>LinearSearch</code> should check each item in <code>searchList</code> in turn, starting at index 0. It returns where <code>searchItem</code> was found, or <code>\"Not found\"</code>.",
    code: [
      "function LinearSearch(searchList, searchItem)",
      "    searchIndex = 1",
      "    while searchIndex <= searchList.length",
      "        if searchList[searchIndex] != searchItem then",
      "            return searchItem + \" found @ location \" + searchIndex",
      "        endif",
      "        searchIndex = searchIndex + 1",
      "    endwhile",
      "    return \"Not found\"",
      "endfunction"
    ],
    main: ["print(LinearSearch(numbers, target))"],
    errors: [
      { line: 2, fix: "searchIndex = 0", tag: "Wrong starting value", why: "Indexes start at <strong>0</strong>. Starting at 1 never checks the first item." },
      { line: 3, fix: "while searchIndex <= searchList.length-1", alt: ["while searchIndex < searchList.length"], tag: "Off by one (loop end)", why: "The last index is <strong>length - 1</strong>. Going up to length checks a space that does not exist." },
      { line: 4, fix: "if searchList[searchIndex] == searchItem then", tag: "Wrong comparison", why: "Return only when the item <strong>matches</strong>. With <code>!=</code> it stops at the first item that is not a match." }
    ],
    tests: [
      { label: "Find 56", desc: "<code>numbers = " + list(LIN) + "</code> (the list from the animation), <code>target = 56</code>.", data: 56 },
      { label: "Find 27", desc: "<code>target = 27</code>, the first item in the list.", data: 27 },
      { label: "Find 99", desc: "<code>target = 99</code>, which is not in the list.", data: 99 }
    ],
    run: function (bug, t, c) {
      var searchList = LIN, searchItem = t.data;
      function search() {
        var searchIndex = bug(2) ? 1 : 0;
        while (bug(3) ? searchIndex <= searchList.length : searchIndex <= searchList.length - 1) {
          c.tick();
          var v = at(searchList, searchIndex, "searchList");
          c.note("check searchList[" + searchIndex + "] = " + v);
          if (bug(4) ? v !== searchItem : v === searchItem) return searchItem + " found @ location " + searchIndex;
          searchIndex = searchIndex + 1;
        }
        return "Not found";
      }
      c.print(search());
    }
  });

  // =====================================================================
  var BIN = [3, 7, 12, 18, 21, 26, 33, 40, 45, 52, 58, 64, 71, 80, 86, 92];
  P.push({
    id: "binary", group: "Searching", title: "Binary search",
    anim: "../binary-search/", animName: "Binary search animation",
    intro: "The function <code>BinarySearch</code> should search the sorted list <code>searchList</code> for <code>searchItem</code>. Each time round the loop it checks the middle item and throws away the half that cannot hold the item.",
    code: [
      "function BinarySearch(searchList, searchItem)",
      "    startPointer = 0",
      "    endPointer = searchList.length",
      "    while startPointer <= endPointer",
      "        midPoint = (startPointer + endPointer) / 2",
      "        print(\"Mid-point Checked: \" + searchList[midPoint])",
      "        if searchList[midPoint] < searchItem then",
      "            startPointer = midPoint - 1",
      "        elseif searchList[midPoint] > searchItem then",
      "            endPointer = midPoint - 1",
      "        elseif searchList[midPoint] == searchItem then",
      "            return \"Item found @ \" + midPoint",
      "        endif",
      "    endwhile",
      "    return \"Item not found\"",
      "endfunction"
    ],
    main: ["print(BinarySearch(numbers, target))"],
    errors: [
      { line: 3, fix: "endPointer = searchList.length-1", tag: "Off by one (start value)", why: "The last item is at index <strong>length - 1</strong>." },
      { line: 5, fix: "midPoint = (startPointer + endPointer) DIV 2", tag: "Wrong operator", why: "An index must be a whole number. <code>DIV</code> is whole-number division: the remainder is thrown away. <code>/</code> can give 7.5." },
      { line: 8, fix: "startPointer = midPoint + 1", tag: "Wrong operator", why: "The item is bigger than the middle item, so the search moves to the right half, which starts <strong>after</strong> midPoint." }
    ],
    tests: [
      { label: "Find 58", desc: "<code>numbers = " + list(BIN) + "</code> (the list from the animation), <code>target = 58</code>.", data: 58 },
      { label: "Find 3", desc: "<code>target = 3</code>, the first item.", data: 3 },
      { label: "Find 95", desc: "<code>target = 95</code>, which is bigger than everything in the list.", data: 95 }
    ],
    run: function (bug, t, c) {
      var searchList = BIN, searchItem = t.data;
      function search() {
        var startPointer = 0, endPointer = bug(3) ? searchList.length : searchList.length - 1;
        while (startPointer <= endPointer) {
          c.tick();
          var midPoint = bug(5) ? (startPointer + endPointer) / 2 : Math.floor((startPointer + endPointer) / 2);
          c.note("startPointer = " + startPointer + ", endPointer = " + endPointer + ", midPoint = " + midPoint);
          var v = at(searchList, midPoint, "searchList");
          c.print("Mid-point Checked: " + v);
          if (v < searchItem) startPointer = bug(8) ? midPoint - 1 : midPoint + 1;
          else if (v > searchItem) endPointer = midPoint - 1;
          else return "Item found @ " + midPoint;
        }
        return "Item not found";
      }
      c.print(search());
    }
  });

  // =====================================================================
  P.push({
    id: "bubble", group: "Sorting", title: "Bubble sort",
    anim: "../bubble-sort/", animName: "Bubble sort animation",
    intro: "The procedure <code>bubbleSort</code> should sort the array <code>items</code> into <strong>ascending</strong> order (smallest first). The array is passed by reference.",
    code: [
      "procedure bubbleSort(items)",
      "    n = items.length",
      "    swapped = true",
      "    while swapped == true",
      "        swapped = false",
      "        for i = 0 to n - 1",
      "            if items[i] < items[i + 1] then",
      "                temp = items[i]",
      "                items[i] = items[i + 1]",
      "                items[i + 1] = items[i]",
      "                swapped = true",
      "            endif",
      "        next i",
      "        n = n - 1",
      "    endwhile",
      "endprocedure"
    ],
    main: ["bubbleSort(numbers)", "print(numbers)"],
    errors: [
      { line: 6, fix: "for i = 0 to n - 2", tag: "Off by one (loop end)", why: "Each item is compared with the one after it, <code>items[i + 1]</code>. The last pair starts at <strong>n - 2</strong>, so going to n - 1 looks past the end." },
      { line: 7, fix: "if items[i] > items[i + 1] then", tag: "Wrong comparison", why: "For ascending order, swap when the left item is <strong>bigger</strong> than the right one." },
      { line: 10, fix: "items[i + 1] = temp", tag: "Wrong variable", why: "<code>items[i]</code> has already been overwritten. The old value was saved in <code>temp</code>, so use that." }
    ],
    tests: [
      { label: "5, 1, 4, 2, 8, 3", desc: "<code>numbers = [5, 1, 4, 2, 8, 3]</code> (the list from the animation).", data: [5, 1, 4, 2, 8, 3] },
      { label: "Already sorted", desc: "<code>numbers = [1, 2, 3, 4, 5, 6]</code>", data: [1, 2, 3, 4, 5, 6] }
    ],
    run: function (bug, t, c) {
      var items = t.data.slice(), n = items.length, swapped = true, pass = 0;
      while (swapped) {
        swapped = false;
        for (var i = 0; i <= (bug(6) ? n - 1 : n - 2); i++) {
          c.tick();
          var a = at(items, i, "items"), b = at(items, i + 1, "items");
          if (bug(7) ? a < b : a > b) {
            var temp = items[i];
            items[i] = items[i + 1];
            items[i + 1] = bug(10) ? items[i] : temp;
            swapped = true;
          }
        }
        n = n - 1;
        c.note("after pass " + (++pass) + ": " + list(items));
      }
      c.print(list(items));
    }
  });

  // =====================================================================
  P.push({
    id: "insertion", group: "Sorting", title: "Insertion sort",
    anim: "../insertion-sort/", animName: "Insertion sort animation",
    intro: "The function <code>InsertionSort</code> should sort <code>ListToSort</code> into ascending order. It takes each item in turn and swaps it back down the list until the item before it is not bigger.",
    code: [
      "function InsertionSort(ListToSort)",
      "    for sortCount = 1 to ListToSort.length-1",
      "        listIndex = sortCount - 1",
      "        while listIndex > 0 OR ListToSort[listIndex] < ListToSort[listIndex-1]",
      "            temp = ListToSort[listIndex]",
      "            ListToSort[listIndex] = ListToSort[listIndex-1]",
      "            ListToSort[listIndex -1] = temp",
      "            listIndex = listIndex+1",
      "        endwhile",
      "    next sortCount",
      "    return ListToSort",
      "endfunction"
    ],
    main: ["print(InsertionSort(numbers))"],
    errors: [
      { line: 3, fix: "listIndex = sortCount", tag: "Wrong starting value", why: "Start at the item being inserted, <code>sortCount</code>. Starting one before it never moves the new item." },
      { line: 4, fix: "while listIndex > 0 AND ListToSort[listIndex] < ListToSort[listIndex-1]", tag: "Wrong operator", why: "Keep swapping only while <strong>both</strong> are true: not at the start <strong>and</strong> smaller than the item before. <code>OR</code> keeps going past the front of the list." },
      { line: 8, fix: "listIndex = listIndex-1", tag: "Wrong operator", why: "The item moves <strong>down</strong> the list, so <code>listIndex</code> goes down by 1." }
    ],
    tests: [
      { label: "5, 1, 4, 2, 8, 3", desc: "<code>numbers = [5, 1, 4, 2, 8, 3]</code> (the list from the animation).", data: [5, 1, 4, 2, 8, 3] },
      { label: "Already sorted", desc: "<code>numbers = [1, 2, 3, 4, 5, 6]</code>", data: [1, 2, 3, 4, 5, 6] }
    ],
    run: function (bug, t, c) {
      var L = t.data.slice();
      for (var sortCount = 1; sortCount <= L.length - 1; sortCount++) {
        var listIndex = bug(3) ? sortCount - 1 : sortCount;
        while (true) {
          c.tick();
          var first = listIndex > 0, go;
          if (bug(4)) go = first || at(L, listIndex, "ListToSort") < at(L, listIndex - 1, "ListToSort");
          else go = first && at(L, listIndex, "ListToSort") < at(L, listIndex - 1, "ListToSort");
          if (!go) break;
          var temp = at(L, listIndex, "ListToSort");
          L[listIndex] = at(L, listIndex - 1, "ListToSort");
          L[listIndex - 1] = temp;
          listIndex = bug(8) ? listIndex + 1 : listIndex - 1;
        }
        c.note("after sortCount = " + sortCount + ": " + list(L));
      }
      c.print(list(L));
    }
  });

  // =====================================================================
  P.push({
    id: "merge", group: "Sorting", title: "Merge sort: the merge",
    anim: "../merge-sort/", animName: "Merge sort animation",
    intro: "The procedure <code>merge</code> joins two sorted parts of <code>items</code> into one sorted part. The left part runs from <code>low</code> to <code>mid</code> and the right part from <code>mid + 1</code> to <code>high</code>. It is called by the <code>mergeSort</code> procedure shown under the code, which has no errors.",
    code: [
      "procedure merge(items, low, mid, high)",
      "    array temp[high - low + 1]",
      "    i = low",
      "    j = mid",
      "    k = 0",
      "    while i <= mid AND j <= high",
      "        if items[i] <= items[j] then",
      "            temp[k] = items[i]",
      "            i = i + 1",
      "        else",
      "            temp[k] = items[i]",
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
      "        items[k] = temp[k]",
      "    next k",
      "endprocedure"
    ],
    mainTitle: "mergeSort (no errors) and the main program",
    main: [
      "procedure mergeSort(items, low, high)",
      "    if low < high then",
      "        mid = (low + high) DIV 2",
      "        mergeSort(items, low, mid)",
      "        mergeSort(items, mid + 1, high)",
      "        merge(items, low, mid, high)",
      "    endif",
      "endprocedure",
      "",
      "mergeSort(numbers, 0, numbers.length-1)",
      "print(numbers)"
    ],
    errors: [
      { line: 4, fix: "j = mid + 1", tag: "Wrong starting value", why: "The right part starts at <strong>mid + 1</strong>. <code>mid</code> is the last item of the left part, so it would be copied twice." },
      { line: 11, fix: "temp[k] = items[j]", tag: "Wrong variable", why: "This is the branch where the right item is smaller, so copy <code>items[j]</code>, then move <code>j</code> on." },
      { line: 27, fix: "items[low + k] = temp[k]", tag: "Wrong index", why: "The merged part goes back where it came from, starting at <strong>low</strong>, not at the start of the array." }
    ],
    tests: [
      { label: "6, 3, 8, 1, 9, 2, 7, 5", desc: "<code>numbers = [6, 3, 8, 1, 9, 2, 7, 5]</code>", data: [6, 3, 8, 1, 9, 2, 7, 5] },
      { label: "4, 1, 3, 2", desc: "<code>numbers = [4, 1, 3, 2]</code>", data: [4, 1, 3, 2] }
    ],
    run: function (bug, t, c) {
      var items = t.data.slice();
      function merge(low, mid, high) {
        var temp = new Array(high - low + 1);
        var i = low, j = bug(4) ? mid : mid + 1, k = 0;
        function put(v) { if (k >= temp.length) throw new Halt("crash", "temp[" + k + "] does not exist: temp only has " + temp.length + " spaces (0 to " + (temp.length - 1) + ")."); temp[k] = v; }
        while (i <= mid && j <= high) {
          c.tick();
          if (at(items, i, "items") <= at(items, j, "items")) { put(items[i]); i++; }
          else { put(bug(11) ? items[i] : items[j]); j++; }
          k++;
        }
        while (i <= mid) { c.tick(); put(at(items, i, "items")); i++; k++; }
        while (j <= high) { c.tick(); put(at(items, j, "items")); j++; k++; }
        for (k = 0; k <= high - low; k++) items[bug(27) ? k : low + k] = temp[k];
        c.note("merge(" + low + ", " + mid + ", " + high + "): items = " + list(items));
      }
      function mergeSort(low, high) {
        c.tick();
        if (low < high) {
          var mid = Math.floor((low + high) / 2);
          mergeSort(low, mid);
          mergeSort(mid + 1, high);
          merge(low, mid, high);
        }
      }
      mergeSort(0, items.length - 1);
      c.print(list(items));
    }
  });

  // =====================================================================
  P.push({
    id: "quick", group: "Sorting", title: "Quick sort",
    anim: "../quick-sort/", animName: "Quick sort animation",
    intro: "The same quick sort code as the animation (line numbers 01 to 24 match), but with errors added. <code>partition</code> uses the last item as the pivot. It should move every value smaller than the pivot to its left, put the pivot in its final place and return that index. The array is passed by reference.",
    code: [
      "function partition(array, low, high)",
      "    pivot = high",
      "    index = 0",
      "    for count = low to high-1",
      "        if array[count] < pivot then",
      "            index = index + 1",
      "            temp = array[index]",
      "            array[index] = array[count]",
      "            array[index] = temp",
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
      "        quickSort(array, low, partitionIndex)",
      "        quickSort(array, partitionIndex + 1, high)",
      "    endif",
      "endfunction"
    ],
    main: ["quickSort(numbers, 0, numbers.length-1)", "print(numbers)"],
    errors: [
      { line: 2, fix: "pivot = array[high]", tag: "Index instead of value", why: "<code>high</code> is the <strong>index</strong> of the last item. The pivot is the <strong>value</strong> stored there." },
      { line: 3, fix: "index = low - 1", tag: "Wrong starting value", why: "<code>index</code> marks the end of the \"smaller than pivot\" part. It starts just <strong>before low</strong>, not at 0, so it also works on the right-hand part of the list." },
      { line: 9, fix: "array[count] = temp", tag: "Wrong variable", why: "A swap needs three steps. The old <code>array[index]</code> saved in <code>temp</code> must go to <code>array[count]</code>." },
      { line: 21, fix: "quickSort(array, low, partitionIndex - 1)", tag: "Off by one", why: "The pivot is already in its final place, so the left part ends at <strong>partitionIndex - 1</strong>. Including the pivot can call quickSort on the same part forever." }
    ],
    tests: [
      { label: "6, 3, 8, 1, 9, 2, 7, 5", desc: "<code>numbers = [6, 3, 8, 1, 9, 2, 7, 5]</code> (the list from the animation).", data: [6, 3, 8, 1, 9, 2, 7, 5] },
      { label: "Already sorted", desc: "<code>numbers = [1, 2, 3, 4, 5, 6]</code>", data: [1, 2, 3, 4, 5, 6] }
    ],
    run: function (bug, t, c) {
      var array = t.data.slice(), depth = 0;
      function partition(low, high) {
        var pivot = bug(2) ? high : at(array, high, "array");
        var index = bug(3) ? 0 : low - 1;
        for (var count = low; count <= high - 1; count++) {
          c.tick();
          if (at(array, count, "array") < pivot) {
            index = index + 1;
            var temp = at(array, index, "array");
            array[index] = array[count];
            if (bug(9)) array[index] = temp; else array[count] = temp;
          }
        }
        var t2 = at(array, index + 1, "array");
        array[index + 1] = array[high];
        array[high] = t2;
        c.note("partition(" + low + ", " + high + "), pivot " + pivot + ": " + list(array) + ", returns " + (index + 1));
        return index + 1;
      }
      function quickSort(low, high) {
        c.tick();
        if (++depth > 60) throw new Halt("loop", "It never stops: quickSort keeps calling itself on the same part of the list (the call stack would overflow).");
        if (low < high) {
          var p = partition(low, high);
          quickSort(low, bug(21) ? p : p - 1);
          quickSort(p + 1, high);
        }
        depth--;
      }
      quickSort(0, array.length - 1);
      c.print(list(array));
    }
  });

  window.SPOT = { puzzles: P, Ctx: Ctx, Halt: Halt };
})();
