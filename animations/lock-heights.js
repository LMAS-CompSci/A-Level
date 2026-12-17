/* Keep every box the same size for a whole run (Andy, 17 Dec 2026):
   nothing in an animation may grow or shrink while it plays, because it distracts students.

   lockHeights(count, show, restore) draws every step once, finds the tallest height of each
   box in the animation panels and reserves it as a min-height. It then puts the page back
   with restore(). Heights only ever grow between runs (for example a pop after a push),
   never during one. They are worked out again when the window changes size or the code
   panel is hidden or shown. */
(function () {
  var best = new WeakMap();
  var runs = {}, busy = false;

  function lock(count, show, restore, key) {
    runs[key || "main"] = [count, show, restore, key];
    if (busy || !count) { return; }
    busy = true;
    // key names the run's Play button; its layout is the one measured (stack and queue have one per tab)
    var btn = document.getElementById(key || "play"), layout = btn && btn.closest(".std-layout");
    if (!layout || !layout.offsetParent) { busy = false; return; }
    var outer = [layout].concat(Array.prototype.slice.call(layout.querySelectorAll(":scope > .panel")));
    var inner = Array.prototype.slice.call(layout.querySelectorAll(":scope > .panel > *"));
    document.documentElement.classList.add("measuring");
    try {
      // Pass 1: the boxes inside each panel. Pass 2: the panels themselves, once the boxes are fixed,
      // so a box that only shows on some steps cannot change the panel's height.
      [inner, outer].forEach(function (list) {
        var max = new Map();
        list.forEach(function (e) { e.style.minHeight = ""; });
        for (var k = 0; k < count; k++) {
          show(k);
          list.forEach(function (e) {
            if (!e.offsetParent) { return; }
            var h = e.getBoundingClientRect().height;
            if (!(max.get(e) >= h)) { max.set(e, h); }
          });
        }
        list.forEach(function (e) {
          var h = Math.max(max.get(e) || 0, best.get(e) || 0);
          if (h) { best.set(e, h); e.style.minHeight = Math.ceil(h) + "px"; }
        });
      });
    } finally {
      restore();
      void document.documentElement.offsetHeight;
      document.documentElement.classList.remove("measuring");
      busy = false;
    }
  }
  function redo() { best = new WeakMap(); Object.keys(runs).forEach(function (k) { lock.apply(null, runs[k]); }); }

  window.lockHeights = lock;
  var t;
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(redo, 150); });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(redo); }
  // A tab can show a panel that was hidden when it was measured
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[role=tab]")) { clearTimeout(t); t = setTimeout(redo, 30); }
  });
  // Hide code / Show code changes the panel widths, so measure again
  var hidden = document.body.classList.contains("code-hidden");
  new MutationObserver(function () {
    var h = document.body.classList.contains("code-hidden");
    if (h !== hidden) { hidden = h; clearTimeout(t); t = setTimeout(redo, 30); }
  })
    .observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();
