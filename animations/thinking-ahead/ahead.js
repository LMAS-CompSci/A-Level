/* Thinking ahead (2.1.2): activities */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function shuffleFixed(arr, seed) { // stable "shuffle" so the order is the same every visit
    return arr.map(function (x, i) { return [((i + 1) * 7919 + seed * 104729) % 97, x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { return p[1]; });
  }

  function tabs(list, attr, onPick) {
    each(list, function (t) {
      t.addEventListener("click", function () {
        each(list, function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
        onPick(t.getAttribute(attr));
      });
      t.addEventListener("keydown", function (e) {
        var arr = Array.prototype.slice.call(list), i = arr.indexOf(t);
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var n = arr[(i + (e.key === "ArrowRight" ? 1 : arr.length - 1)) % arr.length]; n.focus(); n.click();
        }
      });
    });
  }

  /* ================= Generic sorter ================= */
  // cfg: { bins: [[key, name, hint, colourClass, buttonLabel]], sets: { id: [[text, key, why]] }, start: id }
  function Sorter(root, cfg) {
    var set = cfg.start, placed = {}, cards = [], subs = {};
    var SUB = cfg.sub; // optional follow-up choice inside one column, e.g. Output: digital or hard copy?
    function binOf(a) { return SUB && SUB.opts.some(function (o) { return o[0] === a; }) ? SUB.bin : a; }
    var pool = h("div", "pool"); pool.setAttribute("data-bin", "pool"); pool.setAttribute("aria-label", "Items to sort");
    var bins = h("div", "bins"); bins.style.setProperty("--cols", cfg.bins.length);
    var bodies = {};
    cfg.bins.forEach(function (b) {
      var bin = h("div", "bin"); bin.setAttribute("data-c", b[3]);
      var hd = h("h3", null, b[1]); if (b[2]) { hd.appendChild(h("small", null, b[2])); }
      bin.appendChild(hd);
      var body = h("div", "bin-body"); body.setAttribute("data-bin", b[0]); bin.appendChild(body); bodies[b[0]] = body;
      bins.appendChild(bin);
    });
    var name = {}; cfg.bins.forEach(function (b) { name[b[0]] = b[1]; });
    if (SUB) { SUB.opts.forEach(function (o) { name[o[0]] = name[SUB.bin] + " (" + o[1].toLowerCase() + ")"; }); }
    var btns = h("div", "ws-buttons");
    var bCheck = h("button", "btn small", "Check"), bShow = h("button", "btn small", "Show answers"), bReset = h("button", "btn small", "Start again");
    var res = h("span", "ws-result"); res.setAttribute("aria-live", "polite");
    [bCheck, bShow, bReset].forEach(function (b) { b.type = "button"; btns.appendChild(b); });
    btns.appendChild(res);
    var why = h("div", "sort-why"); why.setAttribute("aria-live", "polite");
    root.appendChild(pool); root.appendChild(bins); root.appendChild(btns); root.appendChild(why);

    function binBody(k) { return k === "pool" ? pool : bodies[k]; }
    function cardEl(i, c) {
      var d = h("div", "sort-card"); d.draggable = true; d.setAttribute("data-i", i);
      var tx = h("span", "sc-text", c[0]); tx.tabIndex = 0;
      tx.addEventListener("click", function () { showWhy(i); });
      tx.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showWhy(i); } });
      d.appendChild(tx);
      var bs = h("span", "sc-btns");
      cfg.bins.forEach(function (b) {
        var x = h("button", "sc-btn", b[4] || b[1]); x.type = "button"; x.setAttribute("data-to", b[0]);
        x.setAttribute("aria-label", b[1] + ": " + c[0]);
        x.addEventListener("click", function () { place(i, b[0]); });
        bs.appendChild(x);
      });
      var back = h("button", "sc-btn sc-back", "\u21a9 Back"); back.type = "button";
      back.setAttribute("aria-label", "Move back to the list: " + c[0]);
      back.addEventListener("click", function () { unplace(i); });
      bs.appendChild(back);
      d.appendChild(bs);
      if (SUB) {
        var sb = h("span", "sc-sub"); sb.appendChild(h("span", "sc-sub-q", SUB.q));
        SUB.opts.forEach(function (o) {
          var x = h("button", "sc-btn sc-subbtn", o[1]); x.type = "button"; x.setAttribute("data-sub", o[0]); x.setAttribute("aria-pressed", "false");
          x.setAttribute("aria-label", o[1] + ": " + c[0]);
          x.addEventListener("click", function () { setSub(i, o[0]); });
          sb.appendChild(x);
        });
        d.appendChild(sb);
      }
      d.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", root.id + ":" + i); d.classList.add("dragging"); });
      d.addEventListener("dragend", function () { d.classList.remove("dragging"); });
      return d;
    }
    function place(i, k) {
      placed[i] = k;
      var c = cards[i];
      c.classList.remove("right", "wrong");
      each(c.querySelectorAll(".sc-btn"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-to") === k); });
      binBody(k).appendChild(c);
      pool.classList.toggle("empty", !pool.querySelector(".sort-card"));
    }
    function setSub(i, v) {
      if (v == null) { delete subs[i]; } else { subs[i] = v; }
      cards[i].classList.remove("right", "wrong");
      each(cards[i].querySelectorAll(".sc-subbtn"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-sub") === v); });
    }
    function unplace(i) { delete placed[i]; cards[i].classList.remove("right", "wrong"); pool.appendChild(cards[i]); pool.classList.remove("empty"); var f = cards[i].querySelector(".sc-btn"); if (f) { f.focus(); } }
    [pool].concat(Object.keys(bodies).map(function (k) { return bodies[k]; })).forEach(function (z) {
      z.addEventListener("dragover", function (e) { e.preventDefault(); z.classList.add("over"); });
      z.addEventListener("dragleave", function () { z.classList.remove("over"); });
      z.addEventListener("drop", function (e) {
        e.preventDefault(); z.classList.remove("over");
        var p = String(e.dataTransfer.getData("text/plain")).split(":");
        if (p[0] !== root.id || p[1] === undefined) { return; }
        var i = +p[1];
        if (z === pool) { unplace(i); }
        else { place(i, z.getAttribute("data-bin")); }
      });
    });
    var checked = false;
    function buildWhy() {
      checked = false; root.classList.remove("checked");
      why.className = "sort-why"; why.textContent = "Press Check, then click any card to see why it goes where it does.";
    }
    function showWhy(i) {
      if (!checked) { return; }
      var c = cfg.sets[set][i], ok = cards[i].classList.contains("right");
      why.innerHTML = "";
      why.appendChild(h("strong", null, c[0] + ": " + name[c[1]] + ". "));
      why.appendChild(document.createTextNode(c[2]));
      why.className = "sort-why " + (ok ? "right" : "wrong");
    }
    function load(s) {
      set = s; placed = {}; cards = []; subs = {};
      each(root.querySelectorAll(".sort-card"), function (c) { c.parentNode.removeChild(c); });
      var data = cfg.sets[set];
      shuffleFixed(data.map(function (c, i) { return i; }), 3).forEach(function (i) { var c = cardEl(i, data[i]); cards[i] = c; pool.appendChild(c); });
      pool.classList.remove("empty");
      res.textContent = ""; res.className = "ws-result";
      buildWhy();
    }
    function check(reveal) {
      var data = cfg.sets[set], right = 0, needSub = 0;
      data.forEach(function (c, i) {
        if (reveal) { place(i, binOf(c[1])); if (binOf(c[1]) !== c[1]) { setSub(i, c[1]); } }
        var got = placed[i];
        if (!got) { return; }
        var ok = got === binOf(c[1]) && (got !== c[1] ? subs[i] === c[1] : true);
        if (ok) { right++; } else if (got === binOf(c[1])) { needSub++; }
        cards[i].classList.toggle("right", ok); cards[i].classList.toggle("wrong", !ok);
      });
      var n = Object.keys(placed).length;
      res.textContent = right + " out of " + data.length + " correct" + (n < data.length ? " (" + (data.length - n) + " not placed yet)" : "") + "." + (needSub ? " " + needSub + " in the right column, but check: " + SUB.q.toLowerCase() : "");
      res.className = "ws-result " + (right === data.length ? "right" : "part");
      checked = true; root.classList.add("checked");
      why.className = "sort-why"; why.textContent = "Click any card to see why it goes where it does.";
    }
    bCheck.addEventListener("click", function () { check(false); });
    bShow.addEventListener("click", function () { check(true); });
    bReset.addEventListener("click", function () { load(set); });

    // Reserve the largest size any set can need, so nothing grows or shrinks as cards move.
    function lock() {
      if (root.offsetParent === null) { return; } // hidden (e.g. another topic is showing): measure when shown
      var keep = set, saved = {}, poolH = 0, binH = 0, cardH = 0;
      Object.keys(placed).forEach(function (k) { saved[k] = placed[k]; });
      var savedSub = {}; Object.keys(subs).forEach(function (k) { savedSub[k] = subs[k]; });
      pool.style.minHeight = ""; each(bins.querySelectorAll(".bin-body"), function (b) { b.style.minHeight = ""; });
      why.style.minHeight = "";
      Object.keys(cfg.sets).forEach(function (s) {
        load(s);
        poolH = Math.max(poolH, pool.offsetHeight);
        cfg.sets[s].forEach(function (c, i) { place(i, binOf(c[1])); });
        Object.keys(bodies).forEach(function (k) { binH = Math.max(binH, bodies[k].offsetHeight); });
        if (cards[0]) { cardH = Math.max(cardH, cards[0].offsetHeight); }
      });
      load(keep);
      Object.keys(saved).forEach(function (k) { place(+k, saved[k]); });
      Object.keys(savedSub).forEach(function (k) { setSub(+k, savedSub[k]); });
      pool.style.minHeight = poolH + "px";
      each(bins.querySelectorAll(".bin-body"), function (b) { b.style.minHeight = (binH + cardH + 8) + "px"; });

    }
    load(set);
    return { load: load, lock: lock };
  }

  var sorters = [];

  /* ================= 1. Inputs and outputs ================= */
  var IO_BINS = [
    ["I", "Input", "data going in", "in", "Input"],
    ["O", "Output", "results coming out", "dig", "Output"],
    ["N", "Neither", "processing: working something out", "no", "Neither"]
  ];
  var IO_SETS = {
    desc: [
      ["The student's ID card number", "I", "Scanned from the card, so the kiosk knows who is borrowing."],
      ["Borrow or Return, chosen on the touch screen", "I", "The user's choice is data going in."],
      ["Each book's barcode", "I", "Scanned, so the kiosk knows which book it is."],
      ["Today's date", "I", "Nobody types it, but it is still an input: it comes from the system clock."],
      ["The beep when a barcode is read", "D", "A sound from the kiosk: an output, but not on paper."],
      ["The due date shown on the screen", "D", "Shown on screen: a digital output."],
      ["The printed receipt", "H", "Printed on paper: a hard copy output."],
      ["The reminder email", "D", "Sent electronically: a digital output."],
      ["Working out the due date", "N", "A calculation is processing. The output is the due date being shown."],
      ["Checking the book isn't already on loan", "N", "A check is processing: it decides what happens next."]
    ],
    diag: [
      ["The number plate read by the entry camera", "I", "The camera sends data to the controller."],
      ["A signal from the ground sensor", "I", "The sensor tells the controller a car is waiting."],
      ["The driver pressing the ticket button", "I", "A button press is data going in."],
      ["Card details from the pay machine's card reader", "I", "Read from the card, so the driver can pay."],
      ["\u201cSPACES 42\u201d on the sign", "D", "Shown on a display: a digital output."],
      ["The signal that lifts the barrier", "D", "The controller sends a signal to a device: an output, not on paper."],
      ["The amount to pay on the pay machine's screen", "D", "Shown on screen: a digital output."],
      ["The paper ticket", "H", "Printed on paper: a hard copy output."],
      ["The receipt from the pay machine", "H", "Printed on paper: a hard copy output."],
      ["Working out the cost from the time parked", "N", "A calculation is processing."],
      ["The number of free spaces, stored in memory", "N", "Stored data. It only becomes an output when it is shown on the sign."]
    ],
    code: [
      ["name (line 01)", "I", "Typed in by the user with input()."],
      ["table (line 02)", "I", "Typed in by the user with input()."],
      ["answer, ten times (line 05)", "I", "Typed in by the user with input(), once for each question."],
      ["The score message (line 10)", "D", "print() shows it on the screen."],
      ["The line saved in results.txt (line 12)", "D", "Written to a file: a digital output."],
      ["The certificate (line 15)", "H", "Sent to the printer: a hard copy output."],
      ["q * table (line 06)", "N", "A calculation used in a comparison: processing."],
      ["score = score + 1 (line 07)", "N", "Updates a variable: processing."]
    ],
    plan: [
      ["The type of each item (swings, bench, tree\u2026)", "I", "The user chooses what to add."],
      ["The size of each item (width and length)", "I", "Needed to draw it at the right size."],
      ["The position of each item (x and y)", "I", "Needed to put it in the right place on the plan."],
      ["The label for each item", "I", "Typed by the user, e.g. \u201cBench\u201d."],
      ["The size of the whole playground", "I", "The first thing needed to set up the layout."],
      ["How many items there are", "I", "The program needs to know how many items to draw."],
      ["The plan shown on the screen", "D", "Displayed: a digital output."],
      ["The design saved as a file", "D", "Saved to a file: a digital output."],
      ["The plan printed for the builders", "H", "Printed on paper: a hard copy output."],
      ["Checking that two items don't overlap", "N", "A check is processing."],
      ["Working out how much space is left", "N", "A calculation is processing."]
    ]
  };
  var ioSort = Sorter($("io-sort"), { bins: IO_BINS, sets: IO_SETS, start: "desc", sub: { bin: "O", q: "Digital or hard copy?", opts: [["D", "Digital"], ["H", "Hard copy"]] } });
  sorters.push(ioSort);
  tabs(document.querySelectorAll("[data-io]"), "data-io", function (k) {
    each(document.querySelectorAll(".scn-item"), function (s) { s.hidden = s.getAttribute("data-for") !== k; });
    ioSort.load(k);
  });

  /* ================= 2A. What do you need to know? ================= */
  var PRE_BINS = [
    ["M", "Missing information", "a question to ask the client", "miss", "Missing"],
    ["A", "Affects the solution", "hardware, users, laws, time, cost, other systems", "aff", "Affects it"],
    ["X", "Not needed", "doesn't change the program", "no", "Not needed"]
  ];
  var PRE_SETS = {
    climb: [
      ["How many climbers can use the wall in one slot?", "M", "Without it the program can't tell when a slot is full: over-booking is the whole point."],
      ["How long is each slot, and what are the opening times?", "M", "The program has to generate the slots, so it needs these."],
      ["Can a member book more than one slot a day?", "M", "A rule the program must check, and the client hasn't said."],
      ["What should happen when a slot is full?", "M", "Turn the member away, or add them to a waiting list? The design depends on it."],
      ["Members will book on their phones", "A", "The device affects the inputs and outputs, so the design of the screens."],
      ["Names and phone numbers will be stored", "A", "Data protection law affects how the data must be stored and kept secure."],
      ["It must be ready before the centre opens in March", "A", "The deadline limits how much can be built."],
      ["The centre already has a membership database", "A", "The program may need to work with the existing system."],
      ["The colour of the climbing holds", "X", "Nothing to do with booking a slot."],
      ["How tall the climbing wall is", "X", "Doesn't change how a booking works."]
    ]
  };
  sorters.push(Sorter($("pre-sort"), { bins: PRE_BINS, sets: PRE_SETS, start: "climb" }));

  /* ================= 2B. Match preconditions ================= */
  var PM = [
    ["binarySearch(list, target)", "The list must be sorted"],
    ["pop()", "The stack must not be empty"],
    ["enqueue(item)", "The queue must not be full"],
    ["drawCube(size)", "The size must be a number and cannot be negative"],
    ["addToBST(value)", "The tree must be ordered, and each parent node can have a maximum of 2 child nodes"],
    ["average(total, count)", "count must not be 0"],
    ["drawRoom(width, length, height)", "The width, length and height must have been entered and be greater than 0"]
  ];
  var pmOrder = shuffleFixed(PM.map(function (p, i) { return i; }), 5);
  PM.forEach(function (p, i) {
    var tr = h("tr"), td1 = h("td"), td2 = h("td");
    td1.appendChild(h("code", null, p[0]));
    var sel = h("select", "match-sel"); sel.setAttribute("data-i", i); sel.setAttribute("aria-label", "Precondition for " + p[0]);
    var o0 = h("option", null, "Choose\u2026"); o0.value = ""; sel.appendChild(o0);
    pmOrder.forEach(function (k) { var o = h("option", null, PM[k][1]); o.value = k; sel.appendChild(o); });
    td2.appendChild(sel); tr.appendChild(td1); tr.appendChild(td2); $("pm-body").appendChild(tr);
  });
  function checkPM() {
    var r = 0, sels = document.querySelectorAll("#pm-body select");
    each(sels, function (s) { var ok = s.value === s.getAttribute("data-i"); s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) { r++; } });
    $("pm-result").textContent = r + " out of " + sels.length + " correct.";
    $("pm-result").className = "ws-result " + (r === sels.length ? "right" : "part");
  }
  $("pm-check").addEventListener("click", checkPM);
  $("pm-show").addEventListener("click", function () { each(document.querySelectorAll("#pm-body select"), function (s) { s.value = s.getAttribute("data-i"); }); checkPM(); });

  /* ================= Choice questions ================= */
  function choices(root, qs) {
    qs.forEach(function (q) {
      var box = h("div", "choice"), fb = h("p", "choice-fb"); fb.setAttribute("aria-live", "polite");
      box.appendChild(h("p", "choice-q", q[0]));
      var opts = h("div", "choice-opts");
      q[1].forEach(function (o) {
        var b = h("button", "btn opt", o[0]); b.type = "button";
        b.addEventListener("click", function () {
          each(opts.querySelectorAll(".opt"), function (x) { x.classList.remove("right", "wrong"); });
          b.classList.add(o[1] ? "right" : "wrong");
          fb.textContent = (o[1] ? "Yes. " : "Not quite. ") + o[2];
          fb.className = "choice-fb " + (o[1] ? "right" : "wrong");
        });
        opts.appendChild(b);
      });
      box.appendChild(opts); box.appendChild(fb); root.appendChild(box);
    });
  }
  choices($("who-qs"), [
    ["1. In version A, who must make sure count is not 0?", [
      ["The code that calls average()", true, "The precondition tells the programmer calling it what to check first. average() itself doesn't check."],
      ["The average() function itself", false, "Version A has no check inside the function. The precondition hands that job to the caller."],
      ["Nobody: the computer will deal with it", false, "Dividing by 0 would cause a run-time error, so someone has to check first: here, the caller."]
    ]],
    ["2. Version B has no precondition. What can a programmer calling it assume?", [
      ["The function does its own check, so the caller doesn't need to", true, "With no preconditions, the user can be confident the checks are carried out in the subroutine itself, saving unnecessary coding."],
      ["The caller must still check count first", false, "Version B already checks count inside the function, so checking again would be unnecessary code."],
      ["count can never be 0", false, "It can be 0: version B handles it by returning 0."]
    ]],
    ["3. Why write the precondition at the top of version A?", [
      ["So anyone reusing it knows what must be true before calling it", true, "Documentation makes a reusable component safe to use: the user knows what checks must be carried out before calling it."],
      ["So the function runs faster", false, "The comment has no effect on speed. It is there for the programmer who calls the function."],
      ["So the translator checks it", false, "A comment is ignored by the translator. It is for people."]
    ]]
  ]);
  choices($("reuse-qs"), [
    ["Your teacher finds a bug: typing a decimal such as 2.5 crashes the program. How many places need fixing now?", [
      ["One: inside getNumber", true, "Fix it once and it corrects every place the function is used. Before, all three copies would need fixing, and it is easy to miss one."],
      ["Three: one for each call", false, "The calls only pass in different values. The code that reads the number is in one place: inside getNumber."]
    ]],
    ["The cinema's snack-bar program also needs to read a number between two limits. What could the programmer do?", [
      ["Reuse getNumber, e.g. from a shared library", true, "Reusable components can be used in other programs too, so the code doesn't need to be written or tested again."],
      ["Write it again from scratch", false, "That wastes development time. getNumber is already written and tested."]
    ]]
  ]);

  /* ================= 3. Benefit or drawback ================= */
  var BD_BINS = [["U", "Benefit of using", "existing components, e.g. a library", "ben", "Using"], ["W", "Benefit of writing", "your own reusable components", "aff", "Writing"], ["D", "Drawback", "", "draw", "Drawback"]];
  var BD_SETS = {
    bd: [
      ["The code doesn't have to be written at all", "U", "Using: it is already written, so it saves time."],
      ["It has already been tested by someone else", "U", "Using: saves debugging time, fewer errors."],
      ["You can use it without knowing how it works", "U", "Using: needs less technical knowledge."],
      ["Library code is often more efficient and uses less memory", "U", "Using: more efficient code."],
      ["The program is split into independent modules, each tested on its own", "W", "Writing: modules can be tested independently."],
      ["Update a module once and it changes everywhere it is used", "W", "Writing: easier to maintain and adapt."],
      ["Your modules can be imported into future programs", "W", "Writing: reuse across your own projects."],
      ["Different programmers can write different modules", "W", "Writing: developed faster, each works to their strengths."],
      ["Code written once can be called many times in the program", "W", "Writing: no need to write the same code multiple times."],
      ["More time is needed to plan and design the program first", "D", "Writing your own: decide which components to make and how they fit together."],
      ["It has to be written to work in general, with parameters", "D", "Writing your own: takes longer to write and document the first time."],
      ["A library component may not do exactly what you need", "D", "Using: you may have to change it or write extra code around it."],
      ["A library may include code your program doesn't need", "D", "Using: the program can end up larger."],
      ["An error in a shared component affects every program that uses it", "D", "Both: one bug spreads to everything that uses it."]
    ]
  };
  sorters.push(Sorter($("bd-sort"), { bins: BD_BINS, sets: BD_SETS, start: "bd" }));

  /* ================= 4. Which subprograms? ================= */
  var SUBS = [
    ["scanCard()", "reads the number on a loyalty card", 1],
    ["addStamp(cardID)", "adds one stamp to a card", 1],
    ["freeDrinkDue(count)", "returns True if a card has 8 stamps", 1],
    ["showStamps(cardID)", "displays a card's stamps on the screen", 1],
    ["printDailyReport()", "prints how many free drinks were given today", 1],
    ["calculateVAT(price)", "works out the tax on a price", 0],
    ["bookTable(time)", "reserves a table", 0],
    ["sendBirthdayEmail(customer)", "emails a customer on their birthday", 0]
  ];
  shuffleFixed(SUBS.map(function (s, i) { return i; }), 2).forEach(function (i) {
    var s = SUBS[i], l = h("label", "tick"), c = h("input"); c.type = "checkbox"; c.setAttribute("data-i", i);
    var t = h("span"); t.appendChild(h("code", null, s[0])); t.appendChild(document.createTextNode(" "));
    t.appendChild(h("small", null, s[1]));
    l.appendChild(c); l.appendChild(t); $("sub-ticks").appendChild(l);
  });
  function checkSubs() {
    var r = 0;
    each(document.querySelectorAll("#sub-ticks input"), function (c) {
      var ok = c.checked === !!SUBS[+c.getAttribute("data-i")][2];
      c.parentNode.classList.toggle("right", ok); c.parentNode.classList.toggle("wrong", !ok); if (ok) { r++; }
    });
    $("sub-result").textContent = r + " out of " + SUBS.length + " correct." + (r === SUBS.length ? " Each one does one job from the scenario." : "");
    $("sub-result").className = "ws-result " + (r === SUBS.length ? "right" : "part");
  }
  $("sub-check").addEventListener("click", checkSubs);
  $("sub-show").addEventListener("click", function () { each(document.querySelectorAll("#sub-ticks input"), function (c) { c.checked = !!SUBS[+c.getAttribute("data-i")][2]; }); checkSubs(); });

  /* ================= 5. Cache simulation ================= */
  var REQ = ["Home", "News", "Sport", "Home", "Weather", "News", "Home", "Sport", "Home"];
  var HIT_MS = 5, MISS_MS = 200, SIZE = 3;
  var steps = [];
  (function build() {
    var cache = []; // most recently used last
    REQ.forEach(function (p) {
      var hit = cache.indexOf(p) >= 0, evicted = null;
      if (hit) { cache.splice(cache.indexOf(p), 1); }
      else if (cache.length === SIZE) { evicted = cache.shift(); }
      cache.push(p);
      steps.push({ page: p, hit: hit, evicted: evicted, after: cache.slice() });
    });
  })();
  var pos = 0, right = 0, tWith = 0;
  REQ.forEach(function (p, i) {
    var tr = h("tr"); tr.appendChild(h("td", null, String(i + 1))); tr.appendChild(h("td", null, p));
    tr.appendChild(h("td", null, "\u00a0")); tr.appendChild(h("td", null, "\u00a0")); $("c-log").appendChild(tr);
  });
  function drawSlots(cache, hl, cls) {
    for (var s = 0; s < SIZE; s++) {
      var el = $("c-s" + s), p = cache[s];
      el.className = "slot" + (p ? " full" : "") + (p && p === hl ? " " + cls : "");
      el.textContent = p ? p : "empty";
    }
  }
  function ask() {
    var rows = $("c-log").querySelectorAll("tr");
    each(rows, function (r, i) { r.classList.toggle("now", i === pos); });
    if (pos >= REQ.length) {
      $("c-req").textContent = "Done"; $("c-reqn").textContent = "\u00a0";
      $("c-ask").textContent = "All " + REQ.length + " requests done.";
      $("c-hit").disabled = true; $("c-miss").disabled = true;
      return;
    }
    $("c-req").textContent = REQ[pos]; $("c-reqn").textContent = "request " + (pos + 1) + " of " + REQ.length;
    $("c-ask").textContent = "Request " + (pos + 1) + ": " + REQ[pos] + ". Is it in the cache?";
    $("c-hit").disabled = false; $("c-miss").disabled = false;
  }
  function answer(sayHit) {
    var st = steps[pos], ok = sayHit === st.hit;
    if (ok) { right++; }
    tWith += st.hit ? HIT_MS : MISS_MS;
    var row = $("c-log").querySelectorAll("tr")[pos].children;
    row[2].textContent = st.hit ? "Hit" : "Miss"; row[2].className = st.hit ? "hit" : "miss";
    row[3].textContent = (st.hit ? HIT_MS : MISS_MS) + " ms";
    drawSlots(st.after, st.page, st.hit ? "hit" : "new");
    var msg = (ok ? "Right: " : "Not this time: ") + (st.hit ? st.page + " was already in the cache, so it came back in " + HIT_MS + " ms." : st.page + " wasn't in the cache, so it was fetched from the internet (" + MISS_MS + " ms)" + (st.evicted ? " and " + st.evicted + ", used longest ago, was removed." : " and stored in an empty slot."));
    $("c-fb").textContent = msg; $("c-fb").className = "cq-fb " + (ok ? "choice-fb right" : "choice-fb wrong");
    pos++;
    $("c-time").textContent = tWith + " ms"; $("c-none").textContent = (pos * MISS_MS) + " ms";
    $("c-score").textContent = right + " / " + pos;
    ask();
  }
  function resetCache() {
    pos = 0; right = 0; tWith = 0;
    each($("c-log").querySelectorAll("tr"), function (r) { r.children[2].textContent = "\u00a0"; r.children[2].className = ""; r.children[3].textContent = "\u00a0"; });
    drawSlots([], null, "");
    $("c-fb").textContent = "\u00a0"; $("c-fb").className = "cq-fb";
    $("c-time").textContent = "0 ms"; $("c-none").textContent = "0 ms"; $("c-score").textContent = "0 / 0";
    ask();
  }
  $("c-hit").addEventListener("click", function () { answer(true); });
  $("c-miss").addEventListener("click", function () { answer(false); });
  $("c-reset").addEventListener("click", resetCache);
  resetCache();

  /* ================= Gap fills (data-fill) ================= */
  function n2(t) { return String(t).trim().toLowerCase().replace(/["'\s]/g, ""); }
  each(document.querySelectorAll("[data-fill]"), function (box) {
    var ins = box.querySelectorAll("input[data-a]");
    each(ins, function (x) { x.setAttribute("autocomplete", "off"); x.setAttribute("spellcheck", "false"); });
    function ok(x) { var g = n2(x.value); return x.getAttribute("data-a").split("|").some(function (a) { return n2(a) === g; }); }
    var checkBtn = box.querySelectorAll(".fill-check"), res = box.querySelectorAll(".fill-result");
    var cb = checkBtn[checkBtn.length - 1], rs = res[res.length - 1];
    cb.addEventListener("click", function () {
      var r = 0; each(ins, function (x) { var y = ok(x); x.classList.toggle("right", y); x.classList.toggle("wrong", !y); if (y) { r++; } });
      rs.textContent = r + " out of " + ins.length + " correct.";
      rs.className = "ws-result fill-result " + (r === ins.length ? "right" : "part");
    });
    var shows = box.querySelectorAll(".fill-show"), show = shows[shows.length - 1];
    if (show) { show.addEventListener("click", function () { each(ins, function (x) { x.value = x.getAttribute("data-a").split("|")[0]; }); cb.click(); }); }
  });

  /* ================= Fixed sizes ================= */
  function lockAll() { sorters.forEach(function (s) { s.lock(); }); }
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(lockAll, 200); });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(lockAll); } else { lockAll(); }
})();
