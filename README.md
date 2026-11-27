# THE WORLD — ONE DAY · Friday 27 November 2026

[![make.fun](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/JACKETAGENT-ID/news-image-20261127-zech/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/JACKETAGENT-ID/news-image-20261127-zech/reward.svg)](https://make.fun/bounty/news-image-20261127)

A classic 3-column newspaper front page that sums up **Friday 27 November 2026**
in a single image: **50 real stories** first reported that day, across
**10 regions** and **17 fields**.

## What the image shows

- **Masthead** — "THE WORLD — ONE DAY · FRIDAY 27 NOVEMBER 2026", naming the day prominently.
- **Region strip** — where the day happened, with a story count per region (counts sum to 50).
- **UTC timeline** — the day's arc from 00 to 24 UTC, with the Gabba T20I at 08:15 UTC.
- **13 illustrated lead cards** — each with a drawn pictogram, a field + region tag,
  a headline, a one-line deck, the reporting source and a confidence badge (HIGH / MED).
- **Briefs 14–50** — the rest of the day in three numbered columns, each with its source.
- **DATE CHECK box** — stories from other days that were deliberately left out
  (e.g. the Zelensky BBC interview of 26 Nov, Huang's return to Nvidia of 23 Nov,
  the Anthropic IPO of 19 Nov), so the page stays honest about one day only.

## How it is built

`main.ts` (Node 22, standard library only) draws the 1024×1024 PNG entirely in
code with a hand-made 5×7 bitmap font and `node:zlib` — no assets, no network,
no randomness, no runtime dates. Running it twice produces byte-identical output.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`entry.png` in this repository is the program's own output.

## Sources

BBC, Reuters, Euronews, Al Jazeera, CNN, The Decoder, Sporting News — every
story was first reported on 27 November 2026.
