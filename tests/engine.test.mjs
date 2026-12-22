import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  HOLE_COUNT, DEFAULT_PARS, STROKE_INDEX,
  strokesReceived, holeEff, isHoleComplete, triggerHit, holeMultiplier,
  computeTotals, computeSettlement, minTransfers, defaultGames, scaleGames, hasAnyData,
} from '../js/engine.js';

const P = (id, handicap = 0) => ({ id, name: id.toUpperCase(), handicap });

function gamesOff(base = 100) {
  const g = defaultGames(base);
  g.handicapScoring = false;
  g.strokeBet.on = false;
  g.skins.on = false;
  g.ob.on = false;
  g.hazard.on = false;
  g.birdie.on = false;
  g.eagle.on = false;
  g.doubleUp.on = false;
  g.nearest.on = false;
  g.longest.on = false;
  return g;
}

function state(players, scores, games, pars = DEFAULT_PARS) {
  return { players, pars: [...pars], scores, games, hole: 1 };
}

/** scores: { hole: [sA, sB, ...] } -> full score rows */
function fill(players, rows, extra = {}) {
  const out = {};
  for (const [h, arr] of Object.entries(rows)) {
    out[h] = {};
    players.forEach((p, i) => {
      out[h][p.id] = { strokes: arr[i], ...(extra[h] && extra[h][p.id] ? extra[h][p.id] : {}) };
    });
  }
  return out;
}

const sum = o => Object.values(o).reduce((a, b) => a + b, 0);

test('stroke index is a permutation of 1..18 and pars total 72', () => {
  assert.deepEqual([...STROKE_INDEX].sort((a, b) => a - b), Array.from({ length: 18 }, (_, i) => i + 1));
  assert.equal(DEFAULT_PARS.length, 18);
  assert.equal(DEFAULT_PARS.reduce((a, b) => a + b, 0), 72);
});

test('handicap strokes are received by stroke index', () => {
  for (let h = 0; h <= 18; h++) {
    const idx = Array.from({ length: 18 }, (_, i) => i).filter(i => STROKE_INDEX[i] <= h);
    assert.equal(idx.length, h);
    assert.equal(idx.reduce((s, i) => s + strokesReceived(h, i), 0), h);
    assert.equal(strokesReceived(h, 0) >= 0, true);
  }
  assert.equal(strokesReceived(0, 0), 0);
  assert.equal(strokesReceived(8, 0), 1); // SI 7 <= 8
  assert.equal(strokesReceived(8, 1), 0); // SI 13 > 8
  // handicap 20: 1 everywhere + 1 extra on SI 1..2
  let total = 0;
  for (let i = 0; i < 18; i++) total += strokesReceived(20, i);
  assert.equal(total, 20);
  assert.equal(strokesReceived(20, 8), 2); // SI 1
  assert.equal(strokesReceived(20, 0), 1);
  // 54 -> 3 on every hole
  assert.equal(strokesReceived(54, 0), 3);
});

test('net scoring applies handicap when enabled and gross when off', () => {
  const players = [P('a', 0), P('b', 18)];
  const scores = fill(players, { 1: [5, 5] });
  const g = gamesOff();
  g.handicapScoring = true;
  const s = state(players, scores, g);
  assert.equal(holeEff(s, 1, 'a'), 5);
  assert.equal(holeEff(s, 1, 'b'), 4);
  s.games.handicapScoring = false;
  assert.equal(holeEff(s, 1, 'b'), 5);
  assert.equal(holeEff(s, 2, 'b'), null);
});

test('hole completeness requires every player to have a score', () => {
  const players = [P('a'), P('b')];
  const s = state(players, { 1: { a: { strokes: 4 } } }, gamesOff());
  assert.equal(isHoleComplete(s, 1), false);
  s.scores[1].b = { strokes: 5 };
  assert.equal(isHoleComplete(s, 1), true);
  assert.equal(isHoleComplete(s, 2), false);
});

test('skins: unique lowest wins the skin from every other player', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 200;
  const s = state(players, fill(players, { 1: [4, 5, 5, 6] }), g);
  const r = computeSettlement(s);
  assert.deepEqual(r.balances, { a: 600, b: -200, c: -200, d: -200 });
  assert.equal(r.holes[0].skins.status, 'won');
  assert.equal(r.holes[0].skins.winner, 'a');
  assert.equal(r.holes[0].skins.amount, 200);
  assert.equal(sum(r.breakdown.skins), 0);
  assert.deepEqual(r.transfers.sort((x, y) => x.from.localeCompare(y.from)), [
    { from: 'b', to: 'a', amount: 200 },
    { from: 'c', to: 'a', amount: 200 },
    { from: 'd', to: 'a', amount: 200 },
  ]);
});

test('skins: tie carries over to the next won hole (carryover ON)', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 200; g.skins.carryover = true;
  // hole1 tie a & b at 4; hole2 c wins alone at 4; hole3 d wins alone at 5 (a,b,c 6)
  const scores = fill(players, { 1: [4, 4, 5, 6], 2: [5, 5, 4, 5], 3: [6, 6, 6, 5] });
  const r = computeSettlement(state(players, scores, g));
  // hole 2: pot = 200 (carried) + 200 = 400 -> c gets 400 from each of 3 others
  assert.equal(r.holes[0].skins.status, 'carried');
  assert.equal(r.holes[1].skins.status, 'won');
  assert.equal(r.holes[1].skins.winner, 'c');
  assert.equal(r.holes[1].skins.amount, 400);
  assert.equal(r.holes[2].skins.amount, 200);
  // hole1 tie: nobody pays yet. hole2: c +1200, a/b/d -400. hole3: d +600, a/b/c -200.
  assert.deepEqual(r.balances, { a: -600, b: -600, c: 1000, d: 200 });
  assert.equal(sum(r.balances), 0);
});

test('skins: carryover OFF voids a tied hole', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 200; g.skins.carryover = false;
  const scores = fill(players, { 1: [4, 4, 5, 6], 2: [5, 5, 4, 5] });
  const r = computeSettlement(state(players, scores, g));
  assert.equal(r.holes[0].skins.status, 'void');
  assert.equal(r.holes[1].skins.amount, 200);
  assert.deepEqual(r.balances, { a: -200, b: -200, c: 600, d: -200 });
});

test('skins: unclaimed carry at the end of the round is dropped and balances stay zero', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 200; g.skins.carryover = true;
  const scores = fill(players, { 1: [4, 4, 5, 6] });
  const r = computeSettlement(state(players, scores, g));
  assert.equal(r.holes[0].skins.status, 'carried');
  assert.deepEqual(r.balances, { a: 0, b: 0, c: 0, d: 0 });
  assert.deepEqual(r.transfers, []);
});

test('double-up: birdie (or better) doubles the next hole skin', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 200; g.birdie.on = false;
  g.doubleUp.on = true; g.doubleUp.triggers = { birdie: true, triple: false, onion: false, par3: false };
  // hole1 par4: a birdie 3 -> hole2 skin is double
  const scores = fill(players, { 1: [3, 5, 5, 6], 2: [5, 4, 5, 5] });
  const r = computeSettlement(state(players, scores, g));
  assert.equal(r.holes[0].mult, 1);
  assert.equal(r.holes[0].trigger, true);
  assert.equal(r.holes[1].mult, 2);
  assert.equal(r.holes[1].skins.amount, 400); // 200 x 2
  // hole2: b wins 400 from each: b +1200
  // hole1: a wins 200 from each: a +600; b -200; c -200; d -200
  // hole2: b +1200; a/c/d -400 each
  assert.deepEqual(r.balances, { a: 200, b: 1000, c: -600, d: -600 });
  assert.equal(sum(r.balances), 0);
});

test('double-up triggers: triple bogey+, double par (onion), par 3 hole', () => {
  const mk = triggers => {
    const g = gamesOff();
    g.doubleUp.on = true; g.doubleUp.triggers = triggers;
    return g;
  };
  const players = [P('a'), P('b')];
  // triple: par4 score 7 -> +3 -> next hole doubled
  let s = state(players, fill(players, { 1: [7, 5], 2: [4, 5] }), mk({ triple: true }));
  assert.equal(holeMultiplier(s, 1), 1);
  assert.equal(triggerHit(s, 1), true);
  assert.equal(holeMultiplier(s, 2), 2);
  assert.equal(holeMultiplier(s, 3), 1);
  // double bogey (6 on par 4) does not trigger when only triple/onion enabled
  s = state(players, fill(players, { 1: [6, 5], 2: [4, 5] }), mk({ triple: true, onion: true }));
  assert.equal(triggerHit(s, 1), false);
  // onion: double par = 8 on par 4
  s = state(players, fill(players, { 1: [8, 5], 2: [4, 5] }), mk({ onion: true }));
  assert.equal(triggerHit(s, 1), true);
  assert.equal(holeMultiplier(s, 2), 2);
  // par 3 hole: hole 3 is par 3 -> hole 4 doubled
  s = state(players, fill(players, { 3: [3, 4], 4: [4, 5] }), mk({ par3: true }));
  assert.equal(triggerHit(s, 3), true);
  assert.equal(holeMultiplier(s, 4), 2);
  assert.equal(holeMultiplier(s, 2), 1);
  // triggers need to be switched on
  s = state(players, fill(players, { 3: [3, 4] }), mk({ par3: false }));
  assert.equal(triggerHit(s, 3), false);
  assert.equal(holeMultiplier(s, 4), 1);
  // disabled double-up never multiplies
  const off = mk({ par3: true }); off.doubleUp.on = false;
  s = state(players, fill(players, { 3: [3, 4] }), off);
  assert.equal(holeMultiplier(s, 4), 1);
  // hole 1 can never be doubled
  s = state(players, fill(players, { 1: [3, 5] }), mk({ birdie: true }));
  assert.equal(holeMultiplier(s, 1), 1);
});

test('double-up applies to skins with carried value (value accumulates per hole multiplier)', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 200; g.skins.carryover = true;
  g.doubleUp.on = true; g.doubleUp.triggers = { birdie: true, triple: false, onion: false, par3: true };
  // hole1 par4 tie (200 carried) ; hole2 changed to par3 and tied again (200 carried) ;
  // hole3 is doubled (follows the par 3 hole): if won outright pot = 200 + 200 + 400 = 800
  const pars = [...DEFAULT_PARS]; pars[1] = 3; // hole 2 is a par 3
  const scores = fill(players, { 1: [4, 4, 5, 6], 2: [3, 3, 4, 4], 3: [4, 5, 5, 5] });
  const r = computeSettlement(state(players, scores, g, pars));
  assert.equal(r.holes[1].mult, 1); // hole 2 follows a tied par 4 (no trigger)
  assert.equal(r.holes[2].mult, 2); // hole 3 follows a par 3 hole
  assert.equal(r.holes[1].skins.status, 'carried');
  assert.equal(r.holes[2].skins.amount, 800);
  assert.equal(r.balances.a, 800 * 3);
  assert.equal(r.balances.b, -800);
  assert.equal(r.balances.c, -800);
  assert.equal(r.balances.d, -800);
});

test('stroke bet: every pair settles total stroke difference x unit', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.strokeBet.on = true; g.strokeBet.unit = 100;
  // one hole: A4 B5 C5 D6 -> pair diffs: A-B 1, A-C 1, A-D 2, B-C 0, B-D 1, C-D 1
  const r = computeSettlement(state(players, fill(players, { 1: [4, 5, 5, 6] }), g));
  assert.deepEqual(r.breakdown.strokeBet, { a: 400, b: 0, c: 0, d: -400 });
  // two holes totals: a 9 b 10 c 11 d 12
  const r2 = computeSettlement(state(players, fill(players, { 1: [4, 5, 5, 6], 2: [5, 5, 6, 6] }), g));
  // differences: a-b 1(100), a-c 2(200), a-d 3(300), b-c 1(100), b-d 2(200), c-d 1(100)
  assert.deepEqual(r2.breakdown.strokeBet, { a: 600, b: 200, c: -200, d: -600 });
  assert.equal(r2.completeHoles, 2);
});

test('OB penalty in pot mode goes to the lowest net total', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.ob.on = true; g.ob.amount = 100; g.ob.mode = 'pot';
  const scores = fill(players, { 1: [4, 4, 6, 5] }, { 1: { c: { ob: true } } });
  const r = computeSettlement(state(players, scores, g));
  assert.equal(r.pot.total, 100);
  assert.deepEqual(r.pot.winners.sort(), ['a', 'b']);
  assert.deepEqual(r.balances, { a: 50, b: 50, c: -100, d: 0 });
  assert.equal(sum(r.balances), 0);
});

test('pot split keeps integer minor units and stays zero-sum', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.ob.on = true; g.ob.amount = 100; g.hazard.on = true; g.hazard.amount = 50; g.hazard.mode = 'pot';
  // a,b,c tie for lowest; d has OB + hazard -> pot 150 split 3 ways: 50/50/50
  let r = computeSettlement(state(players, fill(players, { 1: [4, 4, 4, 7] }, { 1: { d: { ob: true, hazard: true } } }), g));
  assert.equal(r.pot.total, 150);
  assert.deepEqual(r.balances, { a: 50, b: 50, c: 50, d: -150 });
  // remainder: pot 100 split by 3 (a,b,c lowest) -> 34/33/33
  const g2 = gamesOff();
  g2.ob.on = true; g2.ob.amount = 100; g2.ob.mode = 'pot';
  const players3 = [P('a'), P('b'), P('c'), P('d')];
  r = computeSettlement(state(players3, fill(players3, { 1: [4, 4, 4, 6] }, { 1: { d: { ob: true } } }), g2));
  assert.deepEqual(r.balances, { a: 34, b: 33, c: 33, d: -100 });
  assert.equal(sum(r.balances), 0);
});

test('OB/hazard in pay mode: offender pays every other player', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.ob.on = true; g.ob.amount = 100; g.ob.mode = 'pay';
  g.hazard.on = true; g.hazard.amount = 50; g.hazard.mode = 'pay';
  const scores = fill(players, { 1: [4, 5, 5, 6] }, { 1: { c: { ob: true }, d: { hazard: true } } });
  const r = computeSettlement(state(players, scores, g));
  assert.deepEqual(r.balances, { a: 150, b: 150, c: -250, d: -50 });
  assert.equal(r.pot.total, 0);
  assert.equal(sum(r.balances), 0);
});

test('birdie and eagle bonuses are paid by every other player', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.birdie.on = true; g.birdie.amount = 100; g.eagle.on = true; g.eagle.amount = 300;
  const scores = fill(players, { 1: [3, 5, 5, 6] }); // hole1 par 4: a birdie
  scores[4] = { a: { strokes: 3 }, b: { strokes: 5 }, c: { strokes: 5 }, d: { strokes: 6 } }; // hole4 par 5 eagle for a
  const r = computeSettlement(state(players, scores, g));
  // hole1: a birdie +300, others -100
  // hole4: a eagle +900, others -300 (not also birdie)
  assert.deepEqual(r.breakdown.birdie, { a: 300, b: -100, c: -100, d: -100 });
  assert.deepEqual(r.breakdown.eagle, { a: 900, b: -300, c: -300, d: -300 });
  assert.deepEqual(r.balances, { a: 1200, b: -400, c: -400, d: -400 });
});

test('nearest and longest: single winner per hole is paid by every other player', () => {
  const players = [P('a'), P('b'), P('c'), P('d')];
  const g = gamesOff();
  g.nearest.on = true; g.nearest.amount = 100; g.longest.on = true; g.longest.amount = 100;
  const scores = fill(players, { 1: [4, 5, 4, 5] }, { 1: { a: { nearest: true }, b: { longest: true } } });
  const r = computeSettlement(state(players, scores, g));
  assert.deepEqual(r.breakdown.nearest, { a: 300, b: -100, c: -100, d: -100 });
  assert.deepEqual(r.breakdown.longest, { a: -100, b: 300, c: -100, d: -100 });
  assert.deepEqual(r.balances, { a: 200, b: 200, c: -200, d: -200 });
  // badges on an incomplete hole are ignored
  const partial = fill(players, { 1: [4, 5, 4, 5] }, { 1: { a: { nearest: true } } });
  delete partial[1].d;
  const r2 = computeSettlement(state(players, partial, g));
  assert.deepEqual(r2.balances, { a: 0, b: 0, c: 0, d: 0 });
});

test('handicap scoring changes skins and stroke bet results', () => {
  const players = [P('a', 0), P('b', 18)];
  const scores = fill(players, { 1: [4, 5] }); // hole1 par4: b gets 1 stroke -> net 4
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 100; g.handicapScoring = true;
  let r = computeSettlement(state(players, scores, g));
  assert.equal(r.holes[0].eff.a, 4);
  assert.equal(r.holes[0].eff.b, 4);
  assert.equal(r.holes[0].skins.status, 'carried'); // tie on net
  assert.deepEqual(r.balances, { a: 0, b: 0 });
  g.handicapScoring = false;
  r = computeSettlement(state(players, scores, g));
  assert.equal(r.holes[0].skins.winner, 'a');
  assert.deepEqual(r.balances, { a: 100, b: -100 });
});

test('gross scoring toggle turns off handicap even with non-zero handicaps', () => {
  const players = [P('a', 10), P('b', 20)];
  const scores = fill(players, { 1: [5, 5] });
  const g = gamesOff();
  g.handicapScoring = false;
  g.strokeBet.on = true; g.strokeBet.unit = 100;
  const r = computeSettlement(state(players, scores, g));
  assert.deepEqual(r.balances, { a: 0, b: 0 });
  g.handicapScoring = true;
  const r2 = computeSettlement(state(players, scores, g));
  // hole1 SI 7: a (hcp10) receives 1 -> net 4 ; b (hcp20) receives 1 -> net 4 -> tie
  assert.deepEqual(r2.balances, { a: 0, b: 0 });
  // hole 9 (SI 1): both receive (a: 1, b: 1+1) -> a net 4, b net 3 -> b wins by 1
  const s3 = state(players, fill(players, { 9: [5, 5] }), g);
  const r3 = computeSettlement(s3);
  assert.equal(r3.holes[8].eff.a, 4);
  assert.equal(r3.holes[8].eff.b, 3);
  assert.deepEqual(r3.balances, { a: -100, b: 100 });
});

test('only complete holes settle (partial hole scores are ignored)', () => {
  const players = [P('a'), P('b')];
  const g = gamesOff();
  g.skins.on = true; g.skins.unit = 100;
  const scores = fill(players, { 1: [4, 5], 2: [4, 5], 3: [4, 5] });
  delete scores[2].b; // hole 2 incomplete
  const r = computeSettlement(state(players, scores, g));
  assert.equal(r.completeHoles, 2);
  // hole1 won by a (+100), hole3 won by a (+100)
  assert.deepEqual(r.balances, { a: 200, b: -200 });
  // hole order skips incomplete hole without touching carry
  g.skins.carryover = true;
  const tieScores = fill(players, { 1: [2, 2], 2: [4, 5], 3: [4, 5] });
  delete tieScores[2].b;
  const r2 = computeSettlement(state(players, tieScores, g));
  // hole1 tie -> carried 100; hole2 incomplete; hole3 a wins: pot 200 -> a +200, b -200
  assert.equal(r2.holes[2].skins.amount, 200);
  assert.deepEqual(r2.balances, { a: 200, b: -200 });
});

test('computeTotals: OUT, IN, total and to-par', () => {
  const players = [P('a'), P('b')];
  const g = gamesOff();
  const scores = fill(players, { 1: [4, 5], 2: [4, 6], 10: [5, 4] });
  const s = state(players, scores, g);
  const t = computeTotals(s);
  // hole1 par4 a 4(+0), hole2 par4 a 4(+0) -> out 8, par 8; hole10 par4 a 5 -> in 5 (+1)
  assert.equal(t.a.out, 8); assert.equal(t.a.inn, 5); assert.equal(t.a.total, 13); assert.equal(t.a.toPar, 1);
  // b: hole1 5(+1), hole2 6(+2) -> out 11 toPar +3 ; hole10 par4 b 4 -> in 4
  assert.equal(t.b.out, 11); assert.equal(t.b.inn, 4); assert.equal(t.b.total, 15); assert.equal(t.b.toPar, 3);
  // hole 10 par = 4
  assert.equal(s.pars[9], 4);
});

test('minTransfers: exact minimum number of payments', () => {
  assert.deepEqual(minTransfers({ a: 0, b: 0 }), []);
  assert.deepEqual(minTransfers({ a: 100, b: -100 }), [{ from: 'b', to: 'a', amount: 100 }]);
  const t3 = minTransfers({ a: 10, b: -5, c: -5 });
  assert.equal(t3.length, 2);
  assert.equal(t3.reduce((s, x) => s + x.amount, 0), 10);
  // 4 players where 2 pairs cancel -> 2 transfers
  const t4 = minTransfers({ a: 6, b: 4, c: -6, d: -4 });
  assert.equal(t4.length, 2);
  // 3 non-zero -> at most 2
  const t5 = minTransfers({ a: 7, b: -3, c: -4 });
  assert.equal(t5.length, 2);
  // 4 non-zero with no zero-sum pair -> 3 transfers
  const t6 = minTransfers({ a: 8, b: -3, c: -2, d: -3 });
  assert.equal(t6.length, 3);
  // every payer's total equals their negative balance and receiver gets balance
  for (const [bal, tr] of [[{ a: 8, b: -3, c: -2, d: -3 }, t6], [{ a: 6, b: 4, c: -6, d: -4 }, t4]]) {
    const net = Object.fromEntries(Object.keys(bal).map(k => [k, 0]));
    for (const x of tr) { net[x.from] -= x.amount; net[x.to] += x.amount; }
    for (const k of Object.keys(bal)) assert.equal(net[k], bal[k]);
  }
  assert.throws(() => minTransfers({ a: 10, b: -9 }));
});

/** Exact optimal count by set-partitioning (n <= 4): k - (max zero-sum groups). */
function optimalCount(balances) {
  const vals = Object.values(balances).filter(v => v !== 0);
  const n = vals.length;
  if (!n) return 0;
  // dp over subsets: max number of zero-sum groups partitioning the full set
  const sums = new Array(1 << n).fill(0);
  for (let m = 1; m < 1 << n; m++) {
    let lsb = 0;
    while (((m >> lsb) & 1) === 0) lsb++;
    sums[m] = sums[m & (m - 1)] + vals[lsb];
  }
  const dp = new Array(1 << n).fill(-Infinity);
  dp[0] = 0;
  for (let m = 1; m < 1 << n; m++) {
    for (let sub = m; sub; sub = (sub - 1) & m) {
      if (sums[sub] === 0 && dp[m ^ sub] >= 0) dp[m] = Math.max(dp[m], dp[m ^ sub] + 1);
    }
  }
  return n - dp[(1 << n) - 1];
}

test('minTransfers matches brute-force optimum on random balances', () => {
  let seed = 1234567;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let iter = 0; iter < 400; iter++) {
    const n = 2 + Math.floor(rnd() * 3); // 2..4
    const raw = Array.from({ length: n }, () => Math.floor(rnd() * 21) - 10);
    const bal = Object.fromEntries(raw.map((v, i) => ['p' + i, v]));
    const s = sum(bal);
    bal.p0 -= s; // make it zero-sum
    const tr = minTransfers(bal);
    assert.equal(tr.length, optimalCount(bal), 'iter ' + iter + ' ' + JSON.stringify(bal));
    const net = Object.fromEntries(Object.keys(bal).map(k => [k, 0]));
    for (const x of tr) {
      assert.notEqual(x.from, x.to);
      assert.ok(x.amount > 0);
      net[x.from] -= x.amount;
      net[x.to] += x.amount;
    }
    for (const k of Object.keys(bal)) assert.equal(net[k], bal[k]);
  }
});

test('fuzz: settlement is always zero-sum, consistent and transferable', () => {
  let seed = 42;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const parChoices = [3, 4, 5];
  for (let iter = 0; iter < 300; iter++) {
    const n = 2 + Math.floor(rnd() * 3);
    const players = Array.from({ length: n }, (_, i) => P('p' + i, Math.floor(rnd() * 31)));
    const pars = Array.from({ length: 18 }, () => pick(parChoices));
    const g = defaultGames(pick([100, 1000, 100, 3000, 20000]));
    g.handicapScoring = rnd() > 0.3;
    g.skins.carryover = rnd() > 0.3;
    g.doubleUp.on = rnd() > 0.3;
    g.doubleUp.triggers = { birdie: rnd() > 0.3, triple: rnd() > 0.3, onion: rnd() > 0.4, par3: rnd() > 0.3 };
    for (const key of ['strokeBet', 'skins', 'ob', 'hazard', 'birdie', 'eagle', 'nearest', 'longest']) {
      g[key].on = rnd() > 0.25;
    }
    g.ob.mode = rnd() > 0.5 ? 'pot' : 'pay';
    g.hazard.mode = rnd() > 0.5 ? 'pot' : 'pay';
    const scores = {};
    const holesPlayed = 1 + Math.floor(rnd() * 18);
    for (let h = 1; h <= holesPlayed; h++) {
      scores[h] = {};
      for (const p of players) {
        if (rnd() < 0.1) continue; // incomplete hole
        const par = pars[h - 1];
        const strokes = Math.max(1, par + Math.floor(rnd() * 7) - 2);
        const sc = { strokes };
        if (rnd() < 0.15) sc.ob = true;
        if (rnd() < 0.15) sc.hazard = true;
        scores[h][p.id] = sc;
      }
      const near = pick(players).id, long = pick(players).id;
      if (rnd() < 0.3 && scores[h][near]) scores[h][near].nearest = true;
      if (rnd() < 0.3 && scores[h][long]) scores[h][long].longest = true;
    }
    const s = state(players, scores, g, pars);
    const r = computeSettlement(s);
    assert.equal(sum(r.balances), 0, 'iter ' + iter);
    assert.equal(r.zeroSum, true);
    // breakdown adds up to balances
    for (const id of r.ids) {
      const fromBreak = Object.values(r.breakdown).reduce((a, m) => a + m[id], 0);
      assert.equal(fromBreak, r.balances[id], 'breakdown sum iter ' + iter);
    }
    // transfers settle everything exactly
    const net = Object.fromEntries(r.ids.map(id => [id, 0]));
    for (const x of r.transfers) {
      assert.ok(x.amount > 0);
      assert.notEqual(x.from, x.to);
      net[x.from] -= x.amount;
      net[x.to] += x.amount;
    }
    for (const id of r.ids) assert.equal(net[id], r.balances[id], 'transfer net iter ' + iter);
    assert.ok(r.transfers.length <= Math.max(0, n - 1));
    assert.equal(r.transfers.length, optimalCount(r.balances), 'optimality iter ' + iter);
  }
});

test('defaultGames and scaleGames follow the currency base', () => {
  const usd = defaultGames(100);
  assert.equal(usd.strokeBet.unit, 100);
  assert.equal(usd.skins.unit, 200);
  assert.equal(usd.eagle.amount, 300);
  assert.equal(usd.handicapScoring, true);
  const krw = scaleGames(usd, 100, 1000);
  assert.equal(krw.strokeBet.unit, 1000);
  assert.equal(krw.skins.unit, 2000);
  assert.equal(krw.eagle.amount, 3000);
  const twd = scaleGames(usd, 100, 3000);
  assert.equal(twd.strokeBet.unit, 3000);
  assert.equal(twd.eagle.amount, 9000);
  // fractional stake scales cleanly: $1.50 -> NT$45 (4500 cents) -> KRW 1500
  const usd2 = { ...usd, strokeBet: { ...usd.strokeBet, unit: 150 } };
  assert.equal(scaleGames(usd2, 100, 3000).strokeBet.unit, 4500);
  assert.equal(scaleGames(usd2, 100, 1000).strokeBet.unit, 1500);
  // returns a new object (no mutation)
  assert.equal(usd.strokeBet.unit, 100);
});

test('hasAnyData detects scores and badges', () => {
  assert.equal(hasAnyData({ scores: {} }), false);
  assert.equal(hasAnyData({ scores: { 1: { a: { strokes: 0 } } } }), false);
  assert.equal(hasAnyData({ scores: { 1: { a: { strokes: 4 } } } }), true);
  assert.equal(hasAnyData({ scores: { 1: { a: { ob: true } } } }), true);
});
