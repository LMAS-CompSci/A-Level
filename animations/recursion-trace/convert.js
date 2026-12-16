/*
  Convert it: fill-in-the-blanks puzzles that turn a recursive function into
  an iterative one and back again (2.2.1). Andy: fill-in-the-blanks versions
  reduce cognitive load. Every puzzle can trace both versions with the same
  input, to show they give the same result.
  Gaps are written [[answer|other accepted answer]] in the code below.
*/
(function () {
"use strict";

const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const $ = id => document.getElementById(id);

/* Each tracer returns { result, rows } for its own trace table. */
function recTracer(fnName, body) {
  // body(args, call) returns the value; call(...args) makes a traced recursive call
  return function (args) {
    const rows = []; let depth = 0, maxDepth = 0, out = [];
    function call(...a) {
      const row = { depth, call: `${fnName}(${a.join(", ")})`, ret: "" };
      rows.push(row); depth++; maxDepth = Math.max(maxDepth, depth);
      if (rows.length > 400) { throw new Error("too many calls"); }
      const r = body(a, call, out); depth--;
      row.ret = r === undefined ? "–" : r;
      return r;
    }
    const result = call(...args);
    return { result, rows, maxDepth, out };
  };
}

const PUZZLES = {
  digits: {
    title: "Sum of digits",
    dir: "Recursive → iterative",
    intro: "<code>digitSum(472)</code> adds the digits: 4 + 7 + 2 = 13. <code>MOD 10</code> gives the last digit and <code>DIV 10</code> removes it.",
    given: `function digitSum(number)
  if number < 10 then
    return number
  else
    return number MOD 10 + digitSum(number DIV 10)
  endif
endfunction`,
    target: `function digitSumLoop(number)
  total = 0
  while number != [[0]]
    total = total + number [[MOD]] 10
    number = [[number DIV 10]]
  endwhile
  return [[total]]
endfunction`,
    hints: ["The loop stops when there are no digits left. What is left after 472 DIV 10 DIV 10 DIV 10?",
      "Which operator gives the last digit?",
      "Remove the last digit, as the recursive call does with its parameter.",
      "The running answer."],
    inputs: [{ name: "number", def: 472, min: 0, max: 99999 }],
    rec: recTracer("digitSum", (a, call) => a[0] < 10 ? a[0] : a[0] % 10 + call(Math.floor(a[0] / 10))),
    iter(args) {
      let number = args[0], total = 0; const rows = [{ pass: "start", number, total }];
      let p = 0;
      while (number !== 0) { total += number % 10; number = Math.floor(number / 10); rows.push({ pass: ++p, number, total }); }
      return { result: total, rows, cols: ["number", "total"] };
    },
    note: "The base case <code>number &lt; 10</code> becomes the loop condition. The recursive version stops one step earlier (it returns the last digit itself), but both give the same answer."
  },
  fib: {
    title: "Fibonacci",
    dir: "Recursive → iterative",
    intro: "The Fibonacci numbers are 0, 1, 1, 2, 3, 5, 8, 13 &hellip; Each one is the sum of the two before it. <code>fib(6)</code> returns 8.",
    given: `function fib(n)
  if n <= 1 then
    return n
  else
    return fib(n - 1) + fib(n - 2)
  endif
endfunction`,
    target: `function fibLoop(n)
  if n <= 1 then
    return [[n]]
  endif
  previous = 0
  current = 1
  for count = 2 to [[n]]
    temp = [[current]]
    current = current + [[previous]]
    previous = [[temp]]
  next count
  return current
endfunction`,
    hints: ["Same as the base case.", "How many times must we move along the sequence?", "Save the old value of current before it changes.", "Add the number before it.", "The old current becomes the new previous."],
    inputs: [{ name: "n", def: 6, min: 0, max: 10 }],
    rec: recTracer("fib", (a, call) => a[0] <= 1 ? a[0] : call(a[0] - 1) + call(a[0] - 2)),
    iter(args) {
      const n = args[0];
      if (n <= 1) { return { result: n, rows: [{ pass: "n <= 1", count: "–", previous: "–", current: n }], cols: ["count", "previous", "current"] }; }
      let previous = 0, current = 1; const rows = [{ pass: "start", count: "–", previous, current }];
      for (let count = 2; count <= n; count++) { const temp = current; current = current + previous; previous = temp; rows.push({ pass: count - 1, count, previous, current }); }
      return { result: current, rows, cols: ["count", "previous", "current"] };
    },
    note: "Look at the number of calls. The recursive version works out the same values again and again, so its time complexity is O(2<sup>n</sup>). The loop is O(n). The <code>temp</code> variable is needed because <code>current</code> changes before <code>previous</code> is updated."
  },
  fact: {
    title: "Factorial",
    dir: "Iterative → recursive",
    intro: "<code>factorial(5)</code> returns 5 × 4 × 3 × 2 × 1 = 120. By definition, <code>factorial(0)</code> is 1.",
    given: `function factorial(n)
  result = 1
  for count = 1 to n
    result = result * count
  next count
  return result
endfunction`,
    target: `function factorialRec(n)
  if n = [[0]] then
    return [[1]]
  else
    return [[n]] * factorialRec([[n - 1]])
  endif
endfunction`,
    hints: ["The smallest n: where the loop would run no times.", "What does the loop version return when it runs no times?", "Multiply this call's value…", "…by the answer for a smaller n, moving towards the base case."],
    inputs: [{ name: "n", def: 5, min: 0, max: 12 }],
    rec: recTracer("factorialRec", (a, call) => a[0] === 0 ? 1 : a[0] * call(a[0] - 1)),
    iter(args) {
      const n = args[0]; let result = 1; const rows = [{ pass: "start", count: "–", result }];
      for (let count = 1; count <= n; count++) { result *= count; rows.push({ pass: count, count, result }); }
      return { result, rows, cols: ["count", "result"] };
    },
    note: "The value the loop starts with (<code>result = 1</code>) becomes what the base case returns. The loop multiplies 1 × 2 × 3 &hellip; on the way up; the recursion multiplies on the way back, 1 × 1 × 2 × 3 &hellip;"
  },
  count: {
    title: "Countdown (a procedure)",
    dir: "Iterative → recursive",
    intro: "A procedure returns nothing: it just outputs. <code>countDown(3)</code> outputs 3, 2, 1, then Lift off.",
    given: `procedure countDown(n)
  while n > 0
    print(n)
    n = n - 1
  endwhile
  print("Lift off")
endprocedure`,
    target: `procedure countDownRec(n)
  if n [[= 0|<= 0|== 0]] then
    print([["Lift off"]])
  else
    print([[n]])
    countDownRec([[n - 1]])
  endif
endprocedure`,
    hints: ["When does the loop stop? Write the condition that is True then.", "What is output last?", "Output this call's value…", "…then call it again, one smaller."],
    inputs: [{ name: "n", def: 3, min: 0, max: 10 }],
    rec: recTracer("countDownRec", (a, call, out) => { if (a[0] <= 0) { out.push("Lift off"); return undefined; } out.push(a[0]); call(a[0] - 1); return undefined; }),
    iter(args) {
      let n = args[0]; const out = [], rows = [{ pass: "start", n, output: "" }]; let p = 0;
      while (n > 0) { out.push(n); n = n - 1; rows.push({ pass: ++p, n, output: out[out.length - 1] }); }
      out.push("Lift off"); rows.push({ pass: "after", n, output: "Lift off" });
      return { result: undefined, rows, cols: ["n", "output"], out };
    },
    procedure: true,
    note: "Swap lines 04 and 05 of the recursive version and run it in your head: what is output now? Printing <em>after</em> the call happens on the way back up, so the numbers come out in the opposite order."
  },
  collatz: {
    title: "Steps to reach 1",
    dir: "Recursive → iterative",
    exam: true,
    given: `function countSteps(number)
  if number == 1 then
    return 0
  elseif number MOD 2 == 0 then
    return 1 + countSteps(number DIV 2)
  else
    return 1 + countSteps(3 * number + 1)
  endif
endfunction`,
    target: `function countStepsLoop(number)
  steps = 0
  while (number != [[1]])
    if number MOD 2 == 0 then
      number = [[number DIV 2]]
    else
      number = 3 * number + 1
    endif
    steps = [[steps + 1]]
  endwhile
  return [[steps]]
endfunction`,
    hints: [],
    inputs: [{ name: "number", def: 6, min: 1, max: 30 }],
    rec: recTracer("countSteps", (a, call) => a[0] === 1 ? 0 : a[0] % 2 === 0 ? 1 + call(a[0] / 2) : 1 + call(3 * a[0] + 1)),
    iter(args) {
      let number = args[0], steps = 0; const rows = [{ pass: "start", number, steps }]; let p = 0;
      while (number !== 1) { number = number % 2 === 0 ? number / 2 : 3 * number + 1; steps++; rows.push({ pass: ++p, number, steps }); }
      return { result: steps, rows, cols: ["number", "steps"] };
    },
    note: ""
  }
};

function gapsHtml(code, id) {
  let k = 0;
  return esc(code).replace(/\[\[(.+?)\]\]/g, (m, ans) => {
    k++;
    const raw = ans.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    const size = Math.max(4, Math.max(...raw.split("|").map(a => a.length)) + 2);
    return `<input type="text" class="gap" data-ans="${ans.replace(/"/g, "&quot;")}" size="${size}" autocomplete="off" spellcheck="false" aria-label="Gap ${k}" id="${id}-g${k}">`;
  });
}
const norm = s => s.replace(/\s+/g, "").replace(/'/g, '"').toLowerCase();

function traceHtml(p, args) {
  let rec, it;
  try { rec = p.rec(args); } catch (e) { return '<p class="input-error">That makes too many calls to show. Try a smaller value.</p>'; }
  it = p.iter(args);
  const recRows = rec.rows.map(r => `<tr><td><span class="ind" style="padding-left:${Math.min(r.depth, 12) * 0.9}rem">${r.depth ? "↳ " : ""}${esc(r.call)}</span></td><td class="v">${p.procedure ? "–" : esc(r.ret)}</td></tr>`).join("");
  const iterRows = it.rows.map(r => `<tr><td class="v">${esc(r.pass)}</td>${it.cols.map(c => `<td class="v">${esc(r[c])}</td>`).join("")}</tr>`).join("");
  let same;
  if (p.procedure) {
    const a = rec.out.join(", "), b = it.out.join(", ");
    same = `<p class="same ${a === b ? "ok" : ""}">Recursive output: <b>${esc(a)}</b><br>Iterative output: <b>${esc(b)}</b><br>${a === b ? "✓ Same output." : "✗ Different output."}</p>`;
  } else {
    same = `<p class="same ${rec.result === it.result ? "ok" : ""}">Recursive version returns <b>${rec.result}</b>. Iterative version returns <b>${it.result}</b>. ${rec.result === it.result ? "✓ Same result." : "✗ Different results."}</p>`;
  }
  return `${same}
  <div class="conv-traces">
    <div><h4>Recursive: every call <span class="h-note">(${rec.rows.length} call${rec.rows.length === 1 ? "" : "s"}, at most ${rec.maxDepth} frame${rec.maxDepth === 1 ? "" : "s"} on the stack)</span></h4>
      <div class="ct-wrap"><table class="ct"><thead><tr><th scope="col">Call (indented = called by the one above)</th><th scope="col">${p.procedure ? "returns" : "returns"}</th></tr></thead><tbody>${recRows}</tbody></table></div></div>
    <div><h4>Iterative: each pass of the loop <span class="h-note">(1 frame on the stack)</span></h4>
      <div class="ct-wrap"><table class="ct"><thead><tr><th scope="col">Pass</th>${it.cols.map(c => `<th scope="col" class="m">${c}</th>`).join("")}</tr></thead><tbody>${iterRows}</tbody></table></div></div>
  </div>`;
}

function mount(box, key) {
  const p = PUZZLES[key], id = "cv-" + key + (box.id ? "-" + box.id : "");
  const fromLabel = p.dir.startsWith("Recursive") ? "Recursive version (given)" : "Iterative version (given)";
  const toLabel = p.dir.startsWith("Recursive") ? "Iterative version: fill in the gaps" : "Recursive version: fill in the gaps";
  const inp = p.inputs.map(x => `<label>${esc(x.name)} = <input type="text" inputmode="numeric" class="cv-in" value="${x.def}" size="6" data-min="${x.min}" data-max="${x.max}" autocomplete="off"></label>`).join(" ");
  box.innerHTML = `${p.intro ? `<p>${p.intro}</p>` : ""}
  <div class="conv-pair">
    <div><h4>${fromLabel}</h4><pre class="conv-given">${esc(p.given)}</pre></div>
    <div class="gap-code"><h4>${toLabel}</h4><pre>${gapsHtml(p.target, id)}</pre></div>
  </div>
  <div class="ws-buttons">
    <button type="button" class="btn small cv-check">Check gaps</button>
    ${p.hints.length ? '<button type="button" class="btn small cv-hint">Hint</button>' : ""}
    ${p.exam ? "" : '<button type="button" class="btn small cv-reveal">Show answers</button>'}
    <span class="cv-result" aria-live="polite"></span>
  </div>
  <p class="cv-hint-text" aria-live="polite"></p>
  <form class="cv-trace-form">
    <span class="cv-trace-label">Trace both versions with</span> ${inp}
    <button type="submit" class="btn small">Trace both</button>
    <span class="input-error cv-err" aria-live="polite"></span>
  </form>
  <div class="cv-trace" aria-live="polite"></div>
  ${p.note ? `<p class="ms-note cv-note">${p.note}</p>` : ""}`;

  const gaps = () => Array.from(box.querySelectorAll(".gap"));
  box.querySelector(".cv-check").addEventListener("click", () => {
    let right = 0;
    gaps().forEach(g => {
      const ok = g.getAttribute("data-ans").split("|").some(a => norm(a) === norm(g.value));
      g.classList.toggle("right", ok); g.classList.toggle("wrong", !ok);
      if (ok) { right++; }
    });
    const n = gaps().length;
    box.querySelector(".cv-result").textContent = right === n ? `All ${n} gaps correct. Now trace both versions to check they match.` : `${right} out of ${n} gaps correct.`;
  });
  const hintBtn = box.querySelector(".cv-hint");
  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      const k = gaps().findIndex(g => !g.getAttribute("data-ans").split("|").some(a => norm(a) === norm(g.value)));
      box.querySelector(".cv-hint-text").textContent = k < 0 ? "Every gap is already right." : `Gap ${k + 1}: ${p.hints[k]}`;
      if (k >= 0) { gaps()[k].focus(); }
    });
  }
  const rev = box.querySelector(".cv-reveal");
  if (rev) {
    rev.addEventListener("click", () => {
      gaps().forEach(g => { g.value = g.getAttribute("data-ans").split("|")[0]; g.classList.add("right"); g.classList.remove("wrong"); });
      box.querySelector(".cv-result").textContent = "Answers shown.";
    });
  }
  box.querySelector(".cv-trace-form").addEventListener("submit", e => {
    e.preventDefault();
    const ins = Array.from(box.querySelectorAll(".cv-in")), args = [];
    for (const x of ins) {
      const n = Number(x.value.trim()), lo = +x.dataset.min, hi = +x.dataset.max;
      if (x.value.trim() === "" || !Number.isInteger(n) || n < lo || n > hi) {
        box.querySelector(".cv-err").textContent = `Enter a whole number from ${lo} to ${hi}.`; return;
      }
      args.push(n);
    }
    box.querySelector(".cv-err").textContent = "";
    box.querySelector(".cv-trace").innerHTML = traceHtml(p, args);
  });
}

// Puzzle picker
const picker = document.querySelector(".conv-picker"), area = $("conv-area");
if (picker && area) {
  const keys = ["digits", "fib", "fact", "count"];
  picker.innerHTML = keys.map((k, n) => `<button type="button" class="conv-btn" aria-pressed="${n === 0}" data-k="${k}">${PUZZLES[k].title}<span>${PUZZLES[k].dir}</span></button>`).join("");
  picker.addEventListener("click", e => {
    const b = e.target.closest(".conv-btn"); if (!b) { return; }
    picker.querySelectorAll(".conv-btn").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    mount(area, b.dataset.k);
  });
  mount(area, keys[0]);
}
document.querySelectorAll("[data-conv]").forEach(box => mount(box, box.getAttribute("data-conv")));
})();
