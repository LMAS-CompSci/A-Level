/*
  Recursion: tracing recursiveTotal(value), and the same function as a loop
  OCR A-level Computer Science (H446) 2.2.1 Recursion
  Original animation and teaching content by Andy (call stack, trace table,
  winding/unwinding banner, rows-with-a-number counter, predictions);
  restyled into the site's standard layout with an iterative tab and a
  broken-base-case (stack overflow) option.
  Every step is worked out in advance, so Back is always exact.
*/
(function () {
"use strict";

const REC = [
  "function recursiveTotal(value)",
  "  if value <= 1 then",
  "    return 2",
  "  elseif value MOD 3 = 0 then",
  "    return value + recursiveTotal(value - 2)",
  "  else",
  "    return value + recursiveTotal(value - 1)",
  "  endif",
  "endfunction"];
const BROKEN_LINE = "  if value = 1 then";
const ITER = [
  "function iterativeTotal(value)",
  "  total = 2",
  "  while value > 1",
  "    total = total + value",
  "    if value MOD 3 = 0 then",
  "      value = value - 2",
  "    else",
  "      value = value - 1",
  "    endif",
  "  endwhile",
  "  return total",
  "endfunction"];
const STACK_ROOM = 25;   // pretend the stack has room for this many frames

const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const mod = (a, b) => ((a % b) + b) % b;

let mode = "rec", broken = false, START = 9;
let steps = [], i = 0, timer = null;
const fnName = () => mode === "rec" ? "recursiveTotal" : "iterativeTotal";
const fn = v => `${fnName()}(${v})`;

/* ---------- Recursive steps (Andy's trace, extended) ---------- */
function buildRec(start) {
  const S = { stack: [], rows: [], line: 0, main: 1, badge: "", br: false, say: "", ask: "", final: "", out: "", calls: 0, maxF: 0, overflow: false };
  const snap = (line, badge, say, o = {}) => {
    S.line = line; S.badge = badge; S.say = say; S.br = !!o.r; S.ask = o.ask || "";
    S.maxF = Math.max(S.maxF, S.stack.length);
    steps.push(JSON.parse(JSON.stringify(S)));
  };
  snap(0, "", `We will trace <b>${fn(start)}</b>. Each call gets its own copy of <code>value</code>, kept in a <b>stack frame</b>. Press <b>Step</b> to begin.`);

  let v = start, prevLn = 0, quick = false;
  while (true) {
    S.stack.forEach(f => f.isNew = false);
    if (S.stack.length >= STACK_ROOM) {
      S.overflow = true; S.out = "Error: stack overflow";
      snap(prevLn, "stack full", `Line ${String(prevLn).padStart(2, "0")} tries to call <b>${fn(v)}</b>, but there is no room for another frame. <b>Stack overflow!</b> The program crashes. The base case was never reached because <code>value</code> moved further away from 1 with every call.`, { r: true });
      return;
    }
    S.stack.push({ v, st: "running", isNew: true });
    S.rows.push({ v, ret: "", kind: "" });
    S.calls++;
    const top = S.stack[S.stack.length - 1], row = S.rows[S.rows.length - 1];
    const base = broken ? v === 1 : v <= 1;
    const even = mod(v, 3) === 0, n = even ? v - 2 : v - 1, ln = even ? 5 : 7;
    if (quick && !base) {
      // Broken base case: after a few calls, one step per call
      top.st = "wait"; top.n = n; top.ln = ln; row.ret = `${v} + ${fn(n)}`; row.kind = "p";
      snap(ln, `${v} + ${fn(n)}`, `${fn(v)}: ${v} = 1 is False again, so it calls <b>${fn(n)}</b> and waits. Frames on the stack: <b>${S.stack.length}</b>.`);
      prevLn = ln; v = n; continue;
    }
    snap(1, "", v === start
      ? `The main program calls <b>${fn(start)}</b>. A frame is pushed onto the stack with <code>value = ${start}</code>.`
      : `Line ${String(prevLn).padStart(2, "0")} calls <b>${fn(v)}</b>. The caller is paused. A new frame is pushed with its own <code>value = ${v}</code>.`);
    S.stack.forEach(f => f.isNew = false);
    const test = broken ? `${v} = 1` : `${v} <= 1`;
    snap(2, `${test} → ${base ? "True" : "False"}`, base
      ? `<b>${esc(test)} is True.</b> This is the <b>base case</b>, so no more recursive calls will be made.`
      : `<b>${esc(test)} is False</b>, so this is not the base case. Check the elseif.`);
    if (base) {
      top.st = "ret"; top.ret = 2; row.ret = "2"; row.kind = "k";
      snap(3, "return 2", "Line 03 returns <b>2</b>. This is the first value we actually know. Now the stack can <b>unwind</b>.",
        { r: true, ask: S.stack.length > 1 ? `Predict: what will ${fn(S.stack[S.stack.length - 2].v)} return?` : "" });
      break;
    }
    snap(4, `${v} MOD 3 = ${mod(v, 3)} → ${even ? "True" : "False"}`, even
      ? `<b>${v} MOD 3 = 0</b>, so ${v} is a multiple of 3. Line 05 runs, which subtracts <b>2</b>.`
      : `<b>${v} MOD 3 = ${mod(v, 3)}</b>, not 0, so ${v} is not a multiple of 3. The else branch runs: line 07 subtracts <b>1</b>.`);
    top.st = "wait"; top.n = n; top.ln = ln; row.ret = `${v} + ${fn(n)}`; row.kind = "p";
    snap(ln, `${v} + ${fn(n)}`, `To return, this call needs the answer to <b>${fn(n)}</b>. It cannot finish yet, so it <b>waits</b> on the stack while a new call is made.`,
      { ask: v === start ? "Predict: which value will the next call receive?" : "" });
    prevLn = ln; v = n;
    if (broken && S.calls >= 3) { quick = true; }
  }

  let r = 2;
  for (let k = S.stack.length - 2; k >= 0; k--) {
    const child = S.stack.pop(), f = S.stack[k], sum = f.v + r;
    f.st = "ret"; f.ret = sum; f.calc = `${f.v} + ${r}`;
    S.rows[k].ret = `${f.v} + ${r} = ${sum}`; S.rows[k].kind = "k";
    snap(f.ln, `${f.v} + ${r} = ${sum}`,
      `<b>${fn(child.v)}</b> returned <b>${r}</b>, so its frame is <b>popped</b> off the stack. Back in the call where <code>value = ${f.v}</code>, line ${String(f.ln).padStart(2, "0")} can finish: <b>${f.v} + ${r} = ${sum}</b>.`,
      { r: true, ask: k > 0 ? `Predict: what will ${fn(S.stack[k - 1].v)} return?` : "" });
    r = sum;
  }
  S.stack.pop(); S.final = String(r); S.out = String(r);
  snap(9, "", `The first call, <b>${fn(start)}</b>, returns <b>${r}</b> to the main program, which prints it. The stack is empty. <b>Final return value: ${r}</b>.`);
}

/* ---------- Iterative steps ---------- */
function buildIter(start) {
  const S = { stack: [], rows: [], line: 0, main: 1, badge: "", br: false, say: "", ask: "", final: "", out: "", passes: 0, maxF: 0, value: start, total: "" };
  const snap = (line, badge, say, o = {}) => {
    S.line = line; S.badge = badge; S.say = say; S.br = !!o.r; S.ask = o.ask || "";
    S.maxF = Math.max(S.maxF, S.stack.length);
    if (S.stack[0]) { S.stack[0].total = S.total; S.stack[0].v = S.value; }
    steps.push(JSON.parse(JSON.stringify(S)));
  };
  snap(0, "", `We will trace <b>${fn(start)}</b>. It does the same job as the recursive version, but with a <b>while</b> loop. Press <b>Step</b> to begin.`);
  S.stack.push({ v: start, st: "running", isNew: true, iter: true });
  snap(1, "", `The main program calls <b>${fn(start)}</b>. One frame is pushed, with <code>value = ${start}</code>. This is the <b>only</b> frame this function will ever need.`);
  S.stack[0].isNew = false;
  S.total = 2; S.rows.push({ pass: "start", v: start, t: 2 });
  snap(2, "total = 2", "Line 02 sets <code>total</code> to 2: the value the recursive version's base case returns.");
  let v = start, t = 2;
  while (true) {
    const go = v > 1;
    snap(3, `${v} > 1 → ${go ? "True" : "False"}`, go
      ? `<b>${v} &gt; 1 is True</b>, so the loop runs again. (This is the opposite of the base case <code>value &lt;= 1</code>.)`
      : `<b>${v} &gt; 1 is False</b>, so the loop stops. This is where the recursive version would have reached its base case.`,
      { ask: go && S.passes === 0 ? "Predict: what will total be after this pass?" : "" });
    if (!go) break;
    S.passes++;
    const old = t; t += v; S.total = t;
    S.rows.push({ pass: S.passes, v: "", t: "" });
    const row = S.rows[S.rows.length - 1];
    row.t = t;
    snap(4, `total = ${old} + ${v} = ${t}`, `Line 04 adds <code>value</code> to the running total: <b>${old} + ${v} = ${t}</b>. The same variable is updated: no new frame.`);
    const even = mod(v, 3) === 0;
    snap(5, `${v} MOD 3 = ${mod(v, 3)} → ${even ? "True" : "False"}`, even
      ? `<b>${v} MOD 3 = 0</b>, so line 06 subtracts 2.`
      : `<b>${v} MOD 3 = ${mod(v, 3)}</b>, not 0, so the else branch runs: line 08 subtracts 1.`);
    const nv = even ? v - 2 : v - 1;
    v = nv; S.value = v; row.v = v;
    snap(even ? 6 : 8, `value = ${v}`, `<code>value</code> is now <b>${v}</b>. Back to the top of the loop.`,
      { ask: v > 1 ? `Predict: what will total be after the next pass?` : "" });
  }
  S.final = String(t);
  snap(11, `return ${t}`, `Line 11 returns <b>${t}</b>. The stack never held more than <b>one</b> frame.`, { r: true });
  S.stack.pop(); S.out = String(t);
  snap(12, "", `<b>${fn(start)}</b> returns <b>${t}</b> to the main program, which prints it. Same answer as the recursive version. <b>Final return value: ${t}</b>.`);
}

function build() {
  steps = []; i = 0;
  if (mode === "rec") { buildRec(START); } else { buildIter(START); }
}

/* ---------- Mark points (own wording, main points only) ---------- */
const MS = [
  "The function calls itself…",
  "…on line 05 and line 07",
  "Each call has its own copy of value, in a new frame on the call stack…",
  "…and the call that made it waits until it gets an answer back",
  "There is a stopping condition (base case) that stops the recursive calls…",
  "…the condition on line 02 (value <= 1)",
  "Each call is made with a smaller value, so it moves towards the base case"];
function pointsAt(s, now) {
  const g = new Set();
  if (mode !== "rec" || broken) { return g; }
  const top = s.stack[s.stack.length - 1];
  if ((s.line === 5 || s.line === 7) && top && top.st === "wait") { g.add(0).add(1); }
  if (s.line === 1 && s.stack.length > 1) { g.add(2).add(3); if (!now || s.stack.length === 2) { g.add(6); } }
  if (s.line === 2 && /True/.test(s.badge)) { g.add(4).add(5); }
  return g;
}
function earnedA(upto) {
  const g = new Set();
  for (let k = 0; k <= upto; k++) { pointsAt(steps[k], false).forEach(x => g.add(x)); }
  return g;
}
const MSB = [
  "The final return value: 31",
  "First call with 9, second call with 7",
  "Then calls with 6, 4 and 3",
  "Last call with 1 (the base case, which returns 2)",
  "Return values worked back up and added: 2, then 3 + 2, 4 + 5, 6 + 9, 7 + 15, 9 + 22"];
function earnedB(s) {
  const g = new Set(), vs = s.rows.map(r => r.v);
  if (vs.includes(7)) { g.add(1); }
  if (vs.includes(4) && vs.includes(3)) { g.add(2); }
  if (vs.includes(1)) { g.add(3); }
  if (s.rows.length && s.rows.every(r => r.kind === "k")) { g.add(4); }
  if (s.final === "31") { g.add(0); }
  return g;
}
function renderMarks() {
  const s = steps[i], p = steps[i - 1];
  const live = mode === "rec" && !broken;
  // Part (a)
  const got = live ? earnedA(i) : new Set(), now = live ? pointsAt(s, true) : new Set();
  $("ms").innerHTML = MS.map((t, k) => `<li class="${got.has(k) ? "got" : ""}${now.has(k) ? " now" : ""}"><i>${got.has(k) ? "✓" : ""}</i><span>${esc(t)}</span></li>`).join("");
  $("tally").textContent = !live
    ? "These points tick off in the recursive tab (with the base case not broken)."
    : got.size ? `Points shown so far: ${got.size}, worth ${Math.min(3, got.size)} of 3 marks.` : "Step through the recursive version: points light up as the trace shows each feature.";
  // Part (b)
  if (!live || START !== 9) {
    $("msb").innerHTML = MSB.map(t => `<li><i></i><span>${esc(t)}</span></li>`).join("");
    $("tallyb").textContent = "These mark points are for recursiveTotal(9). Load 9 in the recursive tab to watch them tick off.";
    return;
  }
  const g = earnedB(s), before = p ? earnedB(p) : new Set();
  $("msb").innerHTML = MSB.map((t, k) => `<li class="${g.has(k) ? "got" : ""}${g.has(k) && !before.has(k) ? " now" : ""}"><i>${g.has(k) ? "✓" : ""}</i><span>${esc(t)}</span></li>`).join("");
  $("tallyb").textContent = g.size ? `${g.size} of 5 marks so far.` + (g.size === 3 && !g.has(4) ? ' Stopping here, without unwinding, is the "half the table" answer.' : "") : "1 mark for the answer, 4 for the working. Points light up as the table fills in.";
}

/* ---------- Drawing ---------- */
function renderCode(s) {
  const lines = mode === "rec" ? REC.slice() : ITER;
  if (mode === "rec" && broken) { lines[1] = BROKEN_LINE; }
  $("code").innerHTML = lines.map((t, k) => {
    const on = s.line === k + 1;
    const b = on && s.badge ? ` <span class="badge${s.br ? " r" : ""}">${esc(s.badge)}</span>` : "";
    const ed = mode === "rec" && broken && k === 1 ? " edited" : "";
    return `<li class="${on ? "active" : ""}${ed}">${esc(t)}${b}</li>`;
  }).join("");
  const mainOn = s.line === 0 || i === steps.length - 1;
  $("main-code").innerHTML = `<li class="${mainOn ? "active" : ""}">print(${fn(START)})</li>`;
  $("console").textContent = s.out;
  $("console").classList.toggle("err", !!s.overflow);
}
function renderStack(s) {
  const st = s.stack;
  if (!st.length) {
    $("stack").innerHTML = `<div class="empty">${i === 0 ? "Empty: nothing called yet" : s.overflow ? "" : "Empty: all calls have returned"}</div>`;
    return;
  }
  let html = "";
  if (s.overflow) { html += `<div class="frame overflow"><div class="h"><span>${fn("…")}</span></div><div class="st">No room: stack overflow</div></div>`; }
  html += st.slice().reverse().map((f, k) => {
    const isTop = k === 0 && !s.overflow, cls = f.st === "ret" ? "done" : isTop ? "top" : "";
    let txt;
    if (f.iter) { txt = `<span class="iter">value = ${f.v}, total = ${f.total === "" ? "–" : f.total}</span>`; }
    else if (f.st === "running") { txt = "running…"; }
    else if (f.st === "wait") { txt = `<span class="wait">waiting for ${fn(f.n)}</span>`; }
    else { txt = `<span class="got">returns ${f.calc ? f.calc + " = " : ""}${f.ret}</span>`; }
    const head = f.iter ? `<span>${fn(START)}</span><span>one frame, reused</span>` : `<span>${fn(f.v)}</span><span>value = ${f.v}</span>`;
    return `<div class="frame ${cls}${f.isNew ? " new" : ""}"><div class="h">${head}</div><div class="st">${txt}</div></div>`;
  }).join("");
  $("stack").innerHTML = html;
}
function renderTable(s) {
  let rows;
  if (mode === "rec") {
    $("tt-head").innerHTML = '<tr><th scope="col">Function call</th><th scope="col" class="m">value</th><th scope="col" class="m">return</th></tr>';
    rows = s.rows.map((r, k) => {
      const cur = s.stack.length && k === s.stack.length - 1 && s.line !== 0 && !s.overflow;
      const ret = r.kind === "p" ? `<span class="p">${r.ret}</span>` : r.kind === "k" ? `<span class="k">${r.ret}</span>` : "";
      return `<tr class="${cur ? "cur" : ""}"><td>${fn(r.v)}</td><td class="v">${r.v}</td><td class="rt">${ret}</td></tr>`;
    });
    while (rows.length < 6) { rows.push('<tr><td></td><td class="v"></td><td class="rt"></td></tr>'); }
  } else {
    $("tt-head").innerHTML = '<tr><th scope="col">Loop pass</th><th scope="col" class="m">value</th><th scope="col" class="m">total</th></tr>';
    rows = s.rows.map((r, k) => `<tr class="${k === s.rows.length - 1 && s.line > 1 && s.line < 12 ? "cur" : ""}"><td>${r.pass}</td><td class="v">${r.v}</td><td class="v"><span class="k">${r.t}</span></td></tr>`);
    while (rows.length < 6) { rows.push('<tr><td></td><td class="v"></td><td class="v"></td></tr>'); }
  }
  $("rows").innerHTML = rows.join("");
  const w = $("tt-wrap"); w.scrollTop = w.scrollHeight;
}
function renderPhase(s) {
  const ph = $("phase");
  const n = s.rows.length, done = s.rows.filter(r => r.kind === "k").length;
  if (mode === "iter") {
    ph.className = "phase loop";
    ph.innerHTML = i === 0 ? "<b>⟳ Iteration:</b> one frame, and the same variables are updated each time round the loop."
      : i === steps.length - 1 ? "<b>✓ Done:</b> the loop never added a frame to the stack." : "<b>⟳ Looping:</b> no new frames. <code>value</code> and <code>total</code> are updated in place.";
    $("resolved").innerHTML = "";
    return;
  }
  const baseAt = steps.findIndex(x => x.line === 3);
  if (s.overflow) { ph.className = "phase over"; ph.innerHTML = "<b>✗ Stack overflow:</b> the base case was never reached, so the stack ran out of room."; }
  else if (i === 0) { ph.className = "phase"; ph.innerHTML = "<b>Ready.</b> Press Step or Play."; }
  else if (baseAt < 0 || i < baseAt) { ph.className = "phase down"; ph.innerHTML = "<b>▼ Winding:</b> each call waits on the stack. The return column can't be filled in yet."; }
  else if (i < steps.length - 1) { ph.className = "phase up"; ph.innerHTML = "<b>▲ Unwinding:</b> the base case has returned. Work back <b>up</b> the table, replacing each call with a number."; }
  else { ph.className = "phase up"; ph.innerHTML = "<b>✓ Unwound:</b> every row has a number. This is the complete table the exam wants."; }
  $("resolved").innerHTML = !n ? "" : s.overflow ? `Rows with a number: <b>0 of ${n}</b>. None can ever be worked out.`
    : baseAt >= 0 && i >= baseAt ? `Rows with a number: <b>${done} of ${n}</b>${done < n ? ". Keep unwinding: stopping here is how students lose half the marks." : "."}`
    : `Rows with a number: <b>0 of ${n}</b>. Nothing can be worked out until the base case is reached.`;
}
function renderStats(s) {
  const tiles = mode === "rec"
    ? [["value", s.stack.length && !s.overflow ? s.stack[s.stack.length - 1].v : "–"], ["Calls made", s.calls], ["Frames on stack", s.stack.length], ["Most frames", s.maxF], ["Step", i]]
    : [["value", s.stack.length ? s.value : "–"], ["total", s.total === "" ? "–" : s.total], ["Loop passes", s.passes], ["Frames on stack", s.stack.length], ["Most frames", s.maxF], ["Step", i]];
  $("stats").innerHTML = tiles.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
}
function render() {
  const s = steps[i], hold = $("predict").checked && s.ask;
  renderCode(s); renderStack(s); renderTable(s); renderPhase(s); renderStats(s); renderMarks();
  $("final").textContent = s.final;
  $("final-h").textContent = fn(START);
  let fb = "";
  if (i === steps.length - 1 && s.final !== "") {
    const g = $("guess").value.trim();
    if (g !== "") {
      fb = `<span class="ask">You predicted ${esc(g.replace(/[^0-9-]/g, "") || "?")}. ` + (+g === +s.final ? "Spot on." : `The answer is ${s.final}. Look back up the trace table to see where your trace went differently.`) + "</span>";
    }
  }
  $("status").innerHTML = s.say + fb + (hold ? `<span class="ask">${s.ask} Then press Step.</span>` : "");
  $("back").disabled = i === 0;
  $("forward").disabled = i === steps.length - 1;
}

/* ---------- Controls ---------- */
const SPEEDS = { 1: 2600, 2: 1900, 3: 1300, 4: 800, 5: 450 };
const SPEED_TXT = { 1: "Very slow", 2: "Slow", 3: "Medium", 4: "Fast", 5: "Very fast" };
function go(d) {
  const n = Math.max(0, Math.min(steps.length - 1, i + d));
  if (n === i) { stop(); return; }
  i = n; render();
  if (i === steps.length - 1) { stop(); }
  if (timer && $("predict").checked && steps[i].ask) { stop(); }
}
function stop() { clearInterval(timer); timer = null; $("play").textContent = "Play"; }
function play() {
  if (timer) { stop(); return; }
  if (i === steps.length - 1) { i = 0; render(); }
  $("play").textContent = "Pause";
  timer = setInterval(() => go(1), SPEEDS[$("speed").value]);
}
// Reserve each box's tallest height for the whole run (lock-heights.js)
function lockRun() {
  if (!window.lockHeights) { return; }
  const keep = i;
  window.lockHeights(steps.length, (k) => { i = k; render(); }, () => { i = keep; render(); }, "play");
}
function reload() { stop(); build(); render(); lockRun(); }
function setMode(m) {
  mode = m;
  document.body.classList.toggle("iter-mode", m === "iter");
  [["tab-rec", "rec"], ["tab-iter", "iter"]].forEach(([id, v]) => {
    const t = $(id); t.setAttribute("aria-selected", v === m ? "true" : "false"); t.tabIndex = v === m ? 0 : -1;
  });
  $("anim-area").setAttribute("aria-labelledby", m === "rec" ? "tab-rec" : "tab-iter");
  reload();
}

$("forward").addEventListener("click", () => { stop(); go(1); });
$("back").addEventListener("click", () => { stop(); go(-1); });
$("reset").addEventListener("click", () => { stop(); i = 0; render(); });
$("play").addEventListener("click", play);
$("speed").addEventListener("input", () => {
  $("speed").setAttribute("aria-valuetext", SPEED_TXT[$("speed").value]);
  if (timer) { stop(); play(); }
});
$("predict").addEventListener("change", () => { if ($("predict").checked) { stop(); } render(); lockRun(); });
$("broken").addEventListener("change", () => { broken = $("broken").checked; reload(); });
$("tab-rec").addEventListener("click", () => setMode("rec"));
$("tab-iter").addEventListener("click", () => setMode("iter"));
document.querySelector(".version-tabs").addEventListener("keydown", e => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const next = mode === "rec" ? "iter" : "rec"; setMode(next); $("tab-" + next).focus(); e.preventDefault();
  }
});
document.addEventListener("keydown", e => {
  if (/SELECT|INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) { return; }
  if (e.target.getAttribute && e.target.getAttribute("role") === "tab") { return; }
  if (e.key === "ArrowRight") { stop(); go(1); }
  else if (e.key === "ArrowLeft") { stop(); go(-1); }
  else if (e.key === "r" || e.key === "R") { stop(); i = 0; render(); }
  else if (e.key === " " && e.target.tagName !== "BUTTON" && e.target.tagName !== "SUMMARY") { e.preventDefault(); play(); }
});
function load() {
  const raw = $("param").value.trim(), n = Number(raw);
  if (raw === "" || !Number.isInteger(n) || n < -5 || n > 30) { $("param-err").textContent = "Enter a whole number from -5 to 30."; return false; }
  $("param-err").textContent = ""; START = n; reload(); return true;
}
$("param-form").addEventListener("submit", e => { e.preventDefault(); load(); });
$("guess").addEventListener("input", () => { if (i === steps.length - 1) { render(); } });

// Buttons in the exam questions
document.querySelectorAll("[data-show]").forEach(b => b.addEventListener("click", () => {
  const what = b.getAttribute("data-show");
  $("broken").checked = what === "broken"; broken = what === "broken";
  $("param").value = what === "broken" ? "0" : "9"; START = what === "broken" ? 0 : 9;
  setMode(what === "iter" ? "iter" : "rec");
  document.querySelector(".version-tabs").scrollIntoView({ behavior: "smooth", block: "start" });
}));

setMode("rec");
})();
