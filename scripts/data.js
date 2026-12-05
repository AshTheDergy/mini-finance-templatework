/* data.js: made-up card payments, used by Overview, Card activity and Exchange */
(function () {
  "use strict";

  MF.cards = {
    d: { label: "Debit ••4821", name: "Debit card" },
    t: { label: "Travel ••7730", name: "Travel card" }
  };

  /* eur < 0 is a payment, eur > 0 is money in. "foreign" payments are stored in their own currency. */
  MF.tx = [
    { name: "Coffee shop",            cat: "Eating out",    icon: "cup-hot",           date: "2026-12-05", time: "08:42", eur: -4.50,  card: "d" },
    { name: "Grocery store",          cat: "Groceries",     icon: "basket",            date: "2026-12-05", time: "08:15", eur: -38.20, card: "d" },
    { name: "Refund for headphones",  cat: "Refund",        icon: "arrow-return-left", date: "2026-12-04", time: "17:30", eur: 39.90,  card: "d" },
    { name: "Streaming subscription", cat: "Subscriptions", icon: "play-circle",       date: "2026-12-04", time: "06:00", eur: -9.99,  card: "d" },
    { name: "Taxi ride",              cat: "Transport",     icon: "car-front",         date: "2026-12-03", time: "22:10", eur: -11.40, card: "d" },
    { name: "Hotel in Singapore",     cat: "Travel",        icon: "building",          date: "2026-12-03", time: "12:20", foreign: { cur: "SGD", amt: 88.00 }, card: "t" },
    { name: "Concert tickets",        cat: "Fun",           icon: "music-note-beamed", date: "2026-12-02", time: "19:05", eur: -46.00, card: "d" },
    { name: "Online bookshop",        cat: "Shopping",      icon: "book",              date: "2026-12-02", time: "11:48", foreign: { cur: "USD", amt: 24.00 }, card: "t" },
    { name: "Restaurant dinner",      cat: "Eating out",    icon: "egg-fried",         date: "2026-12-01", time: "20:15", eur: -32.60, card: "d" },
    { name: "Phone plan",             cat: "Subscriptions", icon: "phone",             date: "2026-12-01", time: "06:00", eur: -14.00, card: "d" },
    { name: "Card top-up",            cat: "Top-up",        icon: "plus-circle",       date: "2026-11-30", time: "09:12", eur: 300.00, card: "d" },
    { name: "Airport coffee, London", cat: "Eating out",    icon: "cup-hot",           date: "2026-11-29", time: "07:35", foreign: { cur: "GBP", amt: 6.80 }, card: "t" },
    { name: "Monthly transport pass", cat: "Transport",     icon: "train-front",       date: "2026-11-28", time: "07:50", eur: -30.00, card: "d" },
    { name: "Grocery store",          cat: "Groceries",     icon: "basket",            date: "2026-11-27", time: "18:22", eur: -52.75, card: "d" },
    { name: "Harbour cruise, Sydney", cat: "Travel",        icon: "tsunami",           date: "2026-11-26", time: "10:00", foreign: { cur: "AUD", amt: 45.00 }, card: "t" },
    { name: "Clothes shop",           cat: "Shopping",      icon: "handbag",           date: "2026-11-25", time: "15:40", eur: -64.90, card: "d" },
    { name: "Electronics store",      cat: "Shopping",      icon: "headphones",        date: "2026-11-24", time: "13:05", eur: -129.00, card: "d" }
  ];

  /* Work out the euro value of foreign payments with the shared rates */
  MF.tx.forEach(function (t) {
    if (t.foreign) t.eur = -MF.convert(t.foreign.amt, t.foreign.cur, "EUR");
  });

  var LARGE = 100; // euro: payments from this size get a "Large" label

  function dayLabel(iso) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var d = new Date(iso + "T00:00:00");
    var diff = Math.round((today - d) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  /* One payment as a card-style row */
  function rowHtml(t, n) {
    var cur = MF.settings.currency;
    var inn = t.eur > 0;
    var small = t.time;
    if (t.foreign) {
      var native = MF.format(t.foreign.amt, t.foreign.cur);
      small = t.foreign.cur === cur ? native : native + " = " + MF.money(Math.abs(t.eur));
    }
    var large = MF.settings.largeAlert && t.eur <= -LARGE ? '<span class="pill warn">Large payment</span>' : "";
    return '<li class="tx-card" style="--n:' + Math.min(n, 14) + '" data-type="' + (inn ? "income" : "expense") + '" data-card="' + t.card + '" data-amount="' + t.eur.toFixed(2) + '">' +
      '<div class="ico ' + (inn ? "in" : "out") + '"><i class="bi bi-' + t.icon + '" aria-hidden="true"></i></div>' +
      '<div class="tx-main"><strong>' + esc(t.name) + '</strong>' +
      '<div class="tx-meta"><span class="pill">' + esc(t.cat) + '</span><span class="pill card-pill">' + MF.cards[t.card].label + '</span>' + large + '</div></div>' +
      '<div class="tx-amt"><b class="' + (inn ? "pos" : "neg") + '">' + MF.money(t.eur, { sign: true }) + '</b><small' + (t.foreign ? ' class="fx"' : '') + '>' + small + (t.foreign ? " &middot; " + t.time : "") + '</small></div>' +
      '</li>';
  }

  /* Draw payments into a <div>, grouped by day. items = array of MF.tx entries. */
  MF.renderTx = function (box, items) {
    var html = "", last = "", n = 0;
    items.forEach(function (t) {
      var label = dayLabel(t.date);
      if (label !== last) {
        if (last) html += "</ul>";
        html += '<h3 class="tx-day">' + label + '</h3><ul class="tx-list">';
        last = label;
      }
      html += rowHtml(t, n++);
    });
    if (last) html += "</ul>";
    box.innerHTML = html;
  };
})();
