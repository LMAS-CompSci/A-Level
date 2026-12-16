/* "Which is right?" picture choice, shared by data structure pages.
   Markup: [data-which] holding buttons .which-opt with data-ok="1" on the right one,
   and .which-fb for feedback. Each button has data-fb with its explanation. */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-which]"), function (box) {
    var opts = box.querySelectorAll(".which-opt"), fb = box.querySelector(".which-fb");
    Array.prototype.forEach.call(opts, function (b) {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(opts, function (o) { o.classList.remove("right", "wrong"); o.setAttribute("aria-pressed", "false"); });
        var ok = b.getAttribute("data-ok") === "1";
        b.classList.add(ok ? "right" : "wrong"); b.setAttribute("aria-pressed", "true");
        fb.innerHTML = (ok ? "<strong>Right.</strong> " : "<strong>Not quite.</strong> ") + b.getAttribute("data-fb");
        fb.className = "which-fb " + (ok ? "right" : "wrong");
      });
    });
  });
})();
