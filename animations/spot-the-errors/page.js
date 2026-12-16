/* Spot the errors main page: a picker, and one puzzle shown at a time. */
(function () {
  "use strict";
  var S = window.SPOT;
  var host = document.getElementById("puzzles");
  var picker = document.getElementById("picker");
  var arts = {}, links = {};
  var groups = [];

  S.puzzles.forEach(function (p) {
    var a = S.mount(host, p, { level: 2 });
    a.hidden = true;
    arts[p.id] = a;
    var g = groups.filter(function (x) { return x.name === p.group; })[0];
    if (!g) { g = { name: p.group, items: [] }; groups.push(g); }
    g.items.push(p);
  });

  groups.forEach(function (g) {
    var box = document.createElement("div");
    box.className = "spot-group";
    box.innerHTML = "<p class=\"spot-group-h\">" + g.name + "</p>";
    var ul = document.createElement("ul");
    g.items.forEach(function (p) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + p.id;
      a.innerHTML = p.title + " <span class=\"n\">(" + p.errors.length + ")</span>";
      li.appendChild(a);
      ul.appendChild(li);
      links[p.id] = a;
    });
    box.appendChild(ul);
    picker.appendChild(box);
  });

  function ticks() {
    var s = S.solvedSet();
    Object.keys(links).forEach(function (id) { links[id].classList.toggle("solved", !!s[id]); });
  }
  document.addEventListener("spot-solved", ticks);
  ticks();

  function show() {
    var id = location.hash.replace("#", "");
    if (!arts[id]) id = S.puzzles[0].id;
    Object.keys(arts).forEach(function (k) {
      arts[k].hidden = k !== id;
      links[k].classList.toggle("on", k === id);
      if (k === id) links[k].setAttribute("aria-current", "true"); else links[k].removeAttribute("aria-current");
    });
  }
  window.addEventListener("hashchange", function () { show(); var a = document.querySelector(".spot:not([hidden])"); if (a) a.scrollIntoView({ block: "start" }); });
  show();

  document.getElementById("print-one").addEventListener("click", function () { window.print(); });
  document.getElementById("print-all").addEventListener("click", function () {
    document.body.classList.add("print-all");
    window.print();
    setTimeout(function () { document.body.classList.remove("print-all"); }, 500);
  });
})();
