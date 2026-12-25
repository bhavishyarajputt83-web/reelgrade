"use strict";
/* ReelGrade web UI. All calculation happens locally via src/reelgrade.js. */
(function () {
  var form = document.getElementById("grade-form");
  var result = document.getElementById("result");

  var EXAMPLE = {
    views: 101804, likes: 5583, comments: 46, shares: 76, saves: 120,
    reposts: 294, follows: 235, avgWatchTime: 40, duration: 88,
    skipRate: 21.5, nonFollowerShare: 89,
  };

  document.getElementById("example").addEventListener("click", function () {
    Object.keys(EXAMPLE).forEach(function (k) {
      if (form.elements[k]) form.elements[k].value = EXAMPLE[k];
    });
    form.requestSubmit();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var input = {};
    ["views", "likes", "comments", "shares", "saves", "reposts", "follows",
     "avgWatchTime", "duration", "skipRate", "nonFollowerShare"].forEach(function (k) {
      var v = form.elements[k].value.trim();
      if (v !== "") input[k] = Number(v);
    });

    var r = window.ReelGrade.gradeReel(input);
    if (!r.ok) {
      result.innerHTML = "<p>⚠️ " + escapeHtml(r.error) + "</p>";
      return;
    }

    var rows = [
      ["Like rate", r.rates.likeRate + "%"],
      ["Share rate", r.rates.shareRate + "%"],
      ["Save rate", r.rates.saveRate + "%"],
      ["Comment rate", r.rates.commentRate + "%"],
      ["Repost rate", r.rates.repostRate + "%"],
      ["Follow rate", r.rates.followRate + "%"],
    ].map(function (row) {
      return "<tr><td>" + row[0] + "</td><td>" + row[1] + "</td></tr>";
    }).join("");

    var subRows = Object.keys(r.subScores).map(function (k) {
      return "<tr><td>" + k + "</td><td>" + r.subScores[k] + " / 100</td></tr>";
    }).join("");

    var tips = r.suggestions.map(function (s) {
      return "<li>" + escapeHtml(s) + "</li>";
    }).join("");

    result.innerHTML =
      '<div class="grade-big">' + r.grade + "</div>" +
      "<p><strong>Score: " + r.score + " / 100</strong></p>" +
      "<h3>Rates</h3><table>" + rows + "</table>" +
      "<h3>Sub-scores (transparent)</h3><table>" + subRows + "</table>" +
      "<h3>Agla step / Next steps</h3><ul>" + tips + "</ul>";
    result.scrollIntoView({ behavior: "smooth" });
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
})();
