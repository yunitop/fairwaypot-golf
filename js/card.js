/* FairwayPot — 9:16 / 1:1 round result card drawn on a canvas (1080 x 1920 / 1080 x 1080). */
import { t, fmtMoney } from './i18n.js';

const FONT = "'Inter','Pretendard','Noto Sans CJK KR','Noto Sans KR','Noto Sans JP','Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif";
const font = (weight, px) => `${weight} ${Math.round(px)}px ${FONT}`;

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
  if (ctx.measureText(text).width <= maxW) return text;
  const chars = [...text];
  while (chars.length && ctx.measureText(chars.join('').trimEnd() + '…').width > maxW) chars.pop();
  return chars.join('').trimEnd() + '…';
}

function emblem(ctx, x, y, s) {
  // gold disc + flag + ball — FairwayPot mark
  const g = ctx.createLinearGradient(x, y, x + s, y + s);
  g.addColorStop(0, '#F7C95C');
  g.addColorStop(1, '#D97706');
  ctx.fillStyle = g;
  rr(ctx, x, y, s, s, s * 0.26);
  ctx.fill();
  // pole
  ctx.strokeStyle = '#0B3B24';
  ctx.lineWidth = s * 0.075;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + s * 0.30, y + s * 0.78);
  ctx.lineTo(x + s * 0.30, y + s * 0.20);
  ctx.stroke();
  // flag
  ctx.fillStyle = '#0F5132';
  ctx.beginPath();
  ctx.moveTo(x + s * 0.30, y + s * 0.21);
  ctx.lineTo(x + s * 0.74, y + s * 0.36);
  ctx.lineTo(x + s * 0.30, y + s * 0.51);
  ctx.closePath();
  ctx.fill();
  // ground arc + ball
  ctx.beginPath();
  ctx.ellipse(x + s * 0.52, y + s * 0.80, s * 0.28, s * 0.075, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0B3B24';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + s * 0.68, y + s * 0.70, s * 0.085, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

function arrow(ctx, x, y, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, w * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.moveTo(x + w - w * 0.34, y - w * 0.32);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - w * 0.34, y + w * 0.32);
  ctx.stroke();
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

  // ── background ──
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0A3721');
  bg.addColorStop(0.45, '#0F5132');
  bg.addColorStop(1, '#0A3620');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // sun glow (top right)
  const glow = ctx.createRadialGradient(W * 0.86, sq ? 40 : 110, 0, W * 0.86, sq ? 40 : 110, sq ? 520 : 760);
  glow.addColorStop(0, 'rgba(242,184,75,0.35)');
  glow.addColorStop(0.5, 'rgba(242,184,75,0.09)');
  glow.addColorStop(1, 'rgba(242,184,75,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  // fairway stripes (decorative arcs)
  ctx.save();
  ctx.globalAlpha = 0.055;
  ctx.strokeStyle = '#FFFFFF';
  for (let i = 0; i < 4; i++) {
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(W * 0.1, H * 0.92, W * (0.55 + i * 0.22), H * (0.20 + i * 0.07), -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // frame
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 3;
  rr(ctx, 28, 28, W - 56, H - 56, 40);
  ctx.stroke();

  const pad = sq ? 60 : 68;

  // ── header ──
  const es = sq ? 60 : 78;
  const hy = sq ? 54 : 86;
  emblem(ctx, pad, hy, es);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = font(800, sq ? 42 : 54);
  ctx.fillText('FairwayPot', pad + es + (sq ? 16 : 22), hy + es * 0.68);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = font(600, sq ? 26 : 32);
  ctx.fillText(vm.dateText || '', W - pad, hy + es * 0.66);

  // gold divider
  const divY = hy + es + (sq ? 20 : 30);
  const dg = ctx.createLinearGradient(pad, 0, W - pad, 0);
  dg.addColorStop(0, '#F2B84B');
  dg.addColorStop(0.6, 'rgba(242,184,75,0.35)');
  dg.addColorStop(1, 'rgba(242,184,75,0)');
  ctx.fillStyle = dg;
  ctx.fillRect(pad, divY, W - pad * 2, 4);

  // ── title ──
  const titleY = divY + (sq ? 74 : 108);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F2B84B';
  ctx.font = font(900, sq ? 58 : 82);
  if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '2px' : '4px';
  ctx.fillText(fit(ctx, t('card_title'), W - pad * 2), pad, titleY);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  // pill: holes played — right-aligned on the title row
  if (vm.played > 0) {
    ctx.font = font(800, sq ? 24 : 30);
    const pillText = t('card_played', { n: vm.played });
    const tw = ctx.measureText(pillText).width + (sq ? 34 : 44);
    const ph = sq ? 40 : 50;
    const px = W - pad - tw;
    const py = titleY - (sq ? 52 : 68);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    rr(ctx, px, py, tw, ph, ph / 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, px + tw / 2, py + ph / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  // ── leaderboard panel ──
  const panelX = pad, panelW = W - pad * 2;
  const panelY = sq ? divY + 92 : divY + 150;
  const rowH = sq ? 112 : 164;
  const panelTop = sq ? 26 : 34;
  const panelH = rows.length ? panelTop + rows.length * rowH + (sq ? 14 : 20) : rowH + panelTop;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  rr(ctx, panelX, panelY, panelW, panelH, sq ? 28 : 36);
  ctx.fill();
  ctx.restore();

  if (!rows.length) {
    ctx.fillStyle = '#5D7265';
    ctx.font = font(600, sq ? 30 : 36);
    ctx.textAlign = 'center';
    ctx.fillText(fit(ctx, t('share_empty'), panelW - 80), panelX + panelW / 2, panelY + panelH / 2 + 8);
    ctx.textAlign = 'left';
  }

  rows.forEach((r, i) => {
    const top = panelY + panelTop + i * rowH;
    const cy = top + rowH / 2;
    const cx = panelX + (sq ? 44 : 56);

    // rank medal
    const rr2 = sq ? 26 : 32;
    if (r.rank === 1) {
      const mg = ctx.createLinearGradient(cx - rr2, cy - rr2, cx + rr2, cy + rr2);
      mg.addColorStop(0, '#F9D36B');
      mg.addColorStop(1, '#D97706');
      ctx.fillStyle = mg;
    } else {
      ctx.fillStyle = '#E3EFE7';
    }
    ctx.beginPath();
    ctx.arc(cx, cy, rr2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = r.rank === 1 ? '#3A2A05' : '#0F5132';
    ctx.font = font(800, sq ? 30 : 36);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(r.rank), cx, cy + 2);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    // right side: balance
    const balRight = panelX + panelW - (sq ? 36 : 48);
    const balText = fmtMoney(r.balance, cur, { plus: true });
    ctx.font = font(800, sq ? 40 : 50);
    ctx.textAlign = 'right';
    ctx.fillStyle = r.balance > 0 ? '#0E7A45' : r.balance < 0 ? '#C0392B' : '#5D7265';
    ctx.fillText(fit(ctx, balText, sq ? 230 : 290), balRight, cy + (sq ? 14 : 18));

    // score (gross)
    const scoreRight = balRight - (sq ? 250 : 310);
    const scoreText = String(r.gross);
    ctx.font = font(900, sq ? 52 : 66);
    ctx.fillStyle = '#10261A';
    ctx.fillText(scoreText, scoreRight, cy + (sq ? 18 : 22));
    const scoreW = ctx.measureText(scoreText).width;

    // to-par pill
    const tp = r.toPar === 0 ? 'E' : r.toPar > 0 ? '+' + r.toPar : '−' + Math.abs(r.toPar);
    ctx.font = font(800, sq ? 24 : 30);
    const tpw = Math.max(sq ? 48 : 58, ctx.measureText(tp).width + (sq ? 26 : 32));
    const tph = sq ? 38 : 46;
    const tpx = scoreRight - scoreW - (sq ? 12 : 18) - tpw;
    const tpy = cy - tph / 2 + (sq ? 2 : 3);
    ctx.fillStyle = r.toPar < 0 ? '#DCF3E4' : r.toPar === 0 ? '#EEF2EE' : '#FBE9E7';
    rr(ctx, tpx, tpy, tpw, tph, tph / 2);
    ctx.fill();
    ctx.fillStyle = r.toPar < 0 ? '#0E7A45' : r.toPar === 0 ? '#4B5E52' : '#B93A2B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tp, tpx + tpw / 2, tpy + tph / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    // name + sub line
    const nameX = cx + rr2 + (sq ? 18 : 24);
    const nameMax = tpx - nameX - (sq ? 14 : 20);
    ctx.fillStyle = '#10261A';
    ctx.font = font(800, sq ? 36 : 46);
    ctx.fillText(fit(ctx, r.name, nameMax), nameX, cy + (r.sub ? (sq ? -2 : -4) : (sq ? 12 : 16)));
    if (r.sub) {
      ctx.fillStyle = '#5D7265';
      ctx.font = font(600, sq ? 22 : 28);
      ctx.fillText(fit(ctx, r.sub, nameMax), nameX, cy + (sq ? 26 : 34));
    }

    // separator
    if (i < rows.length - 1) {
      ctx.fillStyle = 'rgba(15,81,50,0.10)';
      ctx.fillRect(panelX + (sq ? 36 : 46), top + rowH, panelW - (sq ? 72 : 92), 2);
    }
  });

  // ── settle-up panel ──
  const sY = panelY + panelH + (sq ? 24 : 40);
  const sX = pad, sW = W - pad * 2;
  const lineH = sq ? 62 : 84;
  const lines = transfers.length ? transfers : [null];
  const sHead = sq ? 56 : 78;
  const sH = sHead + lines.length * lineH + (sq ? 16 : 24);

  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  rr(ctx, sX, sY, sW, sH, sq ? 26 : 34);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,184,75,0.35)';
  ctx.lineWidth = 2;
  rr(ctx, sX + 1, sY + 1, sW - 2, sH - 2, sq ? 26 : 34);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F2B84B';
  ctx.font = font(900, sq ? 30 : 38);
  if ('letterSpacing' in ctx) ctx.letterSpacing = sq ? '3px' : '4px';
  ctx.fillText(t('card_settle'), sX + (sq ? 30 : 40), sY + (sq ? 42 : 56));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  if (!transfers.length) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = font(700, sq ? 34 : 44);
    ctx.fillText(t('card_square'), sX + (sq ? 30 : 40), sY + sHead + (sq ? 32 : 48));
  } else {
    transfers.forEach((tr, i) => {
      const ly = sY + sHead + i * lineH + (sq ? 40 : 58);
      const lx = sX + (sq ? 30 : 40);
      const amtText = fmtMoney(tr.amount, cur);
      ctx.font = font(800, sq ? 34 : 44);
      const amtW = ctx.measureText(amtText).width;
      const amtRight = sX + sW - (sq ? 30 : 40);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFE4AD';
      ctx.fillText(amtText, amtRight, ly);
      ctx.textAlign = 'left';

      // from → to (each half fits before the amount)
      const arrowW = sq ? 30 : 38;
      const gap = sq ? 14 : 18;
      const room = (amtRight - amtW - gap * 2) - lx;
      const half = (room - arrowW) / 2;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = font(700, sq ? 32 : 42);
      const fromT = fit(ctx, tr.fromName, half);
      ctx.fillText(fromT, lx, ly);
      const fromW = ctx.measureText(fromT).width;
      const ax = lx + Math.min(half, fromW) + gap;
      arrow(ctx, ax, ly - (sq ? 10 : 14), arrowW, '#F2B84B');
      const toX = ax + arrowW + gap;
      ctx.fillText(fit(ctx, tr.toName, lx + room - toX), toX, ly);
    });
  }

  // ── watermark in the empty story space ──
  const footerTop = H - (sq ? 122 : 196);
  const gapH = footerTop - (sY + sH);
  if (gapH > 150) {
    const gcy = sY + sH + gapH / 2;
    const es2 = Math.min(220, gapH * 0.62);
    ctx.save();
    ctx.globalAlpha = 0.16;
    emblem(ctx, W / 2 - es2 / 2, gcy - es2 / 2 - 46, es2);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = font(900, 70);
    ctx.textAlign = 'center';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
    ctx.fillText('FairwayPot', W / 2, gcy + es2 / 2 + 46);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // ── footer ──
  const fy = H - (sq ? 52 : 104);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = font(600, sq ? 21 : 26);
  const urlText = 'fairwaypot-golf.vercel.app';
  ctx.fillText(urlText, W - pad, fy);
  const urlW = ctx.measureText(urlText).width;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = font(800, sq ? 22 : 28);
  ctx.fillText(fit(ctx, t('card_footer'), W - pad * 2 - urlW - 36), pad, fy);

  // bottom gold accent
  const bar = ctx.createLinearGradient(0, 0, W, 0);
  bar.addColorStop(0, '#D97706');
  bar.addColorStop(0.5, '#F7C95C');
  bar.addColorStop(1, '#D97706');
  ctx.fillStyle = bar;
  rr(ctx, pad, H - (sq ? 34 : 40), W - pad * 2, 8, 4);
  ctx.fill();
}
