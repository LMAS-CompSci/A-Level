/* Big-O page, part 2: which complexity is shown, read and write the notation,
   compare algorithms on real data. Needs big-o.js first (window.BigO). */
(function () {
  'use strict';
  var CX = window.BigO.CX, SHAPES = window.BigO.SHAPES;
  var byId = {}; CX.forEach(function (c) { byId[c.id] = c; });
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function num(v) { return Math.round(v).toLocaleString('en-GB'); }

  // =====================================================================
  // Activity 2: which complexity is shown? (fixed, pre-drawn graphs)
  // =====================================================================
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  // Each graph: the complexity, and a curve f(t) for t from 0 to 1 (height 0 to 1).
  var log = function (k) { return function (t) { return Math.log(1 + k * t) / Math.log(1 + k); }; };
  var GRAPHS = [
    { id: 'cn', f: function (t) { return 0.85 * t; } },
    { id: 'cexp', f: function (t) { return (Math.pow(2, 11 * t) - 1) / 2047; } },
    { id: 'c1', f: function () { return 0.4; } },
    { id: 'clog', f: function (t) { return 0.6 * log(30)(t); } },
    { id: 'cpoly', f: function (t) { return t * t; } },
    { id: 'cnlog', f: function (t) { return t <= 0 ? 0 : 0.9 * t * Math.log(1 + 6 * t) / Math.log(7); } },
    { id: 'clog', f: function (t) { return 0.85 * log(80)(t); }, note: 'Look at how it levels off.' },
    { id: 'c1', f: function () { return 0.75; }, note: 'The height of the line doesn\'t matter: only that it stays flat.' },
    { id: 'cpoly', f: function (t) { return 0.95 * t * t * t; }, big: 'O(n³)' },
    { id: 'cn', f: function (t) { return 0.4 * t; }, note: 'Steep or shallow, a straight line is linear.' },
    { id: 'cexp', f: function (t) { return 0.9 * (Math.pow(2, 14 * t) - 1) / 16383; }, note: 'Compare it with polynomial: exponential stays flat for longer, then rises far more sharply.' },
    { id: 'cnlog', f: function (t) { return t <= 0 ? 0 : 0.7 * t * Math.log(1 + 3 * t) / Math.log(4); } }
  ];
  var WHY = {
    c1: 'A flat, horizontal line: the time stays the same however much data there is.',
    clog: 'It rises steeply at first, then levels off: each extra item adds less and less time.',
    cn: 'A straight line: the time grows at a steady rate, in direct proportion to n.',
    cnlog: 'It curves gently upwards, only a little steeper than a straight line.',
    cpoly: 'It curves upwards, getting steeper and steeper, but rises gradually at first.',
    cexp: 'Almost flat at first, then it shoots up very steeply, close to vertical.'
  };
  function graph(curves, opts) {
    opts = opts || {};
    var s = sv('svg', { viewBox: '0 0 320 230', class: 'id-graph', role: 'img', 'aria-label': opts.label || 'Graph of execution time against volume of data' });
    var x0 = 46, y0 = 196, w = 250, h = 170;
    for (var i = 1; i <= 8; i++) {
      sv('line', { x1: x0 + i * w / 8, y1: y0, x2: x0 + i * w / 8, y2: y0 - h, class: 'grid' }, s);
      sv('line', { x1: x0, y1: y0 - i * h / 8, x2: x0 + w, y2: y0 - i * h / 8, class: 'grid' }, s);
    }
    sv('path', { d: 'M' + x0 + ' ' + (y0 - h - 10) + 'L' + x0 + ' ' + y0 + 'L' + (x0 + w + 10) + ' ' + y0, class: 'axis' }, s);
    sv('path', { d: 'M' + x0 + ' ' + (y0 - h - 14) + 'l-5 9h10z', class: 'arrow' }, s);
    sv('path', { d: 'M' + (x0 + w + 14) + ' ' + y0 + 'l-9 -5v10z', class: 'arrow' }, s);
    var a = sv('text', { x: x0 + 10, y: 18, class: 'ax-label' }, s); a.textContent = 'Execution time';
    var b = sv('text', { x: x0 + w + 12, y: y0 + 24, class: 'ax-label', 'text-anchor': 'end' }, s); b.textContent = 'Volume of data';
    curves.forEach(function (c) {
      var d = '', end = null;
      for (var k = 0; k <= 100; k++) {
        var t = k / 100, y = c.f(t);
        if (y > 1.02) break;
        d += (k ? 'L' : 'M') + (x0 + t * w).toFixed(1) + ' ' + (y0 - y * h).toFixed(1);
        end = { x: x0 + t * w, y: y0 - y * h };
      }
      sv('path', { d: d, class: 'curve', stroke: c.colour || '#ffd166' }, s);
      if (c.label && end) { var l = sv('text', { x: end.x + 6, y: end.y + 5, class: 'curve-tag', fill: c.colour || '#ffd166' }, s); l.textContent = c.label; }
    });
    return s;
  }
  var idBox = document.getElementById('idQ');
  var idAt = 0, idRes = {};
  function idShow() {
    var g = GRAPHS[idAt], c = byId[g.id];
    idBox.innerHTML = '';
    var top = el('div', 'sc-top'), dots = el('ol', 'sc-dots');
    GRAPHS.forEach(function (_, i) {
      var li = el('li'), b = el('button', 'sc-dot' + (i === idAt ? ' on' : '') + (idRes[i] === true ? ' right' : idRes[i] === false ? ' wrong' : ''), String(i + 1));
      b.type = 'button'; b.setAttribute('aria-label', 'Graph ' + (i + 1));
      b.addEventListener('click', function () { idAt = i; idShow(); });
      li.appendChild(b); dots.appendChild(li);
    });
    top.appendChild(dots);
    var sc = 0, dn = 0; for (var k in idRes) { dn++; if (idRes[k]) sc++; }
    top.appendChild(el('p', 'sc-score', dn ? sc + ' right out of ' + dn + ' tried' : GRAPHS.length + ' graphs'));
    idBox.appendChild(top);
    var card = el('div', 'sc-card id-card');
    var left = el('div'), right = el('div');
    left.appendChild(graph([{ f: g.f }], { label: 'Graph ' + (idAt + 1) + ': which complexity is shown?' }));
    right.appendChild(el('p', 'sc-n', 'Graph ' + (idAt + 1)));
    right.appendChild(el('p', 'sc-step', 'Which complexity is shown?'));
    var opts = el('div', 'sc-opts id-opts'), fbk = el('p', 'sc-fb'); fbk.hidden = true; fbk.setAttribute('aria-live', 'polite');
    var answered = false;
    CX.forEach(function (o) {
      var b = el('button', 'sc-opt', o.name + '<br><small>' + o.big + '</small>'); b.type = 'button';
      b.addEventListener('click', function () {
        if (answered) return; answered = true;
        var ok = o.id === g.id;
        if (idRes[idAt] == null) idRes[idAt] = ok;
        Array.prototype.forEach.call(opts.children, function (x, i) { x.disabled = true; if (CX[i].id === g.id) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        fbk.hidden = false; fbk.className = 'sc-fb ' + (ok ? 'right' : 'wrong');
        fbk.innerHTML = '<strong>' + (ok ? 'Right: ' : 'It is ') + c.name.toLowerCase() + ', ' + (g.big || c.big) + '.</strong> ' + WHY[g.id] + (g.note ? ' ' + g.note : '');
        dots.children[idAt].firstChild.classList.add(idRes[idAt] ? 'right' : 'wrong');
      });
      opts.appendChild(b);
    });
    right.appendChild(opts); right.appendChild(fbk);
    var nav = el('div', 'ws-buttons sc-nav');
    var prev = el('button', 'btn small', 'Previous'); prev.type = 'button'; prev.disabled = idAt === 0;
    var next = el('button', 'btn small', 'Next graph'); next.type = 'button'; next.disabled = idAt === GRAPHS.length - 1;
    prev.addEventListener('click', function () { idAt--; idShow(); });
    next.addEventListener('click', function () { idAt++; idShow(); });
    nav.appendChild(prev); nav.appendChild(next); right.appendChild(nav);
    card.appendChild(left); card.appendChild(right);
    idBox.appendChild(card);
  }
  idShow();

  // Exam Q8: three labelled lines
  var q8 = document.getElementById('q8graph');
  if (q8) q8.appendChild(graph([
    { f: function (t) { return t * t; }, label: 'A', colour: '#ffffff' },
    { f: function (t) { return 0.62 * t; }, label: 'B', colour: '#ffffff' },
    { f: function (t) { return 0.3 * log(40)(t); }, label: 'C', colour: '#ffffff' }
  ], { label: 'Graph of three algorithms A, B and C: A curves upwards, B is a straight line, C rises then levels off' }));

  // =====================================================================
  // Activity 3: read and write the notation
  // =====================================================================
  var NOTE = [
    { w: 'Linear complexity', a: ['n'], show: 'O(n)' },
    { r: 'O(n²)', a: 'Polynomial' },
    { w: 'Constant complexity', a: ['1'], show: 'O(1)' },
    { r: 'O(log n)', a: 'Logarithmic' },
    { w: 'Logarithmic complexity', a: ['logn'], show: 'O(log n)' },
    { w: 'Polynomial complexity from two nested loops (quadratic)', a: ['n^2'], show: 'O(n²)' },
    { r: 'O(2ⁿ)', a: 'Exponential' },
    { w: 'Exponential complexity', a: ['2^n'], show: 'O(2ⁿ)' },
    { r: 'O(1)', a: 'Constant' },
    { w: 'Linearithmic complexity', a: ['nlogn'], show: 'O(n log n)' },
    { r: 'O(n log n)', a: 'Linearithmic' },
    { w: 'Polynomial complexity from three nested loops (cubic)', a: ['n^3'], show: 'O(n³)' },
    { w: 'An algorithm that takes 3n + 5 steps', a: ['n'], show: 'O(n)' },
    { w: 'An algorithm that takes n² + 4n steps', a: ['n^2'], show: 'O(n²)' }
  ];
  function norm(v) {
    var t = v.replace(/\s+/g, '');
    var m = /^([oO0])\((.*)\)$/.exec(t);
    if (!m) return { bad: 'shape' };
    var inner = m[2].toLowerCase()
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/ⁿ/g, '^n').replace(/\*\*/g, '^')
      .replace(/log_?2\(n\)|log\(n\)|log_?2n|log₂n|log₂\(n\)/g, 'logn')
      .replace(/n\*n\*n/g, 'n^3').replace(/n\*n/g, 'n^2').replace(/n\*logn|nxlogn/g, 'nlogn').replace(/[()]/g, '');
    return { inner: inner, cap: m[1] === 'O' };
  }
  var list = document.getElementById('noteList');
  NOTE.forEach(function (q, i) {
    var li = el('li', 'note-item');
    var id = 'note' + i;
    if (q.w) {
      li.innerHTML = '<label for="' + id + '">Write the Big-O for: <strong>' + q.w + '</strong></label>' +
        '<input type="text" id="' + id + '" autocomplete="off" spellcheck="false" placeholder="O( )"><span class="note-fb" aria-live="polite"></span>';
    } else {
      li.innerHTML = '<label for="' + id + '">What is the name of <strong class="mono">' + q.r + '</strong>?</label>' +
        '<select id="' + id + '"><option value="">Choose…</option>' + CX.map(function (c) { return '<option>' + c.name + '</option>'; }).join('') + '</select><span class="note-fb" aria-live="polite"></span>';
    }
    list.appendChild(li);
  });
  function noteMark(reveal) {
    var right = 0;
    NOTE.forEach(function (q, i) {
      var inp = document.getElementById('note' + i), f = inp.parentNode.querySelector('.note-fb'), ok = false, tip = '';
      if (reveal) inp.value = q.w ? q.show : q.a;
      if (q.w) {
        if (inp.value.trim()) {
          var n = norm(inp.value);
          if (n.bad) tip = 'Write it as O( ), with brackets.';
          else if (q.a.indexOf(n.inner) >= 0) { ok = n.cap; if (!ok) tip = 'Right idea, but use a capital O.'; }
          else if (/^\d+n/.test(n.inner) || /\+/.test(n.inner)) tip = 'Drop the constants and smaller terms.';
          else if (n.inner === 'n2' || n.inner === 'n3' || n.inner === '2n') tip = 'Show the power with ^, e.g. n^2 or 2^n.';
        }
      } else ok = inp.value === q.a;
      if (ok) right++;
      inp.classList.toggle('right', ok);
      inp.classList.toggle('wrong', !ok && !!inp.value.trim());
      f.textContent = reveal ? '' : ok ? '✓' : tip;
    });
    document.getElementById('noteResult').textContent = reveal ? '' : right + ' out of ' + NOTE.length + ' correct.';
  }
  document.getElementById('noteCheck').addEventListener('click', function () { noteMark(false); });
  document.getElementById('noteShow').addEventListener('click', function () { noteMark(true); });
  document.getElementById('noteReset').addEventListener('click', function () {
    NOTE.forEach(function (q, i) { var inp = document.getElementById('note' + i); inp.value = ''; inp.classList.remove('right', 'wrong'); inp.parentNode.querySelector('.note-fb').textContent = ''; });
    document.getElementById('noteResult').textContent = '';
  });

  // =====================================================================
  // Activity 4: compare algorithms on real data
  // The sorts follow the code on each animation page; each counts comparisons.
  // =====================================================================
  function bubble(a) {
    a = a.slice(); var c = 0, n = a.length, swapped = true;
    while (swapped) {
      swapped = false;
      for (var i = 0; i <= n - 2; i++) { c++; if (a[i] > a[i + 1]) { var t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; swapped = true; } }
      n = n - 1;
    }
    return { comps: c, mem: 1, memText: '1 variable (temp)' };
  }
  function insertion(a) {
    a = a.slice(); var c = 0;
    for (var s = 1; s <= a.length - 1; s++) {
      var li = s;
      while (li > 0 && (c++, a[li] < a[li - 1])) { var t = a[li]; a[li] = a[li - 1]; a[li - 1] = t; li--; }
    }
    return { comps: c, mem: 1, memText: '1 variable (temp)' };
  }
  function merge(a) {
    var c = 0;
    function ms(x) {
      if (x.length <= 1) return x;
      var mid = Math.ceil(x.length / 2);            // left half gets the extra item
      var L = ms(x.slice(0, mid)), R = ms(x.slice(mid)), out = [], i = 0, j = 0;
      while (i < L.length && j < R.length) { c++; if (L[i] <= R[j]) out.push(L[i++]); else out.push(R[j++]); }
      while (i < L.length) out.push(L[i++]);
      while (j < R.length) out.push(R[j++]);
      return out;
    }
    ms(a.slice());
    return { comps: c, mem: a.length, memText: num(a.length) + ' items (lists to merge into)' };
  }
  function quick(a) {
    a = a.slice(); var c = 0, depth = 0, maxDepth = 0;
    function partition(lo, hi) {
      var pivot = a[hi], idx = lo - 1;
      for (var k = lo; k <= hi - 1; k++) { c++; if (a[k] < pivot) { idx++; var t = a[idx]; a[idx] = a[k]; a[k] = t; } }
      var t2 = a[idx + 1]; a[idx + 1] = a[hi]; a[hi] = t2;
      return idx + 1;
    }
    function qs(lo, hi) {
      depth++; if (depth > maxDepth) maxDepth = depth;
      if (lo < hi) { var p = partition(lo, hi); qs(lo, p - 1); qs(p + 1, hi); }
      depth--;
    }
    qs(0, a.length - 1);
    return { comps: c, mem: maxDepth, memText: num(maxDepth) + ' calls on the stack' };
  }
  var SORTS = [
    { id: 'bubble', name: 'Bubble sort', run: bubble, link: '../bubble-sort/' },
    { id: 'insertion', name: 'Insertion sort', run: insertion, link: '../insertion-sort/' },
    { id: 'merge', name: 'Merge sort', run: merge, link: '../merge-sort/' },
    { id: 'quick', name: 'Quick sort', run: quick, link: '../quick-sort/' }
  ];

  // Data sets (seeded, so everyone sees the same numbers)
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function randomList(n) { var r = rng(n * 7 + 3), a = []; for (var i = 0; i < n; i++) a.push(1 + Math.floor(r() * 999)); return a; }
  function sortedList(n) { return randomList(n).sort(function (x, y) { return x - y; }); }
  var DATA = [
    { id: 'sorted', name: 'Already sorted', make: sortedList },
    { id: 'nearly', name: 'Nearly sorted', note: 'two new items at the end', make: function (n) { var a = sortedList(n); a[n - 1] = 2; a[n - 2] = 1; return a; } },
    { id: 'random', name: 'Random order', make: randomList },
    { id: 'reversed', name: 'Reverse order', make: function (n) { return sortedList(n).reverse(); } }
  ];
  var SIZES = [10, 100, 1000];
  var cache = {};
  function result(sortId, dataId, n) {
    var key = sortId + dataId + n;
    if (!cache[key]) {
      var s = SORTS.filter(function (x) { return x.id === sortId; })[0], d = DATA.filter(function (x) { return x.id === dataId; })[0];
      cache[key] = s.run(d.make(n));
    }
    return cache[key];
  }
  // Big-O of each case, for the labels
  var CASE = {
    bubble: { sorted: 'Best case, O(n)', nearly: 'Slow: see below', random: 'Average case, O(n²)', reversed: 'Worst case, O(n²)' },
    insertion: { sorted: 'Best case, O(n)', nearly: 'Close to best', random: 'Average case, O(n²)', reversed: 'Worst case, O(n²)' },
    merge: { sorted: 'O(n log n)', nearly: 'O(n log n)', random: 'O(n log n)', reversed: 'O(n log n)' },
    quick: { sorted: 'Worst case, O(n²)', nearly: 'Close to worst', random: 'Average case, O(n log n)', reversed: 'Worst case, O(n²)' }
  };
  var SORT_NOTES = {
    bubble: 'Bubble sort stops after a pass with no swaps, so sorted data is fast. But look at nearly sorted: the two small new items at the end can only move back one place per pass, so it needs almost as many passes as reverse order. Its memory never changes: it sorts in place.',
    insertion: 'Insertion sort only moves an item as far as it needs to go. Sorted data needs one comparison per item; the two new items in the nearly sorted list have to travel to the front. Memory never changes.',
    merge: 'Merge sort does almost the same work whatever the order, because it always splits to single items and merges every level. It always needs extra memory to merge into.',
    quick: 'Quick sort uses the last item as its pivot. On sorted or reversed data, the pivot is always the largest or smallest item, so each partition removes only one item: its worst case. Random data splits evenly. The call stack grows with the number of levels, so memory differs too.'
  };
  var DATA_NOTES = {
    sorted: 'Bubble and insertion sort hit their best case. Quick sort hits its worst case, because the last item (the pivot) is always the largest.',
    nearly: 'Insertion sort is the best choice here: only the two new items have to move. Bubble sort needs a pass for every place an item has to move back. Quick sort is still slow.',
    random: 'This is the average case. Merge sort and quick sort pull well ahead of bubble and insertion sort as the list grows.',
    reversed: 'The worst case for bubble and insertion sort, and for quick sort. Merge sort does the same work as before.'
  };

  var box = document.getElementById('cmpBox');
  var tabs = [document.getElementById('cmpTab1'), document.getElementById('cmpTab2'), document.getElementById('cmpTab3')];
  var st = { tab: 0, n: 100, data: 'random', sort: 'bubble', predicted: {} };
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { st.tab = i; render(); }); });

  function chips(label, items, cur, onPick) {
    var wrap = el('div', 'cmp-row');
    wrap.appendChild(el('span', 'cmp-lab', label));
    items.forEach(function (it) {
      var b = el('button', 'btn small' + (it.id === cur ? ' on' : ''), it.name); b.type = 'button';
      b.setAttribute('aria-pressed', String(it.id === cur));
      b.addEventListener('click', function () { onPick(it.id); render(); });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function sizeChips() { return chips('Size of list', SIZES.map(function (n) { return { id: n, name: 'n = ' + num(n) }; }), st.n, function (v) { st.n = v; }); }
  function bars(rows) {
    // rows: {label, value, sub, mem, tag, best, worst}
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
    var t = el('div', 'bars');
    t.appendChild(el('div', 'bar-head', '<span>' + (rows.head || '') + '</span><span>Comparisons</span><span>Extra memory</span>'));
    rows.forEach(function (r) {
      var row = el('div', 'bar-row' + (r.best ? ' best' : '') + (r.worst ? ' worst' : ''));
      row.innerHTML = '<span class="bar-name">' + r.label + (r.tag ? '<small>' + r.tag + '</small>' : '') + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + Math.max(0.6, r.value / max * 100).toFixed(1) + '%"></span><span class="bar-val">' + num(r.value) + '</span></span>' +
        '<span class="bar-mem">' + (r.mem || '') + '</span>';
      t.appendChild(row);
    });
    return t;
  }

  function render() {
    tabs.forEach(function (t, i) { t.classList.toggle('on', i === st.tab); t.setAttribute('aria-selected', String(i === st.tab)); });
    box.innerHTML = '';
    if (st.tab === 0) renderSameData();
    else if (st.tab === 1) renderSameAlg();
    else renderSearch();
  }

  function renderSameData() {
    box.appendChild(el('p', 'cmp-intro', 'Pick a data set and a size. Predict which sort will be fastest, then see the counts.'));
    box.appendChild(chips('Data set', DATA, st.data, function (v) { st.data = v; }));
    box.appendChild(sizeChips());
    var key = st.data + st.n;
    var rows = SORTS.map(function (s) { var r = result(s.id, st.data, st.n); return { id: s.id, label: s.name, value: r.comps, mem: r.memText, tag: CASE[s.id][st.data] }; });
    var min = Math.min.apply(null, rows.map(function (r) { return r.value; }));
    if (!st.predicted[key]) {
      box.appendChild(el('p', 'sc-step', 'Which sort will make the fewest comparisons?'));
      var opts = el('div', 'sc-opts');
      SORTS.forEach(function (s) {
        var b = el('button', 'sc-opt', s.name); b.type = 'button';
        b.addEventListener('click', function () { st.predicted[key] = s.id; render(); });
        opts.appendChild(b);
      });
      var skip = el('button', 'sc-opt', 'Just show me'); skip.type = 'button';
      skip.addEventListener('click', function () { st.predicted[key] = 'skip'; render(); });
      opts.appendChild(skip);
      box.appendChild(opts);
      return;
    }
    var guess = st.predicted[key], winners = rows.filter(function (r) { return r.value === min; }).map(function (r) { return r.id; });
    if (guess !== 'skip') {
      var ok = winners.indexOf(guess) >= 0;
      box.appendChild(el('p', 'sc-fb ' + (ok ? 'right' : 'wrong'), '<strong>' + (ok ? 'Right.' : 'Not this time.') + '</strong> ' +
        rows.filter(function (r) { return r.value === min; }).map(function (r) { return r.label; }).join(' and ') + ' made the fewest comparisons.'));
    }
    rows.forEach(function (r) { r.best = r.value === min; });
    rows.head = 'Algorithm';
    box.appendChild(bars(rows));
    box.appendChild(el('p', 'cmp-note', DATA_NOTES[st.data]));
    var again = el('button', 'btn small', 'Predict again'); again.type = 'button';
    again.addEventListener('click', function () { delete st.predicted[key]; render(); });
    box.appendChild(again);
  }

  function renderSameAlg() {
    box.appendChild(el('p', 'cmp-intro', 'Pick one sort and see how it copes with different data sets of the same size. Then change the size and see how the counts grow.'));
    box.appendChild(chips('Algorithm', SORTS, st.sort, function (v) { st.sort = v; }));
    box.appendChild(sizeChips());
    var rows = DATA.map(function (d) { var r = result(st.sort, d.id, st.n); return { label: d.name, value: r.comps, mem: r.memText, tag: CASE[st.sort][d.id] }; });
    var min = Math.min.apply(null, rows.map(function (r) { return r.value; })), max = Math.max.apply(null, rows.map(function (r) { return r.value; }));
    if (max > min * 1.2) rows.forEach(function (r) { r.best = r.value === min; r.worst = r.value === max; });
    rows.head = 'Data set';
    box.appendChild(bars(rows));
    box.appendChild(el('p', 'cmp-note', SORT_NOTES[st.sort]));
    // growth across sizes, for one data set
    var g = el('table', 'trace cmp-growth');
    g.innerHTML = '<colgroup><col style="width:22%"><col style="width:15%"><col style="width:15%"><col style="width:15%"><col></colgroup><caption>How the comparisons grow as n gets 10 times bigger</caption><thead><tr><th scope="col">Data set</th>' +
      SIZES.map(function (n) { return '<th scope="col" class="num">n = ' + num(n) + '</th>'; }).join('') + '<th scope="col">Growth</th></tr></thead><tbody>' +
      DATA.map(function (d) {
        var v = SIZES.map(function (n) { return result(st.sort, d.id, n).comps; });
        var ratio = v[2] / Math.max(v[1], 1);
        return '<tr><th scope="row">' + d.name + '</th>' + v.map(function (x) { return '<td class="num">' + num(x) + '</td>'; }).join('') +
          '<td class="gr">× ' + (ratio < 15 ? ratio.toFixed(0) : Math.round(ratio)) + (ratio < 13 ? ' (about linear)' : ratio < 40 ? ' (n log n)' : ' (about × 100: n²)') + '</td></tr>';
      }).join('') + '</tbody>';
    box.appendChild(g);
    box.appendChild(el('p', 'ms-note', 'Growth compares n = 100 with n = 1,000. Ten times the data: × 10 is linear, × 15 or so is n log n, × 100 is n².'));
  }

  // Searching: OCR-style binary search on a sorted list of even numbers.
  function linearCount(a, x) { for (var i = 0; i < a.length; i++) if (a[i] === x) return i + 1; return a.length; }
  function binaryCount(a, x) {
    var lo = 0, hi = a.length - 1, c = 0;
    while (lo <= hi) { var mid = Math.floor((lo + hi) / 2); c++; if (a[mid] === x) return c; if (a[mid] < x) lo = mid + 1; else hi = mid - 1; }
    return c;
  }
  function renderSearch() {
    box.appendChild(el('p', 'cmp-intro', 'The list holds the even numbers 2, 4, 6, … in order, so binary search can be used. Where the item is decides the best and worst case.'));
    box.appendChild(sizeChips());
    var a = []; for (var i = 1; i <= st.n; i++) a.push(2 * i);
    var mid = a[Math.floor((a.length - 1) / 2)];
    var TARGETS = [
      { name: 'First item', x: a[0] },
      { name: 'Middle item', x: mid },
      { name: 'Last item', x: a[a.length - 1] },
      { name: 'Not in the list', x: 3 }
    ];
    var t = el('table', 'trace cmp-search');
    t.innerHTML = '<colgroup><col style="width:26%"><col style="width:15%"><col style="width:15%"><col></colgroup><thead><tr><th scope="col">Searching for</th><th scope="col" class="num">Linear search comparisons</th><th scope="col" class="num">Binary search comparisons</th><th scope="col">What it shows</th></tr></thead><tbody>' +
      TARGETS.map(function (g) {
        var l = linearCount(a, g.x), b = binaryCount(a, g.x), why;
        if (g.name === 'First item') why = 'Linear search: best case, O(1).';
        else if (g.name === 'Middle item') why = 'Binary search: best case, O(1): it is the first midpoint.';
        else if (g.name === 'Last item') why = 'Linear search: worst case, O(n).';
        else why = 'Both check as much as they can: linear O(n), binary O(log n).';
        return '<tr><th scope="row">' + g.name + ' (' + g.x + ')</th><td class="num">' + num(l) + '</td><td class="num">' + num(b) + '</td><td class="why">' + why + '</td></tr>';
      }).join('') + '</tbody>';
    box.appendChild(t);
    box.appendChild(el('p', 'cmp-note', 'Both searches use O(1) extra memory: just a few variables, whatever the size of the list. Binary search needs the list to be <strong>sorted</strong> first, which takes time of its own; linear search works on any list.'));
  }
  render();
})();
