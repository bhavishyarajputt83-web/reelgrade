# Contributing to ReelGrade

Dhanyavaad! ReelGrade ek chhota, creator-run open-source project hai.
Har tarah ka contribution welcome hai — code, docs, Hindi translation,
benchmark par debate, ya sirf ek achha bug report.

## Ways to contribute

- **Report a bug** — use the Bug report issue template. Include the numbers
  you entered and what you expected vs. what you got.
- **Suggest a feature** — use the Feature request template. Explain the
  creator problem it solves, not just the feature.
- **Debate a benchmark** — if your dashboard data says a benchmark in
  `docs/FORMULAS.md` is wrong, open an issue with (anonymised) numbers.
  Real data beats opinions here.
- **Translate** — Hindi/Hinglish strings live in `index.html` and `docs/`.
  Other Indian languages are very welcome.
- **Add creator resources** — checklists and templates in `docs/`, written
  from your own experience. No copied content from paid courses.

## Development

No build step, no dependencies.

```sh
npm test        # unit tests (node --test)
npx serve .     # try the web app locally
```

- Grading logic lives in `src/reelgrade.js`. Any change to formulas or
  benchmarks must update `docs/FORMULAS.md` and the tests in the same PR.
- Keep the web app dependency-free: no CDN scripts, no trackers, no fonts
  loaded from third parties. It must work offline and on GitHub Pages.
- User data must never leave the device. PRs that add analytics or network
  calls with user numbers will not be merged.

## Pull requests

1. Fork, branch, make your change.
2. Run `npm test`.
3. Fill in the PR template: what changed, why, and how you tested it.
4. Small PRs get reviewed faster than big ones.

## Code of conduct

Be kind. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
