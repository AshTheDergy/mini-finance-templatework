/* rates.js: the one place for exchange rates. Every page uses these (sample rates, 1 EUR = x). */
(function () {
  "use strict";

  window.MF = window.MF || {};

  MF.rates = { EUR: 1, USD: 1.08, GBP: 0.85, AUD: 1.64, SGD: 1.46 };
  MF.names = { EUR: "Euro", USD: "US Dollar", GBP: "British Pound", AUD: "Australian Dollar", SGD: "Singapore Dollar" };
  MF.symbols = { EUR: "€", USD: "$", GBP: "£", AUD: "A$", SGD: "S$" };

  /* Convert an amount between two currencies */
  MF.convert = function (value, from, to) {
    return value / MF.rates[from] * MF.rates[to];
  };

  /* Format a number as money in a given currency, e.g. "S$88.00" */
  MF.format = function (value, cur, decimals) {
    var d = decimals === undefined ? 2 : decimals;
    var n = new Intl.NumberFormat("en-IE", { minimumFractionDigits: d, maximumFractionDigits: d }).format(Math.abs(value));
    return (value < 0 ? "−" : "") + MF.symbols[cur] + n;
  };
})();
