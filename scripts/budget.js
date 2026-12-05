/* budget.js: limits and savings goal planner */
(function () {
  "use strict";

  var goal = document.getElementById("goalTotal");
  var saved = document.getElementById("goalSaved");
  var monthly = document.getElementById("goalMonthly");
  var out = document.getElementById("plannerResult");

  function plan() {
    var g = parseFloat(goal.value), s = parseFloat(saved.value), m = parseFloat(monthly.value);
    if ([g, s, m].some(isNaN) || g < 0 || s < 0 || m < 0) { out.textContent = "Fill in all three amounts."; return; }
    if (s >= g) { out.textContent = "You have already reached this goal."; return; }
    if (m === 0) { out.textContent = "Add a monthly amount to see a date."; return; }

    var months = Math.ceil((g - s) / m);
    var d = new Date();
    d.setMonth(d.getMonth() + months);
    var when = d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    out.textContent = "About " + months + (months === 1 ? " month" : " months") + " to go. You would get there in " + when + ".";
  }

  [goal, saved, monthly].forEach(function (el) { el.addEventListener("input", plan); });
  plan();

  /* Card limit numbers follow the limit set on the Profile page */
  var SPENT = 1082; // euro spent with cards in the last 30 days
  function limits() {
    var limit = MF.settings.limit;
    var l = document.getElementById("bLimit"), left = document.getElementById("bLeft");
    if (l) l.setAttribute("data-eur", limit);
    if (left) left.setAttribute("data-eur", Math.max(limit - SPENT, 0));
    MF.paint();
  }
  limits();
  document.addEventListener("mf:change", limits);
})();
