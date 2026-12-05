/* charts.js: Overview page charts (ApexCharts), shown in the display currency */
(function () {
  "use strict";
  if (typeof ApexCharts === "undefined") return;

  var font = "DM Sans, system-ui, sans-serif";
  var colors = { amber: "#e8960c", sea: "#13666e", ink: "#061523", mist: "#7fb5b3", rust: "#a8420f", slate: "#4a6a82", gold: "#8a5a00" };

  var months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var debit  = [820, 860, 790, 930, 880, 740];   // euro
  var travel = [360, 380, 315, 460, 330, 342];   // euro (December = last 30 days, 1,082 in total)

  var cats = [
    ["Groceries", 286], ["Eating out", 164], ["Transport", 92], ["Fun", 118],
    ["Subscriptions", 73], ["Shopping", 142], ["Travel", 207]
  ];

  var charts = [];
  var first = true;

  function conv(v) { return Math.round(MF.convert(v, "EUR", MF.settings.currency)); }
  function money(v) { return MF.format(v, MF.settings.currency, 0); }

  function draw() {
    charts.forEach(function (c) { c.destroy(); });
    charts = [];
    var anim = { enabled: first && !MF.reduced(), speed: 900 };
    first = false;

    var bar = document.querySelector("#chart-cashflow");
    if (bar) {
      var c1 = new ApexCharts(bar, {
        chart: { type: "bar", height: 300, fontFamily: font, toolbar: { show: false }, animations: anim },
        series: [
          { name: "Debit card",  data: debit.map(conv) },
          { name: "Travel card", data: travel.map(conv) }
        ],
        xaxis: { categories: months, axisBorder: { show: false }, axisTicks: { show: false }, labels: { style: { colors: "#2c4256" } } },
        yaxis: { labels: { formatter: money, style: { colors: "#2c4256" } } },
        colors: [colors.sea, colors.amber],
        plotOptions: { bar: { columnWidth: "52%", borderRadius: 6 } },
        dataLabels: { enabled: false },
        stroke: { show: true, width: 3, colors: ["transparent"] },
        grid: { borderColor: "#c4d2ce", strokeDashArray: 4 },
        legend: { position: "top", horizontalAlign: "left", markers: { radius: 12 } },
        tooltip: { y: { formatter: money } }
      });
      c1.render(); charts.push(c1);
    }

    var pie = document.querySelector("#chart-categories");
    if (pie) {
      var c2 = new ApexCharts(pie, {
        chart: { type: "donut", height: 300, fontFamily: font, animations: anim },
        series: cats.map(function (c) { return conv(c[1]); }),
        labels: cats.map(function (c) { return c[0]; }),
        colors: [colors.sea, colors.amber, colors.mist, colors.ink, colors.gold, colors.rust, colors.slate],
        stroke: { width: 3, colors: ["#ffffff"] },
        dataLabels: { enabled: false },
        legend: { position: "bottom", markers: { radius: 12 } },
        plotOptions: { pie: { donut: { size: "66%", labels: { show: true, total: { show: true, label: "Spent", formatter: function () { return money(conv(1082)); } } } } } },
        tooltip: { y: { formatter: money } }
      });
      c2.render(); charts.push(c2);
    }
  }

  draw();
  document.addEventListener("mf:change", function (e) { if (e.detail.key === "currency") draw(); });
})();
