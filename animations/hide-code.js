/*
  "Hide code" / "Show code" buttons shared by the step-through animations.
  Hiding the code lets students predict what the code does, and gives the
  animation the full width. Press C as a shortcut.
*/
(function () {
  "use strict";
  var hideBtn = document.getElementById("hide-code");
  var showBtn = document.getElementById("show-code");
  if (!hideBtn || !showBtn) { return; }

  function set(hidden) {
    document.body.classList.toggle("code-hidden", hidden);
    // Let pages that measure their layout (e.g. index labels) redraw
    window.dispatchEvent(new Event("resize"));
  }
  function toggle() { set(!document.body.classList.contains("code-hidden")); }

  hideBtn.addEventListener("click", function () { set(true); showBtn.focus(); });
  showBtn.addEventListener("click", function () { set(false); hideBtn.focus(); });

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (e.key === "c" || e.key === "C") { toggle(); }
  });
})();
