/**
 * ReelGrade — transparent analytics grading for short-form video creators.
 *
 * Every formula in this file is documented in docs/FORMULAS.md.
 * No tracking, no network calls, no hidden scoring: the same input
 * always produces the same grade, and every sub-score is returned so
 * creators can see exactly why they got the grade they got.
 *
 * Works in the browser (window.ReelGrade) and in Node (require/import).
 */
(function (global) {
  "use strict";

  /** Benchmarks are heuristics from real creator dashboards, not platform guarantees. */
  var BENCHMARKS = {
    likeRate: { good: 7, label: "Like rate (%)" }, // % of views that liked
    shareRate: { good: 0.3, strong: 1, label: "Share rate (%)" },
    saveRate: { good: 0.3, label: "Save rate (%)" },
    commentRate: { good: 0.1, label: "Comment rate (%)" },
    repostRate: { good: 0.4, label: "Repost rate (%)" },
    watchRatio: { good: 0.5, label: "Average watch time / duration" },
    skipRate: { good: 25, danger: 45, label: "Skip rate, first 3s (%)" },
    nonFollowerShare: { good: 95, label: "Non-follower views (%)" },
  };

  /** Component weights. They sum to 100. See docs/FORMULAS.md for rationale. */
  var WEIGHTS = {
    likeRate: 20,
    shareRate: 20,
    saveRate: 10,
    commentRate: 5,
    repostRate: 5,
    watchRatio: 20,
    skipRate: 10,
    nonFollowerShare: 10,
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function num(value) {
    var n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  /** Percentage of views, e.g. rate(70, 1000) === 7. Returns 0 when views is 0. */
  function rate(part, views) {
    if (!views) return 0;
    return (num(part) / views) * 100;
  }

  /** Linear sub-score: 0 at value 0, 100 at value >= target. */
  function scoreToTarget(value, target) {
    if (target <= 0) return 0;
    return clamp((value / target) * 100, 0, 100);
  }

  /** Inverse sub-score for skip rate: 100 at <= good, 0 at >= danger. */
  function scoreSkipRate(skipRate) {
    var good = BENCHMARKS.skipRate.good;
    var danger = BENCHMARKS.skipRate.danger;
    if (skipRate <= good) return 100;
    if (skipRate >= danger) return 0;
    return clamp(((danger - skipRate) / (danger - good)) * 100, 0, 100);
  }

  function letterGrade(score) {
    if (score >= 90) return "A+";
    if (score >= 80) return "A";
    if (score >= 65) return "B";
    if (score >= 50) return "C";
    if (score >= 40) return "D";
    return "E";
  }

  /**
   * Grade one Reel / short video.
   *
   * @param {object} input
   * @param {number} input.views            Total views (required, > 0)
   * @param {number} [input.likes]
   * @param {number} [input.comments]
   * @param {number} [input.shares]
   * @param {number} [input.saves]
   * @param {number} [input.reposts]
   * @param {number} [input.follows]        New followers from this video
   * @param {number} [input.avgWatchTime]   Seconds
   * @param {number} [input.duration]       Seconds
   * @param {number} [input.skipRate]       % who skipped in first 3 seconds
   * @param {number} [input.nonFollowerShare] % of views from non-followers
   * @returns {{ok:boolean, error?:string, score?:number, grade?:string,
   *            rates?:object, subScores?:object, suggestions?:string[]}}
   *
   * Optional metrics that are missing are excluded and the remaining
   * weights are re-normalised, so a partial dashboard still grades fairly.
   */
  function gradeReel(input) {
    input = input || {};
    var views = num(input.views);
    if (!views) {
      return { ok: false, error: "views must be a number greater than 0" };
    }

    var rates = {
      likeRate: rate(input.likes, views),
      shareRate: rate(input.shares, views),
      saveRate: rate(input.saves, views),
      commentRate: rate(input.comments, views),
      repostRate: rate(input.reposts, views),
      followRate: rate(input.follows, views),
    };

    var duration = num(input.duration);
    var avgWatchTime = num(input.avgWatchTime);
    var watchRatio = duration ? avgWatchTime / duration : null;

    var subScores = {};
    function add(key, score) {
      if (score !== null && Number.isFinite(score)) subScores[key] = Math.round(score * 10) / 10;
    }

    if (input.likes !== undefined) add("likeRate", scoreToTarget(rates.likeRate, BENCHMARKS.likeRate.good));
    if (input.shares !== undefined) add("shareRate", scoreToTarget(rates.shareRate, BENCHMARKS.shareRate.good));
    if (input.saves !== undefined) add("saveRate", scoreToTarget(rates.saveRate, BENCHMARKS.saveRate.good));
    if (input.comments !== undefined) add("commentRate", scoreToTarget(rates.commentRate, BENCHMARKS.commentRate.good));
    if (input.reposts !== undefined) add("repostRate", scoreToTarget(rates.repostRate, BENCHMARKS.repostRate.good));
    if (watchRatio !== null && input.avgWatchTime !== undefined) {
      add("watchRatio", scoreToTarget(watchRatio, BENCHMARKS.watchRatio.good));
    }
    if (input.skipRate !== undefined) add("skipRate", scoreSkipRate(num(input.skipRate)));
    if (input.nonFollowerShare !== undefined) {
      add("nonFollowerShare", scoreToTarget(num(input.nonFollowerShare), BENCHMARKS.nonFollowerShare.good));
    }

    var keys = Object.keys(subScores);
    if (!keys.length) {
      return { ok: false, error: "provide at least one metric besides views" };
    }

    var weightSum = keys.reduce(function (sum, k) { return sum + WEIGHTS[k]; }, 0);
    var weighted = keys.reduce(function (sum, k) { return sum + subScores[k] * WEIGHTS[k]; }, 0);
    var score = Math.round((weighted / weightSum) * 10) / 10;

    return {
      ok: true,
      score: score,
      grade: letterGrade(score),
      rates: roundRates(rates),
      watchRatio: watchRatio === null ? null : Math.round(watchRatio * 1000) / 1000,
      subScores: subScores,
      suggestions: buildSuggestions(input, rates, watchRatio),
    };
  }

  function roundRates(rates) {
    var out = {};
    Object.keys(rates).forEach(function (k) {
      out[k] = Math.round(rates[k] * 1000) / 1000;
    });
    return out;
  }

  function buildSuggestions(input, rates, watchRatio) {
    var tips = [];
    if (input.skipRate !== undefined && num(input.skipRate) >= BENCHMARKS.skipRate.danger) {
      tips.push("Skip rate is in the danger zone (>=45%): rebuild the first 3 seconds — start on the strongest visual or line, no intro/logo.");
    } else if (input.skipRate !== undefined && num(input.skipRate) > BENCHMARKS.skipRate.good) {
      tips.push("Skip rate is above 25%: tighten the opening hook so the payoff is visible in the first 3 seconds.");
    }
    if (input.shares !== undefined && rates.shareRate < 0.1) {
      tips.push("Shares are very low: add one share-worthy beat (a twist, a relatable line, or a 'send this to…' moment) in the middle, not only at the end.");
    }
    if (watchRatio !== null && watchRatio < 0.3) {
      tips.push("Average watch time is under 30% of duration: cut dead seconds, move the climax earlier, or shorten the video.");
    }
    if (input.nonFollowerShare !== undefined && num(input.nonFollowerShare) < 80) {
      tips.push("Most views are from existing followers: the platform is not pushing this to new people yet — check the hook and topic clarity for a cold audience.");
    }
    if (input.likes !== undefined && rates.likeRate >= BENCHMARKS.likeRate.good) {
      tips.push("Like rate is strong (>=7%): this topic/format resonates — consider a Part 2 or a repeat of the same structure.");
    }
    if (input.saves !== undefined && rates.saveRate >= BENCHMARKS.saveRate.good) {
      tips.push("Save rate is healthy: viewers find this worth revisiting — educational or list-style follow-ups may work well.");
    }
    if (!tips.length) {
      tips.push("No single weak point stands out. Keep the same structure and change one variable at a time so you can tell what moved the numbers.");
    }
    return tips;
  }

  var api = {
    gradeReel: gradeReel,
    rate: rate,
    letterGrade: letterGrade,
    BENCHMARKS: BENCHMARKS,
    WEIGHTS: WEIGHTS,
    VERSION: "0.1.0",
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.ReelGrade = api;
})(typeof window !== "undefined" ? window : globalThis);
