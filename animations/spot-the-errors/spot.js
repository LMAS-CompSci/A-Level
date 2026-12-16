/* Spot the errors: the activity engine.
   Used by the main page (all puzzles, one at a time) and by each animation
   page (one puzzle in a "Spot the errors" section): any element with
   data-spot-puzzle="<id>" gets that puzzle. */
(function () {
  "use strict";
  var S = window.SPOT;
  var BY_ID = {};
  S.puzzles.forEach(function (p) { BY_ID[p.id] = p; });
  var STORE = "spotErrorsSolved";

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function two(n) { return n < 10 ? "0" + n : String(n); }

  // ---------- comparing a student's line with the answer ----------
  // Split into tokens so spacing does not matter. Strings ignore case;
  // AND OR NOT DIV MOD can be typed in any case; everything else must match.
  var KW = { and: 1, or: 1, not: 1, div: 1, mod: 1 };
  function tokens(s) {
    s = s.replace(/[“”]/g, "\"").replace(/[‘’]/g, "'").trim();
    s = s.replace(/^\d{1,2}\s*[:.)]?\s+(?=\S)/, ""); // a line number typed in front
    var re = /"[^"]*"?|'[^']*'?|[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|==|!=|<=|>=|<>|\S/g, m, out = [];
    while ((m = re.exec(s))) {
      var t = m[0];
      if (t[0] === "\"" || t[0] === "'") t = "\"" + t.replace(/^["']|["']$/g, "").replace(/\s+/g, " ").toLowerCase() + "\"";
      else if (KW[t.toLowerCase()]) t = t.toUpperCase();
      out.push(t);
    }
    return out.join(" ");
  }
  function matches(err, typed) {
    var t = tokens(typed);
    if (err.test) return err.test(t);
    return [err.fix].concat(err.alt || []).some(function (f) { return tokens(f) === t; });
  }
  function sameIgnoringCase(err, typed) {
    var t = tokens(typed).toLowerCase();
    return [err.fix].concat(err.alt || []).some(function (f) { return tokens(f).toLowerCase() === t; });
  }

  function solvedSet() { try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch (e) { return {}; } }
  function markSolved(id) {
    var s = solvedSet(); s[id] = 1;
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* private mode */ }
    document.dispatchEvent(new CustomEvent("spot-solved", { detail: id }));
  }

  // ---------- one puzzle ----------
  function mount(host, p, opts) {
    opts = opts || {};
    var H = opts.level || 2, h = "h" + H, hs = "h" + (H + 1);
    var N = p.errors.length;
    var errAt = {}; p.errors.forEach(function (e) { errAt[e.line] = e; });
    var state = { flagged: {}, fixed: {}, revealed: false, test: 0 };

    var art = el("article", "spot");
    art.id = "puzzle-" + p.id;
    art.setAttribute("aria-labelledby", art.id + "-h");
    var head = el("div", "spot-head");
    if (!opts.noTitle) {
      var t = el(h, "spot-title", esc(p.title)); t.id = art.id + "-h"; head.appendChild(t);
    } else { art.removeAttribute("aria-labelledby"); }
    var meta = el("p", "spot-meta");
    meta.innerHTML = "<span class=\"spot-count\">This code has <strong>" + N + " errors</strong></span><span class=\"spot-marks\">[" + N + "]</span>" +
      (p.anim && !opts.noAnimLink ? "<a class=\"no-print\" href=\"" + p.anim + "\">" + esc(p.animName) + "</a>" : "");
    head.appendChild(meta);
    art.appendChild(head);
    art.appendChild(el("p", "spot-intro", p.intro));
    art.appendChild(el("p", "spot-task", "Identify the line of each error and write the corrected line."));

    var grid = el("div", "spot-grid");
    // Code panel
    var codeP = el("section", "panel spot-code-panel");
    codeP.appendChild(el(hs, null, "The code"));
    codeP.appendChild(el("p", "spot-how no-print", "Click a line that you think has an error."));
    var ol = el("ol", "spot-code");
    var lineBtns = {};
    p.code.forEach(function (txt, i) {
      var n = i + 1, li = el("li");
      li.setAttribute("data-n", two(n));
      if (txt === "") { li.className = "blank"; li.innerHTML = "<span class=\"txt\"> </span>"; ol.appendChild(li); return; }
      var b = el("button", "line");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", "Line " + two(n) + ": " + txt.trim());
      b.innerHTML = "<span class=\"txt\">" + esc(txt) + "</span>";
      b.addEventListener("click", function () { toggle(n); });
      li.appendChild(b);
      lineBtns[n] = li;
      ol.appendChild(li);
    });
    codeP.appendChild(ol);
    if (p.main) {
      var mb = el("div", "spot-main");
      mb.appendChild(el("p", "spot-main-h", esc(p.mainTitle || "Main program (no errors)")));
      var pre = el("pre", null, esc(p.main.join("\n")));
      mb.appendChild(pre);
      codeP.appendChild(mb);
    }
    grid.appendChild(codeP);

    // Answer panel
    var ansP = el("section", "panel spot-answer-panel no-print");
    ansP.appendChild(el(hs, null, "Your answers"));
    var empty = el("p", "spot-empty", "No lines chosen yet. Click a line in the code. It will appear here for you to correct.");
    var answers = el("ol", "spot-answers");
    var btns = el("div", "spot-buttons");
    var bCheck = el("button", "btn primary", "Check"); bCheck.type = "button";
    var bHint = el("button", "btn", "Hint"); bHint.type = "button";
    var bShow = el("button", "btn", "Show answers"); bShow.type = "button";
    var bReset = el("button", "btn", "Start again"); bReset.type = "button";
    [bCheck, bHint, bShow, bReset].forEach(function (b) { btns.appendChild(b); });
    var msg = el("p", "spot-msg"); msg.setAttribute("aria-live", "polite");
    var hint = el("div", "spot-hint"); hint.hidden = true;
    var reveal = el("div", "panel spot-reveal no-print"); reveal.hidden = true;
    ansP.appendChild(empty);
    ansP.appendChild(answers);
    ansP.appendChild(btns);
    ansP.appendChild(msg);
    ansP.appendChild(hint);
    grid.appendChild(ansP);
    art.appendChild(grid);
    art.appendChild(reveal);

    // Print-only answer lines
    var pr = el("div", "spot-print-lines");
    for (var k = 1; k <= N; k++) {
      pr.appendChild(el("p", null, "Error " + k + " line number <span class=\"dots short\"></span>"));
      pr.appendChild(el("p", null, "Error " + k + " correction <span class=\"dots\"></span>"));
    }
    art.appendChild(pr);

    host.appendChild(art);

    // ----- behaviour -----
    function rows() { return Object.keys(state.flagged).map(Number).sort(function (a, b) { return a - b; }); }

    function toggle(n) {
      if (state.flagged[n]) { delete state.flagged[n]; }
      else {
        if (rows().length >= N) { msg.textContent = "This code has " + N + " errors. Remove a line from your answers before choosing another."; return; }
        state.flagged[n] = { text: p.code[n - 1].trim(), result: null };
        msg.textContent = "";
      }
      drawAnswers(n);
    }

    function drawAnswers(focusN) {
      answers.innerHTML = "";
      var r = rows();
      empty.hidden = r.length > 0;
      Object.keys(lineBtns).forEach(function (n) {
        var on = !!state.flagged[n];
        lineBtns[n].classList.toggle("flagged", on);
        lineBtns[n].querySelector("button").setAttribute("aria-pressed", on ? "true" : "false");
      });
      r.forEach(function (n, i) {
        var f = state.flagged[n];
        var li = el("li", "spot-row" + (f.result ? " " + f.result.cls : ""));
        var id = art.id + "-in-" + n;
        li.innerHTML = "<label for=\"" + id + "\">Error " + (i + 1) + ": line <strong>" + two(n) + "</strong></label>";
        var inp = el("input"); inp.type = "text"; inp.id = id; inp.className = "spot-input";
        inp.spellcheck = false; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "off");
        inp.placeholder = "Write the whole corrected line";
        inp.value = f.text;
        inp.addEventListener("input", function () { f.text = inp.value; if (f.result) { f.result = null; li.className = "spot-row"; fb.innerHTML = ""; } });
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } });
        var rm = el("button", "spot-remove", "&times;"); rm.type = "button";
        rm.setAttribute("aria-label", "Remove line " + two(n));
        rm.addEventListener("click", function () { toggle(n); });
        var wrap = el("div", "spot-row-in"); wrap.appendChild(inp); wrap.appendChild(rm);
        li.appendChild(wrap);
        var fb = el("div", "spot-fb", f.result ? f.result.html : "");
        li.appendChild(fb);
        answers.appendChild(li);
        if (n === focusN) setTimeout(function () { inp.focus(); }, 0);
      });
    }

    function tagHtml(e) { return "<span class=\"spot-tag\">" + esc(e.tag) + "</span> " + e.why; }

    function check() {
      var r = rows();
      if (!r.length) { msg.textContent = "Click the lines you think are wrong first."; return; }
      var right = 0;
      r.forEach(function (n) {
        var f = state.flagged[n], e = errAt[n];
        if (!f.text.trim()) { f.result = { cls: "todo", html: "Write the whole corrected line." }; return; }
        if (tokens(f.text) === tokens(p.code[n - 1])) { f.result = { cls: "todo", html: "You have not changed this line yet. Edit it into the corrected line." }; return; }
        if (!e) { f.result = { cls: "wrong", html: "&#10007; Line " + two(n) + " is correct as it is. Look somewhere else." }; return; }
        if (matches(e, f.text)) {
          right++; state.fixed[n] = true;
          f.result = { cls: "right", html: "&#10003; Correct. " + tagHtml(e) };
        } else {
          delete state.fixed[n];
          var extra = sameIgnoringCase(e, f.text) ? " Check your capital letters: names must match the code exactly." : " Read your line again: what should it do?";
          f.result = { cls: "close", html: "&#9675; Right line: this line does have an error, but your correction is not right yet." + extra };
        }
      });
      var total = Object.keys(state.fixed).length;
      msg.innerHTML = "<strong>" + total + " / " + N + " marks.</strong> " +
        (total === N ? "All the errors are fixed. Well done." :
          (r.length < N ? "There " + (N - r.length === 1 ? "is" : "are") + " still " + (N - r.length) + " more line" + (N - r.length === 1 ? "" : "s") + " to find." : ""));
      if (total === N) markSolved(p.id);
      drawAnswers();
    }

    bCheck.addEventListener("click", check);
    bHint.addEventListener("click", function () {
      var tags = p.errors.map(function (e) { return e.tag; }).sort();
      hint.innerHTML = "<p><strong>Hint:</strong> the errors are of these types (not in line order):</p><ul>" + tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
      hint.hidden = false;
    });
    bShow.addEventListener("click", function () {
      state.revealed = true;
      var h4 = "<" + hs + ">Answers</" + hs + ">";
      reveal.innerHTML = h4 + "<table class=\"spot-key\"><colgroup><col class=\"c-line\"><col><col></colgroup><thead><tr><th scope=\"col\">Line</th><th scope=\"col\">Corrected line</th><th scope=\"col\">What was wrong</th></tr></thead><tbody>" +
        p.errors.map(function (e) {
          return "<tr><td>" + two(e.line) + "</td><td><code class=\"was\">" + esc(p.code[e.line - 1].trim()) + "</code><code class=\"now\">" + esc(e.fix) + "</code></td><td>" + tagHtml(e) + "</td></tr>";
        }).join("") + "</tbody></table>" +
        "<p class=\"spot-keynote\">One mark for each error: the line number and the whole corrected line.</p>";
      reveal.hidden = false;
      p.errors.forEach(function (e) { if (lineBtns[e.line]) lineBtns[e.line].classList.add("is-error"); });
      bShow.disabled = true;
    });
    bReset.addEventListener("click", function () {
      state.flagged = {}; state.fixed = {}; state.revealed = false;
      msg.textContent = ""; hint.hidden = true; reveal.hidden = true; bShow.disabled = false;
      Object.keys(lineBtns).forEach(function (n) { lineBtns[n].classList.remove("is-error"); });
      drawAnswers();
    });

    drawAnswers();
    return art;
  }

  S.mount = mount;
  S.matches = matches;
  S.byId = BY_ID;
  S.solvedSet = solvedSet;

  // Single puzzles on other pages
  Array.prototype.forEach.call(document.querySelectorAll("[data-spot-puzzle]"), function (host) {
    var p = BY_ID[host.getAttribute("data-spot-puzzle")];
    if (p) mount(host, p, { level: 3, noTitle: true, noAnimLink: true });
  });
})();
