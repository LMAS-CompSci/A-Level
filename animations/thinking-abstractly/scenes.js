/* Thinking abstractly: the three scenes used by the abstraction slider and the
   reality-vs-model activity. Plain SVG, no libraries.
   The underground map is our OWN simplified sketch: invented line names and
   colours, a handful of real central London stations at rough positions. It is
   not a copy of any official map. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) { if (attrs.hasOwnProperty(k)) { e.setAttribute(k, attrs[k]); } }
    if (parent) { parent.appendChild(e); }
    return e;
  }
  function txt(s, attrs, parent) { var t = el("text", attrs, parent); t.textContent = s; return t; }

  /* ---------------- Underground ---------------- */
  // geo: rough km east / km south of Paddington. sch: schematic grid square.
  // lab: label offset [dx, dy, anchor]
  var ST = {
    P:   { name: "Paddington",        geo: [0, 1],      sch: [0, 2], lab: [-10, -10, "end"] },
    NHG: { name: "Notting Hill Gate", geo: [-1.2, 2.2], sch: [0, 4], lab: [0, 24, "middle"] },
    BS:  { name: "Baker Street",      geo: [1.6, 0.4],  sch: [2, 2], lab: [0, -14, "middle"] },
    KX:  { name: "King's Cross",      geo: [4.2, -0.4], sch: [6, 1], lab: [0, -14, "middle"] },
    OC:  { name: "Oxford Circus",     geo: [2.6, 1.8],  sch: [3, 4], lab: [10, -9, "start"] },
    GP:  { name: "Green Park",        geo: [2.6, 3.0],  sch: [3, 5], lab: [-11, 5, "end"] },
    V:   { name: "Victoria",          geo: [2.4, 4.2],  sch: [2, 7], lab: [-11, 5, "end"] },
    W:   { name: "Westminster",       geo: [3.8, 3.8],  sch: [4, 7], lab: [0, 22, "middle"] },
    E:   { name: "Embankment",        geo: [4.0, 2.9],  sch: [5, 6], lab: [-10, -10, "end"] },
    WL:  { name: "Waterloo",          geo: [4.6, 3.5],  sch: [6, 7], lab: [11, 14, "start"] },
    H:   { name: "Holborn",           geo: [4.4, 1.5],  sch: [5, 4], lab: [0, -13, "middle"] },
    B:   { name: "Bank",              geo: [6.0, 1.9],  sch: [7, 4], lab: [0, 22, "middle"] },
    LS:  { name: "Liverpool Street",  geo: [6.7, 1.2],  sch: [8, 3], lab: [11, -8, "start"] },
    TH:  { name: "Tower Hill",        geo: [7.0, 2.6],  sch: [9, 6], lab: [0, -14, "middle"] }
  };
  // Lines: invented names and colours. route: "d" diagonal first, "s" straight first
  var LINES = [
    { name: "Teal line",     col: "#35c2b0", stops: ["P", "BS", "KX", "LS", "TH", "E", "W", "V", "NHG", "P"], route: "dddsdsssd" },
    { name: "Coral line",    col: "#ef6f6c", stops: ["NHG", "OC", "H", "B", "LS"], route: "dddd" },
    { name: "Sky line",      col: "#8ecae6", stops: ["KX", "OC", "GP", "V"], route: "dds" },
    { name: "Lavender line", col: "#b9a7e8", stops: ["BS", "GP", "W", "WL"], route: "sdd" },
    { name: "Gold line",     col: "#e9c46a", stops: ["BS", "OC", "E", "WL"], route: "ddd" }
  ];
  var RIVER_GEO = [[-1.8, 5.6], [-0.2, 5.4], [1.2, 5.3], [2.8, 4.8], [3.9, 4.1], [4.3, 3.1], [5.0, 2.65], [6.2, 2.5], [7.3, 2.95], [8.6, 3.1]];
  var RIVER_SCH = [[-0.6, 8.3], [4.4, 8.3], [5.6, 6.6], [8.0, 6.6], [9.8, 7.1]];
  var VBW = 900, VBH = 620;
  function gx(p) { return [140 + (p[0] + 1.2) * 76, 60 + (p[1] + 0.7) * 88]; }
  function sx(p) { return [120 + p[0] * 78, 52 + (p[1] - 0.6) * 72]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  var N = 28;
  function samplePoly(pts, n) { // n+1 points evenly by length
    var L = [0], i, tot = 0;
    for (i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(tot); }
    var out = [], j = 1;
    for (i = 0; i <= n; i++) {
      var d = tot * i / n;
      while (j < pts.length - 1 && L[j] < d) { j++; }
      var seg = L[j] - L[j - 1] || 1, t = (d - L[j - 1]) / seg;
      out.push(mix(pts[j - 1], pts[j], Math.max(0, Math.min(1, t))));
    }
    return out;
  }
  function smooth(pts, n) { // Catmull-Rom through pts, sampled
    var dense = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var k = 0; k < 12; k++) {
        var t = k / 12, t2 = t * t, t3 = t2 * t;
        dense.push([0, 1].map(function (c) {
          return 0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3);
        }));
      }
    }
    dense.push(pts[pts.length - 1]);
    return samplePoly(dense, n);
  }
  // Each segment: geoCurvy, geoStraight, schematic samples (all in pixels)
  var SEGS = [];
  LINES.forEach(function (ln, li) {
    for (var i = 0; i < ln.stops.length - 1; i++) {
      var a = ST[ln.stops[i]], b = ST[ln.stops[i + 1]];
      var A = gx(a.geo), B = gx(b.geo);
      var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
      var bend = ((i + li) % 2 ? 1 : -1) * (0.16 + 0.06 * ((i * 7 + li * 3) % 3));
      var c1 = [A[0] + dx * 0.3 - dy * bend, A[1] + dy * 0.3 + dx * bend];
      var c2 = [A[0] + dx * 0.7 + dy * bend * 0.8, A[1] + dy * 0.7 - dx * bend * 0.8];
      var curvy = [];
      for (var k = 0; k <= N; k++) { // cubic bezier: gives an S-shaped wiggle
        var t = k / N, u = 1 - t;
        curvy.push([u * u * u * A[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * B[0],
                    u * u * u * A[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * B[1]]);
      }
      var straight = samplePoly([A, B], N);
      var sa = a.sch, sb = b.sch, ddx = sb[0] - sa[0], ddy = sb[1] - sa[1];
      var dg = Math.min(Math.abs(ddx), Math.abs(ddy)), bendPt;
      if ((ln.route || "")[i] === "s") {
        bendPt = Math.abs(ddx) > Math.abs(ddy) ? [sb[0] - Math.sign(ddx) * dg, sa[1]] : [sa[0], sb[1] - Math.sign(ddy) * dg];
      } else {
        bendPt = [sa[0] + Math.sign(ddx) * dg, sa[1] + Math.sign(ddy) * dg];
      }
      var sch = samplePoly([sx(sa), sx(bendPt), sx(sb)], N);
      SEGS.push({ col: ln.col, curvy: curvy, straight: straight, sch: sch });
    }
  });
  var RIVER = {
    geo: smooth(RIVER_GEO.map(gx), 60),
    schCurvy: (function () {
      var s = samplePoly(RIVER_SCH.map(sx), 60);
      return s.map(function (p, i) { return [p[0], p[1] + 14 * Math.sin(i / 60 * Math.PI * 7)]; });
    })(),
    sch: samplePoly(RIVER_SCH.map(sx), 60)
  };
  // seeded random for streets and buildings
  function rng(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  var SURF = (function () {
    var r = rng(11), streets = [], blocks = [], i;
    for (i = 0; i < 34; i++) {
      var x = -1.8 + r() * 10.4, y = -0.8 + r() * 6.6, ang = r() * Math.PI, l = 0.8 + r() * 2.2;
      streets.push([gx([x, y]), gx([x + Math.cos(ang) * l, y + Math.sin(ang) * l])]);
    }
    for (i = 0; i < 70; i++) { blocks.push([gx([-1.7 + r() * 10.2, -0.8 + r() * 6.4]), 6 + r() * 12, 5 + r() * 10]); }
    return { streets: streets, blocks: blocks };
  })();
  var PARKS = [
    { name: "Hyde Park", c: [0.7, 2.7], rx: 1.0, ry: 0.55 },
    { name: "Regent's Park", c: [2.3, -0.45], rx: 0.75, ry: 0.4 },
    { name: "St James's Park", c: [3.2, 3.45], rx: 0.45, ry: 0.18 }
  ];
  function path(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }

  // state: surface, curve, pos, riverStraight, scale (all 0..1)
  function drawTube(svg, s, opts) {
    opts = opts || {};
    while (svg.firstChild) { svg.removeChild(svg.firstChild); }
    svg.setAttribute("viewBox", "0 0 " + VBW + " " + VBH);
    el("rect", { x: 0, y: 0, width: VBW, height: VBH, "class": "tube-bg" }, svg);
    var g = el("g", { opacity: s.surface }, svg);
    if (s.surface > 0.01) {
      PARKS.forEach(function (p) {
        var c = gx(p.c);
        el("ellipse", { cx: c[0], cy: c[1], rx: p.rx * 76, ry: p.ry * 88, "class": "park" }, g);
        txt(p.name, { x: c[0], y: c[1] + 4, "class": "park-lab", "text-anchor": "middle" }, g);
      });
      SURF.streets.forEach(function (st) { el("line", { x1: st[0][0], y1: st[0][1], x2: st[1][0], y2: st[1][1], "class": "street" }, g); });
      SURF.blocks.forEach(function (b) { el("rect", { x: b[0][0], y: b[0][1], width: b[1], height: b[2], "class": "block" }, g); });
    }
    // river
    var rv = RIVER.geo.map(function (p, i) { var a = mix(p, RIVER.schCurvy[i], s.pos); return mix(a, RIVER.sch[i], s.riverStraight); });
    el("path", { d: path(rv), "class": "river" }, svg);
    if (opts.riverLabel !== false) {
      var rl = rv[44];
      txt("River Thames", { x: rl[0] + 8, y: rl[1] + 30, "class": "river-lab" }, svg);
    }
    // lines
    SEGS.forEach(function (sg) {
      var pts = sg.curvy.map(function (p, i) { var a = mix(p, sg.straight[i], 1 - s.curve); return mix(a, sg.sch[i], s.pos); });
      el("path", { d: path(pts), stroke: sg.col, "class": "tline" }, svg);
    });
    // stations
    var inter = {};
    LINES.forEach(function (ln) { ln.stops.forEach(function (k) { inter[k] = (inter[k] || 0) + 1; }); });
    inter.P = inter.P - 1; // loop start/end counted twice
    Object.keys(ST).forEach(function (k) {
      var st = ST[k], p = mix(gx(st.geo), sx(st.sch), s.pos);
      var big = inter[k] > 1;
      var c = el("circle", { cx: p[0], cy: p[1], r: big ? 8 : 6, "class": "stn" + (big ? " ix" : "") + (opts.hl && opts.hl.indexOf(k) >= 0 ? " hl" : ""), "data-st": k }, svg);
      var t = el("title", {}, c); t.textContent = st.name;
      txt(st.name, { x: p[0] + st.lab[0], y: p[1] + st.lab[1], "text-anchor": st.lab[2], "class": "stn-lab" }, svg);
    });
    // scale bar + compass
    var sc = el("g", { opacity: s.scale }, svg);
    el("line", { x1: 40, y1: 590, x2: 120, y2: 590, "class": "scale" }, sc);
    el("line", { x1: 40, y1: 584, x2: 40, y2: 596, "class": "scale" }, sc);
    el("line", { x1: 120, y1: 584, x2: 120, y2: 596, "class": "scale" }, sc);
    txt("1 km", { x: 80, y: 580, "text-anchor": "middle", "class": "scale-lab" }, sc);
    el("path", { d: "M860 40 L850 70 L860 64 L870 70 Z", "class": "compass" }, sc);
    txt("N", { x: 860, y: 32, "text-anchor": "middle", "class": "scale-lab" }, sc);
    if (opts.key !== false) {
      var kg = el("g", { "class": "tkey" }, svg), ky = 22;
      LINES.forEach(function (ln, i) {
        var x = 30 + i * 132;
        el("line", { x1: x, y1: ky, x2: x + 26, y2: ky, stroke: ln.col, "class": "tline key" }, kg);
        txt(ln.name, { x: x + 32, y: ky + 4, "class": "key-lab" }, kg);
      });
    }
  }
  var TUBE_LEVELS = [
    { surface: 1, curve: 1, pos: 0, riverStraight: 0, scale: 1 },
    { surface: 0, curve: 1, pos: 0, riverStraight: 0, scale: 1 },
    { surface: 0, curve: 0, pos: 0, riverStraight: 0, scale: 1 },
    { surface: 0, curve: 0, pos: 1, riverStraight: 0, scale: 0 },
    { surface: 0, curve: 0, pos: 1, riverStraight: 1, scale: 0 }
  ];
  function geoDist(a, b) { return Math.hypot(ST[a].geo[0] - ST[b].geo[0], ST[a].geo[1] - ST[b].geo[1]); }
  function schDist(a, b) { return Math.hypot(ST[a].sch[0] - ST[b].sch[0], ST[a].sch[1] - ST[b].sch[1]); }

  /* ---------------- Driving simulator ---------------- */
  // Layers carry data-gone (hidden from that level on) or data-from (shown from that level on)
  function drawDriving(svg) {
    while (svg.firstChild) { svg.removeChild(svg.firstChild); }
    svg.setAttribute("viewBox", "0 0 900 620");
    function layer(attr) { return el("g", attr, svg); }
    // sky
    el("rect", { x: 0, y: 0, width: 900, height: 330, "class": "sky" }, svg);
    var sky = layer({ "data-gone": 3 });
    [[120, 60], [330, 90], [610, 50], [760, 100]].forEach(function (c) {
      el("ellipse", { cx: c[0], cy: c[1], rx: 60, ry: 18, "class": "cloud" }, sky);
      el("ellipse", { cx: c[0] + 30, cy: c[1] - 10, rx: 36, ry: 16, "class": "cloud" }, sky);
    });
    for (var i = 0; i < 46; i++) { var rx = (i * 97) % 900, ry = (i * 53) % 300 + 10; el("line", { x1: rx, y1: ry, x2: rx - 8, y2: ry + 22, "class": "rain" }, sky); }
    var wTag = layer({ "data-from": 3 });
    el("rect", { x: 650, y: 18, width: 232, height: 34, rx: 4, "class": "tag-box" }, wTag);
    txt("weather = \"rain\"", { x: 766, y: 41, "text-anchor": "middle", "class": "tag-code" }, wTag);
    // buildings: detailed then plain
    var bDet = layer({ "data-gone": 1 }), bPlain = layer({ "data-from": 1 });
    [[20, 150, 120, 180], [150, 110, 110, 220], [640, 130, 120, 200], [770, 90, 120, 240]].forEach(function (b, n) {
      el("rect", { x: b[0], y: b[1], width: b[2], height: b[3], "class": "bld" }, bDet);
      el("rect", { x: b[0], y: b[1], width: b[2], height: b[3], "class": "bld plain" }, bPlain);
      for (var wy = b[1] + 14; wy < b[1] + b[3] - 90; wy += 30) {
        for (var wx = b[0] + 12; wx < b[0] + b[2] - 20; wx += 28) { el("rect", { x: wx, y: wy, width: 14, height: 16, "class": "win" }, bDet); }
      }
      el("rect", { x: b[0] + 10, y: b[1] + b[3] - 78, width: b[2] - 20, height: 22, "class": "shop" }, bDet);
      txt(["CAFE", "SHOES", "BANK", "PIZZA"][n], { x: b[0] + b[2] / 2, y: b[1] + b[3] - 62, "text-anchor": "middle", "class": "shop-lab" }, bDet);
    });
    // road
    el("path", { d: "M0 620 L360 330 L540 330 L900 620 Z", "class": "road" }, svg);
    el("rect", { x: 0, y: 330, width: 360, height: 12, "class": "pave" }, svg);
    el("rect", { x: 540, y: 330, width: 360, height: 12, "class": "pave" }, svg);
    for (var d = 0; d < 6; d++) { var t = d / 6, y1 = 340 + t * t * 280, y2 = 340 + (t + 0.07) * (t + 0.07) * 280; el("line", { x1: 450, y1: y1, x2: 450, y2: y2, "class": "lane" }, svg); }
    // zebra crossing
    for (var z = 0; z < 8; z++) { el("rect", { x: 330 + z * 30, y: 372, width: 16, height: 12, "class": "zebra" }, svg); }
    // crowd (removed)
    var crowd = layer({ "data-gone": 1 });
    [40, 70, 95, 130, 170, 200, 240, 290, 600, 630, 690, 730, 760, 810, 850].forEach(function (x, n) {
      el("circle", { cx: x, cy: 300 - (n % 3) * 4, r: 7, "class": "person bg" }, crowd);
      el("rect", { x: x - 6, y: 306 - (n % 3) * 4, width: 12, height: 26, rx: 3, "class": "person bg" }, crowd);
    });
    // birds, dog (removed)
    [[300, 70], [330, 60], [520, 90]].forEach(function (b) { el("path", { d: "M" + b[0] + " " + b[1] + " q8 -8 16 0 q8 -8 16 0", "class": "bird" }, crowd); });
    el("rect", { x: 560, y: 322, width: 28, height: 12, rx: 5, "class": "dog" }, crowd);
    el("circle", { cx: 592, cy: 320, r: 6, "class": "dog" }, crowd);
    // kept: pedestrian on crossing, traffic light, speed sign, car ahead
    var keep = layer({ "class": "kept" });
    el("circle", { cx: 400, cy: 350, r: 8, "class": "person" }, keep);
    el("rect", { x: 393, y: 357, width: 14, height: 26, rx: 3, "class": "person" }, keep);
    el("rect", { x: 300, y: 230, width: 8, height: 110, "class": "pole" }, keep);
    el("rect", { x: 288, y: 190, width: 32, height: 70, rx: 4, "class": "tl-box" }, keep);
    el("circle", { cx: 304, cy: 205, r: 8, "class": "tl red" }, keep);
    el("circle", { cx: 304, cy: 225, r: 8, "class": "tl off" }, keep);
    el("circle", { cx: 304, cy: 245, r: 8, "class": "tl off" }, keep);
    el("rect", { x: 596, y: 250, width: 6, height: 90, "class": "pole" }, keep);
    el("circle", { cx: 599, cy: 240, r: 22, "class": "sign" }, keep);
    txt("30", { x: 599, y: 248, "text-anchor": "middle", "class": "sign-lab" }, keep);
    el("rect", { x: 470, y: 380, width: 80, height: 44, rx: 8, "class": "car" }, keep);
    el("rect", { x: 480, y: 366, width: 60, height: 22, rx: 6, "class": "car" }, keep);
    // puddles (removed with weather)
    var pud = layer({ "data-gone": 3 });
    el("ellipse", { cx: 280, cy: 520, rx: 60, ry: 12, "class": "puddle" }, pud);
    el("ellipse", { cx: 640, cy: 470, rx: 40, ry: 9, "class": "puddle" }, pud);
    // physics tag
    var phys = layer({ "data-from": 3 });
    el("rect", { x: 18, y: 18, width: 300, height: 34, rx: 4, "class": "tag-box" }, phys);
    txt("speed = speed - braking", { x: 168, y: 41, "text-anchor": "middle", "class": "tag-code" }, phys);
    // dashboard
    el("rect", { x: 0, y: 520, width: 900, height: 100, "class": "dash" }, svg);
    var dDet = layer({ "data-gone": 2 }), dPlain = layer({ "data-from": 2 });
    [[150, "rpm"], [250, "km/h"], [350, "temp"], [450, "oil"], [550, "fuel"], [650, "volts"]].forEach(function (g2) {
      el("circle", { cx: g2[0], cy: 562, r: 26, "class": "dial" }, dDet);
      el("line", { x1: g2[0], y1: 562, x2: g2[0] + 15, y2: 550, "class": "needle" }, dDet);
      txt(g2[1], { x: g2[0], y: 607, "text-anchor": "middle", "class": "dial-lab" }, dDet);
    });
    el("rect", { x: 730, y: 540, width: 140, height: 56, rx: 4, "class": "radio" }, dDet);
    txt("RADIO  A/C", { x: 800, y: 573, "text-anchor": "middle", "class": "dial-lab" }, dDet);
    el("circle", { cx: 300, cy: 562, r: 28, "class": "dial" }, dPlain);
    el("line", { x1: 300, y1: 562, x2: 316, y2: 548, "class": "needle" }, dPlain);
    txt("speed", { x: 300, y: 607, "text-anchor": "middle", "class": "dial-lab" }, dPlain);
    el("rect", { x: 520, y: 552, width: 120, height: 34, rx: 4, "class": "radio" }, dPlain);
    txt("fuel: 60%", { x: 580, y: 574, "text-anchor": "middle", "class": "dial-lab" }, dPlain);
  }

  /* ---------------- Flight simulator ---------------- */
  function drawFlight(svg) {
    while (svg.firstChild) { svg.removeChild(svg.firstChild); }
    svg.setAttribute("viewBox", "0 0 900 620");
    function layer(attr) { return el("g", attr, svg); }
    el("rect", { x: 0, y: 0, width: 900, height: 260, "class": "sky" }, svg);
    var clouds = layer({ "data-gone": 3 });
    [[90, 70], [250, 120], [430, 60], [620, 110], [800, 70]].forEach(function (c) {
      el("ellipse", { cx: c[0], cy: c[1], rx: 64, ry: 20, "class": "cloud" }, clouds);
      el("ellipse", { cx: c[0] - 26, cy: c[1] - 10, rx: 34, ry: 16, "class": "cloud" }, clouds);
    });
    var wTag = layer({ "data-from": 3 });
    el("rect", { x: 430, y: 18, width: 452, height: 34, rx: 4, "class": "tag-box" }, wTag);
    txt("wind = 270°, 15 knots; cloud base = 800 m", { x: 656, y: 41, "text-anchor": "middle", "class": "tag-code small" }, wTag);
    var birds = layer({ "data-gone": 1 });
    [[340, 170], [362, 160], [380, 176], [520, 190]].forEach(function (b) { el("path", { d: "M" + b[0] + " " + b[1] + " q7 -7 14 0 q7 -7 14 0", "class": "bird" }, birds); });
    // other aircraft (kept, but simplified to a symbol)
    var acDet = layer({ "data-gone": 2 }), acSym = layer({ "data-from": 2 });
    el("path", { d: "M690 160 l60 0 l-6 6 l-48 0 z M714 160 l10 -14 l6 0 l-4 14 z M712 166 l12 10 l6 0 l-6 -10 z", "class": "plane" }, acDet);
    el("path", { d: "M720 150 l10 10 l-10 10 l-10 -10 z", "class": "ac-sym" }, acSym);
    txt("aircraft 3 km", { x: 720, y: 188, "text-anchor": "middle", "class": "dial-lab" }, acSym);
    // ground
    el("rect", { x: 0, y: 260, width: 900, height: 200, "class": "ground" }, svg);
    var gDet = layer({ "data-gone": 1 }), gPlain = layer({ "data-from": 1 });
    for (var f = 0; f < 9; f++) { el("rect", { x: f * 100, y: 262 + (f % 3) * 20, width: 96, height: 60, "class": "field f" + (f % 3) }, gDet); }
    for (var h = 0; h < 26; h++) {
      var hx = (h * 67) % 880 + 8, hy = 300 + (h * 29) % 130;
      if (hx > 360 && hx < 560) { continue; }
      el("rect", { x: hx, y: hy, width: 12, height: 9, "class": "house" }, gDet);
      el("path", { d: "M" + (hx - 2) + " " + hy + " l8 -6 l8 6 z", "class": "roof" }, gDet);
    }
    for (var c = 0; c < 10; c++) { el("rect", { x: 40 + c * 34, y: 438, width: 10, height: 5, "class": "gcar" }, gDet); }
    el("rect", { x: 0, y: 262, width: 360, height: 196, "class": "field f0 plain" }, gPlain);
    el("rect", { x: 560, y: 262, width: 340, height: 196, "class": "field f1 plain" }, gPlain);
    el("rect", { x: 60, y: 330, width: 140, height: 60, "class": "town" }, gPlain);
    txt("town", { x: 130, y: 365, "text-anchor": "middle", "class": "dial-lab" }, gPlain);
    // runway (kept)
    var keep = layer({ "class": "kept" });
    el("path", { d: "M430 262 L470 262 L560 458 L340 458 Z", "class": "runway" }, keep);
    for (var r = 0; r < 4; r++) { var y = 272 + r * 38; el("rect", { x: 447, y: y, width: 6, height: 18 + r * 3, "class": "rw-mark" }, keep); }
    txt("27", { x: 450, y: 448, "text-anchor": "middle", "class": "rw-num" }, keep);
    // cockpit panel
    el("rect", { x: 0, y: 460, width: 900, height: 160, "class": "dash" }, svg);
    var inst = layer({ "class": "kept" });
    ["speed", "attitude", "altitude", "turn", "heading", "climb"].forEach(function (n, k) {
      var cx = 120 + k * 120;
      el("circle", { cx: cx, cy: 525, r: 40, "class": "dial" }, inst);
      el("line", { x1: cx, y1: 525, x2: cx + 24 * Math.cos(k), y2: 525 - 24 * Math.sin(k + 1), "class": "needle" }, inst);
      txt(n, { x: cx, y: 588, "text-anchor": "middle", "class": "dial-lab" }, inst);
    });
    for (var sw = 0; sw < 18; sw++) { el("rect", { x: 60 + sw * 44, y: 598, width: 22, height: 12, rx: 2, "class": "switch" }, inst); }
    // passengers strip (removed)
    var pax = layer({ "data-gone": 2 });
    el("rect", { x: 18, y: 18, width: 300, height: 66, rx: 4, "class": "cabin" }, pax);
    txt("Cabin: 180 passengers, crew, food trolley", { x: 168, y: 36, "text-anchor": "middle", "class": "dial-lab" }, pax);
    for (var s2 = 0; s2 < 12; s2++) { el("circle", { cx: 40 + s2 * 23, cy: 62, r: 8, "class": "person bg" }, pax); }
  }
  function setLevel(svg, lv) {
    Array.prototype.forEach.call(svg.querySelectorAll("[data-gone]"), function (g) { g.classList.toggle("off", lv >= +g.getAttribute("data-gone")); });
    Array.prototype.forEach.call(svg.querySelectorAll("[data-from]"), function (g) { g.classList.toggle("off", lv < +g.getAttribute("data-from")); });
    svg.classList.toggle("model", lv >= 4);
  }

  window.AbsScenes = {
    drawTube: drawTube, TUBE_LEVELS: TUBE_LEVELS, ST: ST, LINES: LINES,
    geoDist: geoDist, schDist: schDist,
    drawDriving: drawDriving, drawFlight: drawFlight, setLevel: setLevel
  };
})();
