/* Big-O notation page (2.3.1). Plain JS, no libraries. */
(function () {
  'use strict';

  var log2 = function (n) { return Math.log(n) / Math.LN2; };

  // The six complexities, best to worst. Descriptions follow the 2.3.1b flash cards.
  var CX = [
    { id: 'c1', name: 'Constant', big: 'O(1)', colour: '#35c2b0', f: function () { return 1; },
      desc: 'Always takes the same time, however big the data set is.',
      eg: 'Returning the first item in an array; pushing onto or popping from a stack.',
      dbl: 'no change', card: 'Double n: the time stays the same.' },
    { id: 'clog', name: 'Logarithmic', big: 'O(log n)', colour: '#6cb4e0', f: function (n) { return n <= 1 ? 0 : log2(n); },
      desc: 'The time grows, but the rate of growth slows down as the data set gets bigger. Scales well.',
      eg: 'Binary search: searching 200 items needs just one more check than searching 100.',
      dbl: '+ 1 step', card: 'Double n: just one more step.' },
    { id: 'cn', name: 'Linear', big: 'O(n)', colour: '#7bc8a4', f: function (n) { return n; },
      desc: 'The time grows in direct proportion to the size of the data set.',
      eg: 'A single loop through every item, such as a linear search.',
      dbl: '× 2', card: 'Double n: the time doubles.' },
    { id: 'cnlog', name: 'Linearithmic', big: 'O(n log n)', colour: '#ffd166', f: function (n) { return n <= 1 ? 0 : n * log2(n); },
      desc: 'n multiplied by log n: a bit worse than linear, much better than polynomial.',
      eg: 'Merge sort: log n levels of splitting, with all n items merged on each level. Quick sort on average.',
      dbl: 'a bit over × 2', card: 'Double n: the time a bit more than doubles.' },
    { id: 'cpoly', name: 'Polynomial', big: 'O(n²)', bigAll: 'O(n²), O(n³), O(nᵏ)', colour: '#f08a4b', f: function (n) { return n * n; },
      desc: 'The time is proportional to n to a power: n² (quadratic), n³ (cubic) and so on.',
      eg: 'Nested loops: two give O(n²), as in bubble sort and insertion sort; three give O(n³).',
      dbl: '× 4', card: 'Double n: the time is multiplied by 4 (for n²).' },
    { id: 'cexp', name: 'Exponential', big: 'O(2ⁿ)', colour: '#f28b82', f: function (n) { return Math.pow(2, n); },
      desc: 'The time doubles with every extra item added to the data set. Soon becomes far too slow.',
      eg: 'Intractable problems, such as checking every route for the travelling salesperson problem.',
      dbl: 'squared', card: 'Add just one more item: the time doubles.' }
  ];
  var byName = {};
  CX.forEach(function (c) { byName[c.name] = c; });

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // ---------- Six complexity cards with card-style mini graphs ----------
  // Each mini graph uses its own scale, like the flash cards, to show the shape.
  var SHAPES = {
    c1: function (t) { return 0.45; },
    clog: function (t) { return Math.log(1 + 30 * t) / Math.log(31) * 0.55; },
    cn: function (t) { return t * 0.9; },
    cnlog: function (t) { return t <= 0 ? 0 : (t * Math.log(1 + 6 * t) / Math.log(7)) * 0.92; },
    cpoly: function (t) { return t * t * 0.95; },
    cexp: function (t) { return (Math.pow(2, 6 * t) - 1) / 63 * 0.98; }
  };
  function miniGraph(c) {
    var s = sv('svg', { viewBox: '0 0 160 110', class: 'mini-graph', 'aria-hidden': 'true' });
    var x0 = 22, y0 = 92, w = 126, h = 78;
    for (var i = 1; i <= 6; i++) {
      sv('line', { x1: x0 + i * w / 6, y1: y0, x2: x0 + i * w / 6, y2: y0 - h, class: 'grid' }, s);
      sv('line', { x1: x0, y1: y0 - i * h / 6, x2: x0 + w, y2: y0 - i * h / 6, class: 'grid' }, s);
    }
    sv('line', { x1: x0, y1: y0, x2: x0 + w + 4, y2: y0, class: 'axis' }, s);
    sv('line', { x1: x0, y1: y0, x2: x0, y2: y0 - h - 4, class: 'axis' }, s);
    var d = '';
    for (var k = 0; k <= 60; k++) {
      var t = k / 60, y = SHAPES[c.id](t);
      if (y > 1.02) break;
      d += (k ? 'L' : 'M') + (x0 + t * w).toFixed(1) + ' ' + (y0 - y * h).toFixed(1);
    }
    sv('path', { d: d, stroke: c.colour, class: 'curve' }, s);
    var tx = sv('text', { x: 6, y: 14, class: 'ax-label' }, s); tx.textContent = 'Time';
    var tx2 = sv('text', { x: 148, y: 106, class: 'ax-label', 'text-anchor': 'end' }, s); tx2.textContent = 'Volume of data';
    return s;
  }
  var six = document.getElementById('sixGrid');
  CX.forEach(function (c, i) {
    var card = el('article', 'cx-card');
    card.style.borderTopColor = c.colour;
    card.appendChild(el('p', 'cx-rank', (i + 1) + (i === 0 ? ' · best' : i === 5 ? ' · worst' : '')));
    card.appendChild(el('h3', null, c.name + ' <span class="cx-big" style="color:' + c.colour + '">' + (c.bigAll || c.big) + '</span>'));
    card.appendChild(miniGraph(c));
    card.appendChild(el('p', null, c.desc));
    card.appendChild(el('p', 'cx-eg', '<strong>Example:</strong> ' + c.eg));
    card.appendChild(el('p', 'cx-dbl', c.card.replace(/^([^:]+:)/, '<strong>$1</strong>')));
    six.appendChild(card);
  });

  // ---------- Growth graph ----------
  var svg = document.getElementById('growthSvg');
  var slider = document.getElementById('nSlider');
  var shown = {}; CX.forEach(function (c) { shown[c.id] = true; });
  var nMax = 10;
  var G = { x0: 64, y0: 352, w: 476, h: 320 };

  var toggles = document.getElementById('curveToggles');
  CX.forEach(function (c) {
    var b = el('button', 'curve-tog on', '<span class="sw" style="background:' + c.colour + '"></span>' + c.name);
    b.type = 'button';
    b.setAttribute('aria-pressed', 'true');
    b.addEventListener('click', function () {
      shown[c.id] = !shown[c.id];
      b.classList.toggle('on', shown[c.id]);
      b.setAttribute('aria-pressed', String(shown[c.id]));
      draw();
    });
    toggles.appendChild(b);
  });

  function yMax() { return Math.ceil(nMax * log2(nMax) * 1.25); }
  function fmt(v, short) {
    if (!isFinite(v)) return short ? '> 10³⁰⁰' : 'more than 10³⁰⁰';
    if (v >= 1e9) {
      var e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
      return (short ? '' : 'about ') + m.toFixed(1) + ' × 10' + String(e).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join('');
    }
    if (v >= 100 || Math.abs(v - Math.round(v)) < 1e-9) return Math.round(v).toLocaleString('en-GB');
    return v.toFixed(1);
  }
  function niceStep(max) {
    var raw = max / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  function draw() {
    while (svg.childNodes.length > 1) svg.removeChild(svg.lastChild);
    var ym = yMax();
    var X = function (n) { return G.x0 + n / nMax * G.w; };
    var Y = function (v) { return G.y0 - v / ym * G.h; };
    var xs = niceStep(nMax), ys = niceStep(ym), v;
    for (v = xs; v <= nMax + 1e-9; v += xs) {
      sv('line', { x1: X(v), y1: G.y0, x2: X(v), y2: G.y0 - G.h, class: 'grid' }, svg);
      var t = sv('text', { x: X(v), y: G.y0 + 18, 'text-anchor': 'middle', class: 'tick' }, svg); t.textContent = fmt(v);
    }
    for (v = ys; v <= ym + 1e-9; v += ys) {
      sv('line', { x1: G.x0, y1: Y(v), x2: G.x0 + G.w, y2: Y(v), class: 'grid' }, svg);
      var t2 = sv('text', { x: G.x0 - 6, y: Y(v) + 4, 'text-anchor': 'end', class: 'tick' }, svg); t2.textContent = fmt(v);
    }
    sv('line', { x1: G.x0, y1: G.y0, x2: G.x0 + G.w + 8, y2: G.y0, class: 'axis' }, svg);
    sv('line', { x1: G.x0, y1: G.y0, x2: G.x0, y2: G.y0 - G.h - 8, class: 'axis' }, svg);
    var a = sv('text', { x: G.x0 + G.w, y: G.y0 + 38, 'text-anchor': 'end', class: 'ax-title' }, svg); a.textContent = 'Volume of data (n)';
    var b = sv('text', { x: 14, y: 22, class: 'ax-title' }, svg); b.textContent = 'Execution time (steps)';

    var clip = sv('clipPath', { id: 'plotClip' }, svg);
    sv('rect', { x: G.x0, y: G.y0 - G.h - 2, width: G.w + 2, height: G.h + 4 }, clip);
    var n = +slider.value, labels = [];
    CX.forEach(function (c) {
      if (!shown[c.id]) return;
      var d = '', N = 300, lastIn = null;
      for (var k = 0; k <= N; k++) {
        var x = k / N * nMax, y = c.f(Math.max(x, 0.0001));
        if (c.id === 'c1') y = 1;
        if (y > ym * 1.05) { d += (k ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(ym * 1.05).toFixed(1); break; }
        d += (k ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1);
        lastIn = x;
      }
      sv('path', { d: d, stroke: c.colour, class: 'curve', 'clip-path': 'url(#plotClip)' }, svg);
      // label at the end of the curve
      var lx = lastIn == null ? 0 : lastIn, ly = c.id === 'c1' ? 1 : c.f(Math.max(lx, 0.0001));
      labels.push({ x: Math.min(X(lx) + 4, G.x0 + G.w + 4), y: Math.max(Y(Math.min(ly, ym)) + 4, G.y0 - G.h + 10), c: c, edge: X(lx) > G.x0 + G.w - 2 });
      // point at n
      var pv = c.id === 'c1' ? 1 : c.f(n);
      if (pv <= ym) sv('circle', { cx: X(n), cy: Y(pv), r: 5, fill: c.colour, class: 'pt' }, svg);
    });
    // labels on the right-hand edge: push apart so they don't overlap
    var edge = labels.filter(function (l) { return l.edge; }).sort(function (a, b) { return b.y - a.y; });
    for (var i = 1; i < edge.length; i++) if (edge[i - 1].y - edge[i].y < 14) edge[i].y = edge[i - 1].y - 14;
    var top = labels.filter(function (l) { return !l.edge; }).sort(function (a, b) { return a.x - b.x; });
    if (top.length) top[0].x = Math.max(top[0].x, G.x0 + 26);
    for (var j = 1; j < top.length; j++) if (top[j].x - top[j - 1].x < 46) top[j].x = top[j - 1].x + 46;
    labels.forEach(function (l) {
      var t = sv('text', { x: l.x, y: l.y, class: 'curve-label', fill: l.c.colour, 'text-anchor': l.edge ? 'start' : 'middle' }, svg);
      if (!l.edge) { t.setAttribute('y', G.y0 - G.h + 12); t.setAttribute('x', l.x - 4); }
      t.textContent = l.c.big;
    });
    sv('line', { x1: X(n), y1: G.y0, x2: X(n), y2: G.y0 - G.h, class: 'n-line' }, svg);
    var nl = sv('text', { x: X(n), y: G.y0 - G.h - 6, 'text-anchor': 'middle', class: 'n-label' }, svg); nl.textContent = 'n = ' + n;
    fillSteps(n);
  }

  var stepsBody = document.getElementById('stepsBody');
  function fillSteps(n) {
    document.getElementById('nOut').textContent = n;
    document.getElementById('nHead').textContent = n;
    document.getElementById('n2Head').textContent = 2 * n;
    stepsBody.innerHTML = '';
    CX.forEach(function (c) {
      var tr = el('tr', shown[c.id] ? '' : 'off');
      var v1 = c.id === 'c1' ? 1 : c.f(n), v2 = c.id === 'c1' ? 1 : c.f(2 * n);
      tr.innerHTML = '<th scope="row"><span class="sw" style="background:' + c.colour + '"></span>' + c.name + '</th>' +
        '<td class="bo">' + c.big + '</td><td class="num">' + fmt(v1, true) + '</td><td class="num">' + fmt(v2, true) + '</td><td>' + c.dbl + '</td>';
      stepsBody.appendChild(tr);
    });
  }

  slider.addEventListener('input', draw);
  Array.prototype.forEach.call(document.querySelectorAll('[data-zoom]'), function (b) {
    b.addEventListener('click', function () {
      nMax = +b.getAttribute('data-zoom');
      Array.prototype.forEach.call(document.querySelectorAll('[data-zoom]'), function (o) { o.classList.toggle('on', o === b); });
      slider.max = nMax;
      slider.step = nMax >= 1000 ? 10 : 1;
      slider.min = nMax >= 1000 ? 10 : 1;
      slider.value = Math.round(nMax * 0.8);
      draw();
    });
  });
  draw();

  // ---------- Activity 1: rank ----------
  var rankList = document.getElementById('rankList');
  var rankSel = [];
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  CX.forEach(function (c, i) {
    var li = el('li');
    var lab = el('label', 'visually-hidden', 'Position ' + (i + 1));
    var s = el('select');
    s.id = 'rank' + i; lab.htmlFor = s.id;
    s.innerHTML = '<option value="">Choose…</option>' + CX.map(function (o) { return '<option>' + o.name + ' ' + o.big + '</option>'; }).join('');
    li.appendChild(el('span', 'rank-n', i === 0 ? '1 best' : i === 5 ? '6 worst' : String(i + 1)));
    li.appendChild(lab); li.appendChild(s);
    rankList.appendChild(li);
    rankSel.push(s);
  });
  function rankMark(reveal) {
    var right = 0;
    rankSel.forEach(function (s, i) {
      var want = CX[i].name + ' ' + CX[i].big;
      if (reveal) s.value = want;
      var ok = s.value === want;
      if (ok) right++;
      s.classList.toggle('right', ok);
      s.classList.toggle('wrong', !ok && !!s.value);
    });
    document.getElementById('rankResult').textContent = reveal ? '' : right + ' out of 6 in the right place.';
  }
  document.getElementById('rankCheck').addEventListener('click', function () { rankMark(false); });
  document.getElementById('rankShow').addEventListener('click', function () { rankMark(true); });
  document.getElementById('rankReset').addEventListener('click', function () {
    rankSel.forEach(function (s) { s.value = ''; s.classList.remove('right', 'wrong'); });
    document.getElementById('rankResult').textContent = '';
  });

  // ---------- Algorithm and data structure tables ----------
  // Andy's reference table: Best, Worst, Average, Space.
  var ALGS = [
    { name: 'Linear search', link: '../linear-search/', cells: ['Constant', 'Linear', 'Linear', 'Constant'],
      why: 'Best: the item is first. Worst: it is last or missing, so every item is checked. No extra memory beyond a few variables.' },
    { name: 'Binary search', link: '../binary-search/', cells: ['Constant', 'Logarithmic', 'Logarithmic', 'Constant'],
      why: 'Best: the item is the first midpoint. Each check halves the items left. Iterative version only needs a few variables.' },
    { name: 'Bubble sort', link: '../bubble-sort/', cells: ['Linear', 'Polynomial', 'Polynomial', 'Constant'],
      why: 'Best: already sorted, so one pass with no swaps. Nested loops otherwise. Sorts in place using one temp variable.' },
    { name: 'Insertion sort', link: '../insertion-sort/', cells: ['Linear', 'Polynomial', 'Polynomial', 'Constant'],
      why: 'Best: already sorted, so each item needs one comparison. Reverse order: each item moves all the way back. Sorts in place.' },
    { name: 'Merge sort', link: '../merge-sort/', cells: ['Linearithmic', 'Linearithmic', 'Linearithmic', 'Linear'],
      why: 'Always splits into log n levels and merges all n items on each level. Needs extra lists to merge into.' },
    { name: 'Quick sort', link: '../quick-sort/', cells: ['Linearithmic', 'Polynomial', 'Linearithmic', 'Logarithmic'],
      why: 'Good pivots halve the list. Worst: the pivot is always the smallest or largest item. Space is the recursive call stack.' }
  ];
  var DS = [
    { name: 'Read an array item by its index', link: null, cell: 'Constant', why: 'Go straight to the index: no searching.' },
    { name: 'Push or pop (stack)', link: '../stack/', cell: 'Constant', why: 'Only the top pointer changes; no items move.' },
    { name: 'Enqueue or dequeue (queue)', link: '../queue/', cell: 'Constant', why: 'Only the head or tail pointer changes; no items move.' },
    { name: 'Search a linked list', link: '../linked-list/', cell: 'Linear', why: 'Follow the pointers from the head, one node at a time.' },
    { name: 'Search a binary search tree (balanced)', link: '../binary-search-tree/', cell: 'Logarithmic', why: 'Each comparison rules out half of the remaining nodes.' },
    { name: 'Search a binary search tree (unbalanced, worst case)', link: '../binary-search-tree/', cell: 'Linear', why: 'Values added in order make a tree like a linked list.' },
    { name: 'Look up a key in a hash table', link: '../choosing-a-structure/', cell: 'Constant', why: 'The hash function gives the index directly (ignoring collisions).' },
    { name: 'Breadth-first or depth-first traversal', link: '../tree-traversal/', cell: 'Linear', why: 'Every node is visited once.' }
  ];
  function cellHtml(name) { var c = byName[name]; return '<span class="big">' + c.big + '</span><span class="nm">' + name + '</span>'; }
  function selHtml() {
    return '<select><option value="">?</option>' + CX.map(function (c) { return '<option value="' + c.name + '">' + c.big + ' ' + c.name + '</option>'; }).join('') + '</select>';
  }
  var algBody = document.querySelector('#algTable tbody');
  var dsBody = document.querySelector('#dsTable tbody');
  function rowHead(r) { return '<th scope="row">' + (r.link ? '<a href="' + r.link + '">' + r.name + '</a>' : r.name) + '</th>'; }
  ALGS.forEach(function (r) {
    var tr = el('tr');
    tr.innerHTML = rowHead(r) + r.cells.map(function (c) { return '<td class="cx" data-ans="' + c + '">' + cellHtml(c) + '</td>'; }).join('') + '<td class="why-col">' + r.why + '</td>';
    algBody.appendChild(tr);
  });
  DS.forEach(function (r) {
    var tr = el('tr');
    tr.innerHTML = rowHead(r) + '<td class="cx" data-ans="' + r.cell + '">' + cellHtml(r.cell) + '</td><td class="why-col">' + r.why + '</td>';
    dsBody.appendChild(tr);
  });
  var tablePanel = document.getElementById('algTable').closest('section');
  var allCells = function () { return tablePanel.querySelectorAll('td.cx'); };
  function setMode(test) {
    tablePanel.classList.toggle('testing', test);
    document.getElementById('algLearn').classList.toggle('on', !test);
    document.getElementById('algTest').classList.toggle('on', test);
    document.getElementById('algResult').textContent = '';
    Array.prototype.forEach.call(allCells(), function (td) {
      td.classList.remove('right', 'wrong');
      td.innerHTML = test ? selHtml() : cellHtml(td.getAttribute('data-ans'));
      var s = td.querySelector('select');
      if (s) s.setAttribute('aria-label', td.parentNode.querySelector('th').textContent + ': ' + td.closest('table').querySelectorAll('thead th')[td.cellIndex].textContent);
    });
  }
  document.getElementById('algLearn').addEventListener('click', function () { setMode(false); });
  document.getElementById('algTest').addEventListener('click', function () { setMode(true); });
  function checkTable(reveal) {
    var right = 0, total = 0;
    Array.prototype.forEach.call(allCells(), function (td) {
      var s = td.querySelector('select'); if (!s) return;
      total++;
      if (reveal) s.value = td.getAttribute('data-ans');
      var ok = s.value === td.getAttribute('data-ans');
      if (ok) right++;
      td.classList.toggle('right', ok);
      td.classList.toggle('wrong', !ok && !!s.value);
    });
    document.getElementById('algResult').textContent = reveal ? '' : right + ' out of ' + total + ' correct.';
  }
  document.getElementById('algCheck').addEventListener('click', function () { checkTable(false); });
  document.getElementById('algReveal').addEventListener('click', function () { checkTable(true); });

  // ---------- Activity 2: name the algorithm from its profile ----------
  var prof = document.getElementById('profile');
  var profOrder = shuffled([0, 1, 2, 4, 5, 3]);
  var profAt = 0, profScore = 0, profDone = 0;
  function showProfile() {
    var r = ALGS[profOrder[profAt]];
    prof.innerHTML = '';
    prof.appendChild(el('p', 'sc-n', 'Profile ' + (profAt + 1) + ' of ' + profOrder.length + (profDone ? ' · ' + profScore + ' right so far' : '')));
    var t = el('table', 'profile-card');
    t.innerHTML = '<thead><tr><th colspan="4">Which algorithm?</th></tr><tr><th>Best</th><th>Worst</th><th>Average</th><th>Space</th></tr></thead><tbody><tr>' +
      r.cells.map(function (c) { return '<td>' + byName[c].big + '<br>' + c + '</td>'; }).join('') + '</tr></tbody>';
    prof.appendChild(t);
    var opts = el('div', 'sc-opts');
    var fb = el('p', 'sc-fb'); fb.hidden = true; fb.setAttribute('aria-live', 'polite');
    var answered = false;
    ALGS.forEach(function (a) {
      var b = el('button', 'sc-opt', a.name); b.type = 'button';
      b.addEventListener('click', function () {
        if (answered) return;
        answered = true; profDone++;
        var same = a.cells.join() === r.cells.join();
        if (same) profScore++;
        Array.prototype.forEach.call(opts.children, function (o, i) {
          o.disabled = true;
          if (ALGS[i].cells.join() === r.cells.join()) o.classList.add('right');
        });
        if (!same) b.classList.add('wrong');
        fb.hidden = false;
        fb.className = 'sc-fb ' + (same ? 'right' : 'wrong');
        var both = ALGS.filter(function (x) { return x.cells.join() === r.cells.join(); }).map(function (x) { return x.name; });
        fb.innerHTML = '<strong>' + (same ? 'Right.' : 'Not this time.') + '</strong> ' +
          (both.length > 1 ? both.join(' and ') + ' both have this profile. ' : 'This is ' + r.name.toLowerCase() + '. ') + r.why;
        next.hidden = false;
      });
      opts.appendChild(b);
    });
    prof.appendChild(opts);
    prof.appendChild(fb);
    var next = el('button', 'btn small sc-nav', profAt < profOrder.length - 1 ? 'Next profile' : 'Start again'); next.type = 'button'; next.hidden = true;
    next.addEventListener('click', function () {
      if (profAt < profOrder.length - 1) profAt++;
      else { profAt = 0; profScore = 0; profDone = 0; profOrder = shuffled(profOrder); }
      showProfile();
    });
    prof.appendChild(next);
  }
  showProfile();

  // ---------- Activity 3: what's the Big-O of this code? ----------
  // step: the line (0-based) whose runs are counted. count(n): how many times it runs.
  var CODE = [
    { title: 'Total of a list', ans: 'Linear', step: 4,
      code: ['function total(list)', '    sum = 0', '    n = list.length', '    for i = 0 to n - 1', '        sum = sum + list[i]', '    next i', '    return sum', 'endfunction'],
      count: function (n) { return n; },
      why: 'One loop that runs once for each item, so the highlighted line runs n times.' },
    { title: 'First item', ans: 'Constant', step: 1,
      code: ['function getFirst(list)', '    return list[0]', 'endfunction'],
      count: function () { return 1; },
      why: 'There is no loop. It goes straight to index 0, however long the list is.' },
    { title: 'Check for duplicates', ans: 'Polynomial', step: 5,
      code: ['function hasDuplicate(list)', '    n = list.length', '    found = false', '    for i = 0 to n - 1', '        for j = 0 to n - 1', '            if i != j AND list[i] == list[j] then', '                found = true', '            endif', '        next j', '    next i', '    return found', 'endfunction'],
      count: function (n) { return n * n; },
      why: 'Two nested loops that each run n times: n × n = n². This is O(n²), quadratic.' },
    { title: 'Count the halvings', ans: 'Logarithmic', step: 4,
      code: ['function halvings(n)', '    steps = 0', '    while n > 1', '        n = n DIV 2', '        steps = steps + 1', '    endwhile', '    return steps', 'endfunction'],
      count: function (n) { var s = 0; while (n > 1) { n = Math.floor(n / 2); s++; } return s; },
      why: 'n is halved each time round the loop, so doubling n only adds one more step: about log₂ n steps. Binary search works the same way.' },
    { title: 'Top ten scores', ans: 'Constant', step: 2, note: 'The list always has at least 10 items.',
      code: ['procedure showTopTen(scores)', '    for i = 0 to 9', '        print(scores[i])', '    next i', 'endprocedure'],
      count: function () { return 10; },
      why: 'It is a loop, but it always runs 10 times, whatever the length of the list. The time doesn\'t grow with n, so it is O(1).' },
    { title: 'Biggest, then count it', ans: 'Linear', step: [5, 10],
      code: ['function countBiggest(list)', '    n = list.length', '    biggest = list[0]', '    count = 0', '    for i = 0 to n - 1', '        if list[i] > biggest then biggest = list[i] endif', '    next i', '', '    // second loop, after the first one', '    for i = 0 to n - 1', '        if list[i] == biggest then count = count + 1 endif', '    next i', '    return count', 'endfunction'],
      count: function (n) { return 2 * n; },
      why: 'Two loops one after the other: n + n = 2n steps. Drop the constant 2, so it is O(n). Loops one after another add; only nested loops multiply.' },
    { title: 'Compare every pair once', ans: 'Polynomial', step: 4,
      code: ['procedure printPairs(list)', '    n = list.length', '    for i = 0 to n - 2', '        for j = i + 1 to n - 1', '            print(list[i] + " and " + list[j])', '        next j', '    next i', 'endprocedure'],
      count: function (n) { return n * (n - 1) / 2; },
      why: 'The inner loop gets shorter each time, so it runs n(n − 1) ÷ 2 times. That is ½n² − ½n: keep the biggest term and drop the ½, so it is still O(n²). Bubble sort is the same.' },
    { title: 'Doubling counter', ans: 'Logarithmic', step: 3,
      code: ['function doublings(n)', '    i = 1', '    while i < n', '        i = i * 2', '    endwhile', '    return i', 'endfunction'],
      count: function (n) { var i = 1, s = 0; while (i < n) { i *= 2; s++; } return s; },
      why: 'i doubles each time, so it reaches n after about log₂ n steps. Doubling n only adds one more step.' },
    { title: 'Count the calls', ans: 'Exponential', step: 4,
      code: ['function calls(n)', '    if n == 0 then', '        return 1', '    else', '        return calls(n - 1) + calls(n - 1)', '    endif', 'endfunction'],
      count: function (n) { return Math.pow(2, n) - 1; },
      why: 'Each call makes two more calls, each with n one smaller. So every extra 1 on n doubles the number of calls: O(2ⁿ).' },
    { title: 'A loop inside a halving loop', ans: 'Linearithmic', step: 5,
      code: ['procedure printLevels(list)', '    n = list.length', '    size = n', '    while size > 1', '        for i = 0 to n - 1', '            print(list[i])', '        next i', '        size = size DIV 2', '    endwhile', 'endprocedure'],
      count: function (n) { var s = 0, size = n; while (size > 1) { s += n; size = Math.floor(size / 2); } return s; },
      why: 'The while loop halves size, so it runs about log₂ n times. Each time, the for loop runs n times. n × log n = O(n log n), just like merge sort\'s log n levels of merging n items.' },
    { title: 'Every 3-digit code', ans: 'Polynomial', step: 5, big: 'O(n³)',
      code: ['procedure allCodes(digits)', '    n = digits.length', '    for a = 0 to n - 1', '        for b = 0 to n - 1', '            for c = 0 to n - 1', '                print(digits[a] + digits[b] + digits[c])', '            next c', '        next b', '    next a', 'endprocedure'],
      count: function (n) { return n * n * n; },
      why: 'Three nested loops, each running n times: n × n × n = n³. O(n³) is cubic, which is still polynomial.' },
    { title: 'Every on/off pattern', ans: 'Exponential', step: 3,
      code: ['procedure allPatterns(n)', '    // n switches, each on or off', '    for i = 0 to 2 ^ n - 1', '        print(i)', '    next i', 'endprocedure'],
      count: function (n) { return Math.pow(2, n); },
      why: 'The loop runs 2ⁿ times: each extra switch doubles the number of patterns. One loop, but its length is exponential.' }
  ];

  var codeQ = document.getElementById('codeQ');
  var codeAt = 0, codeRes = {};
  function codeShow() {
    var q = CODE[codeAt];
    codeQ.innerHTML = '';
    var top = el('div', 'sc-top');
    var dots = el('ol', 'sc-dots');
    CODE.forEach(function (_, i) {
      var li = el('li'), b = el('button', 'sc-dot' + (i === codeAt ? ' on' : '') + (codeRes[i] === true ? ' right' : codeRes[i] === false ? ' wrong' : ''), String(i + 1));
      b.type = 'button'; b.setAttribute('aria-label', 'Code ' + (i + 1));
      b.addEventListener('click', function () { codeAt = i; codeShow(); });
      li.appendChild(b); dots.appendChild(li);
    });
    top.appendChild(dots);
    var score = 0, done = 0; for (var k in codeRes) { done++; if (codeRes[k]) score++; }
    top.appendChild(el('p', 'sc-score', done ? score + ' right out of ' + done + ' tried' : '12 pieces of code'));
    codeQ.appendChild(top);

    var card = el('div', 'sc-card');
    card.appendChild(el('p', 'sc-n', 'Code ' + (codeAt + 1) + ': ' + q.title));
    if (q.note) card.appendChild(el('p', 'cq-note', q.note));
    var ol = el('ol', 'code cq-code');
    q.code.forEach(function (line, i) {
      var on = Array.isArray(q.step) ? q.step.indexOf(i) >= 0 : i === q.step;
      var li = el('li', on ? 'active' : '');
      li.textContent = line;
      ol.appendChild(li);
    });
    card.appendChild(ol);
    card.appendChild(el('p', 'sc-step', 'What is its time complexity?'));
    var opts = el('div', 'sc-opts');
    var fb = el('div', 'sc-fb'); fb.hidden = true; fb.setAttribute('aria-live', 'polite');
    var answered = false;
    CX.forEach(function (c) {
      var b = el('button', 'sc-opt', c.big + '<br><small>' + c.name + '</small>'); b.type = 'button';
      b.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        var ok = c.name === q.ans;
        if (codeRes[codeAt] == null) codeRes[codeAt] = ok;
        Array.prototype.forEach.call(opts.children, function (o, i) {
          o.disabled = true;
          if (CX[i].name === q.ans) o.classList.add('right');
        });
        if (!ok) b.classList.add('wrong');
        fb.hidden = false;
        fb.className = 'sc-fb ' + (ok ? 'right' : 'wrong');
        var big = q.big || byName[q.ans].big;
        fb.innerHTML = '<p><strong>' + (ok ? 'Right: ' : 'It is ') + big + ', ' + q.ans.toLowerCase() + '.</strong> ' + q.why + '</p>' + countTable(q);
        var dot = dots.children[codeAt].firstChild;
        dot.classList.add(codeRes[codeAt] ? 'right' : 'wrong');
        top.lastChild.textContent = (function () { var s = 0, d = 0; for (var k in codeRes) { d++; if (codeRes[k]) s++; } return s + ' right out of ' + d + ' tried'; })();
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    card.appendChild(fb);
    var nav = el('div', 'ws-buttons sc-nav');
    var prev = el('button', 'btn small', 'Previous'); prev.type = 'button'; prev.disabled = codeAt === 0;
    var next = el('button', 'btn small', 'Next code'); next.type = 'button'; next.disabled = codeAt === CODE.length - 1;
    prev.addEventListener('click', function () { codeAt--; codeShow(); });
    next.addEventListener('click', function () { codeAt++; codeShow(); });
    nav.appendChild(prev); nav.appendChild(next);
    card.appendChild(nav);
    codeQ.appendChild(card);
  }
  function countTable(q) {
    var exp = q.ans === 'Exponential';
    var ns = exp ? [3, 4, 5, 6, 7] : [4, 8, 16, 32];
    var rows = ns.map(function (n, i) {
      var v = q.count(n), prev = i ? q.count(ns[i - 1]) : null;
      var ch = '';
      if (prev != null) {
        if (v === prev) ch = 'no change';
        else if (q.ans === 'Logarithmic') ch = '+' + (v - prev);
        else { var r = v / prev; ch = '× ' + (Math.abs(r - Math.round(r)) < 0.05 ? Math.round(r) : r.toFixed(1)).toLocaleString('en-GB'); }
      }
      return '<tr><td>' + n + '</td><td>' + fmt(v) + '</td><td>' + (ch || '–') + '</td></tr>';
    }).join('');
    return '<p class="cq-count-h">Step counter: how many times the highlighted line runs</p>' +
      '<table class="trace cq-count"><thead><tr><th scope="col">n</th><th scope="col">Runs</th><th scope="col">' + (exp ? 'Change when n goes up by 1' : 'Change when n doubles') + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  codeShow();
  window.BigO = { CX: CX, SHAPES: SHAPES, fmt: fmt };
})();
