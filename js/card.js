/* FairwayPot v3 — 9:16 / 1:1 result poster drawn on a canvas (1080 x 1920 / 1080 x 1080).
 * Charcoal gradient canvas, glass result table, vivid fairway-green accents, champagne gold settle-up. */
import { t, fmtMoney } from './i18n.js';

const FONT = '"Inter","Pretendard","Noto Sans KR","Noto Sans JP","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const CHARCOAL = '#1E242B';
const GREEN = '#1FB661', GREEN_DEEP = '#12994D', GREEN_MINT = '#5BE39B', GREEN_LIGHT = '#7FD9A5';
const GOLD = '#E7C878', GOLD_2 = '#EDD08A', GOLD_DEEP = '#C8A24A';
const CORAL = '#FF8A7A';
const WHITE = '#FFFFFF';
const MUTED = 'rgba(255,255,255,.52)';
const AVATARS = [
  ['#2E9C63', '#EAFFF3'], ['#B28F3F', '#FFF8E6'], ['#3E7BA6', '#EAF5FF'], ['#B65C4D', '#FFF0EC'],
];

function setFont(ctx, weight, px) {
  ctx.font = `${weight} ${Math.max(1, Math.round(px))}px ${FONT}`;
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/** Trim text to fit maxW (char-aware for CJK, word-aware for Latin). */
function fit(ctx, text, maxW) {
  text = String(text || '');
  if (maxW <= 0) return '';
  if (ctx.measureText(text).width <= maxW) return text;
  const chars = [...text];
  while (chars.length && ctx.measureText(chars.join('').trimEnd() + '…').width > maxW) chars.pop();
  return chars.join('').trimEnd() + '…';
}

function initialsOf(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length >= 2) return ([...parts[0]][0] + [...parts[1]][0]).toUpperCase();
  return [...parts[0]][0].toUpperCase();
}

/** Round green badge with white flag pin, gold pennant and ball. */
function logoBadge(ctx, cx, cy, r) {
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, '#31CF80'); g.addColorStop(1, GREEN_DEEP);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, r * 0.1); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.18, cy + r * 0.46); ctx.lineTo(cx - r * 0.18, cy - r * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - r * 0.13, cy - r * 0.48); ctx.lineTo(cx + r * 0.44, cy - r * 0.25); ctx.lineTo(cx - r * 0.13, cy - r * 0.02); ctx.closePath(); ctx.fillStyle = '#FFD87A'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.36, cy + r * 0.36, r * 0.14, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
}

/** Large flag-on-green emblem for the poster flourish. */
function flagArt(ctx, cx, cy, s) {
  ctx.strokeStyle = WHITE; ctx.lineWidth = Math.max(3, s * 0.052); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - s * 0.12, cy + s * 0.4); ctx.lineTo(cx - s * 0.12, cy - s * 0.42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - s * 0.08, cy - s * 0.42); ctx.lineTo(cx + s * 0.4, cy - s * 0.2); ctx.lineTo(cx - s * 0.08, cy + s * 0.02); ctx.closePath(); ctx.fillStyle = '#FFD87A'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + s * 0.02, cy + s * 0.43, s * 0.3, s * 0.065, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx + s * 0.34, cy + s * 0.34, s * 0.095, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
}

function backplate(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#28343E'); g.addColorStop(0.55, '#1B232B'); g.addColorStop(1, '#12181D');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let r = ctx.createRadialGradient(W * 0.86, -40, 0, W * 0.86, -40, W * 0.82);
  r.addColorStop(0, 'rgba(31,182,97,.36)'); r.addColorStop(1, 'rgba(31,182,97,0)');
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  r = ctx.createRadialGradient(0, H, 0, 0, H, W * 0.72);
  r.addColorStop(0, 'rgba(200,162,74,.16)'); r.addColorStop(1, 'rgba(200,162,74,0)');
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(W * 0.94, H * 0.1, 190 + i * 72, 0, Math.PI * 2); ctx.stroke(); }
}

function glass(ctx, x, y, w, h, rad, fill, stroke) {
  rr(ctx, x, y, w, h, rad);
  ctx.fillStyle = fill || 'rgba(255,255,255,.055)'; ctx.fill();
  if (stroke !== false) { ctx.strokeStyle = stroke || 'rgba(255,255,255,.10)'; ctx.lineWidth = 2; ctx.stroke(); }
}

export function drawCard(canvas, vm) {
  const sq = vm.ratio === 'square';
  const W = 1080, H = sq ? 1080 : 1920;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const cur = vm.currency || 'USD';
  const rows = vm.rows || [];
  const transfers = vm.transfers || [];
  const P = sq ? 36 : 56;

  backplate(ctx, W, H);

  /* ── header ── */
  const pad = sq ? 44 : 64;
  const badgeR = sq ? 28 : 36;
  const bx = pad + badgeR, by = pad + badgeR;
  logoBadge(ctx, bx, by, badgeR);
  const brandX = pad + badgeR * 2 + (sq ? 14 : 18);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = WHITE;
  setFont(ctx, 700, sq ? 34 : 44);
  ctx.fillText('FairwayPot', brandX, by + (sq ? 10 : 14));
  setFont(ctx, 650, sq ? 15 : 19);
  if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '2.5px' : '3.5px';
  ctx.fillStyle = GREEN_LIGHT;
  ctx.fillText(String(t('card_title') || '').toUpperCase(), brandX, by + (sq ? 32 : 42));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,.62)';
  setFont(ctx, 600, sq ? 17 : 23);
  ctx.fillText(fit(ctx, String(vm.dateText || '').toUpperCase(), W * 0.5), W - pad, by + (sq ? 2 : 4));
  if (vm.played > 0) {
    const pt = String(t('card_played', { n: vm.played })).toUpperCase();
    setFont(ctx, 650, sq ? 15 : 19);
    const tw = ctx.measureText(pt).width;
    const pw = tw + (sq ? 26 : 36), ph = sq ? 30 : 40;
    const px = W - pad - pw, py = by + (sq ? 12 : 16);
    rr(ctx, px, py, pw, ph, 999); ctx.fillStyle = 'rgba(24,169,87,.26)'; ctx.fill();
    ctx.fillStyle = GREEN_MINT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(pt, px + pw / 2, py + ph / 2 + 1);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.textAlign = 'left';

  /* ── result table card ── */
  const tx = P, tw = W - P * 2;
  const tTop = sq ? 142 : 200;
  const headH = sq ? 40 : 54;
  const rowH = sq ? 94 : 126;
  const bottomPad = sq ? 8 : 14;
  const nRows = Math.max(rows.length, 1);
  const tH = headH + nRows * rowH + bottomPad;
  glass(ctx, tx, tTop, tw, tH, sq ? 30 : 40);

  const innerR = tx + tw - (sq ? 28 : 38);
  const innerL = tx + (sq ? 26 : 38);

  // table header
  setFont(ctx, 650, sq ? 13 : 17);
  if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '2px' : '3px';
  ctx.fillStyle = 'rgba(255,255,255,.42)';
  ctx.textAlign = 'left';
  ctx.fillText(String(t('col_player') || '').toUpperCase(), innerL + (sq ? 22 : 28), tTop + (sq ? 28 : 36));
  ctx.textAlign = 'right';
  ctx.fillText(String(t('col_total') || '').toUpperCase(), innerR, tTop + (sq ? 28 : 36));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';

  if (!rows.length) {
    ctx.fillStyle = MUTED;
    setFont(ctx, 500, sq ? 24 : 30);
    ctx.fillText(fit(ctx, t('share_empty'), tw - 80), innerL + 6, tTop + headH + (sq ? 52 : 66));
  }

  rows.forEach((r, i) => {
    const top = tTop + headH + i * rowH;
    const cy = top + rowH / 2;
    if (i > 0) {
      ctx.fillStyle = 'rgba(255,255,255,.075)';
      ctx.fillRect(innerL, top, innerR - innerL, 1.5);
    }

    // rank badge
    const rankR = sq ? 19 : 25;
    const rankX = innerL + rankR + (sq ? 2 : 4);
    ctx.beginPath(); ctx.arc(rankX, cy, rankR, 0, Math.PI * 2);
    if (r.rank === 1) {
      const gg = ctx.createLinearGradient(rankX - rankR, cy - rankR, rankX + rankR, cy + rankR);
      gg.addColorStop(0, GOLD_2); gg.addColorStop(1, GOLD_DEEP);
      ctx.fillStyle = gg;
    } else ctx.fillStyle = 'rgba(255,255,255,.09)';
    ctx.fill();
    setFont(ctx, 700, sq ? 17 : 23);
    ctx.fillStyle = r.rank === 1 ? '#2B1E05' : '#C9D3DC';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(r.rank), rankX, cy + 1);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

    // avatar
    const avR = sq ? 25 : 33;
    const avX = rankX + rankR + (sq ? 14 : 18) + avR;
    const av = AVATARS[(Math.max(0, r.rank - 1)) % AVATARS.length];
    ctx.beginPath(); ctx.arc(avX, cy, avR, 0, Math.PI * 2);
    ctx.fillStyle = r.rank === 1 ? AVATARS[0][0] : av[0]; ctx.fill();
    if (r.rank === 1 && av[0] !== AVATARS[0][0]) ctx.fillStyle = av[0];
    ctx.fill();
    setFont(ctx, 700, sq ? 21 : 28);
    ctx.fillStyle = av[1]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(initialsOf(r.name), avX, cy + 1);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

    // right columns: balance, gross score, to-par pill
    const balText = String(fmtMoney(r.balance, cur, { plus: true }));
    const balPx = sq ? 32 : 44;
    setFont(ctx, 700, balPx);
    const balW = Math.min(ctx.measureText(balText).width, sq ? 230 : 320);
    ctx.textAlign = 'right';
    ctx.fillStyle = r.balance > 0 ? GREEN_MINT : r.balance < 0 ? CORAL : MUTED;
    ctx.fillText(fit(ctx, balText, sq ? 230 : 320), innerR, cy + balPx * 0.34);

    const scoreText = String(r.gross);
    const scorePx = sq ? 30 : 42;
    setFont(ctx, 650, scorePx);
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    const scoreRight = innerR - balW - (sq ? 18 : 28);
    ctx.fillText(scoreText, scoreRight, cy + scorePx * 0.34);
    const scoreW = ctx.measureText(scoreText).width;

    const tp = r.toPar === 0 ? 'E' : r.toPar > 0 ? '+' + r.toPar : '−' + Math.abs(r.toPar);
    const pillW = sq ? 44 : 60, pillH = sq ? 26 : 36;
    const pillX = scoreRight - scoreW - (sq ? 12 : 18) - pillW;
    const pillY = cy - pillH / 2;
    rr(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = r.toPar < 0 ? 'rgba(24,169,87,.28)' : r.toPar > 0 ? 'rgba(224,82,68,.26)' : 'rgba(255,255,255,.12)';
    ctx.fill();
    setFont(ctx, 700, sq ? 15 : 20);
    ctx.fillStyle = r.toPar < 0 ? GREEN_MINT : r.toPar > 0 ? '#FF9C90' : '#C9D3DC';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(tp, pillX + pillW / 2, cy + 1);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

    // name + sub line
    const nameX = avX + avR + (sq ? 12 : 16);
    const nameMax = pillX - (sq ? 8 : 12) - nameX;
    const namePx = sq ? 30 : 42;
    setFont(ctx, 650, namePx);
    ctx.fillStyle = WHITE;
    ctx.fillText(fit(ctx, r.name, nameMax), nameX, cy + (r.sub ? (sq ? -4 : -6) : namePx * 0.34));
    if (r.sub) {
      setFont(ctx, 500, sq ? 16 : 22);
      ctx.fillStyle = MUTED;
      ctx.fillText(fit(ctx, r.sub, nameMax), nameX, cy + (sq ? 22 : 32));
    }
  });

  const tBottom = tTop + tH;

  /* ── settle-up card ── */
  const sTop = tBottom + (sq ? 14 : 26);
  const sHeadH = sq ? 42 : 56;
  const sLineH = sq ? 46 : 62;
  const sPadB = sq ? 8 : 14;
  const sLines = transfers.length ? transfers : [null];
  const sH = sHeadH + sLines.length * sLineH + sPadB;
  glass(ctx, tx, sTop, tw, sH, sq ? 30 : 40, 'rgba(24,169,87,.15)', 'rgba(47,203,122,.30)');

  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  setFont(ctx, 650, sq ? 15 : 21);
  if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '2.5px' : '4px';
  ctx.fillText(String(t('card_settle') || '').toUpperCase(), innerL + (sq ? 4 : 10), sTop + (sq ? 28 : 38));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.textAlign = 'right';
  ctx.fillStyle = GREEN_LIGHT;
  setFont(ctx, 550, sq ? 14 : 19);
  ctx.fillText(fit(ctx, t('balanced', { v: fmtMoney(0, cur) }), tw * 0.52), innerR - (sq ? 2 : 6), sTop + (sq ? 28 : 38));
  ctx.textAlign = 'left';

  if (!transfers.length) {
    ctx.fillStyle = WHITE;
    setFont(ctx, 650, sq ? 26 : 36);
    ctx.fillText(fit(ctx, t('card_square'), tw - 90), innerL + 4, sTop + sHeadH + (sq ? 34 : 42));
  } else {
    transfers.forEach((tr, i) => {
      const ly = sTop + sHeadH + i * sLineH + (sq ? 34 : 42);
      const lx = innerL + (sq ? 4 : 10);
      const ar = innerR - (sq ? 2 : 6);

      const amtText = fmtMoney(tr.amount, cur);
      const amtPx = sq ? 25 : 35;
      setFont(ctx, 650, amtPx);
      const amtW = ctx.measureText(amtText).width;
      ctx.textAlign = 'right'; ctx.fillStyle = '#F0D28C';
      ctx.fillText(amtText, ar, ly);
      ctx.textAlign = 'left';

      const endX = ar - amtW - (sq ? 14 : 20);
      const namePx = sq ? 23 : 33;
      setFont(ctx, 650, namePx);
      const arrowW = ctx.measureText('→').width + (sq ? 14 : 20);
      const colW = endX - lx;
      const fromT = fit(ctx, tr.fromName, Math.max(30, (colW - arrowW) * 0.48));
      ctx.fillStyle = WHITE;
      ctx.fillText(fromT, lx, ly);
      const fw = ctx.measureText(fromT).width;
      const ax = lx + fw + (sq ? 12 : 16);
      ctx.fillStyle = GREEN_MINT;
      ctx.fillText('→', ax, ly);
      const toX = ax + arrowW;
      ctx.fillStyle = WHITE;
      ctx.fillText(fit(ctx, tr.toName, Math.max(30, endX - toX)), toX, ly);
    });
  }
  const sBottom = sTop + sH;

  /* ── brand flourish (story) / compact sign-off (square) ── */
  const footY = H - (sq ? 34 : 58);
  const areaTop = sBottom + (sq ? 10 : 22);
  const areaBottom = footY - (sq ? 30 : 54);
  const areaH = areaBottom - areaTop;
  if (areaH > (sq ? 120 : 260)) {
    const cy = areaTop + areaH * (sq ? 0.42 : 0.44);
    const R = Math.min(sq ? 46 : 104, areaH * (sq ? 0.2 : 0.24));
    ctx.beginPath(); ctx.arc(W / 2, cy, R + R * 0.42, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 2; ctx.stroke();
    const g = ctx.createLinearGradient(W / 2 - R, cy - R, W / 2 + R, cy + R);
    g.addColorStop(0, '#31CF80'); g.addColorStop(1, GREEN_DEEP);
    ctx.beginPath(); ctx.arc(W / 2, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    flagArt(ctx, W / 2, cy, R * 1.25);

    const wmPx = sq ? 34 : 60;
    setFont(ctx, 700, wmPx);
    ctx.textAlign = 'center'; ctx.fillStyle = WHITE;
    ctx.fillText('FairwayPot', W / 2, cy + R + (sq ? 48 : 82));
    setFont(ctx, 500, sq ? 16 : 25);
    ctx.fillStyle = MUTED;
    ctx.fillText(fit(ctx, t('card_footer'), tw - 40), W / 2, cy + R + (sq ? 74 : 122));
    ctx.textAlign = 'left';
  }

  setFont(ctx, 550, sq ? 15 : 21);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.42)';
  ctx.fillText('fairwaypot-golf.vercel.app', W / 2, footY + (sq ? 16 : 34));
  ctx.textAlign = 'left';
}
