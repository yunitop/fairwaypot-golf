# ⛳ FairwayPot — Golf Scorecard & Side-Game Settlement

A global-first **golf scorecard + automatic skins / stroke-bet / OB settlement PWA**. Enter 18 holes once on the course, and every side game settles itself to exactly zero — with a minimal list of who pays whom, and a shareable result card PNG.

- **Live:** https://fairwaypot-golf.vercel.app/
- **Stack:** zero-build static PWA — vanilla ES modules, hand-written CSS, Canvas 2D share cards, a service worker. No framework, no serverless functions, no tracking.
- **Languages:** English (always the first-visit default) · 한국어 · 日本語 · 中文 (繁體) · Tiếng Việt — switchable instantly from the header.
- **Currencies:** USD `$` · KRW `₩` · JPY `¥` · TWD `NT$` · VND `₫`. Follows the language automatically (`EN→USD`, `KO→KRW`, `JA→JPY`, `ZH→TWD`, `VI→VND`) and stakes rescale to that currency's base unit. Any currency can be picked manually in Settings.

## Features

### 1. ⛳ 1. Scores — 18-hole scorecard
- 2–4 players with name + course handicap (4 sample players are preloaded; one-tap **Load 4 sample players** / **Clear all scores**).
- Per-hole Par selector (3 / 4 / 5), hole chips 1–18, big one-hand **− / +** steppers (54 px).
- Per-player **+ Events** toggle opens **OB, Hazard, Birdie, Eagle, Nearest, Longest** chips (active ones stay visible as small chips).
  - Birdie/Eagle light up automatically from the (net) score; tapping them sets the score to par−1 / par−2 (tap again to return to par).
  - OB / Hazard are per-hole flags; Nearest / Longest are single winners per hole.
- Live **OUT (1–9) · IN (10–18) · TOT · +/− · NET** summary and a hole-by-hole grid, all recalculated instantly.
- Handicaps: course handicap strokes are received on holes by the default stroke index (`7,13,5,15,9,3,17,11,1, 8,14,6,16,10,4,18,12,2`). **Handicap scoring (net)** can be toggled in Settings — when on, every badge and game uses the net score; when off, gross.

### 2. 📖 2. Rules — side games in plain words & auto settlement
Every game below is **zero-sum**, so the balances always add to exactly zero (verified in unit tests and fuzzing). Side games settle only on **complete holes** (every player has a score), in hole order.

| Game | Rule |
|---|---|
| **Stroke Bet** | Every pair of players settles `total stroke difference × stake` (higher total pays the lower). |
| **Skins** | The unique lowest (net) score wins the hole's skin value from **every other player**. Ties carry the value to the next hole when **Carryover** is on; with Carryover off a tied hole is void. Value still carried at the end of the round is dropped. |
| **OB / Hazard Penalty** | Each flag costs the stake. **Pot** mode: the stake goes into a pot paid at the end to the lowest net total (ties split, integer minor units). **Pay each** mode: the offender pays every other player. |
| **Birdie Bonus** | Every other player pays the birdie maker (birdie = exactly par−1). |
| **Eagle Bonus** | Every other player pays the eagle maker (eagle = par−2 or better; an eagle does not also pay a birdie bonus). |
| **Double-up (배판)** | When the previous complete hole hits an enabled trigger, the next hole's skin is worth **2×**: *Birdie* (birdie or better), *Triple bogey+* (par+3 or worse), *Double par / onion (양파)* (par×2 or worse), *Par 3 hole* (the hole itself is a par 3). |
| **Nearest to Pin** | Every other player pays the designated nearest winner. |
| **Longest Drive** | Every other player pays the designated longest winner. |
| **Min Transfers** | Exact minimum number of payments that settles every balance to zero (≤ n−1 transfers; for 4 players the optimum is found by exhaustive search). Example: `Alex → Jordan $5`, `Casey → Jordan $41`, `Casey → Sam $43`. |

Default stakes in the currency's base unit (`base` column):

| Currency | base |
|---|---|
| USD | $1 |
| KRW | ₩1,000 |
| JPY | ¥100 |
| TWD | NT$30 |
| VND | ₫20,000 |

Defaults: stroke 1×, skins 2×, OB 1× (pot), hazard 1× (pot), birdie 1×, eagle 3×, nearest 1×, longest 1×, double-up on with all four triggers.

### 3. 💸 3. Settle — who pays whom + share card
- The charcoal **Who pays whom** banner sits first: minimum transfers, pot line, `Balanced · Σ $0` pill, then the leaderboard (leader = charcoal banner) and the share card.

### 📸 Share Card (inside 3. Settle)
- Crisp **9:16 (1080×1920)** and **1:1 (1080×1080)** result card drawn on Canvas: FairwayPot header + date, leaderboard (rank medal, name, to-par pill, score, net/HCP, signed balance), **Settle up** transfers with the minimum-transfer list, watermark and footer URL.
- **Download PNG** (real PNG download) and **Copy summary** (text summary; uses a synchronous `execCommand('copy')` fallback plus the async Clipboard API).

### 4. 📜 History & Pro
- Every change is saved to `localStorage` automatically. **New Round** archives the current round to History (up to 30 rounds) and starts fresh; History lets you **Load** a past round back into the editor or **Delete** it.
- **FairwayPot Pro** screen: free plan (4 players · 18 holes · skins & stroke bet) vs Pro lifetime **$14.99** placeholder. The checkout button reads `PRO_CHECKOUT_URL` from `config.js`; while it is empty it only shows a "Checkout opens soon" toast — **there is no fake payment**.
- **Settings** (gear in the header): language, currency, theme (Light / Dark / System), handicap scoring toggle, and a two-tap "Reset all data".

## Privacy

- **No personal data**: no names, phone numbers, emails or addresses of any operator are included anywhere in the app.
- All scores and settings live only in the browser's `localStorage`. No account, no analytics, no network calls at runtime.
- If you ever enable ads, they are loaded only when `config.js → ADS.enabled` is set to `true` with your publisher IDs; `ads.txt` is currently a comment-only placeholder.

## PWA

- `manifest.json` (standalone, theme `#F5F7F6`, 192/512/maskable icons, shortcuts) + `sw.js` (precached shell, cache-first assets; cache bumped to `fairwaypot-v3`, network-first for pages) + `apple-touch-icon`.
- Works offline after the first load; installable via "Add to Home Screen" (iOS) / "Install app" (Android/Chrome). Ready to be wrapped as a Play Store TWA later.

## Project structure

```
index.html          App shell (EN meta, manifest, inline theme bootstrap)
styles.css          v3 premium light redesign — #F5F7F6 canvas, white 24px cards, charcoal #1E242B tiles,
                    cool-gray #EEF1F3 tiles, vivid fairway green #18A957, Inter tabular numerals, light + dark
config.js           Runtime placeholders: PRO_CHECKOUT_URL, ADS
js/engine.js        Pure settlement engine (no DOM) — handicaps, skins, double-up, OB/hazard, min transfers
js/i18n.js          EN / KO / JA / ZH-TW / VI strings + currency formatting
js/card.js          Canvas 9:16 & 1:1 share-card renderer
js/app.js           State, localStorage, tabs, rendering, events, share/export
manifest.json, sw.js, icons/, favicon.svg, og-image.png
ads.txt, robots.txt, sitemap.xml, vercel.json
tests/engine.test.mjs   26 node:test unit tests (incl. fuzz + brute-force optimality)
```

## Develop & test

```bash
npm test                 # 26 unit tests (node:test) — settlement engine
npm run serve            # python3 -m http.server 4173 → http://localhost:4173
# Browser E2E (Playwright): work/fairwaypot-v3-e2e.mjs (local, in-process server)
FP_URL=https://fairwaypot-golf.vercel.app/ node work/fairwaypot-v3-e2e.mjs   # live run
```

The E2E drives the real UI at 390×844 and 1280×800 from a Korean-locale browser: first visit must be EN + `$` with zero Hangul, enters all 18 holes by clicking, compares the settlement with the engine, checks min-transfer sums equal zero, downloads the PNG card, switches to KO (currency → KRW, ×1000 stakes), tests players/settings/history/reset, and asserts zero horizontal overflow and zero console errors.

## Deploy

Hosted on Vercel as a pure static site (no build step, no functions, Fluid CPU 0). Pushing to `main` on GitHub redeploys automatically.

- Checkout placeholder → `config.js`
- AdSense placeholder → `config.js` + `ads.txt`
