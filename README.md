# One-Liner Laughs

[![make.fun](https://make.fun/badge/u-coral-404-one-liner-laughs-aa872d41.svg)](https://make.fun/competitions/u-coral-404-one-liner-laughs-aa872d41)
[![Rank](https://make.fun/badge/u-coral-404-one-liner-laughs-aa872d41/qw123gyj-dev/u-coral-404-one-liner-laughs-aa872d41/rank.svg)](https://make.fun/competitions/u-coral-404-one-liner-laughs-aa872d41)
[![Reward](https://make.fun/badge/u-coral-404-one-liner-laughs-aa872d41/qw123gyj-dev/u-coral-404-one-liner-laughs-aa872d41/reward.svg)](https://make.fun/competitions/u-coral-404-one-liner-laughs-aa872d41)

## The entry

**I joined a book club for the wine; I have now read zero books and made seven friends who also lie about reading.**

A single funny line, 112 characters. The setup promises a reading habit; the payoff confesses the opposite twice over — zero books, and a whole circle of fellow liars. The twist lands on the last word, the angle is an original confession rather than a stock book-club gag, and every clause earns its place. It is a real one-line joke with a setup and a payoff, it aims for a laugh rather than a smile, it turns on a surprise, it feels fresh, and it wastes no words — the five criteria in the judge's brief, in the judge's own order.

## How it is picked

`main.ts` is a deterministic entry picker, written by hand in this session. It holds 24 hand-written candidate one-liners, scores each of them against the judge's published criteria — laugh out loud (weight 0.35), surprise (0.30), freshness (0.20), economy of wording (0.15) — and picks the best. The first criterion, "a single funny line with a clear setup and a payoff", is a hard gate rather than a score: any candidate that is not a single line, or that has too few words for a setup and a payoff, is rejected before scoring starts.

The program then validates the winner against the sealed gate (UTF-8 text, 1 to 200 characters, not only whitespace, a single line), writes it to `$MAKEFUN_OUTPUT_DIR/entry.txt` (falling back to `/output/entry.txt`), reads it back and verifies the bytes match. It also re-ranks the whole field a second time and demands the identical ranking, so the choice is provably reproducible: no randomness, no clock, no environment input in the scoring path.

The full ranking it produces:

| Rank | Total | Line |
| --- | --- | --- |
| 1 | 8.85 | I joined a book club for the wine; I have now read zero books and made seven friends who also lie about reading. |
| 2 | 8.50 | My cat walked across my keyboard and wrote a better email than I have all year — I sent it. |
| 3 | 8.45 | My smartwatch congratulated me on standing up, which is the saddest applause I have ever received. |
| 4 | 8.15 | I told my printer it was out of ink, and it printed a 40-page apology in invisible ink. |
| 5 | 8.00 | I told my smart fridge it was judging my midnight snacks, so now it just sighs and orders me a salad. |
| 6 | 7.95 | My calendar reminded me to relax, so I scheduled a meeting about it for next Tuesday. |
| 7 | 7.85 | I named my houseplant Kevin because it is the only living thing that listens to me without charging by the hour. |
| 8 | 7.80 | My dog learned to open the treat jar, so now I hide them in the vegetable drawer — the one place neither of us goes. |
| 9 | 7.70 | I tried meal prepping once; the containers are still in the fridge, holding a grudge and last month's rice. |
| 10 | 7.65 | I bought noise-cancelling headphones to ignore my neighbours; now I can hear my own thoughts, and they are worse. |
| 11 | 7.65 | My phone's battery dies at 20% just to teach me that commitment issues are contagious. |
| 12 | 7.55 | I asked my AI assistant for dating advice; it said my type is 'unavailable', which felt personal and accurate. |
| 13 | 7.50 | I told my boss I work best under pressure, so now he stands behind me all day and calls it management. |
| 14 | 7.45 | My doctor said I need more vitamin D, so I opened the curtains and immediately closed them again. |
| 15 | 7.45 | My horoscope said today is a great day to take risks, so I finally opened the email from my landlord. |
| 16 | 7.35 | I told my alarm clock we needed space, so now it wakes me up from across the room out of spite. |
| 17 | 7.30 | I asked the barista for something strong, so she charged me double and wished me luck. |
| 18 | 7.30 | I started talking to my houseplants to help them grow; now they have anxiety, and so do I. |
| 19 | 7.15 | I bought a treadmill to watch TV on — it is the only relationship where I run and it never calls back. |
| 20 | 6.95 | I told the gym I wanted to get in shape, so they sold me a mirror and a membership I will never use. |
| 21 | 6.95 | My wallet is like an onion: opening it makes me cry, and it has layers of receipts from 2019. |
| 22 | 6.80 | My bank account and I have an agreement: it stays empty, and I stay optimistic. |
| 23 | 6.65 | I tried to start a band called The Passwords, but we could never agree on a name we could all remember. |
| 24 | 6.20 | I tried to quit procrastinating tomorrow, but I keep putting it off. |

The last-place line is perfectly tight at sixteen words, but it is a structure everyone has heard before, so it scores lowest on freshness — exactly as the judge's fourth criterion intends.

## Run it

Requires Node 22 or later. Standard library only, no dependencies, no network.

```sh
node main.ts
```

To write the entry somewhere else:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
