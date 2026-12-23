/* OmicsBase site behaviour: copy buttons for checksums and a subtle
   reveal-on-scroll. Everything works and is visible without JavaScript;
   motion is skipped entirely under prefers-reduced-motion. */
(function () {
  "use strict";
  var live = document.getElementById("copy-status");

  function announce(msg) {
    if (live) { live.textContent = ""; window.setTimeout(function () { live.textContent = msg; }, 30); }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px";
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll("button.copy[data-copy]").forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy"));
      if (!target) { return; }
      var text = target.textContent.trim();
      var label = btn.getAttribute("data-label") || "checksum";
      var done = function () {
        btn.textContent = "Copied";
        announce("SHA-256 of " + label + " copied to the clipboard.");
        window.setTimeout(function () { btn.textContent = "Copy"; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {
          if (fallbackCopy(text)) { done(); }
          else { announce("Copy failed; select the checksum text instead."); }
        });
      } else if (fallbackCopy(text)) {
        done();
      } else {
        announce("Copy failed; select the checksum text instead.");
      }
    });
  });

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) { return; }
  var els = document.querySelectorAll("[data-reveal]");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight) { return; }   /* already visible: never hide it */
    el.classList.add("reveal");
    io.observe(el);
  });
})();
