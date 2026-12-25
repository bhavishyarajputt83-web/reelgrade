"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { gradeReel, rate, letterGrade, WEIGHTS } = require("../src/reelgrade.js");

test("rate computes percentage of views", () => {
  assert.ok(Math.abs(rate(70, 1000) - 7) < 1e-9);
  assert.equal(rate(0, 1000), 0);
  assert.equal(rate(5, 0), 0);
});

test("weights sum to 100", () => {
  assert.equal(Object.values(WEIGHTS).reduce((a, b) => a + b, 0), 100);
});

test("rejects missing views", () => {
  assert.equal(gradeReel({ likes: 10 }).ok, false);
  assert.equal(gradeReel({ views: 0, likes: 10 }).ok, false);
});

test("rejects views with no other metric", () => {
  assert.equal(gradeReel({ views: 1000 }).ok, false);
});

// A real-shaped example: strong Reel (high like rate, good watch time,
// low skip, mostly non-followers, weak shares).
test("grades a strong reel highly but flags weak shares", () => {
  const r = gradeReel({
    views: 101804, likes: 5583, comments: 46, shares: 76, saves: 120,
    reposts: 294, follows: 235, avgWatchTime: 40, duration: 88,
    skipRate: 21.5, nonFollowerShare: 89,
  });
  assert.equal(r.ok, true);
  assert.ok(r.score >= 65, `score ${r.score}`);
  assert.ok(["A+", "A", "B"].includes(r.grade));
  assert.equal(r.rates.likeRate, 5.484);
  assert.ok(r.suggestions.some((s) => s.includes("Shares are very low")));
});

test("grades a weak reel low and suggests hook fix", () => {
  const r = gradeReel({
    views: 5000, likes: 40, comments: 1, shares: 0, saves: 2,
    avgWatchTime: 6, duration: 60, skipRate: 58, nonFollowerShare: 35,
  });
  assert.equal(r.ok, true);
  assert.ok(r.score < 40, `score ${r.score}`);
  assert.ok(r.suggestions.some((s) => s.includes("danger zone")));
});

test("partial input re-normalises weights", () => {
  const r = gradeReel({ views: 1000, likes: 70 }); // 7% like rate = full marks
  assert.equal(r.ok, true);
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A+");
});

test("letter grade boundaries", () => {
  assert.equal(letterGrade(90), "A+");
  assert.equal(letterGrade(80), "A");
  assert.equal(letterGrade(65), "B");
  assert.equal(letterGrade(50), "C");
  assert.equal(letterGrade(40), "D");
  assert.equal(letterGrade(39.9), "E");
});

test("score is deterministic", () => {
  const input = { views: 10000, likes: 500, shares: 30, skipRate: 20 };
  assert.deepEqual(gradeReel(input), gradeReel(input));
});
