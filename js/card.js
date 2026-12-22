/* FairwayPot — 9:16 / 1:1 round result card drawn on a canvas (1080 x 1920 / 1080 x 1080).
 * RALLY-family poster: warm paper, ink frame, condensed Archivo, square tags and a colour band. */
import { t, fmtMoney } from './i18n.js';

const FONT = '"Archivo","Pretendard","Noto Sans KR","Noto Sans JP","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const PAPER = '#FFFCF2', INK = '#252422', STONE = '#CCC5B9', FLAME = '#EB5E28';
const GREEN = '#0E7A45', GREEN_DEEP = '#0B6539', GREEN_LITE = '#8FD9AC', FLAG = '#F2C14E';

function setFont(ctx, weight, px, stretch) {
  ctx.font = `${weight} ${Math.max(1, Math.round(px))}px ${FONT}`;
  if ('fontStretch' in ctx) { try { ctx.fontStretch = stretch || '100%'; } catch (e) { /* ignore */ } }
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

/** RALLY-family mark: ink tile + condensed initial + emerald ball square. */
function markTile(ctx, x, y, s, fg, bg, dot) {
  rr(ctx, x, y, s, s, s * 0.23);
  ctx.fillStyle = bg; ctx.fill();
  ctx.save();
  setFont(ctx, 900, s * 0.86, '66%');
  ctx.fillStyle = fg;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('F', x + s * 0.43, y + s * 0.52);
  ctx.restore();
  ctx.fillStyle = dot;
  ctx.fillRect(x + s * 0.64, y + s * 0.64, s * 0.17, s * 0.17);
}

/** Small golf flag pictogram for the colour band. */
function flagPictogram(ctx, cx, cy, s, color, pennant) {
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(4, s * 0.075); ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.34, cy + s * 0.5);
  ctx.lineTo(cx - s * 0.34, cy - s * 0.5);
  ctx.stroke();
  ctx.fillStyle = pennant;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.34, cy - s * 0.5);
  ctx.lineTo(cx + s * 0.46, cy - s * 0.24);
  ctx.lineTo(cx - s * 0.34, cy + s * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(cx - s * 0.5, cy + s * 0.46, s * 0.66, s * 0.08);
  ctx.beginPath();
  ctx.arc(cx + s * 0.34, cy + s * 0.36, s * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCard(canvas, vm) {
  const sq = vm.ratio === 'square';
  const W = 1080, H = sq ? 1080 : 1920;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const cur = vm.currency || 'USD';
  const rows = vm.rows || [];
  const transfers = vm.transfers || [];
  const pad = sq ? 56 : 68;

  // ── paper + ink frame (RALLY poster border) ──
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, W - 14, H - 14);

  // ── top meta line: date left · holes played right ──
  let y = pad + (sq ? 8 : 16);
  setFont(ctx, 900, sq ? 23 : 27, '100%');
  ctx.fillStyle = INK;
  ctx.globalAlpha = 0.62;
  ctx.textAlign = 'left';
  ctx.fillText(fit(ctx, String(vm.dateText || '').toUpperCase(), W * 0.55), pad, y);
  ctx.textAlign = 'right';
  if (vm.played > 0) ctx.fillText(String(t('card_played', { n: vm.played })).toUpperCase(), W - pad, y);
  ctx.globalAlpha = 1;

  // ── brand block: mark tile + wordmark + subtitle ──
  const ms = sq ? 62 : 90;
  const my = y + (sq ? 14 : 22);
  markTile(ctx, pad, my, ms, PAPER, INK, GREEN);
  const brandX = pad + ms + (sq ? 16 : 24);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  setFont(ctx, 900, sq ? 44 : 64, '68%');
  ctx.fillText('FairwayPot', brandX, my + ms * 0.66);
  setFont(ctx, 900, sq ? 20 : 26, '100%');
  if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '3px' : '4px';
  ctx.fillStyle = GREEN_DEEP;
  ctx.fillText(t('card_title'), brandX, my + ms - 2);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  const ruleY = my + ms + (sq ? 18 : 26);
  ctx.fillStyle = INK;
  ctx.fillRect(pad, ruleY, W - pad * 2, sq ? 6 : 8);

  // ── leaderboard rows ──
  const rowTop = ruleY + (sq ? 8 : 14);
  const rowH = sq ? 104 : 154;
  const rankPx = sq ? 50 : 72, namePx = sq ? 35 : 50, subPx = sq ? 19 : 26;
  const scorePx = sq ? 48 : 68, balPx = sq ? 32 : 44, tagPx = sq ? 19 : 25;

  if (!rows.length) {
    setFont(ctx, 800, sq ? 30 : 38, '100%');
    ctx.fillStyle = INK; ctx.globalAlpha = 0.6;
    ctx.textAlign = 'left';
    ctx.fillText(fit(ctx, t('share_empty'), W - pad * 2), pad, rowTop + rowH * 0.6);
    ctx.globalAlpha = 1;
  }

  rows.forEach((r, i) => {
    const top = rowTop + i * rowH;
    const cy = top + rowH / 2;

    // rank numeral — giant like RALLY scoreboard numbers
    ctx.textAlign = 'left';
    ctx.fillStyle = r.rank === 1 ? GREEN_DEEP : INK;
    setFont(ctx, 900, rankPx, '70%');
    ctx.fillText(String(r.rank), pad, cy + rankPx * 0.34);

    // right: balance
    const balText = fmtMoney(r.balance, cur, { plus: true });
    setFont(ctx, 900, balPx, '84%');
    ctx.textAlign = 'right';
    ctx.fillStyle = r.balance > 0 ? GREEN_DEEP : r.balance < 0 ? FLAME : INK;
    ctx.globalAlpha = r.balance === 0 ? 0.5 : 1;
    ctx.fillText(fit(ctx, balText, sq ? 210 : 290), W - pad, cy + balPx * 0.34);
    ctx.globalAlpha = 1;
    const balW = Math.min(ctx.measureText(balText).width, sq ? 210 : 290);

    // gross score, right-aligned left of the balance
    const scoreRight = W - pad - balW - (sq ? 22 : 32);
    const scoreText = String(r.gross);
    setFont(ctx, 900, scorePx, '80%');
    ctx.fillStyle = INK;
    ctx.fillText(scoreText, scoreRight, cy + scorePx * 0.32);
    const scoreW = ctx.measureText(scoreText).width;

    // to-par square tag (green = under par, flame = over par, stone = level)
    const tp = r.toPar === 0 ? 'E' : r.toPar > 0 ? '+' + r.toPar : '−' + Math.abs(r.toPar);
    setFont(ctx, 900, tagPx, '100%');
    const tagW = Math.max(sq ? 40 : 54, ctx.measureText(tp).width + (sq ? 16 : 22));
    const tagH = sq ? 30 : 40;
    const tagX = scoreRight - scoreW - (sq ? 12 : 20) - tagW;
    const tagY = cy - tagH / 2 + (sq ? 2 : 3);
    ctx.fillStyle = r.toPar < 0 ? GREEN_DEEP : r.toPar > 0 ? FLAME : STONE;
    ctx.fillRect(tagX, tagY, tagW, tagH);
    ctx.fillStyle = r.toPar > 0 ? INK : PAPER;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(tp, tagX + tagW / 2, tagY + tagH / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    // name (+ sub line: Net / HCP)
    const nameX = pad + (sq ? 60 : 88);
    const nameMax = tagX - nameX - (sq ? 10 : 16);
    ctx.fillStyle = INK;
    setFont(ctx, 900, namePx, '88%');
    ctx.fillText(fit(ctx, r.name, nameMax), nameX, cy + (r.sub ? (sq ? -2 : -4) : namePx * 0.32));
    if (r.sub) {
      ctx.fillStyle = INK; ctx.globalAlpha = 0.6;
      setFont(ctx, 700, subPx, '100%');
      ctx.fillText(fit(ctx, r.sub, nameMax), nameX, cy + (sq ? 30 : 42));
      ctx.globalAlpha = 1;
    }

    // divider
    if (i < rows.length - 1) {
      ctx.fillStyle = 'rgba(37,36,34,0.22)';
      ctx.fillRect(pad, top + rowH - 1, W - pad * 2, 2);
    }
  });

  // bottom rule of the leaderboard
  const tableBottom = rowTop + Math.max(rows.length, 1) * rowH;
  ctx.fillStyle = INK;
  ctx.fillRect(pad, tableBottom, W - pad * 2, sq ? 5 : 7);

  // ── settle-up block (ink band with paper text) ──
  const sTop = tableBottom + (sq ? 14 : 22);
  const lineH = sq ? 42 : 58;
  const headH = sq ? 46 : 60;
  const lines = transfers.length ? transfers : [null];
  const sH = headH + lines.length * lineH + (sq ? 14 : 20);
  const sW = W - pad * 2;

  ctx.fillStyle = INK;
  ctx.fillRect(pad, sTop, sW, sH);

  // header: SETTLE UP · balanced note
  ctx.textAlign = 'left';
  ctx.fillStyle = GREEN_LITE;
  setFont(ctx, 900, sq ? 21 : 27, '100%');
  if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '3px' : '4px';
  ctx.fillText(t('card_settle'), pad + (sq ? 20 : 28), sTop + (sq ? 32 : 42));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.textAlign = 'right';
  ctx.fillStyle = PAPER; ctx.globalAlpha = 0.62;
  setFont(ctx, 900, sq ? 17 : 21, '100%');
  ctx.fillText(fit(ctx, t('balanced', { v: fmtMoney(0, cur) }), sW * 0.55), W - pad - (sq ? 20 : 28), sTop + (sq ? 32 : 42));
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  if (!transfers.length) {
    ctx.fillStyle = PAPER;
    setFont(ctx, 900, sq ? 30 : 42, '88%');
    ctx.fillText(fit(ctx, t('card_square'), sW - 48), pad + (sq ? 20 : 28), sTop + headH + (sq ? 30 : 42));
  } else {
    transfers.forEach((tr, i) => {
      const ly = sTop + headH + i * lineH + (sq ? 30 : 42);
      const lx = pad + (sq ? 20 : 28);
      const ar = W - pad - (sq ? 20 : 28);

      const amtText = fmtMoney(tr.amount, cur);
      setFont(ctx, 900, sq ? 26 : 36, '84%');
      const amtW = ctx.measureText(amtText).width;
      ctx.textAlign = 'right';
      ctx.fillStyle = FLAG;
      ctx.fillText(amtText, ar, ly);
      ctx.textAlign = 'left';

      const endX = ar - amtW - (sq ? 14 : 20);
      const colW = endX - lx;
      const nameP = sq ? 24 : 34;
      setFont(ctx, 900, nameP, '88%');
      const arrowW = ctx.measureText('→').width + (sq ? 14 : 20);
      const fromMax = Math.max(40, (colW - arrowW) * 0.5);
      const fromT = fit(ctx, tr.fromName, fromMax);
      ctx.fillStyle = PAPER;
      ctx.fillText(fromT, lx, ly);
      const fw = ctx.measureText(fromT).width;
      const ax = lx + fw + (sq ? 12 : 18);
      ctx.fillStyle = GREEN_LITE;
      ctx.fillText('→', ax, ly);
      const toX = ax + arrowW;
      ctx.fillStyle = PAPER;
      ctx.fillText(fit(ctx, tr.toName, endX - toX), toX, ly);
    });
  }

  // ── footer ──
  const footerY = H - pad - (sq ? 8 : 18);
  setFont(ctx, 900, sq ? 17 : 22, '100%');
  ctx.textAlign = 'right';
  ctx.fillStyle = INK; ctx.globalAlpha = 0.55;
  const urlText = 'fairwaypot-golf.vercel.app';
  ctx.fillText(urlText, W - pad, footerY);
  const urlW = ctx.measureText(urlText).width;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK; ctx.globalAlpha = 0.7;
  setFont(ctx, 800, sq ? 17 : 22, '100%');
  ctx.fillText(fit(ctx, t('card_footer'), W - pad * 2 - urlW - (sq ? 16 : 24)), pad, footerY);
  ctx.globalAlpha = 1;

  // ── colour band in the leftover story space (RALLY home-band cue) ──
  const bandTop = sTop + sH + (sq ? 16 : 26);
  const bandBottom = footerY - (sq ? 26 : 44);
  const bandH = bandBottom - bandTop;
  if (bandH > (sq ? 120 : 220)) {
    ctx.fillStyle = GREEN;
    ctx.fillRect(pad, bandTop, sW, bandH);
    // header line
    ctx.fillStyle = PAPER; ctx.globalAlpha = 0.85;
    setFont(ctx, 900, sq ? 18 : 24, '100%');
    if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '4px' : '5px';
    ctx.fillText('FAIRWAYPOT', pad + (sq ? 20 : 28), bandTop + (sq ? 30 : 46));
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.globalAlpha = 1;

    // giant condensed wordmark scaled to the band
    const bandInk = PAPER;
    const wmMaxW = sW - (sq ? 110 : 190) - (sq ? 20 : 28);
    let wmPx = Math.min(bandH * 0.52, sq ? 90 : 128);
    setFont(ctx, 900, wmPx, '66%');
    while (wmPx > 24 && ctx.measureText('FairwayPot').width > wmMaxW) {
      wmPx *= 0.94; setFont(ctx, 900, wmPx, '66%');
    }
    ctx.fillStyle = bandInk;
    ctx.fillText('FairwayPot', pad + (sq ? 20 : 28), bandTop + bandH * 0.5 + wmPx * 0.34);

    // flag pictogram on the right of the band
    const fs = Math.min(bandH * 0.56, 150);
    flagPictogram(ctx, W - pad - (sq ? 20 : 28) - fs * 0.5, bandTop + bandH * 0.43, fs, PAPER, FLAG);

    // bottom line inside band: balanced note
    ctx.fillStyle = PAPER; ctx.globalAlpha = 0.8;
    setFont(ctx, 900, sq ? 17 : 23, '100%');
    ctx.fillText(fit(ctx, t('balanced', { v: fmtMoney(0, cur) }), sW - 56), pad + (sq ? 20 : 28), bandTop + bandH - (sq ? 16 : 26));
    ctx.globalAlpha = 1;
  }
}
