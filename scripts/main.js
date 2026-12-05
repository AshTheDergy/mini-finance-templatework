/* main.js: runs on every page: mobile menu, greeting, count-up numbers, page fade */
(function () {
  "use strict";

  /* ---- Mobile sidebar ---- */
  var body = document.body;
  var menuBtn = document.getElementById("menuBtn");
  var scrim = document.getElementById("navScrim");

  function setNav(open) {
    body.classList.toggle("nav-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setNav(!body.classList.contains("nav-open")); });
  if (scrim) scrim.addEventListener("click", function () { setNav(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });
  window.addEventListener("resize", function () { if (window.innerWidth >= 992) setNav(false); });

  /* ---- Greeting by time of day ---- */
  var greet = document.getElementById("greeting");
  if (greet) {
    var h = new Date().getHours();
    var part = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    greet.textContent = part + ", Andri";
  }

  /* ---- Count-up numbers: <b data-eur="1082" data-countup> counts up in the display currency ---- */
  document.querySelectorAll("[data-countup]").forEach(function (el) {
    var eur = parseFloat(el.getAttribute("data-eur"));
    var d = parseInt(el.getAttribute("data-decimals") || "0", 10);
    function done() { el.setAttribute("data-painted", ""); el.textContent = MF.money(eur, { decimals: d }); }

    if (MF.reduced()) { done(); return; }

    var duration = 1400, start = null;
    function tick(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 4);
      if (t < 1) {
        el.textContent = MF.money(eur * eased, { decimals: d });
        requestAnimationFrame(tick);
      } else {
        done();
      }
    }
    requestAnimationFrame(tick);
  });

  /* ---- Fade between pages: the page area fades out, then the menu or footer link is followed ---- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === "_blank" || a.hasAttribute("download")) return;
    var href = a.getAttribute("href");
    if (!/^[a-z-]+\.html$/.test(href)) return;
    if (MF.reduced()) return;
    e.preventDefault();
    body.classList.add("leaving");
    setTimeout(function () { window.location.href = href; }, 200);
  });
  window.addEventListener("pageshow", function () { body.classList.remove("leaving"); });
})();
