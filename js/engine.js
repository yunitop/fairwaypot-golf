/* FairwayPot — pure golf settlement engine (no DOM, no storage).
 * All money amounts are integer minor units of the active currency (e.g. cents for USD).
 * Every game is zero-sum so the final balances always add up to exactly 0.
 *
 * Rules implemented (documented in README):
 *  - Handicap: course handicap strokes are received on holes by the default stroke index
 *    (1 hardest .. 18 easiest). With `handicapScoring` on, every game and badge uses the
 *    NET score (gross - strokes received); off, it uses the gross score.
 *  - A hole is "complete" when every player has a score (>0). Side games settle only on
 *    complete holes, in hole order.
 *  - Stroke Bet: every pair of players settles (total score difference x unit).
 *  - Skins: unique lowest score wins the hole's skin value (unit x double-up multiplier)
 *    from every other player. Ties carry the value to the next hole when `carryover` is on;
 *    with it off a tied hole is void. Unclaimed value at the end is dropped.
 *  - Double-up: when the previous complete hole hit an enabled trigger (birdie or better,
 *    triple bogey or worse, double par "onion", or a Par 3 hole), the next hole's skin is 2x.
 *  - OB / Hazard: each flag costs the stake. "pot" mode adds it to a pot that goes to the
 *    lowest net total at the end (ties split); "pay" mode pays every other player.
 *  - Birdie / Eagle bonus: every other player pays the maker (birdie = exactly par-1,
 *    eagle = par-2 or better).
 *  - Nearest / Longest: every other player pays the designated winner.
 *  - Min Transfers: exact minimum number of payments that settles all balances to zero.
 */

export const HOLE_COUNT = 18;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;

/** Default par by hole (par 72). */
export const DEFAULT_PARS = Object.freeze([4, 4, 3, 5, 4, 3, 4, 5, 4, 4, 3, 4, 5, 4, 4, 3, 5, 4]);

/** Default stroke index by hole (1 = hardest .. 18 = easiest). */
export const STROKE_INDEX = Object.freeze([7, 13, 5, 15, 9, 3, 17, 11, 1, 8, 14, 6, 16, 10, 4, 18, 12, 2]);

/** Strokes received on a hole (0-based index) for a course handicap. */
export function strokesReceived(handicap, holeIndex) {
  const h = Math.max(0, Math.min(54, Math.floor(Number(handicap) || 0)));
  const base = Math.floor(h / HOLE_COUNT);
  const rem = h % HOLE_COUNT;
  return base + (STROKE_INDEX[holeIndex] <= rem ? 1 : 0);
}

function playerById(state, id) {
  return state.players.find(p => p.id === id);
}

function scoreOf(state, hole, id) {
  const s = state.scores && state.scores[hole] && state.scores[hole][id];
  return s && s.strokes > 0 ? s : null;
}

/** Effective score (net when handicap scoring is on) or null when the player has no score. */
export function holeEff(state, hole, playerId) {
  const sc = scoreOf(state, hole, playerId);
  if (!sc) return null;
  const p = playerById(state, playerId);
  const recv = state.games.handicapScoring && p ? strokesReceived(p.handicap, hole - 1) : 0;
  return Math.max(1, sc.strokes - recv);
}

/** Strokes received on this hole for a player (0 when handicap scoring is off). */
export function receivedOn(state, hole, playerId) {
  const p = playerById(state, playerId);
  if (!p || !state.games.handicapScoring) return 0;
  return strokesReceived(p.handicap, hole - 1);
}

export function isHoleComplete(state, hole) {
  if (!state.players.length) return false;
  return state.players.every(p => !!scoreOf(state, hole, p.id));
}

/** Did the hole hit a double-up trigger (used to double the NEXT hole's skin)? */
export function triggerHit(state, hole) {
  const d = state.games.doubleUp;
  if (!d || !d.on) return false;
  const tr = d.triggers || {};
  const par = state.pars[hole - 1];
  const effs = state.players.map(p => holeEff(state, hole, p.id));
  if (effs.some(e => e == null)) return false;
  if (tr.par3 && par === 3) return true;
  if (tr.birdie && effs.some(e => e <= par - 1)) return true; // birdie or better
  if (tr.triple && effs.some(e => e - par >= 3)) return true; // triple bogey or worse
  if (tr.onion && effs.some(e => e >= par * 2)) return true; // double par ("onion")
  return false;
}

/** Skin multiplier for a hole: 2 when the previous hole triggered double-up. */
export function holeMultiplier(state, hole) {
  if (hole <= 1) return 1;
  const d = state.games.doubleUp;
  if (!d || !d.on) return 1;
  return triggerHit(state, hole - 1) ? 2 : 1;
}

/** Per-player score totals (OUT 1-9, IN 10-18, gross total, net total, to-par over scored holes). */
export function computeTotals(state) {
  const out = {};
  for (const p of state.players) {
    let outG = 0, inG = 0, total = 0, netOut = 0, netIn = 0, outPar = 0, inPar = 0, scored = 0;
    for (let h = 1; h <= HOLE_COUNT; h++) {
      const sc = scoreOf(state, h, p.id);
      if (!sc) continue;
      const eff = holeEff(state, h, p.id);
      const par = state.pars[h - 1];
      scored++;
      total += sc.strokes;
      if (h <= 9) { outG += sc.strokes; netOut += eff; outPar += par; }
      else { inG += sc.strokes; netIn += eff; inPar += par; }
    }
    const netTotal = netOut + netIn;
    out[p.id] = {
      scored, out: outG, inn: inG, total, netOut, netIn, netTotal,
      outToPar: netOut - outPar, inToPar: netIn - inPar,
      toPar: netTotal - (outPar + inPar),
    };
  }
  return out;
}

/** Minimal list of payments that zeroes all balances (exact minimum for up to 4 players). */
export function minTransfers(balances) {
  const entries = Object.keys(balances)
    .filter(id => balances[id] !== 0)
    .map(id => ({ id, amt: balances[id] }));
  if (!entries.length) return [];
  const total = entries.reduce((s, e) => s + e.amt, 0);
  if (total !== 0) throw new Error('minTransfers: balances are not zero-sum');

  const arr = entries.map(e => e.amt);
  let best = null;
  const plan = [];

  function dfs() {
    let i = -1;
    for (let k = 0; k < arr.length; k++) if (arr[k] !== 0) { i = k; break; }
    if (i === -1) {
      if (!best || plan.length < best.length) best = plan.map(p => ({ ...p }));
      return;
    }
    if (best && plan.length >= best.length) return;
    for (let j = 0; j < arr.length; j++) {
      if (j === i || arr[j] === 0 || Math.sign(arr[j]) === Math.sign(arr[i])) continue;
      const amount = Math.min(Math.abs(arr[i]), Math.abs(arr[j]));
      const from = arr[i] < 0 ? entries[i].id : entries[j].id;
      const to = arr[i] < 0 ? entries[j].id : entries[i].id;
      const oi = arr[i], oj = arr[j];
      arr[i] += arr[i] < 0 ? amount : -amount;
      arr[j] += arr[j] < 0 ? amount : -amount;
      plan.push({ from, to, amount });
      dfs();
      plan.pop();
      arr[i] = oi; arr[j] = oj;
    }
  }
  dfs();
  return best || [];
}

/**
 * Full settlement for the current round.
 * Returns balances (minor units, + = receives), game breakdown, per-hole info and min transfers.
 */
export function computeSettlement(state) {
  const ids = state.players.map(p => p.id);
  const n = ids.length;
  const g = state.games;
  const zero = () => Object.fromEntries(ids.map(id => [id, 0]));
  const breakdown = {
    strokeBet: zero(), skins: zero(), ob: zero(), hazard: zero(), pot: zero(),
    birdie: zero(), eagle: zero(), nearest: zero(), longest: zero(),
  };

  // ---- per-hole skeleton ----
  const holes = [];
  let completeHoles = 0;
  for (let h = 1; h <= HOLE_COUNT; h++) {
    const par = state.pars[h - 1];
    const eff = {};
    let complete = true, any = false;
    for (const id of ids) {
      const e = holeEff(state, h, id);
      eff[id] = e;
      if (e == null) complete = false; else any = true;
    }
    if (!state.players.length) complete = false;
    const mult = holeMultiplier(state, h);
    const info = { hole: h, par, complete, any, mult, eff, skins: null, trigger: false };
    if (complete) completeHoles++;
    holes.push(info);
  }
  for (const info of holes) info.trigger = info.complete ? triggerHit(state, info.hole) : false;

  const payEachTo = (map, winner, amount) => {
    if (!(amount > 0)) return;
    map[winner] += amount * (n - 1);
    for (const id of ids) if (id !== winner) map[id] -= amount;
  };

  // ---- repaying pot contributions if nothing can be paid out ----
  const potContrib = zero();
  let potTotal = 0;

  // ---- hole-by-hole games ----
  let carryPot = 0;
  for (const info of holes) {
    if (!info.complete) continue;
    const h = info.hole;
    const par = info.par;

    // Skins (with carryover + double-up multiplier)
    if (g.skins && g.skins.on) {
      const value = (g.skins.unit > 0 ? g.skins.unit : 0) * info.mult;
      const effs = ids.map(id => info.eff[id]);
      const min = Math.min(...effs);
      const winners = ids.filter(id => info.eff[id] === min);
      if (winners.length === 1) {
        const pot = value + carryPot;
        if (pot > 0) {
          const w = winners[0];
          breakdown.skins[w] += pot * (n - 1);
          for (const id of ids) if (id !== w) breakdown.skins[id] -= pot;
        }
        info.skins = { status: 'won', winner: winners[0], amount: pot };
        carryPot = 0;
      } else if (g.skins.carryover) {
        carryPot += value;
        info.skins = { status: 'carried', amount: value, pot: carryPot };
      } else {
        carryPot = 0;
        info.skins = { status: 'void', amount: value };
      }
    }

    // OB / Hazard penalties
    for (const [key, cfg] of [['ob', g.ob], ['hazard', g.hazard]]) {
      if (!cfg || !cfg.on || !(cfg.amount > 0)) continue;
      for (const id of ids) {
        const sc = state.scores[h] && state.scores[h][id];
        if (!sc || !sc[key]) continue;
        const amt = cfg.amount;
        if (cfg.mode === 'pay') {
          breakdown[key][id] -= amt * (n - 1);
          for (const o of ids) if (o !== id) breakdown[key][o] += amt;
        } else {
          breakdown.pot[id] -= amt;
          potContrib[id] += amt;
          potTotal += amt;
        }
      }
    }

    // Birdie / Eagle bonuses
    for (const id of ids) {
      const e = info.eff[id];
      if (e <= par - 2) {
        if (g.eagle && g.eagle.on) payEachTo(breakdown.eagle, id, g.eagle.amount);
      } else if (e === par - 1) {
        if (g.birdie && g.birdie.on) payEachTo(breakdown.birdie, id, g.birdie.amount);
      }
    }

    // Nearest / Longest
    for (const [key, cfg] of [['nearest', g.nearest], ['longest', g.longest]]) {
      if (!cfg || !cfg.on || !(cfg.amount > 0)) continue;
      const w = ids.find(id => state.scores[h] && state.scores[h][id] && state.scores[h][id][key]);
      if (w) payEachTo(breakdown[key], w, cfg.amount);
    }
  }

  // ---- stroke bet (pairwise on total effective score over complete holes) ----
  const completeEff = zero();
  for (const info of holes) {
    if (!info.complete) continue;
    for (const id of ids) completeEff[id] += info.eff[id];
  }
  if (g.strokeBet && g.strokeBet.on && g.strokeBet.unit > 0) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = ids[i], b = ids[j];
        const diff = completeEff[b] - completeEff[a];
        if (diff === 0) continue;
        const pay = Math.abs(diff) * g.strokeBet.unit;
        const winner = diff > 0 ? a : b;
        const loser = diff > 0 ? b : a;
        breakdown.strokeBet[winner] += pay;
        breakdown.strokeBet[loser] -= pay;
      }
    }
  }

  // ---- pot payout: to the lowest net total over complete holes (ties split) ----
  let potWinners = [];
  if (potTotal > 0) {
    if (completeHoles > 0) {
      const min = Math.min(...ids.map(id => completeEff[id]));
      potWinners = ids.filter(id => completeEff[id] === min);
      const k = potWinners.length;
      const base = Math.floor(potTotal / k);
      let rem = potTotal - base * k;
      for (const w of potWinners) {
        const share = base + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
        breakdown.pot[w] += share;
      }
    } else {
      // Should never happen (contributions require complete holes) — refund to stay zero-sum.
      for (const id of ids) breakdown.pot[id] += potContrib[id];
      potTotal = 0;
    }
  }

  // ---- balances ----
  const balances = zero();
  for (const key of Object.keys(breakdown)) {
    for (const id of ids) balances[id] += breakdown[key][id];
  }
  const sum = ids.reduce((s, id) => s + balances[id], 0);
  if (sum !== 0) throw new Error('computeSettlement: balances are not zero-sum (' + sum + ')');

  const transfers = minTransfers(balances);

  return {
    ids, n, holes, completeHoles, completeEff, breakdown, balances, transfers,
    pot: { total: potTotal, winners: potWinners },
    zeroSum: sum === 0,
  };
}

/** Currency-agnostic default stakes in "base units" (multiplied by the currency's base). */
export const DEFAULT_STAKES = Object.freeze({
  stroke: 1, skins: 2, ob: 1, hazard: 1, birdie: 1, eagle: 3, nearest: 1, longest: 1,
});

/** Build the default game settings for a currency (base = minor units of one stake unit). */
export function defaultGames(base) {
  const s = DEFAULT_STAKES;
  return {
    handicapScoring: true,
    strokeBet: { on: true, unit: s.stroke * base },
    skins: { on: true, unit: s.skins * base, carryover: true },
    ob: { on: true, amount: s.ob * base, mode: 'pot' },
    hazard: { on: true, amount: s.hazard * base, mode: 'pot' },
    birdie: { on: true, amount: s.birdie * base },
    eagle: { on: true, amount: s.eagle * base },
    doubleUp: { on: true, triggers: { birdie: true, triple: true, onion: true, par3: true } },
    nearest: { on: true, amount: s.nearest * base },
    longest: { on: true, amount: s.longest * base },
  };
}

/** Scale every stake when the display currency changes (keeps the same "feel" of stakes). */
export function scaleGames(games, oldBase, newBase) {
  const k = newBase / oldBase;
  const sc = v => Math.max(0, Math.round(v * k));
  return {
    ...games,
    strokeBet: { ...games.strokeBet, unit: sc(games.strokeBet.unit) },
    skins: { ...games.skins, unit: sc(games.skins.unit) },
    ob: { ...games.ob, amount: sc(games.ob.amount) },
    hazard: { ...games.hazard, amount: sc(games.hazard.amount) },
    birdie: { ...games.birdie, amount: sc(games.birdie.amount) },
    eagle: { ...games.eagle, amount: sc(games.eagle.amount) },
    nearest: { ...games.nearest, amount: sc(games.nearest.amount) },
    longest: { ...games.longest, amount: sc(games.longest.amount) },
  };
}

/** Does the round contain any score or badge? (decides whether to archive on New Round) */
export function hasAnyData(state) {
  if (!state || !state.scores) return false;
  for (const hole of Object.keys(state.scores)) {
    const row = state.scores[hole];
    for (const id of Object.keys(row || {})) {
      const s = row[id];
      if (s && (s.strokes > 0 || s.ob || s.hazard || s.nearest || s.longest)) return true;
    }
  }
  return false;
}

/** Stable hole-by-hole array for the scorecard grid. */
export function holeSummary(state) {
  const totals = computeTotals(state);
  return state.players.map(p => {
    const cells = [];
    for (let h = 1; h <= HOLE_COUNT; h++) {
      const sc = scoreOf(state, h, p.id);
      cells.push(sc ? { strokes: sc.strokes, eff: holeEff(state, h, p.id), ob: !!sc.ob, hazard: !!sc.hazard } : null);
    }
    return { id: p.id, name: p.name, cells, totals: totals[p.id] };
  });
}
