# Formulas — grade kaise banta hai

ReelGrade ka pura scoring yahan documented hai. Code `src/reelgrade.js` me hai;
agar document aur code me farq dikhe to issue kholo — wo bug hai.

## Rates

Sab rates views ke percentage hain:

```
likeRate    = likes    / views × 100
shareRate   = shares   / views × 100
saveRate    = saves    / views × 100
commentRate = comments / views × 100
repostRate  = reposts  / views × 100
followRate  = follows  / views × 100   (report hota hai, score me nahi)
watchRatio  = avgWatchTime / duration
```

## Sub-scores (0–100)

Har metric ko ek benchmark "target" se compare karke linear score milta hai:
value 0 par score 0, target par ya usse upar score 100.

| Metric | Target (100 marks) | Weight |
|---|---|---|
| Like rate | 7% | 20 |
| Share rate | 0.3% (1%+ = bahut strong) | 20 |
| Save rate | 0.3% | 10 |
| Comment rate | 0.1% | 5 |
| Repost rate | 0.4% | 5 |
| Watch ratio | 0.5 (aadhi video) | 20 |
| Skip rate | ≤25% = 100, ≥45% = 0, beech me linear | 10 |
| Non-follower share | 95% | 10 |

Weights ka total 100 hai. Like rate, share rate aur watch time ko sabse
zyada weight isliye hai kyunki creator dashboards me yahi teen signals
sabse zyada batate hain ki platform video ko aage push karega ya nahi.

Jo metric tum nahi doge, wo score se bahar ho jata hai aur bache hue
weights re-normalise ho jate hain — partial data par bhi grade fair rehta hai.

## Final grade

```
score = Σ(subScore × weight) / Σ(weights of provided metrics)
```

| Score | Grade |
|---|---|
| 90–100 | A+ |
| 80–89 | A |
| 65–79 | B |
| 50–64 | C |
| 40–54 | D |
| 0–39 | E |

## Benchmarks kahan se aaye?

Ye heuristics ek working creator ke real dashboards se aaye hain
(million-view Reels ke patterns: skip <25%, like rate 7%+, share rate
0.3%+ strong, non-followers 95% ke paas matlab push chal raha hai).
Ye platform ke official numbers **nahi** hain aur viral hone ki guarantee
nahi dete. Apne data se benchmark galat lage to issue me numbers ke saath
batao — project isi debate se behtar hoga.
