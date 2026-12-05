/* settings.js: loads the saved settings and applies them on every page */
(function () {
  "use strict";

  var KEY = "mf-settings";
  var defaults = {
    currency: "EUR",     // display currency
    contrast: false,     // high contrast
    motion: "full",      // full | reduced
    view: "cards",       // cards | compact
    frozen: false,       // freeze the debit card
    online: true,        // online payments
    abroad: true,        // payments abroad
    limit: 1500,         // monthly card limit (EUR)
    alertAt: 80,         // alert at % of the limit
    largeAlert: true,    // mark large payments
    payAlerts: true,
    limitWarnings: true,
    weekly: false
  };

  var settings = {};
  Object.keys(defaults).forEach(function (k) { settings[k] = defaults[k]; });

  try {
    var stored = JSON.parse(localStorage.getItem(KEY) || "{}");
    Object.keys(defaults).forEach(function (k) {
      if (stored[k] !== undefined && typeof stored[k] === typeof defaults[k]) settings[k] = stored[k];
    });
    if (!MF.rates[settings.currency]) settings.currency = "EUR";
  } catch (e) { /* storage not available: use the defaults */ }

  MF.settings = settings;
  MF.reduced = function () {
    return settings.motion === "reduced" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };

  /* Money in the display currency, from an amount in euros */
  MF.money = function (eur, opts) {
    opts = opts || {};
    var v = MF.convert(eur, "EUR", settings.currency);
    var s = MF.format(Math.abs(v), settings.currency, opts.decimals);
    if (opts.sign) return (eur < 0 ? "−" : "+") + s;
    return (eur < 0 ? "−" : "") + s;
  };

  /* Fill every <el data-eur="12.5" data-decimals="0"> with its converted value */
  MF.paint = function (root) {
    (root || document).querySelectorAll("[data-eur]").forEach(function (el) {
      if (el.hasAttribute("data-countup") && !el.hasAttribute("data-painted")) return; // main.js animates it first
      var d = el.getAttribute("data-decimals");
      el.textContent = MF.money(parseFloat(el.getAttribute("data-eur")), {
        decimals: d === null ? 2 : parseInt(d, 10),
        sign: el.hasAttribute("data-sign")
      });
    });
  };

  function apply() {
    var html = document.documentElement;
    html.classList.toggle("hc", settings.contrast);
    html.classList.toggle("anim-reduced", settings.motion === "reduced");
    html.setAttribute("data-view", settings.view);
    var sel = document.getElementById("curSelect");
    if (sel) sel.value = settings.currency;
    MF.paint();
  }

  /* Change one setting, save it and tell the page */
  MF.set = function (key, value) {
    settings[key] = value;
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* not saved */ }
    apply();
    document.dispatchEvent(new CustomEvent("mf:change", { detail: { key: key } }));
  };

  /* Classes must be set before the page paints */
  document.documentElement.classList.toggle("hc", settings.contrast);
  document.documentElement.classList.toggle("anim-reduced", settings.motion === "reduced");
  document.documentElement.setAttribute("data-view", settings.view);

  document.addEventListener("DOMContentLoaded", function () {

    /* Display currency selector in the header of every page */
    var actions = document.querySelector(".topbar-actions");
    if (actions) {
      var wrap = document.createElement("label");
      wrap.className = "cur-wrap";
      var opts = Object.keys(MF.rates).map(function (c) { return '<option value="' + c + '">' + c + "</option>"; }).join("");
      wrap.innerHTML = '<span class="visually-hidden">Display currency</span><i class="bi bi-cash-coin" aria-hidden="true"></i><select class="cur-select" id="curSelect">' + opts + "</select>";
      actions.insertBefore(wrap, actions.firstChild);
      wrap.querySelector("select").addEventListener("change", function (e) { MF.set("currency", e.target.value); });
    }

    /* Notification dot only while some alert type is on */
    document.querySelectorAll(".icon-btn .dot").forEach(function (d) {
      d.hidden = !(settings.payAlerts || settings.limitWarnings);
    });

    apply();
  });

  document.addEventListener("mf:change", function (e) {
    if (e.detail.key === "payAlerts" || e.detail.key === "limitWarnings") {
      document.querySelectorAll(".icon-btn .dot").forEach(function (d) { d.hidden = !(settings.payAlerts || settings.limitWarnings); });
    }
  });
})();
