# Changelog

All notable changes to ReelGrade are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/);
versions follow [Semantic Versioning](https://semver.org/).

## [0.1.0] — Unreleased

### Added
- Web grade calculator (`index.html`): views, likes, comments, shares,
  saves, reposts, follows, average watch time, duration, skip rate and
  non-follower % in; rates, letter grade, transparent sub-scores and
  next-step suggestions out. Hindi + English UI, no build step, no tracking.
- JS library (`src/reelgrade.js`) with the same grading logic for Node and
  browser, plus unit tests (`node --test`) and GitHub Actions CI.
- Documented formulas and benchmarks (`docs/FORMULAS.md`).
- Creator resources: character-consistency prompt checklist and
  caption/hashtag templates in Hindi/Hinglish + English (`docs/`).
- Repo hygiene: README, MIT license, contributing guide, code of conduct,
  security policy, issue/PR templates, roadmap.
