/* exchange.js: rate list, converter and foreign card payments (rates come from rates.js) */
(function () {
  "use strict";

  var amount = document.getElementById("amount");
  var from = document.getElementById("from");
  var to = document.getElementById("to");
  var swap = document.getElementById("swap");
  var result = document.getElementById("result");
  var rateLine = document.getElementById("rateLine");
  var rateList = document.getElementById("rateList");
  var abroad = document.getElementById("abroadList");
  var abroadTotal = document.getElementById("abroadTotal");

  /* Selects and rate list are built from the shared rates */
  var codes = Object.keys(MF.rates);
  [from, to].forEach(function (sel, i) {
    sel.innerHTML = codes.map(function (c) { return '<option value="' + c + '">' + c + " – " + MF.names[c] + "</option>"; }).join("");
    sel.value = i === 0 ? "EUR" : (MF.settings.currency !== "EUR" ? MF.settings.currency : "USD");
  });

  rateList.innerHTML = codes.map(function (c) {
    return '<li class="row-item"><img class="flag" src="images/flags/' + c.toLowerCase() + '.png" alt=""><div class="grow"><strong>' + MF.names[c] + "</strong><span>" + c + '</span></div>' +
      '<div class="money">' + MF.rates[c].toFixed(4) + "<small>per 1 EUR</small></div>" +
      '<div class="money d-none d-sm-block">' + (1 / MF.rates[c]).toFixed(4) + "<small>EUR per 1 " + c + "</small></div></li>";
  }).join("");

  function convert() {
    var value = parseFloat(amount.value);
    if (isNaN(value) || value < 0) {
      result.textContent = "Enter an amount";
      rateLine.textContent = "";
      return;
    }
    result.textContent = MF.format(MF.convert(value, from.value, to.value), to.value);
    rateLine.textContent = "1 " + from.value + " = " + MF.convert(1, from.value, to.value).toFixed(4) + " " + to.value;
  }

  swap.addEventListener("click", function () {
    var tmp = from.value; from.value = to.value; to.value = tmp;
    convert();
  });
  [amount, from, to].forEach(function (el) { el.addEventListener("input", convert); });
  convert();

  /* Foreign card payments, with what they cost in the display currency */
  function drawAbroad() {
    var foreign = MF.tx.filter(function (t) { return t.foreign; });
    MF.renderTx(abroad, foreign);
    var total = 0;
    foreign.forEach(function (t) { total += -t.eur; });
    abroadTotal.setAttribute("data-eur", total);
    MF.paint();
  }
  drawAbroad();
  document.addEventListener("mf:change", function (e) { if (e.detail.key === "currency") drawAbroad(); });
})();
