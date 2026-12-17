/* Write the code main page: a picker grouped by structure, one puzzle shown at a time. */
(function () {
  "use strict";
  var W = window.WRITE, PUZ = window.WRITE_CODE;
  var host = document.getElementById("puzzles");
  var picker = document.getElementById("picker");
  var arts = {}, links = {}, groups = [];

  PUZ.forEach(function (p) {
    var a = W.mount(host, p);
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
      a.innerHTML = "<span class=\"t\"><code>" + p.title + "</code><small>" + p.sub + "</small></span><span class=\"lv\" aria-hidden=\"true\"></span>";
      li.appendChild(a);
      ul.appendChild(li);
      links[p.id] = a;
    });
    box.appendChild(ul);
    picker.appendChild(box);
  });

  function ticks() {
    var s = W.doneSet();
    Object.keys(links).forEach(function (id) {
      var got = s[id] || [], dots = "";
      for (var i = 1; i <= W.levels; i++) dots += "<i class=\"" + (got.indexOf(i) !== -1 ? "d" : "") + "\"></i>";
      links[id].querySelector(".lv").innerHTML = dots;
      links[id].setAttribute("title", got.length + " of " + W.levels + " levels done");
    });
  }
  document.addEventListener("write-done", ticks);
  ticks();

  function show() {
    var id = location.hash.replace("#", "");
    if (!arts[id]) id = PUZ[0].id;
    Object.keys(arts).forEach(function (k) {
      arts[k].hidden = k !== id;
      links[k].classList.toggle("on", k === id);
      if (k === id) links[k].setAttribute("aria-current", "true"); else links[k].removeAttribute("aria-current");
    });
  }
  window.addEventListener("hashchange", function () { show(); var a = document.querySelector(".wc:not([hidden])"); if (a) a.scrollIntoView({ block: "start" }); });
  show();
  document.getElementById("print-one").addEventListener("click", function () { window.print(); });
})();
