/* FairwayPot v3 — brand assets (icons + og-image) rendered with Playwright + Inter.
 * Usage: node tools/tools_make_brand.mjs
 * Requires the local Inter woff2 files in ./fonts and playwright-core at /workspace/.tools/pw.
 */
import { chromium } from '/workspace/.tools/pw/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT_ICONS = path.join(ROOT, 'icons');
const EXE = process.env.PW_EXE || '/workspace/.tools/pw-browsers/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell';
fs.mkdirSync(OUT_ICONS, { recursive: true });

const inter = fs.readFileSync(path.join(ROOT, 'fonts', 'Inter-var-latin.woff2')).toString('base64');
const FONT = `@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;src:url(data:font/woff2;base64,${inter}) format('woff2');}
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Inter',Helvetica,Arial,sans-serif;font-weight:600;background:#F5F7F6;color:#14191F;-webkit-font-smoothing:antialiased;overflow:hidden;}`;

const GREEN = '#18A957', GREEN_DEEP = '#12994D', CHARCOAL = '#1E242B', GOLD = '#FFD87A', TILE = '#EEF1F3', MUTED = '#7A8794', CORAL = '#D9463A';

function flagSvg(size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#31CF80"/><stop offset="1" stop-color="#12994D"/></linearGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#g)"/>
    <path d="M40 76V24" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M41 24.5l26 9.5-26 9.5z" fill="${GOLD}"/>
    <circle cx="69" cy="66" r="7" fill="#fff"/>
    <path d="M27 77c7-3.4 15-3.4 22 0" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5" fill="none"/>
  </svg>`;
}

function iconHtml(size, mode) {
  // mode: icon (rounded tile, transparent corners) · maskable / touch (full-bleed green)
  const radius = mode === 'icon' ? Math.round(size * 0.23) : 0;
  const art = Math.round(size * (mode === 'icon' ? 0.9 : 0.66));
  return `<style>${FONT} html,body{background:transparent;}</style>
  <div style="width:${size}px;height:${size}px;background:${mode === 'icon' ? 'transparent' : 'linear-gradient(135deg,#1FB661,#12994D)'};border-radius:${radius}px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
    ${flagSvg(art)}
  </div>`;
}

function ogHtml() {
  const rows = [
    ['1', 'Sam', '87', '−1', '+$43', true],
    ['2', 'Alex', '80', 'E', '−$5', false],
    ['3', 'Jordan', '85', '+1', '+$46', false],
    ['4', 'Casey', '100', '+8', '−$84', false],
  ];
  const rowHtml = rows.map(([rk, nm, sc, tp, bal, first]) => `
    <div class="tr" style="${first ? `background:${CHARCOAL};color:#fff;` : `background:${TILE};`}">
      <span class="rk" style="${first ? 'background:linear-gradient(135deg,#EDD08A,#C8A24A);color:#2B1E05;' : ''}">${rk}</span>
      <span class="av">${nm[0]}</span>
      <span class="nm">${nm}${first ? '<small>Leader</small>' : ''}</span>
      <span class="tp" style="${tp === '−1' ? 'background:#E2F5EA;color:#0E8044;' : tp.startsWith('+') ? 'background:#FCE8E5;color:#C23F33;' : 'background:#E4E8EB;color:#7A8794;'}">${tp}</span>
      <span class="sc">${sc}</span>
      <span class="bal" style="color:${bal.startsWith('+') ? (first ? '#5BE39B' : '#12994D') : '#D9463A'}">${bal}</span>
    </div>`).join('');
  return `<style>${FONT}
    body{width:1200px;height:630px;background:#F5F7F6;position:relative;}
    .pad{position:absolute;left:64px;top:54px;width:560px;}
    .brand{display:flex;align-items:center;gap:14px;}
    .brand b{font-size:44px;font-weight:700;letter-spacing:-.03em;}
    .head{margin-top:36px;font-size:58px;line-height:1.04;font-weight:700;letter-spacing:-.03em;}
    .head em{font-style:normal;color:${GREEN_DEEP};}
    .desc{margin-top:16px;font-size:21px;font-weight:500;color:${MUTED};line-height:1.45;}
    .chips{display:flex;gap:8px;margin-top:24px;flex-wrap:wrap;}
    .chip{background:#fff;border-radius:999px;padding:9px 16px;font-size:16px;font-weight:600;color:#3A444E;box-shadow:0 2px 10px rgba(16,28,40,.06);}
    .url{position:absolute;left:64px;bottom:44px;font-size:17px;color:${MUTED};font-weight:550;}
    .card{position:absolute;right:56px;top:50px;width:480px;background:#fff;border-radius:30px;padding:22px;box-shadow:0 14px 40px rgba(16,28,40,.12);}
    .who{background:${CHARCOAL};color:#fff;border-radius:22px;padding:18px 18px 16px;}
    .who small{font-size:12px;letter-spacing:.12em;color:#6FD89E;font-weight:700;}
    .who h3{font-size:26px;font-weight:700;margin-top:4px;letter-spacing:-.02em;}
    .trr{display:flex;align-items:center;background:rgba(255,255,255,.07);border-radius:12px;padding:9px 12px;margin-top:8px;font-size:16px;font-weight:650;}
    .trr span.amt{margin-left:auto;color:#5BE39B;font-size:19px;font-weight:700;}
    .trr i{font-style:normal;color:#4ADE8B;margin:0 8px;}
    .pill{display:inline-block;margin-top:12px;background:${GREEN};border-radius:999px;padding:6px 13px;font-size:13px;font-weight:650;}
    .tr{display:flex;align-items:center;gap:8px;border-radius:14px;padding:9px 10px;margin-top:7px;}
    .rk{width:24px;height:24px;border-radius:50%;background:#fff;color:${MUTED};display:grid;place-items:center;font-size:12px;font-weight:700;flex:none;}
    .av{width:30px;height:30px;border-radius:50%;background:#D6F0E0;color:#0E7A42;display:grid;place-items:center;font-size:12px;font-weight:700;flex:none;}
    .nm{flex:1;font-size:16px;font-weight:650;display:flex;align-items:center;gap:6px;}
    .nm small{font-size:9px;letter-spacing:.06em;text-transform:uppercase;background:linear-gradient(135deg,#EDD08A,#C8A24A);color:#2B1E05;border-radius:999px;padding:2px 6px;}
    .tp{font-size:11px;font-weight:700;border-radius:999px;padding:2px 7px;}
    .sc{font-size:16px;font-weight:700;width:34px;text-align:right;}
    .bal{font-size:17px;font-weight:700;width:62px;text-align:right;}
  </style>
  <div class="pad">
    <div class="brand">${flagSvg(64)}<b>FairwayPot</b></div>
    <div class="head">Golf scorecard &amp;<br><em>who pays whom</em>, settled.</div>
    <div class="desc">Enter scores once. Skins, stroke bet, OB/hazard and birdie bonuses settle themselves to zero.</div>
    <div class="chips"><span class="chip">1. Scores</span><span class="chip">2. Rules</span><span class="chip">3. Settle</span><span class="chip">Share card PNG</span></div>
  </div>
  <div class="url">fairwaypot-golf.vercel.app</div>
  <div class="card">
    <div class="who">
      <small>3. SETTLE · MIN TRANSFERS</small>
      <h3>Who pays whom</h3>
      <div class="trr"><b>Alex</b><i>→</i><b>Jordan</b><span class="amt">$5</span></div>
      <div class="trr"><b>Casey</b><i>→</i><b>Jordan</b><span class="amt">$41</span></div>
      <div class="trr"><b>Casey</b><i>→</i><b>Sam</b><span class="amt">$43</span></div>
      <span class="pill">✓ Balanced · net $0</span>
    </div>
    ${rowHtml}
  </div>`;
}

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
const page = await browser.newPage({ deviceScaleFactor: 1 });

async function shoot(html, w, h, outPath, transparent) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(120);
  await page.screenshot({ path: outPath, omitBackground: !!transparent, clip: { x: 0, y: 0, width: w, height: h } });
  console.log('wrote', outPath);
}

await shoot(iconHtml(192, 'icon'), 192, 192, path.join(OUT_ICONS, 'icon-192.png'), true);
await shoot(iconHtml(512, 'icon'), 512, 512, path.join(OUT_ICONS, 'icon-512.png'), true);
await shoot(iconHtml(512, 'maskable'), 512, 512, path.join(OUT_ICONS, 'icon-maskable-512.png'), false);
await shoot(iconHtml(180, 'touch'), 180, 180, path.join(OUT_ICONS, 'apple-touch-icon.png'), false);
await shoot(ogHtml(), 1200, 630, path.join(ROOT, 'og-image.png'), false);
await browser.close();
