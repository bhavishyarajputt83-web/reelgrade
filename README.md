# ReelGrade 🎬

![ReelGrade banner](banner.svg)

**Free, transparent analytics grading for short-form video creators — Hindi + English.**
Apni Reel ka sachha grade jaano: like rate, share rate, skip rate, watch time — sab ek jagah, bina sign-up, bina tracking.

ReelGrade is a small open-source toolkit built by a working creator
([Bhavishya Rajput](https://github.com/bhavishyarajputt83-web), creator of
SHERA_KA_SYSTEM) for other creators who stare at Instagram/Facebook insights
screens and wonder: *"ye video achhi hai ya nahi? Agla step kya hai?"*

## What it does

- **Web calculator** (`index.html`) — plain HTML/CSS/JS, no build step, works
  offline and on GitHub Pages. Enter views, likes, comments, shares, saves,
  reposts, follows, average watch time, duration, skip rate and
  non-follower %; get rates, a letter grade (A+–E), transparent sub-scores
  and concrete next-step suggestions.
- **JS library** (`src/reelgrade.js`) — the same grading logic for Node or
  the browser, with unit tests.
- **Creator resources** (`docs/`) — character-consistency prompt checklist and
  caption/hashtag templates in Hindi/Hinglish + English.

Everything runs **client-side**. Your numbers never leave your device.
There is no analytics, no ads, and no account.

## How the grade works

Every metric is compared against a documented benchmark and scored 0–100;
the final grade is a weighted average (weights in
[docs/FORMULAS.md](docs/FORMULAS.md)). Examples of the benchmarks:

| Signal | Healthy | Danger |
|---|---|---|
| Like rate | ≥ 7% of views | — |
| Share rate | ≥ 0.3% (1%+ is very strong) | near 0 |
| Skip rate (first 3s) | ≤ 25% | ≥ 45% |
| Avg. watch time | ≥ 50% of duration | < 30% of duration |
| Non-follower views | close to 95% | mostly followers |

These are heuristics from real creator dashboards, **not** platform
guarantees. If you disagree with a benchmark, open an issue — that
discussion is exactly what this project is for.

## Quick start

Web app: open `index.html` in any browser, or serve the folder:

```sh
npx serve .
```

Library:

```js
const { gradeReel } = require("./src/reelgrade.js");
const result = gradeReel({
  views: 101804, likes: 5583, comments: 46, shares: 76, saves: 120,
  reposts: 294, follows: 235, avgWatchTime: 40, duration: 88,
  skipRate: 21.5, nonFollowerShare: 89,
});
console.log(result.grade, result.score, result.suggestions);
```

Tests:

```sh
npm test   # node --test, no dependencies
```

## Project status

Version **0.1.0** — first public release. This is a young project; expect
rough edges and please report them. The roadmap lives in
[docs/ROADMAP.md](docs/ROADMAP.md).

## Contributing

Bug reports, benchmark debates, Hindi translations and new creator resources
are all welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) — free to use, copy and modify, including commercially.
