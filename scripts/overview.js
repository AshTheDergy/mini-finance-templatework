/* overview.js: Overview page: latest card payments, card status, limit bar, exchange snapshot */
(function () {
  "use strict";

  var SPENT = 1082; // euro spent with cards in the last 30 days (matches the charts)

  var list = document.getElementById("recentTx");
  var snap = document.getElementById("snapshot");

  function draw() {
    var s = MF.settings;

    /* Latest card payments (card-style rows, grouped by day) */
    if (list) MF.renderTx(list, MF.tx.slice(0, 7));

    /* Limit numbers follow the setting */
    var left = Math.max(s.limit - SPENT, 0);
    var pct = Math.min(Math.round(SPENT / s.limit * 100), 100);
    var set = function (id, eur) { var el = document.getElementById(id); if (el) { el.setAttribute("data-eur", eur); } };
    set("limitAmt", s.limit);
    set("leftAmt", left);
    var bar = document.getElementById("limitBar");
    if (bar) {
      bar.style.setProperty("--v", pct + "%");
      bar.className = "bar light " + (SPENT >= s.limit ? "over" : pct >= s.alertAt ? "warn" : "");
      bar.setAttribute("aria-valuenow", pct);
    }
    var pctEl = document.getElementById("limitPct");
    if (pctEl) pctEl.textContent = pct + "% of your limit used";

    /* Card status pills */
    var status = document.getElementById("cardStatus");
    if (status) {
      var pill = function (on, icon, textOn, textOff) {
        return '<span class="status ' + (on ? "on" : "off") + '"><i class="bi bi-' + icon + '" aria-hidden="true"></i>' + (on ? textOn : textOff) + "</span>";
      };
      status.innerHTML =
        (s.frozen ? '<span class="status frozen"><i class="bi bi-snow2" aria-hidden="true"></i>Card frozen</span>' : pill(true, "check-circle", "Card active", ""))
        + pill(s.online, "globe2", "Online payments on", "Online payments off")
        + pill(s.abroad, "airplane", "Abroad on", "Abroad off");
    }

    /* Warning when the alert level is reached */
    var warn = document.getElementById("limitWarn");
    if (warn) {
      var show = s.limitWarnings && pct >= s.alertAt;
      warn.hidden = !show;
      if (show) {
        warn.innerHTML = '<i class="bi bi-exclamation-triangle" aria-hidden="true"></i><span>You have used <b>' + pct + "%</b> of your monthly card limit. You can change the limit and the alert level on your <a href=\"profile.html\">Profile</a>.</span>";
      }
    }

    MF.paint();

    /* Exchange snapshot from the shared rates */
    if (snap) {
      snap.innerHTML = ["USD", "GBP", "SGD"].map(function (c) {
        return '<li class="row-item"><img class="flag" src="images/flags/' + c.toLowerCase() + '.png" alt=""><div class="grow"><strong>' + MF.names[c] + "</strong><span>" + c + '</span></div><div class="money">' + MF.rates[c].toFixed(4) + "<small>per 1 EUR</small></div></li>";
      }).join("");
    }
  }

  draw();
  document.addEventListener("mf:change", draw);
})();
