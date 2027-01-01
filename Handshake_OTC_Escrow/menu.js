"use strict";
/* Handshake's menu, the same way as Reef's (1 Jan 2027): a small picture next to every link and, on a computer, a few words on what it's for.
   One file for all pages: the links themselves stay in each page. On a phone the words are left out, so the menu stays short.
   A link that isn't in the list below still works; it just has no picture. Translations: lang/strings.txt. */
(function () {
  var L = {
    "/": ["The idea in one page", "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 11v5M12 8h.01"],
    "/how-it-works/": ["Step by step, with the fees", "M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"],
    "/how-it-works/#security": ["What can go wrong, and who can do what", "M12 3 2.5 20h19zM12 10v4M12 17h.01"],
    "/how-it-works/#faq": ["Short answers for beginners", "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM9.5 9.500a2.5 2.5 0 1 1 3.5 2.300c-.7.3-1 .8-1 1.700M12 17h.01"],
    "/roadmap/": ["What's done and what's next", "M5 21V4M5 4h12l-2 4 2 4H5"],
    "/partners/": ["Projects we work with", "M9 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM3 19c0-3 2.5-5 6-5s6 2 6 5M16 5.500a3 3 0 0 1 0 5M18 14.500c2 .7 3 2.3 3 4.5"],
    "#install": ["Opens like an app", "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2"],
    "https://studio.reefdex.fyi/security-review/": ["How the contracts were checked", "M12 3l8 3v6c0 4.5-3 7.5-8 9-5-1.5-8-4.5-8-9V6zM9 12l2 2 4-4.5"],
    "https://reefdex.fyi/reefguard/": ["Find a bug, earn SHARK", "M8 10a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM12 11v8M8 12H4M20 12h-4M8 16l-3 3M16 16l3 3M9 7 7 4M15 7l2-3"],
    "mailto:security@handshakeotc.fyi": ["Tell us privately, by email", "M3 6h18v12H3zM3 7l9 7 9-7"],
    "/embed/": ["Show your token's offers on your site", "M3 5h18v14H3zM3 9h18M8 13h8M8 16h5"],
    "/overview.pdf": ["Handshake in a few pages", "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4"],
    "https://reefdex.fyi": ["Swap, add liquidity, launch a token", "M2 18c4 0 5-10 11-10 4 0 6 3 5 6-1 2-4 1-3-1M2 21h20"],
    "https://nodaldex.fyi": ["Finds the best price across DEXs", "M5 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM19 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM7 7h7a3.5 3.5 0 0 1 0 7h-4a3.5 3.5 0 0 0 0 3h7"],
    "https://cookedmeme.fyi": ["Launch and trade new tokens", "M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2 12h3M19 12h3M9 6c0-1 1-1 1-2M14 6c0-1 1-1 1-2"],
    "/v4/": ["Fill or cancel offers made on v4", "M12 4a8 8 0 1 1-7.5 5.2M4 4v5h5M12 8v4l3 2"],
    "/v3/": ["Fill or cancel offers made on v3", "M12 4a8 8 0 1 1-7.5 5.2M4 4v5h5M12 8v4l3 2"]
  };
  var NS = "http://www.w3.org/2000/svg";
  function dress(menu) {
    menu.querySelectorAll(".mgrp a:not(.mi)").forEach(function (a) {
      var k = (a.getAttribute("href") || "").replace(/^\/app\/(?=#)/, ""), x = L[k]; if (!x) return;
      var s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"), t = document.createElement("small");
      s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", x[1]); s.appendChild(p); t.textContent = x[0];
      a.classList.add("mi"); a.insertBefore(s, a.firstChild); a.appendChild(t);
    });
  }
  function start() {
    var menu = document.getElementById("appMenu"); if (!menu) return;
    var css = document.createElement("style");
    css.textContent = "#appMenu .mgrp a.mi{display:grid;grid-template-columns:18px minmax(0,1fr);column-gap:10px;align-items:start;line-height:1.35}" +
      "#appMenu .mi svg{width:18px;height:18px;fill:none;stroke:var(--get);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#appMenu .mi small{display:none}" +
      "@media (max-width:760px){#appMenu{max-height:calc(100vh - 136px);max-height:calc(100dvh - 136px)}}@media (min-width:761px){#appMenu{width:min(880px,calc(100vw - 28px))}}" +
      "@media (min-width:960px){#appMenu .mgrp a.mi{padding:7px 10px}#appMenu .mi small{display:block;grid-column:2;font-size:12.5px;line-height:1.35;color:var(--ink-dim)}}";
    document.head.appendChild(css); dress(menu);
    new MutationObserver(function () { dress(menu); }).observe(menu, { childList: true, subtree: true }); // "Reef on your phone" is added by install.js
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
