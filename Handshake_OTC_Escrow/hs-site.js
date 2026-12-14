// Handshake site pages (Dec 2026): logo menu, theme switch and the active tab. The desk has its own copy of these.
(function () {
  var btn = document.getElementById("brandBtn"), menu = document.getElementById("appMenu");
  if (btn && menu) {
    var close = function () { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute("aria-expanded", menu.hidden ? "false" : "true"); });
    document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
  }
  var p = location.pathname;
  var here = /^\/(index\.html)?$/.test(p) ? "home" : /\/how-it-works\//.test(p) ? "learn" : /\/partners\//.test(p) ? "partners" : /\/roadmap\//.test(p) ? "learn" : "";
  document.querySelectorAll("[data-s]").forEach(function (a) {
    var on = a.getAttribute("data-s") === here;
    a.classList.toggle("on", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  var root = document.documentElement, tb = document.getElementById("themeBtn");
  if (tb) {
    var mq = matchMedia("(prefers-color-scheme: light)");
    var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
    var now = function () { return root.dataset.theme || (mq.matches ? "light" : "dark"); };
    var paint = function () { var l = now() === "light"; tb.innerHTML = l ? MOON : SUN; tb.setAttribute("aria-label", l ? "Switch to dark mode" : "Switch to light mode"); };
    tb.addEventListener("click", function () { var n = now() === "light" ? "dark" : "light"; root.dataset.theme = n; try { localStorage.setItem("theme", n); } catch (e) {} paint(); });
    if (mq.addEventListener) mq.addEventListener("change", paint);
    paint();
  }
})();
