# TrueDeal Radar — Real Black Friday Deals, Checked Nov 27, 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/imusic-487/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/imusic-487/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site for Black Friday 2026 (Nov 27 – Cyber Monday Nov 30) with **24 real deals** the builder found and checked on **Nov 27, 2026, 08:15 UTC**. Each deal shows the product, its store, a link to the product at that store, the sale price, the usual price, the discount, when the price was checked, and the source that quoted it — plus an honest verdict on whether it is really a deal.

Entry for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01) ($250, top 20 share it).

## What it does

- **24 verified deals** across 5 stores (Amazon, Best Buy, Newegg, Target, Walmart) and 10 categories: Audio, Laptops, Phones, TVs, Gaming, Smart home, Home, Kitchen, Wearables, Components.
- **Search and filters that work**: text search, category, store, minimum discount, sort (biggest % off / biggest $ saved / lowest / highest price), and a "True lows only" toggle.
- **"Is it really a deal" verdict on every card**, computed from the deal's own two prices: TRUE LOW (50%+ off), STRONG DEAL (30–49%), SOLID DEAL (15–29%), MODEST (under 15% — a routine sale wearing a Black Friday badge).
- **Deal detail pages** (`#/deal/<id>`) with the price math, the verdict's reasoning, the source and check time, a same-product comparison across stores where another price was quoted, and how to re-check the price at the store before buying.
- **Pure static files, zero network requests**: no framework, no fetched data, no images — the deals live in `app/deals.js`. Works on desktop and phone.

## How the deals were checked

Every price was read on Nov 27, 2026 between 08:12 and 08:15 UTC from the source named on its card: Benzinga via TradingView's Black Friday tech roundup (published Nov 27, 05:34 UTC), CNN Underscored (Nov 26), DansDeals' Walmart roundup (Nov 27), FlashDealFeed's Target list (prices checked Nov 25), and TechResearchOnline (via Tom's Guide / Gizmodo). Store links go to each store's own search for the exact product. Prices move during Black Friday week — the site says so on every page.

## Run it

```sh
node serve.ts            # http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts` (the kit's copy, unchanged).

## Layout

- `main.ts` — the hand-in program
- `app/index.html` — the page shell
- `app/style.css` — all styling
- `app/main.js` — boot + hash routing
- `app/render.js` — the deal board, filters and sorting
- `app/detail.js` — the deal evidence page
- `app/verdict.js` — discount math and the verdict tiers
- `app/deals.js` — the 24 checked deals
- `screenshots/` — renders of the site in desktop Chrome and at phone size
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
