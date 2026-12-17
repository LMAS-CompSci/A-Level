/* Section navigator: a floating panel that groups a long page by topic.
   Use: <main data-snav="key:Topic name|key2:Other topic">, then tag parts of the page with
   data-topic="key" (space-separated for more than one). data-topic="general" is hidden while
   one topic is shown. Add data-snav-links="on" to <main> for jump links under each topic;
   then data-snav-label="Text" names a link (otherwise it is worked out). */
(function () {
  "use strict";
  var main = document.querySelector("main[data-snav]");
  if (!main) { return; }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  var topics = main.getAttribute("data-snav").split("|").map(function (p) { var i = p.indexOf(":"); return { key: p.slice(0, i), name: p.slice(i + 1) }; });
  var withLinks = main.getAttribute("data-snav-links") === "on"; // jump links under each topic (off by default)
  var parts = Array.prototype.slice.call(main.querySelectorAll("[data-topic]"));
  function has(el, k) { return (" " + el.getAttribute("data-topic") + " ").indexOf(" " + k + " ") >= 0; }
  var uid = 0;
  function idFor(el) { if (!el.id) { el.id = "snav-" + (++uid); } return el.id; }

  function labelFor(el) {
    if (el.getAttribute("data-snav-label")) { return { text: el.getAttribute("data-snav-label") }; }
    if (el.classList.contains("key-card")) { return { text: "Key ideas", group: "key" }; }
    var q = el.querySelector(":scope > .part");
    if (q) { return { text: q.textContent.trim(), group: "exam" }; }
    if (el.closest(".subtopic")) { return { text: "Think about it", group: "think" }; }
    var hd = el.querySelector("h2, h3");
    if (hd) { var t = hd.cloneNode(true), n = t.querySelector(".act-n"); var num = n ? n.textContent.trim() + ". " : ""; if (n) { n.remove(); } return { text: num + t.textContent.trim() }; }
    return { text: "Section" };
  }

  // Build the panel
  var aside = h("aside", "snav"); aside.setAttribute("aria-label", "Sections of this page");
  var tab = h("button", "snav-tab", "Sections"); tab.type = "button"; tab.setAttribute("aria-expanded", "false");
  var body = h("div", "snav-body"); body.id = "snav-body"; tab.setAttribute("aria-controls", body.id);
  var head = h("div", "snav-head"); head.appendChild(h("h2", null, "Sections"));
  var close = h("button", "snav-close", "\u00d7"); close.type = "button"; close.setAttribute("aria-label", "Close sections");
  head.appendChild(close); body.appendChild(head);
  body.appendChild(h("p", "snav-hint", withLinks ? "Pick a topic to show only that part of the page, or jump to an activity." : "Pick a topic to show only that part of the page."));
  var all = h("button", "snav-all", "Show everything"); all.type = "button"; all.setAttribute("aria-pressed", "true");
  body.appendChild(all);
  var topicBtns = {};
  topics.forEach(function (t) {
    var box = h("div", "snav-topic");
    var b = h("button", "snav-only", t.name); b.type = "button"; b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () { show(t.key, true); });
    topicBtns[t.key] = b; box.appendChild(b);
    if (!withLinks) { body.appendChild(box); return; }
    var ul = h("ul"), groups = {};
    parts.filter(function (el) { return has(el, t.key); }).forEach(function (el) {
      var lab = labelFor(el);
      if (lab.group === "key" && groups.key) { return; }
      if (lab.group === "think" && groups.think) { return; }
      if (lab.group === "exam") {
        if (!groups.exam) { var li0 = h("li"); li0.appendChild(document.createTextNode("Exam questions: ")); groups.exam = h("span", "snav-qs"); li0.appendChild(groups.exam); ul.appendChild(li0); }
        var qa = h("a", null, lab.text); qa.href = "#" + idFor(el);
        qa.addEventListener("click", function (e) { e.preventDefault(); jump(el, t.key); });
        groups.exam.appendChild(qa); return;
      }
      if (lab.group) { groups[lab.group] = true; }
      var li = h("li"), a = h("a", null, lab.text); a.href = "#" + idFor(el);
      a.addEventListener("click", function (e) { e.preventDefault(); jump(el, t.key); });
      li.appendChild(a); ul.appendChild(li);
    });
    box.appendChild(ul); body.appendChild(box);
  });
  aside.appendChild(tab); aside.appendChild(body);
  document.body.appendChild(aside);
  document.body.classList.add("has-snav");

  // Banner shown while one topic is on
  var banner = h("div", "snav-banner"); banner.hidden = true; banner.setAttribute("role", "status");
  var bText = h("span"), bAll = h("button", "btn small", "Show everything"); bAll.type = "button";
  banner.appendChild(bText); banner.appendChild(bAll);
  var lead = main.querySelector(".lead"); (lead || main.firstChild).insertAdjacentElement(lead ? "afterend" : "beforebegin", banner);

  var current = null;
  function show(key, scroll) {
    current = key;
    parts.forEach(function (el) { el.classList.toggle("snav-hide", key != null && !has(el, key)); });
    // hide containers left with nothing to show (e.g. the exam section)
    Array.prototype.forEach.call(main.querySelectorAll(".key-panel, .exam-q, .subtopic"), function (c) {
      var tagged = c.querySelectorAll("[data-topic]");
      if (!tagged.length) { return; }
      var any = Array.prototype.some.call(tagged, function (el) { return !el.classList.contains("snav-hide"); });
      c.classList.toggle("snav-hide", key != null && !any);
    });
    all.setAttribute("aria-pressed", key == null);
    Object.keys(topicBtns).forEach(function (k) { topicBtns[k].setAttribute("aria-pressed", k === key); });
    banner.hidden = key == null;
    if (key != null) { var t = topics.filter(function (x) { return x.key === key; })[0]; bText.textContent = "Showing only: " + t.name + ". "; }
    window.dispatchEvent(new Event("resize")); // let activities re-measure their fixed sizes
    if (scroll) { var first = parts.filter(function (el) { return key == null || has(el, key); })[0]; (key == null ? main : first).scrollIntoView({ block: "start" }); closeDrawer(); }
  }
  function jump(el, key) {
    if (current != null && el.classList.contains("snav-hide")) { show(key, false); }
    el.scrollIntoView({ block: "start" }); closeDrawer();
    var f = el.querySelector("h2, h3, .part"); if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); }
  }
  all.addEventListener("click", function () { show(null, true); });

  // If an activity scrolls to a part that is hidden (e.g. "Load this into the animation"), show everything first.
  var origScroll = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    if (current != null && this.closest && this.closest(".snav-hide")) { show(null, false); }
    return origScroll.apply(this, arguments);
  };
  bAll.addEventListener("click", function () { show(null, false); banner.scrollIntoView({ block: "center" }); });

  function openDrawer() { aside.classList.add("open"); tab.setAttribute("aria-expanded", "true"); var f = body.querySelector("button, a"); if (f) { f.focus(); } }
  function closeDrawer() { if (aside.classList.contains("open")) { aside.classList.remove("open"); tab.setAttribute("aria-expanded", "false"); } }
  tab.addEventListener("click", function () { if (aside.classList.contains("open")) { closeDrawer(); } else { openDrawer(); } });
  close.addEventListener("click", function () { closeDrawer(); tab.focus(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && aside.classList.contains("open")) { closeDrawer(); tab.focus(); } });

  // Highlight the topic you are reading
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var ks = en.target.getAttribute("data-topic").split(" ");
        Object.keys(topicBtns).forEach(function (k) { topicBtns[k].parentNode.classList.toggle("here", ks.indexOf(k) >= 0); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    parts.forEach(function (el) { if (el.getAttribute("data-topic") !== "general") { io.observe(el); } });
  }
})();
