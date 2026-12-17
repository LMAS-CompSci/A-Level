/*
  Write the code: gap-fill puzzles with four levels of support (faded scaffolding).
  Level 1: fill the key gaps. Level 2: more gaps. Level 3: write whole lines.
  Level 4: write it all, then tick the mark points.
*/
(function () {
  "use strict";
  var PUZ = window.WRITE_CODE;
  var STORE = "writeCodeDone";
  var LEVELS = [
    { n: 1, name: "Fill the gaps", tip: "The key parts are missing. Fill each gap." },
    { n: 2, name: "Fill more gaps", tip: "More of the code is missing." },
    { n: 3, name: "Write the lines", tip: "Whole lines are missing. Type each full line." },
    { n: 4, name: "Write it all", tip: "Write the whole function, as you would in the exam." }
  ];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function two(n) { return n < 10 ? "0" + n : String(n); }

  // ---------- comparing answers (same rules as Spot the errors) ----------
  // Spacing doesn't matter. Strings ignore case. AND OR NOT DIV MOD true false null
  // can be typed in any case. Everything else must match exactly.
  var KW = { and: 1, or: 1, not: 1, div: 1, mod: 1, true: 1, false: 1, null: 1 };
  function tokens(s) {
    s = String(s).replace(/[“”]/g, "\"").replace(/[‘’]/g, "'").trim();
    var re = /"[^"]*"?|'[^']*'?|[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|==|!=|<=|>=|<>|\S/g, m, out = [];
    while ((m = re.exec(s))) {
      var t = m[0];
      if (t[0] === "\"" || t[0] === "'") t = "\"" + t.replace(/^["']|["']$/g, "").replace(/\s+/g, " ").toLowerCase() + "\"";
      else if (KW[t.toLowerCase()]) t = t.toLowerCase();
      out.push(t);
    }
    return out.join(" ");
  }
  // "right", or a message saying how close it is, or "" for wrong
  function judge(typed, answers) {
    var t = tokens(typed);
    if (!t) return { ok: false, msg: "" };
    for (var i = 0; i < answers.length; i++) { if (tokens(answers[i]) === t) return { ok: true }; }
    for (i = 0; i < answers.length; i++) {
      var a = tokens(answers[i]);
      if (a.toLowerCase() === t.toLowerCase()) return { ok: false, close: true, msg: "Check the capital letters: names must match the code exactly." };
      if (a.replace(/==/g, "=") === t.replace(/==/g, "=")) return { ok: false, close: true, msg: "Use <code>==</code> to compare and <code>=</code> to assign." };
    }
    return { ok: false, msg: "" };
  }

  // ---------- parsing a puzzle ----------
  function splitHint(s) {
    var i = s.indexOf(" ## ");
    return i === -1 ? { code: s, hint: "" } : { code: s.slice(0, i), hint: s.slice(i + 4).trim() };
  }
  function parse(p) {
    var gapId = 0;
    return p.code.map(function (raw) {
      var whole = raw.charAt(0) === "@";
      if (whole) raw = raw.slice(1);
      var pieces = raw.split(" || ");
      var first = splitHint(pieces[0]);
      var hint = first.hint;
      var altLines = pieces.slice(1).map(function (x) { var h = splitHint(x); if (h.hint) hint = h.hint; return h.code.trim(); });
      var segs = [], re = /\{\{(.+?)\}\}/g, last = 0, m, code = first.code;
      while ((m = re.exec(code))) {
        if (m.index > last) segs.push({ text: code.slice(last, m.index) });
        var body = m[1], lvl = 1;
        if (/^2:/.test(body)) { lvl = 2; body = body.slice(2); }
        segs.push({ gap: true, id: gapId++, lvl: lvl, answers: body.split("|") });
        last = re.lastIndex;
      }
      if (last < code.length) segs.push({ text: code.slice(last) });
      var indent = (code.match(/^\s*/) || [""])[0].length;
      // all whole-line answers: every combination of the gap alternatives
      var combos = [""];
      segs.forEach(function (s) {
        var opts = s.gap ? s.answers : [s.text];
        var next = [];
        combos.forEach(function (c) { opts.forEach(function (o) { next.push(c + o); }); });
        combos = next.slice(0, 64);
      });
      var full = combos.map(function (c) { return c.trim(); }).concat(altLines);
      return { segs: segs, whole: whole, hint: hint, indent: indent, full: full, text: full[0] };
    });
  }

  function doneSet() { try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch (e) { return {}; } }
  function markDone(id, lvl) {
    var s = doneSet(); s[id] = s[id] || [];
    if (s[id].indexOf(lvl) === -1) s[id].push(lvl);
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* private mode */ }
    document.dispatchEvent(new CustomEvent("write-done"));
  }

  // ---------- one puzzle ----------
  function mount(host, p) {
    var lines = parse(p);
    var level = 1;
    var art = el("article", "wc");
    art.id = "p-" + p.id;
    host.appendChild(art);

    var head = el("div", "wc-head");
    head.appendChild(el("h2", "wc-title", "<span class=\"wc-group\">" + p.group + ":</span> <code>" + esc(p.title) + "</code>"));
    head.appendChild(el("p", "wc-sub", p.sub));
    art.appendChild(head);
    art.appendChild(el("p", "wc-intro", p.intro));

    var tabs = el("div", "wc-levels no-print");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Level of support");
    LEVELS.forEach(function (L) {
      var b = el("button", "wc-level", "<span class=\"n\">Level " + L.n + "</span> " + L.name);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.level = L.n;
      b.addEventListener("click", function () { level = L.n; draw(); });
      tabs.appendChild(b);
    });
    art.appendChild(tabs);

    var grid = el("div", "wc-grid");
    var left = el("div", "wc-left");
    var right = el("aside", "wc-side");
    grid.appendChild(left); grid.appendChild(right);
    art.appendChild(grid);

    right.innerHTML =
      "<h3>Steps</h3><ol class=\"wc-steps\">" + p.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>" +
      "<p class=\"wc-from\">Revise these steps with the <a href=\"../../flashcards/browse/index.html#" + p.flash + "\">" + p.flash + " flash cards</a>.</p>" +
      "<h3>Big-O</h3><p class=\"wc-big\">" + p.bigO + "</p>" +
      "<p class=\"no-print\"><a class=\"wc-watch\" href=\"" + p.anim + "\">Watch it run on the animation page</a></p>";

    var inputs = []; // { input, gap|line, row }

    function draw() {
      Array.prototype.forEach.call(tabs.children, function (b) {
        var on = +b.dataset.level === level;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      var done = doneSet()[p.id] || [];
      Array.prototype.forEach.call(tabs.children, function (b) { b.classList.toggle("done", done.indexOf(+b.dataset.level) !== -1); });

      left.innerHTML = "";
      inputs = [];
      left.appendChild(el("p", "wc-tip", LEVELS[level - 1].tip));
      if (level === 4) { drawWrite(); return; }

      var ol = el("ol", "wc-code");
      lines.forEach(function (ln, i) {
        var li = el("li");
        li.dataset.n = two(i + 1);
        var span = el("span", "wc-line");
        if (level === 3 && ln.whole) {
          li.classList.add("wc-whole");
          span.style.paddingLeft = ln.indent + "ch";
          var inp = el("input", "wc-in wc-in-line");
          inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false;
          inp.setAttribute("aria-label", "Line " + (i + 1));
          span.appendChild(inp);
          inputs.push({ input: inp, answers: ln.full, line: i, li: li });
        } else {
          ln.segs.forEach(function (s) {
            if (!s.gap || s.lvl > level || level === 3) {
              span.appendChild(document.createTextNode(s.gap ? s.answers[0] : s.text));
            } else {
              var g = el("input", "wc-in");
              g.type = "text"; g.autocomplete = "off"; g.spellcheck = false;
              g.size = Math.max(3, s.answers[0].length + 1);
              g.setAttribute("aria-label", "Gap on line " + (i + 1));
              span.appendChild(g);
              inputs.push({ input: g, answers: s.answers, line: i, li: li });
            }
          });
        }
        li.appendChild(span);
        ol.appendChild(li);
      });
      left.appendChild(ol);

      var btns = el("div", "ws-buttons no-print");
      var chk = button("Check", check), hint = button("Hint", giveHint), show = button("Show answers", showAll), clr = button("Clear", draw);
      chk.classList.add("primary-ish");
      [chk, hint, show, clr].forEach(function (b) { btns.appendChild(b); });
      var res = el("span", "ws-result"); res.setAttribute("aria-live", "polite");
      btns.appendChild(res);
      left.appendChild(btns);
      var fb = el("div", "wc-fb"); fb.setAttribute("aria-live", "polite");
      left.appendChild(fb);

      inputs.forEach(function (x, k) {
        x.input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") { e.preventDefault(); if (inputs[k + 1]) inputs[k + 1].input.focus(); else check(); }
        });
        x.input.addEventListener("input", function () { x.input.classList.remove("right", "wrong", "close"); });
      });

      function check() {
        var right = 0, notes = [];
        inputs.forEach(function (x) {
          var j = judge(x.input.value, x.answers);
          x.input.classList.remove("right", "wrong", "close");
          x.input.classList.add(j.ok ? "right" : (j.close ? "close" : "wrong"));
          if (j.ok) right++;
          if (j.msg) notes.push("Line " + two(x.line + 1) + ": " + j.msg);
        });
        clearMarks();
        var all = right === inputs.length;
        res.textContent = right + " of " + inputs.length + (level === 3 ? " lines" : " gaps") + " right." + (all ? (x_shown ? " The answers were shown, so press Clear and try it from memory." : " Well done!") : "");
        fb.innerHTML = notes.map(function (n) { return "<p>" + n + "</p>"; }).join("") +
          (all && !x_shown ? "<p class=\"wc-next\">" + (level < 4 ? "Now try <strong>level " + (level + 1) + "</strong>: less help, same code." : "") + "</p>" : "");
        if (all && !x_shown) { markDone(p.id, level); Array.prototype.forEach.call(tabs.children, function (b) { if (+b.dataset.level === level) b.classList.add("done"); }); }
      }
      var x_shown = false;
      function clearMarks() { Array.prototype.forEach.call(ol.children, function (li) { li.classList.remove("hinted"); }); }
      function giveHint() {
        var x = inputs.filter(function (i) { return !judge(i.input.value, i.answers).ok; })[0];
        clearMarks();
        if (!x) { fb.innerHTML = "<p>Everything is right. Press Check.</p>"; return; }
        var h = lines[x.line].hint || "Look at the steps beside the code. Which step does this line carry out?";
        x.li.classList.add("hinted");
        fb.innerHTML = "<p class=\"wc-hint\"><strong>Line " + two(x.line + 1) + ":</strong> " + h + "</p>";
        x.input.focus();
      }
      function showAll() {
        x_shown = true;
        inputs.forEach(function (x) { x.input.value = x.answers[0]; x.input.classList.remove("right", "wrong", "close"); x.input.classList.add("shown"); });
        res.textContent = "Answers shown. Press Clear and try again from memory.";
        fb.innerHTML = "";
      }
    }

    function drawWrite() {
      var first = lines[0].text, last = lines[lines.length - 1].text;
      var lab = el("label", "visually-hidden", "Write the whole " + p.title + " code");
      lab.setAttribute("for", "ta-" + p.id);
      left.appendChild(lab);
      var ta = el("textarea", "wc-ta");
      ta.id = "ta-" + p.id;
      ta.rows = Math.max(10, lines.length + 2);
      ta.spellcheck = false;
      ta.value = first + "\n    \n" + last;
      ta.addEventListener("keydown", function (e) {
        if (e.key === "Tab" && !e.shiftKey) {
          e.preventDefault();
          var s = ta.selectionStart;
          ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(ta.selectionEnd);
          ta.selectionStart = ta.selectionEnd = s + 4;
        }
      });
      left.appendChild(ta);
      left.appendChild(el("p", "wc-small no-print", "Tab adds four spaces. Press Esc then Tab to move out of the box."));
      ta.addEventListener("keyup", function (e) { if (e.key === "Escape") ta.blur(); });

      var d = el("details", "wc-ms");
      d.appendChild(el("summary", null, "Mark points: tick the ones your code does"));
      var ul = el("ul", "wc-ticks");
      p.marks.forEach(function (m) { ul.appendChild(el("li", null, "<label><input type=\"checkbox\"> " + esc(m) + "</label>")); });
      var score = el("p", "ws-result");
      ul.addEventListener("change", function () {
        var n = ul.querySelectorAll("input:checked").length;
        score.textContent = n + " of " + p.marks.length + " points";
        if (n === p.marks.length) markDone(p.id, 4);
      });
      d.appendChild(ul);
      d.appendChild(score);
      d.appendChild(el("p", "wc-small", "<strong>A model answer</strong> (other correct versions are possible):"));
      d.appendChild(el("pre", "wc-model", esc(lines.map(function (l) { return l.text.length ? " ".repeat(l.indent) + l.text : ""; }).join("\n"))));
      left.appendChild(d);
    }

    function button(label, fn) { var b = el("button", "btn small", label); b.type = "button"; b.addEventListener("click", fn); return b; }

    draw();
    return art;
  }

  window.WRITE = { mount: mount, doneSet: doneSet, levels: LEVELS.length };
})();
