/* Thinking abstractly (2.1.1): activities */
(function () {
  "use strict";
  var S = window.AbsScenes;
  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function norm(t) { return String(t).trim().toLowerCase().replace(/[’']/g, "").replace(/\s+/g, " "); }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ================= 1. Reality to model ================= */
  var SCENES = {
    tube: {
      note: true,
      levels: [
        { title: "Reality (a rough sketch)", text: "Streets, buildings and parks; every station in its true position; the real bends in the track; the true shape of the river; a scale and a compass.", changes: [] },
        { title: "Remove what is above ground", text: "A passenger underground can't use the streets, so they go.",
          changes: [["R", "Streets and buildings", "they don't change which train to catch"], ["R", "Parks", "same reason: they are above ground"]],
          ask: { q: "Which of these is removed first?", opts: [["Streets, buildings and parks", 1, "Right: a passenger planning a journey underground doesn't need them."], ["Station names", 0, "No: passengers need the names to know where to get on and off."], ["Where the lines meet", 0, "No: passengers need the interchanges to change trains."]] } },
        { title: "Simplify the track", text: "Each line becomes straight sections between stations.",
          changes: [["S", "The bends in the track", "drawn as straight lines: a bend doesn't change which station comes next"]],
          ask: { q: "What happens next?", opts: [["The track is drawn as straight lines", 1, "Right: the bends don't matter to a passenger."], ["The river is removed", 0, "Not yet, and not completely: watch what happens to it at the last step."], ["The line colours are removed", 0, "No: passengers need the colours to tell the lines apart."]] } },
        { title: "Remove true distances and positions", text: "Stations are spaced out evenly and every line runs across, up and down or at 45°. The scale and the compass go too, because they are no longer true.",
          changes: [["R", "True distances between stations", "a passenger needs the order of the stations, not how far apart they are"], ["R", "True positions", "spacing the stations out makes the crowded centre easy to read"], ["R", "Scale and compass", "the map is no longer drawn to scale"]],
          ask: { q: "Which detail goes next?", opts: [["The true distances between stations", 1, "Right: a passenger counts stops, not kilometres."], ["The order of the stations on each line", 0, "No: passengers need the order to know where to get off."], ["Which lines stop at each station", 0, "No: that is exactly what a passenger plans with."]] } },
        { title: "The model: simplify the river", text: "What is left is all a passenger needs: station names, the order of the stations, the lines and their colours, and where the lines connect.",
          changes: [["S", "The river", "kept as straight sections, as a landmark: it tells you if you are north or south of it"], ["K", "Names, order, lines, interchanges", "everything needed to plan a journey"]],
          ask: { q: "The river isn't needed to plan a journey. What should happen to it?", opts: [["Simplify it: keep it as a rough landmark", 1, "That's what the map designers chose. Removing it completely would also be a fair abstraction: it's a design decision."], ["Remove it completely", 1, "A fair abstraction too. The map designers chose to keep a simplified river because it helps people see roughly where they are."], ["Keep its exact shape", 0, "No: its exact shape is unnecessary detail for a passenger."]] } }
      ]
    },
    driving: {
      levels: [
        { title: "Reality", text: "A real street in the rain: shops, crowds, birds, a dog, puddles, a dashboard full of dials, a radio and air conditioning.", changes: [] },
        { title: "Remove the background", text: "The buildings become plain blocks.",
          changes: [["R", "Crowds, birds and the dog", "they don't affect how the learner drives"], ["R", "Shop signs and windows", "less to draw, so less memory and processing"], ["K", "The pedestrian on the crossing", "a hazard the learner must react to"]],
          ask: { q: "Which of these is removed first?", opts: [["The crowds in the background", 1, "Right: background details such as crowds are the first to go."], ["The pedestrian on the zebra crossing", 0, "No: a learner must react to people crossing the road."], ["The traffic lights", 0, "No: learners must obey them, so they are needed."]] } },
        { title: "Simplify the dashboard and controls", text: "Six dials become a speedometer and a fuel gauge.",
          changes: [["S", "The dashboard", "only what a learner watches while driving"], ["R", "Radio and air conditioning", "not part of learning to drive"], ["S", "The controls", "e.g. pedals and a wheel, not every switch in a real car"]],
          ask: { q: "Which part of the dashboard should stay?", opts: [["The speedometer", 1, "Right: a learner must keep to the speed limit."], ["The radio", 0, "No: the radio has nothing to do with the driving test."], ["The oil pressure dial", 0, "No: a learner doesn't need it to practise driving."]] } },
        { title: "Simplify the weather and physics", text: "Rain becomes one setting. Grip and braking become simple rules.",
          changes: [["S", "Weather", "one setting that changes grip and visibility"], ["R", "Each raindrop and puddle", "only the effect of the rain matters"], ["S", "Physics", "e.g. speed = speed - braking, not a model of every tyre"]],
          ask: { q: "How should the rain be modelled?", opts: [["As one setting that changes grip and visibility", 1, "Right: the weather is simplified, not removed."], ["Every raindrop worked out separately", 0, "No: far too much processing, and it doesn't help a learner."], ["Not at all", 0, "No: learners need practice in bad weather. The weather is simplified, not removed."]] } },
        { title: "The model", text: "What is left is what a learner driver must react to: the road layout and lanes, the crossing and its pedestrian, the traffic lights, the speed limit and the car in front.",
          changes: [["K", "Road layout, lights, signs, hazards", "the skills being practised for the test"]],
          ask: { q: "Everything that is left has one thing in common. What?", opts: [["A learner driver needs it to practise for the test", 1, "Right: the purpose decides what stays."], ["It looks realistic", 0, "No: the plain buildings don't look realistic, and that's fine."], ["It is easy to draw", 0, "No: the purpose decides what stays, not how easy it is to draw."]] } }
      ]
    },
    flight: {
      levels: [
        { title: "Reality", text: "Clouds, birds, another aircraft, fields full of houses and cars, the runway, a cabin full of passengers and a cockpit full of instruments.", changes: [] },
        { title: "Simplify the scenery", text: "Fields become plain areas and the town becomes one block.",
          changes: [["R", "Houses, cars and birds", "the pilot only needs the runway and landmarks"], ["S", "Fields and towns", "simple shapes still show where the pilot is"]],
          ask: { q: "What can go first?", opts: [["The houses and cars on the ground", 1, "Right: they don't help the pilot land."], ["The runway markings", 0, "No: pilots line up and judge height using them."], ["The altitude dial", 0, "No: pilots must read it to land safely."]] } },
        { title: "Remove the passengers; simplify other aircraft", text: "The cabin goes. The other aircraft becomes a symbol with its distance, as on a traffic display.",
          changes: [["R", "Passengers, crew and food trolley", "they don't change how the pilot flies (their weight can be one number)"], ["S", "Other aircraft", "the pilot needs to know where it is, not what it looks like"]],
          ask: { q: "Which of these is removed?", opts: [["The passengers in the cabin", 1, "Right: they don't affect how the pilot lands."], ["The other aircraft nearby", 0, "Not removed: the pilot must avoid it. It is simplified to a symbol."], ["The engines", 0, "No: an engine failure is one of the emergencies pilots train for."]] } },
        { title: "Simplify the weather", text: "Clouds become a cloud base height. Wind becomes a direction and a speed.",
          changes: [["S", "Clouds", "only the height where the pilot can see the ground matters"], ["S", "Wind", "two numbers: direction and speed"]],
          ask: { q: "How should the wind be modelled?", opts: [["As a direction and a speed", 1, "Right: that is all the program needs to push the aircraft off course."], ["Removed: the simulator is for bad weather, but wind is too hard", 0, "No: landing in bad weather is the purpose of this simulator, so the wind must stay."], ["Every gust of air worked out separately", 0, "No: far too much processing for no extra training value."]] } },
        { title: "The model", text: "The cockpit is kept exactly as it is: every instrument, switch and control. So is the runway.",
          changes: [["K", "Cockpit instruments and controls", "the skills must transfer to the real aircraft"], ["K", "The runway", "the pilot is learning to land on it"]],
          ask: { q: "Should the cockpit instruments be simplified too, as the car's dashboard was?", opts: [["No: pilots must learn the real layout, so keep it exactly", 1, "Right: abstraction doesn't mean simplifying everything. The purpose decides."], ["Yes: fewer dials are easier to learn", 0, "No: a pilot trained on a simpler panel could misread the real one."], ["Remove them: the autopilot flies", 0, "No: the pilot is training to fly the aircraft."]] } }
      ]
    }
  };
  var KIND = { R: "Removed", S: "Simplified", K: "Kept" };
  var scene = "tube", level = 0, tubeState = null, tweenId = null, svg = $("scene");
  var pending = null; // level waiting for a prediction answer

  function drawScene() {
    if (scene === "tube") { tubeState = copy(S.TUBE_LEVELS[level]); S.drawTube(svg, tubeState); }
    else if (scene === "driving") { S.drawDriving(svg); S.setLevel(svg, level); }
    else { S.drawFlight(svg); S.setLevel(svg, level); }
    svg.classList.toggle("tube", scene === "tube");
    $("scene-note").hidden = scene !== "tube";
  }
  function copy(o) { var r = {}; for (var k in o) { r[k] = o[k]; } return r; }
  function tweenTube(to) {
    if (tweenId) { cancelAnimationFrame(tweenId); }
    var from = copy(tubeState), t0 = null, dur = reduce ? 1 : 1100;
    function frame(ts) {
      if (!t0) { t0 = ts; }
      var t = Math.min(1, (ts - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      for (var k in to) { tubeState[k] = from[k] + (to[k] - from[k]) * e; }
      S.drawTube(svg, tubeState);
      if (t < 1) { tweenId = requestAnimationFrame(frame); } else { tweenId = null; }
    }
    tweenId = requestAnimationFrame(frame);
  }
  function showInfo() {
    var L = SCENES[scene].levels[level];
    $("lvl-count").textContent = "Step " + level + " of 4";
    $("lvl-title").textContent = L.title;
    $("lvl-text").textContent = L.text;
    var ul = $("lvl-changes"); ul.innerHTML = "";
    L.changes.forEach(function (c) {
      var li = h("li", "chg " + c[0]);
      li.appendChild(h("span", "chg-tag", KIND[c[0]]));
      var b = h("strong", null, c[1]); li.appendChild(b);
      li.appendChild(document.createTextNode(": " + c[2]));
      ul.appendChild(li);
    });
    $("lvl").value = level;
    $("lvl").setAttribute("aria-valuetext", "Step " + level + ": " + L.title);
    $("lvl-back").disabled = level === 0;
    $("lvl-next").disabled = level === 4 && !pending;
    $("lvl-next").textContent = pending != null ? "Show the step ▶" : (level === 4 ? "Model reached" : "Next step ▶");
  }
  function goTo(lv, animate) {
    lv = Math.max(0, Math.min(4, lv));
    level = lv; pending = null; $("predict").hidden = true;
    if (scene === "tube") {
      if (animate) { tweenTube(S.TUBE_LEVELS[lv]); } else { drawScene(); }
    } else { S.setLevel(svg, lv); }
    showInfo();
  }
  function askNext() {
    var next = level + 1, A = SCENES[scene].levels[next].ask;
    pending = next;
    $("predict").hidden = false;
    $("predict-q").textContent = "Predict step " + next + ": " + A.q;
    $("predict-fb").textContent = ""; $("predict-fb").className = "predict-fb";
    var box = $("predict-opts"); box.innerHTML = "";
    var order = A.opts.map(function (o, i) { return i; });
    order.sort(function (a, b) { return ((a * 7 + next * 3) % 5) - ((b * 7 + next * 3) % 5); });
    order.forEach(function (i) {
      var o = A.opts[i], b = h("button", "btn small opt", o[0]); b.type = "button";
      b.addEventListener("click", function () {
        each(box.querySelectorAll(".opt"), function (x) { x.classList.remove("right", "wrong"); });
        b.classList.add(o[1] ? "right" : "wrong");
        $("predict-fb").textContent = o[2];
        $("predict-fb").className = "predict-fb " + (o[1] ? "right" : "wrong");
      });
      box.appendChild(b);
    });
    showInfo();
    box.querySelector(".opt").focus();
  }
  $("lvl-next").addEventListener("click", function () {
    if (pending != null) { goTo(pending, true); return; }
    if (level >= 4) { return; }
    if ($("predict-on").checked) { askNext(); } else { goTo(level + 1, true); }
  });
  $("lvl-back").addEventListener("click", function () { goTo(level - 1, true); });
  $("lvl").addEventListener("input", function () { goTo(+this.value, true); });
  function tabs(list, attr, onPick) {
    each(list, function (t) {
      t.addEventListener("click", function () {
        each(list, function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
        onPick(t.getAttribute(attr));
      });
      t.addEventListener("keydown", function (e) {
        var arr = Array.prototype.slice.call(list), i = arr.indexOf(t);
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = arr[(i + (e.key === "ArrowRight" ? 1 : arr.length - 1)) % arr.length]; n.focus(); n.click(); e.preventDefault();
        }
      });
    });
  }
  tabs(document.querySelectorAll("[data-scene]"), "data-scene", function (k) { scene = k; level = 0; pending = null; $("predict").hidden = true; drawScene(); showInfo(); });
  drawScene(); showInfo();

  /* ================= 2. Keep, simplify or remove ================= */
  // [detail, answer for purpose 1, why, answer for purpose 2, why]
  var SETS = {
    driving: {
      p1: "A driving simulator to help learner drivers practise for their driving test.",
      p2: "A racing game, played for fun on a games console.",
      cards: [
        ["Road layout, junctions and lanes", "K", "This is what the learner is practising on.", "K", "Still needed: the game needs a track to race on."],
        ["Traffic lights and road signs", "K", "Learners must obey them in the test.", "R", "A race track has no traffic lights."],
        ["Pedestrians on crossings", "K", "A hazard the learner must react to.", "R", "There are no pedestrians on a race track."],
        ["Crowds in the background", "R", "They don't affect how the learner drives.", "S", "A few simple figures in the stands add atmosphere without much processing."],
        ["The car's dashboard", "S", "Speed and fuel are enough for a learner.", "S", "Speed and race position are enough."],
        ["Steering, pedals and gears", "S", "Simplified controls let the learner focus on road skills.", "S", "Buttons on a controller."],
        ["Physics: grip and braking", "S", "Simple rules, not every part of the engine and tyres.", "S", "Even simpler: it only has to feel fun, not real."],
        ["Speed limits", "K", "Learners are tested on keeping to them.", "R", "A racing game is about going as fast as possible."],
        ["Radio and air conditioning", "R", "Not part of learning to drive.", "R", "Not part of racing."],
        ["Pistons and spark plugs in the engine", "R", "Only the effect (the car speeds up) is needed.", "R", "Only the effect is needed."]
      ]
    },
    flight: {
      p1: "A flight simulator to train airline pilots to deal with emergencies.",
      p2: "A flying game for young children.",
      cards: [
        ["Cockpit instruments and switches", "K", "Pilots must learn the real layout so their skills transfer.", "S", "A few big, simple dials are easier for children."],
        ["How the aircraft responds to the controls", "K", "It must feel like the real aircraft, or the training is wrong.", "S", "It only needs to feel like flying, and be easy."],
        ["Engine failures and other faults", "K", "Handling them is the purpose of the training.", "R", "Not needed, and not much fun for a young child."],
        ["Wind and turbulence", "S", "A direction, a speed and a strength are enough.", "R", "Calm skies keep the game easy."],
        ["Each house, car and tree on the ground", "R", "The pilot only needs landmarks and the runway.", "S", "Bright, simple shapes make the game look fun."],
        ["Runways and the airport layout", "K", "Pilots are learning to land on them.", "S", "One simple runway is enough."],
        ["Other aircraft nearby", "S", "A symbol and a distance: the pilot needs to know where it is.", "R", "Fewer things to crash into keeps it easy."],
        ["Passengers in the cabin", "R", "They don't change how the aircraft is flown.", "R", "They don't change how the aircraft is flown."],
        ["Food trolley and cabin service", "R", "Nothing to do with flying the aircraft.", "R", "Nothing to do with flying the aircraft."]
      ]
    },
    tube: {
      p1: "A map for passengers planning a journey on the underground.",
      p2: "A plan for engineers who are repairing the track.",
      cards: [
        ["Station names", "K", "Passengers need to know where to get on and off.", "K", "Engineers need to know where they are working."],
        ["The order of stations on each line", "K", "Passengers count the stops.", "K", "Engineers need to know which sections join."],
        ["Where the lines connect", "K", "Passengers need it to change trains.", "K", "The junctions in the track are needed for repairs."],
        ["True distances between stations", "R", "Passengers count stops, not kilometres.", "K", "Engineers need to know how much track there is and where."],
        ["The exact bends in the track", "S", "Drawn as straight lines: a bend doesn't change the next station.", "K", "Repairs happen at exact places, and bends matter for train speeds."],
        ["Streets and buildings above ground", "R", "A passenger underground can't use them.", "S", "Only the entrances and access shafts the engineers use."],
        ["How deep each tunnel is", "R", "It doesn't help to plan a journey.", "K", "Engineers need it to reach the track and plan the work."],
        ["Fare zones", "K", "Passengers need them to know the price.", "R", "The price of a ticket doesn't matter for repairs."],
        ["The River Thames", "S", "A simple landmark shows roughly where you are.", "S", "A simple landmark: the tunnels under it are marked anyway."]
      ]
    }
  };
  var set = "driving", twist = false, placed = {};
  var BIN_NAME = { K: "Keep", S: "Simplify", R: "Remove" };
  function cardEl(i, c) {
    var d = h("div", "sort-card"); d.draggable = true; d.setAttribute("data-i", i);
    d.appendChild(h("span", "sc-text", c[0]));
    var bs = h("span", "sc-btns");
    ["K", "S", "R"].forEach(function (k) {
      var b = h("button", "sc-btn", BIN_NAME[k]); b.type = "button"; b.setAttribute("data-to", k);
      b.setAttribute("aria-label", BIN_NAME[k] + ": " + c[0]);
      b.addEventListener("click", function () { place(i, k); });
      bs.appendChild(b);
    });
    d.appendChild(bs);
    d.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", String(i)); d.classList.add("dragging"); });
    d.addEventListener("dragend", function () { d.classList.remove("dragging"); });
    return d;
  }
  function binBody(k) { return k === "pool" ? $("pool") : document.querySelector('.bin-body[data-bin="' + k + '"]'); }
  function place(i, k) {
    placed[i] = k;
    var c = document.querySelector('.sort-card[data-i="' + i + '"]');
    c.classList.remove("right", "wrong", "moved");
    each(c.querySelectorAll(".sc-btn"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-to") === k); });
    binBody(k).appendChild(c);
    $("pool").classList.toggle("empty", !$("pool").querySelector(".sort-card"));
  }
  each(document.querySelectorAll("[data-bin]"), function (z) {
    if (z.classList.contains("bin")) { return; }
    z.addEventListener("dragover", function (e) { e.preventDefault(); z.classList.add("over"); });
    z.addEventListener("dragleave", function () { z.classList.remove("over"); });
    z.addEventListener("drop", function (e) {
      e.preventDefault(); z.classList.remove("over");
      var i = e.dataTransfer.getData("text/plain"); if (i === "") { return; }
      if (z.getAttribute("data-bin") === "pool") { delete placed[i]; $("pool").appendChild(document.querySelector('.sort-card[data-i="' + i + '"]')); }
      else { place(+i, z.getAttribute("data-bin")); }
    });
  });
  function loadSet(keep) {
    var D = SETS[set];
    $("purpose-lab").textContent = twist ? "New purpose" : "Purpose";
    $("purpose").textContent = twist ? D.p2 : D.p1;
    $("sort-twist").textContent = twist ? "Back to the first purpose" : "Change the purpose";
    $("sort-result").textContent = ""; $("sort-why").innerHTML = "";
    if (!keep) {
      placed = {};
      each(document.querySelectorAll(".sort-card"), function (c) { c.parentNode.removeChild(c); });
      D.cards.forEach(function (c, i) { $("pool").appendChild(cardEl(i, c)); });
      $("pool").classList.remove("empty");
    } else {
      each(document.querySelectorAll(".sort-card"), function (c) { c.classList.remove("right", "wrong", "moved"); });
    }
  }
  function ans(c) { return twist ? c[3] : c[1]; }
  function why(c) { return twist ? c[4] : c[2]; }
  function checkSort(reveal) {
    var D = SETS[set], right = 0, list = $("sort-why"); list.innerHTML = "";
    var ul = h("ul", "why-list");
    D.cards.forEach(function (c, i) {
      if (reveal) { place(i, ans(c)); }
      var card = document.querySelector('.sort-card[data-i="' + i + '"]'), got = placed[i];
      if (!got) { return; }
      var ok = got === ans(c); if (ok) { right++; }
      card.classList.toggle("right", ok); card.classList.toggle("wrong", !ok);
      if (twist && c[1] !== c[3]) { card.classList.add("moved"); }
      var li = h("li", ok ? "right" : "wrong");
      li.appendChild(h("strong", null, c[0] + ": " + BIN_NAME[ans(c)] + ". "));
      li.appendChild(document.createTextNode(why(c)));
      if (twist && c[1] !== c[3]) { li.appendChild(h("span", "moved-tag", "moved: was " + BIN_NAME[c[1]])); }
      ul.appendChild(li);
    });
    var n = Object.keys(placed).length;
    $("sort-result").textContent = right + " out of " + D.cards.length + " correct" + (n < D.cards.length ? " (" + (D.cards.length - n) + " not placed yet)" : "") + ".";
    $("sort-result").className = "ws-result " + (right === D.cards.length ? "right" : "part");
    list.appendChild(ul);
  }
  $("sort-check").addEventListener("click", function () { checkSort(false); });
  $("sort-show").addEventListener("click", function () { checkSort(true); });
  $("sort-reset").addEventListener("click", function () { twist = false; loadSet(false); });
  $("sort-twist").addEventListener("click", function () { twist = !twist; loadSet(true); });
  tabs(document.querySelectorAll("[data-set]"), "data-set", function (k) { set = k; twist = false; loadSet(false); });
  loadSet(false);

  /* ================= 3. Why abstract it? ================= */
  var BEN = ["It reduces the memory and processing needed", "It makes the code less complex, so it takes less time and effort to write", "It makes the program more likely to be finished successfully", "It keeps the focus on the core of the problem", "It makes it easier for the user to read and understand"];
  // [scenario, abstraction, benefit index, applied consequence]
  var WHY = [
    ["Driving simulator", "Crowds and shop signs are removed", 0, "the road is drawn smoothly in real time, so the learner reacts as on a real road"],
    ["Driving simulator", "Grip and braking are simplified to simple rules", 1, "the driving school gets the simulator sooner, and it costs less to make"],
    ["Flight simulator", "Passengers and the cabin are removed", 3, "the programmers spend their time on realistic landings and emergencies"],
    ["Flight simulator", "Houses on the ground are drawn as plain areas", 0, "the simulator responds instantly to the pilot's controls"],
    ["Underground map", "True distances, streets and bends are removed", 4, "a passenger can quickly see which line to take and where to change"],
    ["Lift simulation", "The cables and motor become one time per floor", 2, "the company gets waiting-time results without modelling a real motor"]
  ];
  var appOrder = [4, 2, 0, 5, 3, 1];
  WHY.forEach(function (w, i) {
    var tr = h("tr"), td1 = h("td");
    td1.appendChild(h("span", "why-scn", w[0])); td1.appendChild(document.createTextNode(w[1]));
    tr.appendChild(td1);
    var s1 = h("select", "match-sel why-ben"); s1.setAttribute("data-a", w[2]); s1.setAttribute("aria-label", "Benefit of: " + w[1]);
    s1.appendChild(h("option", null, "Choose…")).value = "";
    BEN.forEach(function (b, k) { var o = h("option", null, b); o.value = k; s1.appendChild(o); });
    var s2 = h("select", "match-sel why-app"); s2.setAttribute("data-a", i); s2.setAttribute("aria-label", "How it applies: " + w[1]);
    s2.appendChild(h("option", null, "Choose…")).value = "";
    appOrder.forEach(function (k) { var o = h("option", null, WHY[k][3]); o.value = k; s2.appendChild(o); });
    var td2 = h("td", "why-sels");
    var l1 = h("label", "why-l"); l1.appendChild(h("span", null, "Benefit")); l1.appendChild(s1); td2.appendChild(l1);
    var l2 = h("label", "why-l"); l2.appendChild(h("span", null, "So…")); l2.appendChild(s2); td2.appendChild(l2);
    tr.appendChild(td2);
    $("why-body").appendChild(tr);
  });
  function checkWhy() {
    var r = 0, sels = document.querySelectorAll("#why-body select");
    each(sels, function (s) { var ok = s.value === s.getAttribute("data-a"); s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) { r++; } });
    $("why-result").textContent = r + " out of " + sels.length + " correct.";
    $("why-result").className = "ws-result " + (r === sels.length ? "right" : "part");
    if (r === sels.length) {
      var m = $("why-model"); m.innerHTML = ""; m.hidden = false;
      m.appendChild(h("h3", null, "Put together as full answers"));
      var ul = h("ul");
      WHY.forEach(function (w) { ul.appendChild(h("li", null, w[0] + ": " + w[1] + ". " + BEN[w[2]] + ", so " + w[3] + ".")); });
      m.appendChild(ul);
    }
  }
  $("why-check").addEventListener("click", checkWhy);
  $("why-show").addEventListener("click", function () { each(document.querySelectorAll("#why-body select"), function (s) { s.value = s.getAttribute("data-a"); }); checkWhy(); });

  /* ================= 4. Reality vs model ================= */
  S.drawTube($("map-real"), S.TUBE_LEVELS[1], { key: false, hl: ["GP", "V", "H"] });
  S.drawTube($("map-model"), S.TUBE_LEVELS[4], { key: false, hl: ["GP", "V", "H"] });
  var gV = S.geoDist("GP", "V"), gH = S.geoDist("GP", "H");
  $("dist-legend").textContent = "On the model, Victoria and Holborn look about the same distance from Green Park (all three are ringed). On the sketch of reality, which is closer to Green Park?";
  $("dist-check").addEventListener("click", function () {
    var c = document.querySelector('input[name="distq"]:checked'), r = $("dist-result");
    if (!c) { r.textContent = "Choose an answer first."; r.className = "ws-result part"; return; }
    var ok = c.value === "V";
    r.textContent = (ok ? "Right. " : "Not quite. ") + "On the sketch, Victoria is about " + gV.toFixed(1) + " km from Green Park and Holborn about " + gH.toFixed(1) + " km. The model removed the true distances, so it can't tell you this.";
    r.className = "ws-result " + (ok ? "right" : "wrong");
  });
  var MATCH = [
    ["Underground map", "Stations are evenly spaced", "You can't tell how far apart stations really are: walking might be quicker than the train"],
    ["Underground map", "Streets and buildings are removed", "You can't use it to find your way once you leave the station"],
    ["Underground map", "The track is drawn as straight lines", "It doesn't show the real route the train takes under the city"],
    ["Driving simulator", "The physics of grip and braking is simplified", "The car may not behave like a real car (e.g. on ice), so some skills may not transfer"],
    ["Driving simulator", "Crowds and background detail are removed", "There are fewer distractions than on a real road"],
    ["Flight simulator", "The pilot is sitting safely on the ground", "There is no real danger, so the pilot may not feel the same stress"]
  ];
  var costOrder = [3, 0, 5, 1, 4, 2];
  MATCH.forEach(function (m, i) {
    var tr = h("tr");
    tr.appendChild(h("td", null, m[0])); tr.appendChild(h("td", null, m[1]));
    var td = h("td"), sel = h("select", "match-sel"); sel.setAttribute("data-i", i); sel.setAttribute("aria-label", "Cost of: " + m[1]);
    sel.appendChild(h("option", null, "Choose…")).value = "";
    costOrder.forEach(function (k) { var o = h("option", null, MATCH[k][2]); o.value = k; sel.appendChild(o); });
    td.appendChild(sel); tr.appendChild(td); $("match-body").appendChild(tr);
  });
  function checkMatch() {
    var r = 0, sels = document.querySelectorAll(".match-sel");
    each(sels, function (s) { var ok = s.value === s.getAttribute("data-i"); s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) { r++; } });
    $("match-result").textContent = r + " out of " + sels.length + " correct.";
    $("match-result").className = "ws-result " + (r === sels.length ? "right" : "part");
  }
  $("match-check").addEventListener("click", checkMatch);
  $("match-show").addEventListener("click", function () { each(document.querySelectorAll(".match-sel"), function (s) { s.value = s.getAttribute("data-i"); }); checkMatch(); });

  // Spot the abstraction in a plan: [statement, is it a way abstraction has been used?, why]
  var PLAN = [
    ["Tables are drawn as simple circles and rectangles", 1],
    ["Each item is shown by a label instead of a picture", 1],
    ["It is not drawn to scale: no sizes or distances", 1],
    ["There are no colours, chairs, plants or decoration", 1],
    ["Only the things needed for bookings are shown", 1],
    ["It shows exactly where each customer is sitting", 0],
    ["It shows the real size of every table in centimetres", 0]
  ];
  var planOrder = [0, 5, 1, 2, 6, 3, 4];
  planOrder.forEach(function (i) {
    var l = h("label", "tick"), c = h("input"); c.type = "checkbox"; c.setAttribute("data-i", i);
    l.appendChild(c); l.appendChild(document.createTextNode(" " + PLAN[i][0])); $("plan-ticks").appendChild(l);
  });
  function checkPlan() {
    var r = 0;
    each(document.querySelectorAll("#plan-ticks input"), function (c) {
      var ok = c.checked === !!PLAN[+c.getAttribute("data-i")][1];
      c.parentNode.classList.toggle("right", ok); c.parentNode.classList.toggle("wrong", !ok); if (ok) { r++; }
    });
    $("plan-result").textContent = r + " out of " + PLAN.length + " correct." + (r === PLAN.length ? " Any three of the five ticked ones would answer a 'state three ways' question." : "");
    $("plan-result").className = "ws-result " + (r === PLAN.length ? "right" : "part");
  }
  $("plan-check").addEventListener("click", checkPlan);
  $("plan-show").addEventListener("click", function () { each(document.querySelectorAll("#plan-ticks input"), function (c) { c.checked = !!PLAN[+c.getAttribute("data-i")][1]; }); checkPlan(); });

  /* ================= 5. Build the model ================= */
  tabs(document.querySelectorAll("[data-build]"), "data-build", function (k) { $("build-graph").hidden = k !== "graph"; $("build-car").hidden = k !== "car"; });
  S.drawTube($("map-build"), S.TUBE_LEVELS[4], { key: true });
  var NB = {};
  S.LINES.forEach(function (ln) {
    for (var i = 0; i < ln.stops.length - 1; i++) {
      var a = ln.stops[i], b = ln.stops[i + 1];
      (NB[a] = NB[a] || {})[b] = 1; (NB[b] = NB[b] || {})[a] = 1;
    }
  });
  var NAME_TO = {};
  Object.keys(S.ST).forEach(function (k) { NAME_TO[norm(S.ST[k].name)] = k; });
  ["GP", "B", "W"].forEach(function (k) {
    var row = h("p", "vars-row nbr-row");
    var lab = h("label"); lab.appendChild(h("span", "nbr-name", S.ST[k].name));
    var inp = h("input", "wide-in long nbr-in"); inp.setAttribute("data-st", k); inp.setAttribute("autocomplete", "off");
    inp.setAttribute("aria-label", "Neighbours of " + S.ST[k].name);
    lab.appendChild(inp); row.appendChild(lab); $("nbr-rows").appendChild(row);
  });
  function nbrAnswer(k) { return Object.keys(NB[k]).map(function (x) { return S.ST[x].name; }); }
  $("nbr-check").addEventListener("click", function () {
    var r = 0, ins = document.querySelectorAll(".nbr-in"), msgs = [];
    each(ins, function (x) {
      var k = x.getAttribute("data-st"), want = Object.keys(NB[k]).sort();
      var got = x.value.split(/[,;]+/).map(norm).filter(Boolean).map(function (n) { return NAME_TO[n] || "?" + n; }).sort();
      var ok = got.join() === want.join();
      x.classList.toggle("right", ok); x.classList.toggle("wrong", !ok); if (ok) { r++; }
      if (!ok) {
        var missing = want.filter(function (w) { return got.indexOf(w) < 0; }).length;
        var extra = got.filter(function (g) { return want.indexOf(g) < 0; }).length;
        msgs.push(S.ST[k].name + ": " + (missing ? missing + " missing" : "") + (missing && extra ? ", " : "") + (extra ? extra + " that shouldn't be there" : ""));
      }
    });
    $("nbr-result").textContent = r + " out of " + ins.length + " correct." + (msgs.length ? " " + msgs.join("; ") + "." : "");
    $("nbr-result").className = "ws-result " + (r === ins.length ? "right" : "part");
  });
  $("nbr-show").addEventListener("click", function () { each(document.querySelectorAll(".nbr-in"), function (x) { x.value = nbrAnswer(x.getAttribute("data-st")).join(", "); }); $("nbr-check").click(); });
  var TICKS = [
    ["The streets above ground", 1], ["Which stations are next to each other", 0], ["The true shape of the track", 1],
    ["The station names", 0], ["How deep the tunnels are", 1], ["The journey time between neighbouring stations (as the weights)", 0]
  ];
  TICKS.forEach(function (t, i) {
    var l = h("label", "tick"), c = h("input"); c.type = "checkbox"; c.setAttribute("data-i", i);
    l.appendChild(c); l.appendChild(document.createTextNode(" " + t[0])); $("keep-ticks").appendChild(l);
  });
  $("keep-check").addEventListener("click", function () {
    var r = 0;
    each(document.querySelectorAll("#keep-ticks input"), function (c) {
      var ok = c.checked === !!TICKS[+c.getAttribute("data-i")][1];
      c.parentNode.classList.toggle("right", ok); c.parentNode.classList.toggle("wrong", !ok); if (ok) { r++; }
    });
    $("keep-result").textContent = r + " out of " + TICKS.length + " correct." + (r === TICKS.length ? " The graph keeps only what a route-finding algorithm needs." : "");
    $("keep-result").className = "ws-result " + (r === TICKS.length ? "right" : "part");
  });

  /* ================= Gap fills (data-fill) ================= */
  function n2(t) { return String(t).trim().toLowerCase().replace(/["'\s]/g, ""); }
  each(document.querySelectorAll("[data-fill]"), function (box) {
    var ins = box.querySelectorAll("input[data-a]");
    each(ins, function (x) { x.setAttribute("autocomplete", "off"); x.setAttribute("spellcheck", "false"); });
    function ok(x) { var g = n2(x.value); return x.getAttribute("data-a").split("|").some(function (a) { return n2(a) === g; }); }
    box.querySelector(".fill-check").addEventListener("click", function () {
      var r = 0; each(ins, function (x) { var y = ok(x); x.classList.toggle("right", y); x.classList.toggle("wrong", !y); if (y) { r++; } });
      var res = box.querySelector(".fill-result");
      res.textContent = r + " out of " + ins.length + " correct.";
      res.className = "ws-result fill-result " + (r === ins.length ? "right" : "part");
    });
    var show = box.querySelector(".fill-show");
    if (show) { show.addEventListener("click", function () { each(ins, function (x) { x.value = x.getAttribute("data-a").split("|")[0]; }); box.querySelector(".fill-check").click(); }); }
  });
})();
