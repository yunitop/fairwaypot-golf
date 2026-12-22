/* FairwayPot — app shell, state, rendering & interactions. */
import {
  HOLE_COUNT, MIN_PLAYERS, MAX_PLAYERS, DEFAULT_PARS,
  receivedOn, holeEff, isHoleComplete, computeTotals, computeSettlement,
  defaultGames, scaleGames, hasAnyData,
} from './engine.js';
import {
  LANGS, LANG_ORDER, CURRENCIES, CURRENCY_ORDER, setLang, t,
  fmtMoney, toMinor, toMajor, toParText, fmtDate,
} from './i18n.js';
import { drawCard } from './card.js';

const STORAGE_KEY = 'fairwaypot.v1';
const CFG = window.FAIRWAYPOT_CONFIG || {};
const SAMPLE_NAMES = ['Alex', 'Jordan', 'Sam', 'Casey'];
const SAMPLE_HCPS = [8, 12, 16, 20];
const PRO_PRICE = '$14.99';

/* ───────────────────────── helpers ───────────────────────── */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clampInt = (v, a, b) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? clamp(n, a, b) : a; };
const uid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const todayIso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const deep = o => JSON.parse(JSON.stringify(o));

/* RALLY-family mark: ink tile + condensed Archivo initial, emerald ball square */
const LOGO = '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="11" fill="#252422"/><text x="20" y="37" text-anchor="middle" font-family="Archivo,Pretendard,Helvetica,Arial,sans-serif" font-weight="900" font-size="36" style="font-stretch:66%;letter-spacing:-.04em" fill="#FFFCF2">F</text><rect x="32" y="31" width="8" height="8" fill="#0E7A45"/></svg>';
const GEAR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M4 7h16M4 17h16"/><rect x="14" y="4" width="5" height="6" style="fill:var(--bg)"/><rect x="5" y="14" width="5" height="6" style="fill:var(--bg)"/></svg>';

const ico = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  round: ico('<path d="M6 21V4"/><path d="M6 4l12 4.5L6 13"/><path d="M3 21h9"/>'),
  games: ico('<path d="M4 8h15"/><path d="M15 4l4 4-4 4"/><path d="M20 16H5"/><path d="M9 12l-4 4 4 4"/>'),
  share: ico('<rect x="4" y="4" width="16" height="16"/><path d="M12 16V8"/><path d="M8.5 11.5L12 8l3.5 3.5"/>'),
  history: ico('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'),
  users: ico('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.5a3.2 3.2 0 0 1 0 6"/><path d="M17.5 14.4c2 .8 3.5 2.8 3.5 5.6"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>'),
  prev: ico('<path d="M15 4l-8 8 8 8"/>'),
  next: ico('<path d="M9 4l8 8-8 8"/>'),
  lock: ico('<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  coin: ico('<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5h5M9.5 13.5h5"/>'),
  down: ico('<path d="M12 4v12"/><path d="M6 11l6 6 6-6"/><path d="M4 20h16"/>'),
  copy: ico('<rect x="8" y="8" width="12" height="12"/><path d="M16 8V5H4v12h4"/>'),
};

/* ───────────────────────── state ───────────────────────── */
function samplePlayers() {
  return SAMPLE_NAMES.map((name, i) => ({ id: 'p' + (i + 1), name, handicap: SAMPLE_HCPS[i] }));
}

function newRound(currency, players, games, pars) {
  return {
    id: uid(),
    date: todayIso(),
    players: players || samplePlayers(),
    pars: pars || [...DEFAULT_PARS],
    scores: {},
    games: games || defaultGames(CURRENCIES[currency].base),
    hole: 1,
  };
}

function freshApp() {
  return { lang: 'en', currency: 'USD', theme: 'system', round: newRound('USD'), history: [] };
}

let app = loadApp() || freshApp();
let ui = { tab: 'round', ratio: 'story', langMenu: false, modal: null };

function mergeGames(def, saved) {
  if (!saved || typeof saved !== 'object') return def;
  const out = deep(def);
  out.handicapScoring = saved.handicapScoring !== false;
  const num = (v, fb) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.round(Number(v)) : fb);
  for (const k of ['strokeBet', 'skins', 'ob', 'hazard', 'birdie', 'eagle', 'nearest', 'longest']) {
    const s = saved[k];
    if (!s || typeof s !== 'object') continue;
    out[k].on = s.on !== false;
    if ('unit' in out[k]) out[k].unit = num(s.unit, out[k].unit);
    if ('amount' in out[k]) out[k].amount = num(s.amount, out[k].amount);
    if ('carryover' in out[k]) out[k].carryover = s.carryover !== false;
    if ('mode' in out[k]) out[k].mode = s.mode === 'pay' ? 'pay' : 'pot';
  }
  if (saved.doubleUp && typeof saved.doubleUp === 'object') {
    out.doubleUp.on = saved.doubleUp.on !== false;
    const tr = saved.doubleUp.triggers || {};
    out.doubleUp.triggers = { birdie: tr.birdie !== false, triple: tr.triple !== false, onion: tr.onion !== false, par3: tr.par3 !== false };
  }
  return out;
}

function sanitizeRound(r, currency) {
  if (!r || typeof r !== 'object') return null;
  const base = CURRENCIES[currency].base;
  let players = samplePlayers();
  if (Array.isArray(r.players) && r.players.length >= MIN_PLAYERS) {
    players = r.players.slice(0, MAX_PLAYERS).map((p, i) => ({
      id: String(p && p.id || 'p' + (i + 1)),
      name: String(p && p.name || '').trim().slice(0, 16) || 'Player ' + (i + 1),
      handicap: clampInt(p && p.handicap, 0, 54),
    }));
  }
  // unique player ids
  const seen = new Set();
  for (const p of players) { while (seen.has(p.id)) p.id += 'x'; seen.add(p.id); }

  const round = {
    id: typeof r.id === 'string' ? r.id : uid(),
    date: typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(r.date) ? r.date.slice(0, 10) : todayIso(),
    players,
    pars: Array.isArray(r.pars) && r.pars.length === HOLE_COUNT ? r.pars.map(x => ([3, 4, 5].includes(Number(x)) ? Number(x) : 4)) : [...DEFAULT_PARS],
    scores: r.scores && typeof r.scores === 'object' ? r.scores : {},
    games: mergeGames(defaultGames(base), r.games),
    hole: clampInt(r.hole, 1, HOLE_COUNT) || 1,
  };
  if (r.savedAt) round.savedAt = String(r.savedAt);
  return round;
}

function loadApp() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return null;
    const lang = LANGS[d.lang] ? d.lang : 'en';
    const currency = CURRENCIES[d.currency] ? d.currency : LANGS[lang].currency;
    const theme = ['light', 'dark', 'system'].includes(d.theme) ? d.theme : 'system';
    const round = sanitizeRound(d.round, currency) || newRound(currency);
    const history = Array.isArray(d.history) ? d.history.map(x => sanitizeRound(x, currency)).filter(Boolean).slice(0, 30) : [];
    return { lang, currency, theme, round, history };
  } catch (e) { return null; }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      v: 1, lang: app.lang, currency: app.currency, theme: app.theme, round: app.round, history: app.history,
    }));
  } catch (e) { /* storage full or blocked — the app still works in memory */ }
}

function applyLangDom() {
  document.documentElement.lang = LANGS[app.lang].htmlLang;
}
function applyTheme() {
  const dark = app.theme === 'dark' || (app.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', dark ? '#1B1917' : '#FFFCF2');
}

/* ───────────────────────── score/round helpers ───────────────────────── */
function getSc(hole, pid) { return (app.round.scores[hole] && app.round.scores[hole][pid]) || null; }
function ensureSc(hole, pid) {
  if (!app.round.scores[hole]) app.round.scores[hole] = {};
  if (!app.round.scores[hole][pid]) app.round.scores[hole][pid] = { strokes: 0 };
  return app.round.scores[hole][pid];
}
function countComplete(r) {
  let n = 0;
  for (let h = 1; h <= HOLE_COUNT; h++) if (isHoleComplete(r, h)) n++;
  return n;
}
function nameOf(r, id) { const p = r.players.find(x => x.id === id); return p ? p.name : ''; }

function archiveCurrent() {
  if (!hasAnyData(app.round)) return;
  const snap = deep(app.round);
  snap.id = uid();
  snap.savedAt = new Date().toISOString();
  app.history.unshift(snap);
  if (app.history.length > 30) app.history.length = 30;
}

function newRoundSameSettings(players) {
  const r = app.round;
  return {
    id: uid(), date: todayIso(),
    players: players || r.players.map(p => ({ ...p })),
    pars: [...r.pars],
    scores: {},
    games: deep(r.games),
    hole: 1,
  };
}

function startNewRound() {
  archiveCurrent();
  app.round = newRoundSameSettings();
  save(); ui.tab = 'round'; render();
  showToast(t('toast_new_round'));
  window.scrollTo(0, 0);
}
function loadSamples() {
  archiveCurrent();
  app.round = newRoundSameSettings(samplePlayers());
  save(); ui.modal = null; render();
  showToast(t('toast_samples'));
}
function clearScores() {
  archiveCurrent();
  app.round.scores = {};
  app.round.hole = 1;
  save(); ui.modal = null; render();
  showToast(t('toast_scores_cleared'));
}
function addPlayer() {
  const r = app.round;
  if (r.players.length >= MAX_PLAYERS) return;
  const used = new Set(r.players.map(p => p.id));
  const id = ['p1', 'p2', 'p3', 'p4'].find(x => !used.has(x)) || ('p' + Date.now());
  r.players.push({ id, name: t('new_player_name', { n: r.players.length + 1 }), handicap: 0 });
  save(); render();
}
function removePlayer(pid) {
  const r = app.round;
  if (r.players.length <= MIN_PLAYERS) return;
  r.players = r.players.filter(p => p.id !== pid);
  for (const h of Object.keys(r.scores)) {
    if (r.scores[h]) delete r.scores[h][pid];
  }
  save(); render();
}
function changeHcp(pid, dir) {
  const p = app.round.players.find(x => x.id === pid);
  if (!p) return;
  p.handicap = clampInt(p.handicap + dir, 0, 54);
  save(); render();
}

function setHole(h) {
  app.round.hole = clamp(h, 1, HOLE_COUNT);
  save(); render();
}
function bumpScore(pid, dir) {
  const h = app.round.hole;
  const par = app.round.pars[h - 1];
  const recv = receivedOn(app.round, h, pid);
  const sc = ensureSc(h, pid);
  if (!sc.strokes) sc.strokes = dir > 0 ? par + recv : Math.max(1, par - 1 + recv);
  else sc.strokes = Math.max(1, sc.strokes + dir);
  save(); render();
}
function toggleBadge(pid, key) {
  const r = app.round; const h = r.hole; const par = r.pars[h - 1];
  const recv = receivedOn(r, h, pid);
  const sc = ensureSc(h, pid);
  if (key === 'ob' || key === 'hazard') {
    sc[key] = !sc[key];
  } else if (key === 'birdie') {
    const eff = sc.strokes ? holeEff(r, h, pid) : null;
    if (eff !== null && eff === par - 1) sc.strokes = Math.max(1, par + recv);
    else sc.strokes = Math.max(1, par - 1 + recv);
  } else if (key === 'eagle') {
    const eff = sc.strokes ? holeEff(r, h, pid) : null;
    if (eff !== null && eff <= par - 2) sc.strokes = Math.max(1, par + recv);
    else sc.strokes = Math.max(1, par - 2 + recv);
  } else if (key === 'nearest' || key === 'longest') {
    const on = !sc[key];
    for (const p of r.players) {
      const s = getSc(h, p.id);
      if (s) s[key] = false;
    }
    sc[key] = on;
  }
  save(); render();
}

/* ───────────────────────── settings actions ───────────────────────── */
function applyCurrencyChange(newCur) {
  if (!CURRENCIES[newCur] || newCur === app.currency) return;
  const oldBase = CURRENCIES[app.currency].base;
  const newBase = CURRENCIES[newCur].base;
  if (oldBase !== newBase) {
    for (const r of [app.round, ...app.history]) r.games = scaleGames(r.games, oldBase, newBase);
  }
  app.currency = newCur;
}
function changeLang(code) {
  if (!LANGS[code]) return;
  app.lang = code;
  setLang(code);
  const targetCur = LANGS[code].currency;
  if (targetCur !== app.currency) applyCurrencyChange(targetCur);
  applyLangDom();
  save(); render();
}
function changeCurrency(code) {
  applyCurrencyChange(code);
  save(); render();
}
function resetAllData() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  app = freshApp();
  ui = { tab: 'round', ratio: 'story', langMenu: false, modal: null };
  setLang(app.lang); applyTheme(); applyLangDom(); save(); render();
  showToast(t('toast_reset'));
}

/* ───────────────────────── toast / copy / download ───────────────────────── */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function legacyCopy(text) {
  let ta = null; let ok = false;
  try {
    ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
    ok = document.execCommand('copy');
  } catch (e) { ok = false; }
  if (ta) ta.remove();
  return ok;
}
function copySummary() {
  const text = summaryText();
  const ok = legacyCopy(text);
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* ignore */ }
  showToast(ok ? t('copied') : t('copy_text'));
}
function downloadPng() {
  const cv = document.getElementById('share-canvas');
  if (!cv) return;
  const name = 'fairwaypot-' + app.round.date + '-' + (ui.ratio === 'square' ? '1x1' : '9x16') + '.png';
  const fire = blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  if (cv.toBlob) cv.toBlob(fire, 'image/png');
  else if (cv.toDataURL) { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  showToast(t('png_done'));
}
function buyPro() {
  const url = CFG.PRO_CHECKOUT_URL;
  if (url && /^https:\/\//.test(url)) window.open(url, '_blank', 'noopener');
  else showToast(t('pro_soon'));
}

/* ───────────────────────── share card / text ───────────────────────── */
function rankData() {
  const r = app.round;
  const st = computeSettlement(r);
  const totals = computeTotals(r);
  const ranked = [...r.players].map((p, i) => ({
    p, i,
    key: st.completeHoles > 0 ? st.completeEff[p.id] : (totals[p.id].scored ? totals[p.id].netTotal : Infinity),
  })).sort((a, b) => (a.key - b.key) || (a.i - b.i)).map(x => x.p);
  return { st, totals, ranked };
}

function buildCardVm() {
  const r = app.round;
  const { st, totals, ranked } = rankData();
  const netOn = r.games.handicapScoring;
  const rows = ranked.map((p, i) => {
    const tt = totals[p.id];
    const netShown = netOn && p.handicap > 0 && tt.scored > 0;
    let sub = null;
    if (tt.scored > 0) {
      if (netShown && tt.netTotal !== tt.total) sub = t('card_net') + ' ' + tt.netTotal + ' · ' + t('hcp_short') + ' ' + p.handicap;
      else if (p.handicap > 0 && netOn) sub = t('hcp_short') + ' ' + p.handicap;
    }
    return { name: p.name, rank: i + 1, gross: tt.total, toPar: tt.toPar, net: tt.netTotal, sub, balance: st.balances[p.id] };
  });
  const transfers = st.transfers.map(x => ({ fromName: nameOf(r, x.from), toName: nameOf(r, x.to), amount: x.amount }));
  return {
    ratio: ui.ratio, currency: app.currency, played: st.completeHoles, rows, transfers,
    dateText: fmtDate(r.date, { month: 'short', day: 'numeric', year: 'numeric' }),
  };
}

function summaryText() {
  const r = app.round;
  const vm = buildCardVm();
  const lines = [];
  lines.push(t('text_title') + ' — ' + vm.dateText);
  vm.rows.forEach(row => {
    if (!r.players.length) return;
    let s = row.rank + '. ' + row.name + ' — ' + row.gross;
    if (row.sub) s += ' (' + row.sub + ')';
    s += ' (' + toParText(row.toPar) + ') · ' + fmtMoney(row.balance, vm.currency, { plus: true });
    lines.push(s);
  });
  lines.push('');
  lines.push(t('text_settle') + ':');
  if (!vm.transfers.length) lines.push('  ' + t('text_all_square'));
  else vm.transfers.forEach(x => lines.push('  ' + x.fromName + ' → ' + x.toName + '  ' + fmtMoney(x.amount, vm.currency)));
  lines.push('');
  lines.push('FairwayPot · fairwaypot-golf.vercel.app');
  return lines.join('\n');
}

function drawShareCanvas() {
  const cv = document.getElementById('share-canvas');
  if (!cv) return;
  drawCard(cv, buildCardVm());
  cv.dataset.ready = '1';
}
function scheduleShareDraw() {
  drawShareCanvas();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (ui.tab !== 'share' || !ui.modal) { /* still safe */ }
      const cv = document.getElementById('share-canvas');
      if (cv) drawCard(cv, buildCardVm());
    }).catch(() => {});
  }
}

/* ───────────────────────── render: chrome ───────────────────────── */
const TABS = [
  { id: 'round', ico: ICO.round, key: 'tab_round' },
  { id: 'games', ico: ICO.games, key: 'tab_games' },
  { id: 'share', ico: ICO.share, key: 'tab_share' },
  { id: 'history', ico: ICO.history, key: 'tab_history' },
];

function renderChrome() {
  const tb = document.getElementById('topbar');
  tb.innerHTML = `<div class="topbar-inner">
    <div class="brand">${LOGO}<span class="brand-name">FairwayPot</span></div>
    <div class="topbar-ctrls">
      <div class="lang-wrap">
        <button class="pill-btn" type="button" data-action="lang-toggle" aria-haspopup="menu" aria-expanded="${ui.langMenu}" aria-label="${esc(t('lang_label'))}">${app.lang.toUpperCase()} <span class="caret" aria-hidden="true">▾</span></button>
        ${ui.langMenu ? `<div class="lang-menu" role="menu">${LANG_ORDER.map(code =>
          `<button type="button" role="menuitem" data-action="pick-lang" data-lang="${code}" lang="${LANGS[code].htmlLang}" class="${code === app.lang ? 'active' : ''}">${esc(LANGS[code].label)}${code === app.lang ? ' <span aria-hidden="true">✓</span>' : ''}</button>`).join('')}</div>` : ''}
      </div>
      <button class="pill-btn cur-btn" type="button" data-action="open-settings" aria-label="${esc(t('currency_label'))}">${esc(CURRENCIES[app.currency].label)}</button>
      <button class="icon-btn gear" type="button" data-action="open-settings" aria-label="${esc(t('settings'))}">${GEAR}</button>
    </div>
  </div>`;

  const tabsHtml = TABS.map(x =>
    `<button type="button" class="tab ${ui.tab === x.id ? 'active' : ''}" data-action="tab" data-tab="${x.id}" aria-current="${ui.tab === x.id ? 'page' : 'false'}"><span class="tab-ic" aria-hidden="true">${x.ico}</span><span>${esc(t(x.key))}</span></button>`).join('');
  document.getElementById('tabs').innerHTML = tabsHtml;
  document.getElementById('tabbar').innerHTML = tabsHtml;
}

/* ───────────────────────── render: round tab ───────────────────────── */
function pill(key, label, on, pid, cls) {
  return `<button type="button" class="badge-pill ${cls}" data-action="badge" data-pid="${esc(pid)}" data-key="${key}" aria-pressed="${on ? 'true' : 'false'}">${esc(label)}</button>`;
}

function renderRound() {
  const r = app.round;
  const h = r.hole;
  const par = r.pars[h - 1];
  const totals = computeTotals(r);
  const completeCount = countComplete(r);
  const showNet = r.games.handicapScoring && r.players.some(p => p.handicap > 0);

  let dots = '';
  for (let i = 1; i <= HOLE_COUNT; i++) {
    const done = isHoleComplete(r, i);
    const any = r.players.some(p => { const s = getSc(i, p.id); return s && (s.strokes > 0 || s.ob || s.hazard || s.nearest || s.longest); });
    dots += `<button type="button" class="hole-dot ${i === h ? 'current' : ''} ${done ? 'done' : any ? 'partial' : ''}" data-action="hole-pick" data-hole="${i}" aria-label="${esc(t('hole_of', { n: i }))}" aria-current="${i === h ? 'true' : 'false'}">${i}</button>`;
  }

  const rows = r.players.map(p => {
    const sc = getSc(h, p.id) || { strokes: 0 };
    const recv = receivedOn(r, h, p.id);
    const eff = sc.strokes ? holeEff(r, h, p.id) : null;
    const birdie = eff !== null && eff === par - 1;
    const eagle = eff !== null && eff <= par - 2;
    const netSmall = sc.strokes && showNet && recv > 0 ? `<small>${esc(t('net_n', { n: eff }))}</small>` : '';
    return `<div class="prow" data-pid="${esc(p.id)}">
      <div class="prow-main">
        <div class="pname"><span class="nm">${esc(p.name)}</span>${p.handicap > 0 ? `<span class="hcp-chip">${esc(t('hcp_short'))} ${p.handicap}</span>` : ''}${recv > 0 ? `<span class="recv-chip" title="${esc(t('strokes_received', { n: recv }))}">−${recv}</span>` : ''}</div>
        <div class="stepper">
          <button type="button" class="step-btn" data-action="score-minus" data-pid="${esc(p.id)}" aria-label="${esc(t('score_minus'))} ${esc(p.name)}">−</button>
          <div class="score-val" aria-live="polite">${sc.strokes || '–'}${netSmall}</div>
          <button type="button" class="step-btn plus" data-action="score-plus" data-pid="${esc(p.id)}" aria-label="${esc(t('score_plus'))} ${esc(p.name)}">+</button>
        </div>
      </div>
      <div class="badges">
        ${pill('ob', t('badge_ob'), !!sc.ob, p.id, 'ob')}
        ${pill('hazard', t('badge_hazard'), !!sc.hazard, p.id, 'hazard')}
        ${pill('birdie', t('badge_birdie'), birdie, p.id, 'birdie')}
        ${pill('eagle', t('badge_eagle'), eagle, p.id, 'eagle')}
        ${pill('nearest', t('badge_nearest'), !!sc.nearest, p.id, 'nearest')}
        ${pill('longest', t('badge_longest'), !!sc.longest, p.id, 'longest')}
      </div>
    </div>`;
  }).join('');

  const sumRows = r.players.map(p => {
    const tt = totals[p.id];
    const tp = tt.scored ? toParText(tt.toPar) : '–';
    const tpCls = !tt.scored ? 'tp-e' : tt.toPar < 0 ? 'tp-neg' : tt.toPar > 0 ? 'tp-pos' : 'tp-e';
    return `<tr>
      <td class="name">${esc(p.name)}</td>
      <td>${tt.out || '–'}</td>
      <td>${tt.inn || '–'}</td>
      <td>${tt.total || '–'}</td>
      <td class="${tpCls}">${tp}</td>
      ${showNet ? `<td>${tt.scored ? tt.netTotal : '–'}</td>` : ''}
    </tr>`;
  }).join('');

  // hole-by-hole grid
  const sumRange = (a, b) => { let s = 0; for (let i = a; i <= b; i++) s += r.pars[i - 1]; return s; };
  let head1 = `<tr><th>${esc(t('col_player'))}</th>`;
  for (let i = 1; i <= 9; i++) head1 += `<th>${i}</th>`;
  head1 += `<th>${esc(t('col_out'))}</th>`;
  for (let i = 10; i <= 18; i++) head1 += `<th>${i}</th>`;
  head1 += `<th>${esc(t('col_in'))}</th><th>${esc(t('col_total'))}</th></tr>`;
  let parRow = `<tr class="par-row"><th>${esc(t('par_row'))}</th>`;
  for (let i = 1; i <= 9; i++) parRow += `<td>${r.pars[i - 1]}</td>`;
  parRow += `<td>${sumRange(1, 9)}</td>`;
  for (let i = 10; i <= 18; i++) parRow += `<td>${r.pars[i - 1]}</td>`;
  parRow += `<td>${sumRange(10, 18)}</td><td>${sumRange(1, 18)}</td></tr>`;

  const cellTd = (p, hidx) => {
    const sc = getSc(hidx, p.id);
    if (!sc || !sc.strokes) return `<td class="cell-empty">·</td>`;
    const e = holeEff(r, hidx, p.id);
    const par2 = r.pars[hidx - 1];
    const cls = e <= par2 - 2 ? 'cell-eagle' : e === par2 - 1 ? 'cell-birdie' : '';
    const marks = (sc.ob ? '<i class="mk mk-ob" title="OB"></i>' : '') + (sc.hazard ? '<i class="mk mk-hz"></i>' : '');
    return `<td class="${cls}">${sc.strokes}${marks}</td>`;
  };
  const gridRows = r.players.map(p => {
    const tt = totals[p.id];
    let row = `<tr><th class="gname-cell">${esc(p.name)}</th>`;
    for (let i = 1; i <= 9; i++) row += cellTd(p, i);
    row += `<td class="gtot">${tt.out || '–'}</td>`;
    for (let i = 10; i <= 18; i++) row += cellTd(p, i);
    row += `<td class="gtot">${tt.inn || '–'}</td><td class="gtot">${tt.total || '–'}</td></tr>`;
    return row;
  }).join('');

  const view = document.getElementById('view');
  view.innerHTML = `<section class="tab-pane">
    <div class="card round-head">
      <div class="rh-left">
        <div class="eyebrow">${esc(fmtDate(r.date, { weekday: 'short', month: 'short', day: 'numeric' }))}</div>
        <div class="rh-meta"><span class="rh-stat">${esc(t('holes_scored', { n: completeCount }))}</span><span class="chip ${r.games.handicapScoring ? 'chip-net' : ''}">${esc(t(r.games.handicapScoring ? 'live_net' : 'live_gross'))}</span></div>
      </div>
      <div class="round-actions">
        <button type="button" class="btn ghost" data-action="open-players">${ICO.users} ${esc(t('players_btn'))}</button>
        <button type="button" class="btn ghost" data-action="new-round">${ICO.plus} ${esc(t('new_round'))}</button>
      </div>
    </div>

    <div class="round-grid">
      <div class="card hole-card">
        <div class="hole-top">
          <button type="button" class="icon-btn" data-action="hole-prev" aria-label="${esc(t('prev_hole'))}" ${h <= 1 ? 'disabled' : ''}>${ICO.prev}</button>
          <div class="hole-title">
            <div class="eyebrow">${esc(t('hole_of', { n: h }))}</div>
            <div class="hole-num">${h}</div>
            <div class="par-seg" role="group" aria-label="${esc(t('par'))}">
              <span class="par-label">${esc(t('par'))}</span>
              ${[3, 4, 5].map(n => `<button type="button" class="par-btn ${par === n ? 'active' : ''}" data-action="set-par" data-par="${n}" aria-pressed="${par === n}" aria-label="${esc(t('par_aria', { n }))}">${n}</button>`).join('')}
            </div>
          </div>
          <button type="button" class="icon-btn" data-action="hole-next" aria-label="${esc(t('next_hole'))}" ${h >= HOLE_COUNT ? 'disabled' : ''}>${ICO.next}</button>
        </div>
        <div class="hole-dots" role="group" aria-label="${esc(t('hole_of', { n: h }))}">${dots}</div>
        <div class="players-scores">${rows}</div>
        <p class="hint">${esc(t('tap_hint'))}</p>
        ${h < HOLE_COUNT
          ? `<button type="button" class="btn go next-hole" data-action="hole-next">${esc(t('next_hole'))} →</button>`
          : `<button type="button" class="btn next-hole" data-action="hole-prev">← ${esc(t('prev_hole'))}</button>`}
      </div>

      <div class="side-col">
        <div class="card scorecard-card">
          <h2>${esc(t('scorecard_title'))}</h2>
          <table class="sum-table">
            <thead><tr>
              <th>${esc(t('col_player'))}</th><th>${esc(t('col_out'))}</th><th>${esc(t('col_in'))}</th><th>${esc(t('col_total'))}</th><th>+/−</th>${showNet ? `<th>${esc(t('col_net'))}</th>` : ''}
            </tr></thead>
            <tbody>${sumRows}</tbody>
          </table>
          <details class="grid-wrap">
            <summary>${esc(t('hole_by_hole'))}</summary>
            <div class="scroll-x">
              <table class="grid-table">
                <thead>${head1}${parRow}</thead>
                <tbody>${gridRows}</tbody>
              </table>
            </div>
          </details>
        </div>
      </div>
    </div>
  </section>`;
}

/* ───────────────────────── render: side games tab ───────────────────────── */
const GAMES = [
  { key: 'strokeBet', name: 'game_stroke', desc: 'game_stroke_desc', stakeLabel: 'per_stroke', field: 'unit' },
  { key: 'skins', name: 'game_skins', desc: 'game_skins_desc', stakeLabel: 'per_skin', field: 'unit', extra: 'carryover' },
  { key: 'ob', name: 'game_ob', desc: 'game_ob_desc', stakeLabel: 'per_ob', field: 'amount', extra: 'mode' },
  { key: 'hazard', name: 'game_hazard', desc: 'game_hazard_desc', stakeLabel: 'per_hazard', field: 'amount', extra: 'mode' },
  { key: 'birdie', name: 'game_birdie', desc: 'game_birdie_desc', stakeLabel: 'per_birdie', field: 'amount' },
  { key: 'eagle', name: 'game_eagle', desc: 'game_eagle_desc', stakeLabel: 'per_eagle', field: 'amount' },
  { key: 'doubleUp', name: 'game_double', desc: 'game_double_desc', extra: 'triggers' },
  { key: 'nearest', name: 'game_nearest', desc: 'game_nearest_desc', stakeLabel: 'bonus', field: 'amount' },
  { key: 'longest', name: 'game_longest', desc: 'game_longest_desc', stakeLabel: 'bonus', field: 'amount' },
];
const TRIGGERS = ['birdie', 'triple', 'onion', 'par3'];

function gameRowHtml(def) {
  const g = app.round.games[def.key];
  const on = !!g.on;
  let opts = '';
  if (on) {
    const parts = [];
    if (def.field) {
      const major = toMajor(g[def.field] || 0, app.currency);
      parts.push(`<div class="stake-wrap">
        <span class="stake-label">${esc(t(def.stakeLabel))}</span>
        <div class="stake-ctrl">
          <button type="button" class="mini-btn" data-action="stake-minus" data-game="${def.key}" aria-label="${esc(t('decrease'))}">−</button>
          <input class="stake-input" type="text" inputmode="decimal" value="${esc(String(major))}" data-stake="${def.key}" aria-label="${esc(t('stake_aria'))} ${esc(t(def.name))}" autocomplete="off">
          <button type="button" class="mini-btn" data-action="stake-plus" data-game="${def.key}" aria-label="${esc(t('increase'))}">+</button>
        </div>
      </div>`);
    }
    if (def.extra === 'carryover') {
      parts.push(`<div class="opt-row"><span class="opt-label">${esc(t('carryover'))}</span>
        <button type="button" class="switch" role="switch" aria-checked="${!!g.carryover}" data-action="skin-carry" aria-label="${esc(t('carryover'))}"><span></span></button></div>`);
    }
    if (def.extra === 'mode') {
      parts.push(`<div class="seg" role="group" aria-label="${esc(t(def.name))}">
        <button type="button" class="${g.mode !== 'pay' ? 'active' : ''}" data-action="mode" data-game="${def.key}" data-mode="pot" aria-pressed="${g.mode !== 'pay'}">${esc(t('mode_pot'))}</button>
        <button type="button" class="${g.mode === 'pay' ? 'active' : ''}" data-action="mode" data-game="${def.key}" data-mode="pay" aria-pressed="${g.mode === 'pay'}">${esc(t('mode_pay'))}</button>
      </div>`);
    }
    if (def.extra === 'triggers') {
      parts.push(`<div class="trig-chips">${TRIGGERS.map(k =>
        `<button type="button" class="chip-btn" data-action="trigger" data-trig="${k}" aria-pressed="${!!g.triggers[k]}" data-on="${!!g.triggers[k]}">${esc(t('trig_' + k))}</button>`).join('')}</div>`);
    }
    opts = `<div class="game-opts">${parts.join('')}</div>`;
  }
  return `<div class="game-row" data-game-row="${def.key}">
    <div class="game-main">
      <div class="gtxt"><div class="gname">${esc(t(def.name))}</div><div class="gdesc">${esc(t(def.desc))}</div></div>
      <button type="button" class="switch" role="switch" aria-checked="${on}" data-action="game-toggle" data-game="${def.key}" aria-label="${esc(t('toggle_game', { name: t(def.name) }))}"><span></span></button>
    </div>
    ${opts}
  </div>`;
}

function renderGames() {
  const r = app.round;
  const cur = app.currency;
  const st = computeSettlement(r);
  const settled = st.completeHoles > 0;
  const sorted = [...r.players].sort((a, b) => st.balances[b.id] - st.balances[a.id] || r.players.indexOf(a) - r.players.indexOf(b));

  let settleHtml = '';
  if (!settled) {
    settleHtml = `<p class="empty">${esc(t('no_scores_yet'))}</p>`;
  } else {
    const balRows = sorted.map((p, i) => {
      const v = st.balances[p.id];
      const cls = v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero';
      return `<div class="bal-row" data-bal="${esc(p.id)}">
        <span class="bal-rank">${i + 1}</span>
        <span class="bname">${esc(p.name)}</span>
        <span class="bamt ${cls}" data-amount="${v}">${esc(fmtMoney(v, cur, { plus: true }))}</span>
      </div>`;
    }).join('');

    const trRows = st.transfers.length
      ? st.transfers.map(x => `<div class="tr-row" data-from="${esc(x.from)}" data-to="${esc(x.to)}" data-amount="${x.amount}">
            <span class="from">${esc(nameOf(r, x.from))}</span>
            <span class="arrow" aria-hidden="true">→</span>
            <span class="to">${esc(nameOf(r, x.to))}</span>
            <span class="tamt">${esc(fmtMoney(x.amount, cur))}</span>
          </div>`).join('')
      : `<p class="all-square">${esc(t('all_square'))}</p>`;

    const potLine = st.pot.total > 0
      ? `<div class="pot-line">${ICO.coin} ${esc(st.pot.winners.length === 1
          ? t('pot_line', { v: fmtMoney(st.pot.total, cur), winner: nameOf(r, st.pot.winners[0]) })
          : t('pot_split', { v: fmtMoney(st.pot.total, cur), n: st.pot.winners.length }))}</div>`
      : '';

    const bdDefs = [
      ['strokeBet', 'game_stroke'], ['skins', 'game_skins'], ['ob', 'game_ob'], ['hazard', 'game_hazard'],
      ['pot', 'pot_label'], ['birdie', 'game_birdie'], ['eagle', 'game_eagle'], ['nearest', 'game_nearest'], ['longest', 'game_longest'],
    ];
    const bdRows = bdDefs.map(([k, label]) => {
      const m = st.breakdown[k];
      const chips = r.players.filter(p => m[p.id] !== 0).map(p => `<span class="bd-chip ${m[p.id] > 0 ? 'pos' : 'neg'}">${esc(p.name)} ${esc(fmtMoney(m[p.id], cur, { plus: true }))}</span>`);
      if (!chips.length) return '';
      return `<div class="bd-row"><span class="bd-name">${esc(t(label))}</span>${chips.join('')}</div>`;
    }).filter(Boolean).join('');

    settleHtml = `<div class="balances">${balRows}</div>
      <div class="transfer-block">
        <h3 class="tr-head"><span>⇄ ${esc(t('transfers_title'))}</span><span class="chip">${esc(t('transfers_count', { n: st.transfers.length }))}</span></h3>
        ${trRows}
        ${potLine}
        <div class="balanced" data-zero-sum="${st.zeroSum}"><span aria-hidden="true">✓</span> ${esc(t('balanced', { v: fmtMoney(0, cur) }))} · Σ ${esc(fmtMoney(r.players.reduce((s, p) => s + st.balances[p.id], 0), cur))}</div>
      </div>
      ${bdRows ? `<details class="breakdown"><summary>${esc(t('breakdown_title'))}</summary>${bdRows}</details>` : ''}`;
  }

  const view = document.getElementById('view');
  view.innerHTML = `<section class="tab-pane">
    <div class="games-grid">
      <div class="card settle-card">
        <h2>${esc(t('settlement_title'))}</h2>
        <p class="sub">${esc(t('games_sub'))}</p>
        ${settleHtml}
      </div>
      <div class="card games-setup">
        <h2>${esc(t('games_setup_title'))}</h2>
        ${GAMES.map(gameRowHtml).join('')}
        <p class="hint">${esc(t('pot_note'))}</p>
      </div>
    </div>
  </section>`;
}

/* ───────────────────────── render: share tab ───────────────────────── */
function renderShare() {
  const vm = buildCardVm();
  const text = summaryText();
  const view = document.getElementById('view');
  view.innerHTML = `<section class="tab-pane">
    <div class="share-grid">
      <div class="card share-preview-card">
        <div class="seg share-seg" role="group" aria-label="${esc(t('share_title'))}">
          <button type="button" data-action="ratio" data-ratio="story" class="${ui.ratio === 'story' ? 'active' : ''}" aria-pressed="${ui.ratio === 'story'}">${esc(t('share_ratio_story'))}</button>
          <button type="button" data-action="ratio" data-ratio="square" class="${ui.ratio === 'square' ? 'active' : ''}" aria-pressed="${ui.ratio === 'square'}">${esc(t('share_ratio_square'))}</button>
        </div>
        <div class="canvas-wrap ratio-${ui.ratio}"><canvas id="share-canvas" width="1080" height="${ui.ratio === 'square' ? 1080 : 1920}" aria-label="${esc(t('share_title'))}"></canvas></div>
      </div>
      <div class="card share-actions">
        <h2>${esc(t('share_title'))}</h2>
        <p class="sub">${esc(t('share_note'))}</p>
        <button type="button" class="btn go" data-action="download-png">${ICO.down} ${esc(t('download_png'))}</button>
        <button type="button" class="btn" data-action="copy-text">${ICO.copy} ${esc(t('copy_text'))}</button>
        ${!vm.played ? `<p class="empty">${esc(t('share_empty'))}</p>` : ''}
        <details class="text-preview"><summary>${esc(t('copy_text'))}</summary><pre id="share-text">${esc(text)}</pre></details>
      </div>
    </div>
  </section>`;
  scheduleShareDraw();
}

/* ───────────────────────── render: history & pro tab ───────────────────────── */
function histInfo(r) {
  const st = computeSettlement(r);
  const totals = computeTotals(r);
  let leader = null; let best = Infinity;
  const use = st.completeHoles > 0 ? st.completeEff : Object.fromEntries(r.players.map(p => [p.id, totals[p.id].scored ? totals[p.id].netTotal : Infinity]));
  for (const p of r.players) {
    if (use[p.id] < best) { best = use[p.id]; leader = p; }
  }
  if (leader && !Number.isFinite(best)) leader = null;
  return { complete: st.completeHoles, leader, totals };
}

function histItemHtml(r, isCurrent) {
  const info = histInfo(r);
  let meta = `${t('history_players', { n: r.players.length })} · ${t('history_holes', { n: info.complete })}`;
  if (info.leader) {
    const tt = info.totals[info.leader.id];
    meta += ` · ${t('history_leader')}: ${esc(info.leader.name)} ${tt.total ? tt.total + ' (' + toParText(tt.toPar) + ')' : ''}`;
  }
  const actions = isCurrent ? '' : `<div class="btns">
      <button type="button" class="small-btn" data-action="hist-load" data-id="${esc(r.id)}">${esc(t('history_load'))}</button>
      <button type="button" class="small-btn danger" data-action="hist-delete" data-id="${esc(r.id)}">${esc(t('history_delete'))}</button>
    </div>`;
  return `<div class="hist-item ${isCurrent ? 'current' : ''}" data-history-id="${esc(r.id)}">
    <div class="hmain">
      <div class="hist-date">${esc(fmtDate(r.date))} ${isCurrent ? `<span class="chip chip-net">${esc(t('history_current'))}</span>` : ''}</div>
      <div class="hist-meta">${esc(meta)}</div>
    </div>
    ${actions}
  </div>`;
}

function renderHistory() {
  const curHtml = histItemHtml(app.round, true);
  const pastHtml = app.history.length
    ? app.history.map(r => histItemHtml(r, false)).join('')
    : `<p class="empty">${esc(t('history_empty'))}</p>`;

  const adsOn = CFG.ADS && CFG.ADS.enabled;
  const adSlot = adsOn
    ? `<div class="card ad-slot" data-ad-slot="banner"><ins class="adsbygoogle" data-ad-client="${esc(CFG.ADS.client || '')}" data-ad-slot="${esc((CFG.ADS.slots && CFG.ADS.slots.banner) || '')}" style="display:block"></ins></div>`
    : '';

  const view = document.getElementById('view');
  view.innerHTML = `<section class="tab-pane">
    <div class="hist-grid">
      <div class="card history-card">
        <h2>${esc(t('history_title'))}</h2>
        <div class="hist-list">${curHtml}${pastHtml}</div>
        <p class="hint">${esc(t('history_saved_note'))}</p>
      </div>
      <div class="side-col">
        <div class="card pro-card">
          <div class="pro-head"><span class="pro-badge">PRO</span><h2>${esc(t('pro_title'))}</h2></div>
          <div class="pro-price">${esc(t('pro_lifetime', { price: PRO_PRICE }))}</div>
          <p class="pro-free">${esc(t('pro_free'))}</p>
          <ul class="pro-list">
            <li>${esc(t('pro_f1'))}</li>
            <li>${esc(t('pro_f2'))}</li>
            <li>${esc(t('pro_f3'))}</li>
            <li>${esc(t('pro_f4'))}</li>
          </ul>
          <button type="button" class="btn gold" data-action="pro-buy">${esc(t('pro_cta', { price: PRO_PRICE }))}</button>
          <p class="hint">${esc(t('pro_note'))}</p>
        </div>
        <div class="card privacy-card">
          <p>${ICO.lock} <span>${esc(t('privacy_note'))}</span></p>
        </div>
        ${adSlot}
      </div>
    </div>
  </section>`;
}

/* ───────────────────────── render: modal ───────────────────────── */
function renderPlayersModal() {
  const r = app.round;
  const rows = r.players.map(p => `<div class="prow-edit">
      <input class="name-input" type="text" maxlength="16" value="${esc(p.name)}" data-player-name="${esc(p.id)}" aria-label="${esc(t('player_name'))}" autocomplete="off">
      <div class="hcp-ctrl">
        <button type="button" class="mini-btn" data-action="hcp-minus" data-pid="${esc(p.id)}" aria-label="${esc(t('decrease'))} ${esc(t('handicap'))}">−</button>
        <input class="hcp-input" type="number" inputmode="numeric" min="0" max="54" value="${p.handicap}" data-player-hcp="${esc(p.id)}" aria-label="${esc(t('handicap'))} ${esc(p.name)}">
        <button type="button" class="mini-btn" data-action="hcp-plus" data-pid="${esc(p.id)}" aria-label="${esc(t('increase'))} ${esc(t('handicap'))}">+</button>
      </div>
      <button type="button" class="small-btn danger" data-action="player-remove" data-pid="${esc(p.id)}" ${r.players.length <= MIN_PLAYERS ? 'disabled' : ''} aria-label="${esc(t('remove_player'))} ${esc(p.name)}">✕</button>
    </div>`).join('');
  return `<div class="overlay" data-action="overlay-close">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="players-title">
      <div class="sheet-head"><h2 id="players-title">${esc(t('players_title'))}</h2><button type="button" class="icon-btn sm" data-action="close-modal" aria-label="${esc(t('close'))}">✕</button></div>
      <p class="hint">${esc(t('players_hint'))}</p>
      <div class="plist">${rows}</div>
      ${r.players.length < MAX_PLAYERS ? `<button type="button" class="btn full" data-action="player-add">＋ ${esc(t('add_player'))}</button>` : ''}
      <div class="sheet-grid2">
        <button type="button" class="btn" data-action="load-samples">${esc(t('load_samples'))}</button>
        <button type="button" class="btn" data-action="reset-scores">${esc(t('reset_scores'))}</button>
      </div>
      <button type="button" class="btn primary full" data-action="close-modal">${esc(t('done'))}</button>
    </div>
  </div>`;
}

function renderSettingsModal() {
  const armed = !!(ui.modal && ui.modal.resetArmed);
  return `<div class="overlay" data-action="overlay-close">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div class="sheet-head"><h2 id="settings-title">${esc(t('settings_title'))}</h2><button type="button" class="icon-btn sm" data-action="close-modal" aria-label="${esc(t('close'))}">✕</button></div>
      <div class="set-group"><div class="set-label">${esc(t('lang_label'))}</div><div class="chips">${LANG_ORDER.map(c =>
        `<button type="button" class="chip-btn ${c === app.lang ? 'active' : ''}" data-action="set-lang" data-lang="${c}" lang="${LANGS[c].htmlLang}" aria-pressed="${c === app.lang}">${esc(LANGS[c].label)}</button>`).join('')}</div></div>
      <div class="set-group"><div class="set-label">${esc(t('currency_label'))}</div><div class="chips">${CURRENCY_ORDER.map(c =>
        `<button type="button" class="chip-btn ${c === app.currency ? 'active' : ''}" data-action="set-currency" data-currency="${c}" aria-pressed="${c === app.currency}">${esc(CURRENCIES[c].label)}</button>`).join('')}</div></div>
      <div class="set-group"><div class="set-label">${esc(t('theme'))}</div><div class="chips">${['light', 'dark', 'system'].map(v =>
        `<button type="button" class="chip-btn ${app.theme === v ? 'active' : ''}" data-action="set-theme" data-theme="${v}" aria-pressed="${app.theme === v}">${esc(t('theme_' + v))}</button>`).join('')}</div></div>
      <div class="set-group set-row">
        <div class="gtxt"><div class="gname">${esc(t('handicap_scoring'))}</div><div class="gdesc">${esc(t('handicap_scoring_hint'))}</div></div>
        <button type="button" class="switch" role="switch" aria-checked="${app.round.games.handicapScoring}" data-action="toggle-hcp" aria-label="${esc(t('handicap_scoring'))}"><span></span></button>
      </div>
      <div class="sheet-foot">
        <button type="button" class="btn danger-ghost full" data-action="reset-all">${esc(armed ? t('reset_confirm') : t('reset_all'))}</button>
        <button type="button" class="btn primary full" data-action="close-modal">${esc(t('done'))}</button>
      </div>
    </div>
  </div>`;
}

function renderModal() {
  const root = document.getElementById('modal-root');
  if (!ui.modal) { root.innerHTML = ''; return; }
  root.innerHTML = ui.modal.type === 'players' ? renderPlayersModal() : renderSettingsModal();
}

/* ───────────────────────── render root ───────────────────────── */
function render() {
  renderChrome();
  const view = document.getElementById('view');
  if (ui.tab === 'round') renderRound();
  else if (ui.tab === 'games') renderGames();
  else if (ui.tab === 'share') renderShare();
  else renderHistory();
  renderModal();
  document.body.dataset.tab = ui.tab;
  document.body.dataset.lang = app.lang;
}

/* ───────────────────────── events ───────────────────────── */
function closeModal() { ui.modal = null; renderModal(); }

function onClick(e) {
  const el = e.target.closest('[data-action]');
  if (!el) {
    if (ui.langMenu) { ui.langMenu = false; renderChrome(); }
    return;
  }
  const a = el.dataset.action;
  const d = el.dataset;

  switch (a) {
    case 'tab':
      ui.tab = d.tab; ui.langMenu = false; render(); window.scrollTo(0, 0); return;
    case 'lang-toggle':
      ui.langMenu = !ui.langMenu; renderChrome(); return;
    case 'pick-lang':
      ui.langMenu = false; changeLang(d.lang); return;
    case 'open-settings':
      ui.langMenu = false; ui.modal = { type: 'settings', resetArmed: false }; render(); return;
    case 'open-players':
      ui.modal = { type: 'players' }; render(); return;
    case 'close-modal':
      closeModal(); return;
    case 'overlay-close':
      if (e.target === el) closeModal(); return;
    case 'set-lang': changeLang(d.lang); return;
    case 'set-currency': changeCurrency(d.currency); return;
    case 'set-theme': app.theme = d.theme; applyTheme(); save(); render(); return;
    case 'toggle-hcp':
      app.round.games.handicapScoring = !app.round.games.handicapScoring; save(); render(); return;
    case 'reset-all':
      if (!ui.modal || !ui.modal.resetArmed) { if (ui.modal) { ui.modal.resetArmed = true; renderModal(); } }
      else resetAllData();
      return;

    case 'hole-prev': setHole(app.round.hole - 1); window.scrollTo(0, 0); return;
    case 'hole-next': setHole(app.round.hole + 1); window.scrollTo(0, 0); return;
    case 'hole-pick': setHole(Number(d.hole)); window.scrollTo(0, 0); return;
    case 'set-par': app.round.pars[app.round.hole - 1] = Number(d.par); save(); render(); return;
    case 'score-minus': bumpScore(d.pid, -1); return;
    case 'score-plus': bumpScore(d.pid, 1); return;
    case 'badge': toggleBadge(d.pid, d.key); return;
    case 'new-round': startNewRound(); return;

    case 'player-remove': removePlayer(d.pid); return;
    case 'player-add': addPlayer(); return;
    case 'hcp-minus': changeHcp(d.pid, -1); return;
    case 'hcp-plus': changeHcp(d.pid, 1); return;
    case 'load-samples': loadSamples(); return;
    case 'reset-scores': clearScores(); return;

    case 'game-toggle': {
      const g = app.round.games[d.game];
      if (g) g.on = !g.on;
      save(); render(); return;
    }
    case 'stake-minus':
    case 'stake-plus': {
      const def = GAMES.find(x => x.key === d.game);
      if (!def || !def.field) return;
      const g = app.round.games[d.game];
      const step = CURRENCIES[app.currency].step;
      g[def.field] = Math.max(0, (g[def.field] || 0) + (a === 'stake-plus' ? step : -step));
      save(); render(); return;
    }
    case 'skin-carry':
      app.round.games.skins.carryover = !app.round.games.skins.carryover; save(); render(); return;
    case 'mode':
      if (['pot', 'pay'].includes(d.mode)) app.round.games[d.game].mode = d.mode;
      save(); render(); return;
    case 'trigger':
      app.round.games.doubleUp.triggers[d.trig] = !app.round.games.doubleUp.triggers[d.trig];
      save(); render(); return;

    case 'ratio': ui.ratio = d.ratio === 'square' ? 'square' : 'story'; render(); return;
    case 'download-png': downloadPng(); return;
    case 'copy-text': copySummary(); return;

    case 'hist-load': loadHistory(d.id); return;
    case 'hist-delete': deleteHistory(d.id); return;
    case 'pro-buy': buyPro(); return;
    default: return;
  }
}

function onChange(e) {
  const el = e.target;
  if (el.matches('[data-stake]')) {
    const key = el.dataset.stake;
    const def = GAMES.find(x => x.key === key);
    if (!def) return;
    const v = parseFloat(String(el.value).replace(',', '.'));
    const minor = Number.isFinite(v) ? toMinor(v, app.currency) : 0;
    app.round.games[key][def.field] = Math.max(0, Math.round(minor));
    save(); render(); return;
  }
  if (el.matches('[data-player-name]')) {
    const pid = el.dataset.playerName;
    const p = app.round.players.find(x => x.id === pid);
    if (p) {
      const nm = String(el.value).trim().slice(0, 16);
      p.name = nm || p.name;
    }
    save(); render(); return;
  }
  if (el.matches('[data-player-hcp]')) {
    const pid = el.dataset.playerHcp;
    const p = app.round.players.find(x => x.id === pid);
    if (p) p.handicap = clampInt(el.value, 0, 54);
    save(); render(); return;
  }
}

function onKey(e) {
  if (e.key === 'Escape') {
    if (ui.modal) { closeModal(); return; }
    if (ui.langMenu) { ui.langMenu = false; renderChrome(); }
  }
}

function loadHistory(id) {
  const item = app.history.find(x => x.id === id);
  if (!item) return;
  archiveCurrent();
  app.history = app.history.filter(x => x.id !== id);
  app.round = item;
  app.round.hole = clampInt(app.round.hole, 1, HOLE_COUNT) || 1;
  save(); ui.tab = 'round'; ui.modal = null; render();
  showToast(t('history_loaded'));
  window.scrollTo(0, 0);
}
function deleteHistory(id) {
  app.history = app.history.filter(x => x.id !== id);
  save(); render();
  showToast(t('history_deleted'));
}

/* ───────────────────────── boot ───────────────────────── */
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  if (!(location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

function init() {
  setLang(app.lang);
  applyLangDom();
  applyTheme();
  render();
  registerSW();

  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKey);
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChangeMq = () => { if (app.theme === 'system') applyTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', onChangeMq);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (ui.tab === 'share') { const cv = document.getElementById('share-canvas'); if (cv) drawCard(cv, buildCardVm()); } }).catch(() => {});
  }
}

init();
