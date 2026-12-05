/* transactions.js: Card activity page: filters, card filter, live search, totals */
(function () {
  "use strict";

  var box = document.getElementById("txBox");
  var search = document.getElementById("txSearch");
  var emptyMsg = document.getElementById("txEmpty");
  var countEl = document.getElementById("txCount");
  var incomeEl = document.getElementById("txIncome");
  var spentEl = document.getElementById("txSpent");
  var typeBtns = document.querySelectorAll("[data-filter]");
  var cardBtns = document.querySelectorAll("[data-card]");
  var type = "all", card = "all";

  function matches(t, q) {
    var okType = type === "all" || (type === "income" ? t.eur > 0 : t.eur < 0);
    var okCard = card === "all" || t.card === card;
    var text = (t.name + " " + t.cat + " " + MF.cards[t.card].label).toLowerCase();
    return okType && okCard && (!q || text.indexOf(q) !== -1);
  }

  function apply() {
    var q = (search.value || "").trim().toLowerCase();
    var shown = MF.tx.filter(function (t) { return matches(t, q); });
    var income = 0, spent = 0;

    MF.renderTx(box, shown);
    shown.forEach(function (t) { if (t.eur > 0) income += t.eur; else spent += -t.eur; });

    countEl.textContent = shown.length;
    incomeEl.setAttribute("data-eur", income);
    spentEl.setAttribute("data-eur", spent);
    emptyMsg.classList.toggle("show", shown.length === 0);
    MF.paint();
  }

  function pressed(buttons, btn) {
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
  }

  typeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () { type = btn.getAttribute("data-filter"); pressed(typeBtns, btn); apply(); });
  });
  cardBtns.forEach(function (btn) {
    btn.addEventListener("click", function () { card = btn.getAttribute("data-card"); pressed(cardBtns, btn); apply(); });
  });
  search.addEventListener("input", apply);
  document.addEventListener("mf:change", function (e) {
    if (e.detail.key === "currency" || e.detail.key === "largeAlert") apply();
  });
  apply();
})();
