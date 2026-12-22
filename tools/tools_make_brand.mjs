/* FairwayPot — RALLY-family brand assets (icons + og-image) rendered with Playwright + Archivo.
 * Usage: node tools/tools_make_brand.mjs
 * Requires the local Archivo woff2 files in ./fonts and playwright-core at /workspace/.tools/pw.
 */
import { chromium } from '/workspace/.tools/pw/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT_ICONS = path.join(ROOT, 'icons');
const EXE = process.env.PW_EXE || '/workspace/.tools/pw-browsers/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell';
fs.mkdirSync(OUT_ICONS, { recursive: true });

const archivo = fs.readFileSync(path.join(ROOT, 'fonts', 'Archivo-var-latin.woff2')).toString('base64');
const FONT = `@font-face{font-family:'Archivo';font-style:normal;font-weight:600 900;font-stretch:62% 100%;src:url(data:font/woff2;base64,${archivo}) format('woff2');}
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Archivo',Helvetica,Arial,sans-serif;font-weight:900;background:#FFFCF2;color:#252422;-webkit-font-smoothing:antialiased;overflow:hidden;}`;

const PAPER = '#FFFCF2', INK = '#252422', GREEN = '#0E7A45', FLAME = '#EB5E28', FLAG = '#F2C14E', STONE = '#CCC5B9';

function iconHtml(size, mode) {
  // icon = RALLY-style rounded ink tile with transparent corners · maskable/touch = full-bleed ink
  const radius = mode === 'icon' ? `${Math.round(size * 0.23)}px` : '0';
  const tile = mode === 'maskable' ? Math.round(size * 0.8) : size;
  const fs = Math.round(tile * 0.86);
  const dot = Math.round(tile * 0.16);
  const inside = `<div style="position:absolute;left:${Math.round(tile * 0.08)}px;top:0;bottom:0;display:flex;align-items:center;font-size:${fs}px;line-height:.8;font-stretch:66%;letter-spacing:-.04em;color:${PAPER};padding-left:${Math.round(tile * 0.1)}px;">F</div>
      <div style="position:absolute;right:${Math.round(tile * 0.15)}px;bottom:${Math.round(tile * 0.15)}px;width:${dot}px;height:${dot}px;background:${GREEN};"></div>`;
  const outerBg = mode === 'maskable' ? INK : mode === 'touch' ? INK : 'transparent';
  const innerBg = mode === 'maskable' ? 'transparent' : INK;
  return `<style>${FONT} html,body{background:transparent;}</style>
  <div style="width:${size}px;height:${size}px;background:${outerBg};display:flex;align-items:center;justify-content:center;overflow:hidden;">
    <div style="position:relative;width:${tile}px;height:${tile}px;border-radius:${mode === 'icon' ? radius : '0'};background:${innerBg};overflow:hidden;">${inside}</div>
  </div>`;
}

function ogHtml() {
  const rows = [
    ['1', 'Sam', '87', '−1', '+$43', true],
    ['2', 'Alex', '80', 'E', '−$5', false],
    ['3', 'Jordan', '85', '+1', '+$46', false],
    ['4', 'Casey', '100', '+8', '−$86', false],
  ];
  const chips = ['Skins', 'Stroke bet', 'OB / Hazard', 'Birdie bonus', 'Min transfers'];
  return `<style>${FONT}
    body{width:1200px;height:630px;background:${PAPER};position:relative;}
    .frame{position:absolute;inset:7px;border:14px solid ${INK};}
    .pad{position:absolute;left:56px;top:44px;right:56px;}
    .brand{display:flex;align-items:center;gap:22px;}
    .tile{position:relative;width:88px;height:88px;border-radius:20px;background:${INK};}
    .tile b{position:absolute;left:26px;top:8px;font-size:76px;line-height:.9;font-stretch:66%;letter-spacing:-.04em;color:${PAPER};}
    .tile i{position:absolute;right:13px;bottom:13px;width:15px;height:15px;background:${GREEN};}
    .word{font-size:64px;font-stretch:68%;letter-spacing:-.05em;line-height:1;}
    .sub{font-size:22px;letter-spacing:.26em;color:${GREEN};margin-top:4px;}
    .head{margin-top:34px;font-size:74px;line-height:.94;font-stretch:70%;letter-spacing:-.045em;}
    .head em{font-style:normal;color:${GREEN};}
    .desc{margin-top:16px;font-size:22px;font-weight:700;color:#5a544d;letter-spacing:-.01em;line-height:1.4;}
    .chips{display:flex;gap:8px;margin-top:22px;flex-wrap:wrap;}
    .chip{border:2.5px solid ${INK};padding:7px 12px;font-size:16px;letter-spacing:-.01em;}
    .url{position:absolute;left:56px;bottom:40px;font-size:18px;letter-spacing:.02em;opacity:.6;}
    .table{position:absolute;right:56px;top:44px;width:420px;border:3px solid ${INK};background:${PAPER};}
    .tr{display:flex;align-items:center;gap:12px;padding:13px 16px;border-top:2px solid rgba(37,36,34,.22);}
    .tr:first-child{border-top:0;}
    .rk{width:36px;font-size:30px;font-stretch:70%;color:${INK};}
    .rk.top{color:${GREEN};}
    .nm{flex:1;font-size:23px;letter-spacing:-.03em;}
    .tp{font-size:14px;padding:3px 7px;background:${STONE};color:${INK};}
    .tp.g{background:${GREEN};color:${PAPER};}
    .tp.f{background:${FLAME};color:${INK};}
    .sc{width:58px;text-align:right;font-size:30px;font-stretch:80%;}
    .bal{width:82px;text-align:right;font-size:21px;font-stretch:84%;}
    .bal.p{color:${GREEN};} .bal.n{color:${FLAME};}
    .band{position:absolute;right:56px;top:404px;width:420px;background:${GREEN};color:${PAPER};padding:20px 18px 18px;}
    .band .cap{font-size:15px;letter-spacing:.2em;opacity:.9;}
    .band .big{font-size:40px;font-stretch:70%;letter-spacing:-.04em;margin-top:8px;line-height:1;}
    .band .sm{font-size:16px;margin-top:10px;opacity:.82;}
  </style>
  <div class="frame"></div>
  <div class="pad">
    <div class="brand"><div class="tile"><b>F</b><i></i></div><div><div class="word">FairwayPot</div><div class="sub">ROUND RESULTS</div></div></div>
    <div class="head">Golf scorecard &amp;<br><em>side-game settlement</em></div>
    <div class="desc">Enter 18 holes once — skins, stroke bet, OB/hazard and<br>birdie bonuses settle themselves to exactly $0.</div>
    <div class="chips">${chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  </div>
  <div class="table">
    ${rows.map(([rk, nm, sc, tp, bal, top]) => `<div class="tr"><div class="rk ${top ? 'top' : ''}">${rk}</div><div class="nm">${nm}</div><div class="tp ${tp === '−1' ? 'g' : tp[0] === '+' ? 'f' : ''}">${tp}</div><div class="sc">${sc}</div><div class="bal ${bal[0] === '+' ? 'p' : 'n'}">${bal}</div></div>`).join('')}
  </div>
  <div class="band">
    <div class="cap">SETTLE UP</div>
    <div class="big">2 transfers · $0 balance</div>
    <div class="sm">FairwayPot · fairwaypot-golf.vercel.app</div>
  </div>
  <div class="url">fairwaypot-golf.vercel.app</div>`;
}

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
const page = await browser.newPage({ deviceScaleFactor: 1 });

async function shot(html, w, h, out, transparent) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out, omitBackground: !!transparent });
  console.log('wrote', path.relative(ROOT, out));
}

await shot(iconHtml(192, 'icon'), 192, 192, path.join(OUT_ICONS, 'icon-192.png'), true);
await shot(iconHtml(512, 'icon'), 512, 512, path.join(OUT_ICONS, 'icon-512.png'), true);
await shot(iconHtml(512, 'maskable'), 512, 512, path.join(OUT_ICONS, 'icon-maskable-512.png'), false);
await shot(iconHtml(180, 'touch'), 180, 180, path.join(OUT_ICONS, 'apple-touch-icon.png'), false);
await shot(ogHtml(), 1200, 630, path.join(ROOT, 'og-image.png'), false);
await browser.close();
console.log('done');
