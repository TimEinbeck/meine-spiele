const test = require('node:test'), assert = require('node:assert'), M = require('./js/memory-engine.js');
const pics = n => Array.from({ length: n }, (_, i) => 'k' + i);
const mate = (s, i) => s.cards.findIndex((c, j) => j !== i && c.k === s.cards[i].k);
const odd = (s, i) => s.cards.findIndex((c, j) => c.k !== s.cards[i].k && !c.gone);

test('jedes Bild liegt genau zweimal', () => {
  const s = M.newGame(pics(6), 1), n = {}; s.cards.forEach(c => n[c.k] = (n[c.k] || 0) + 1);
  assert.equal(s.cards.length, 12); assert.ok(Object.values(n).every(x => x === 2));
});
test('Paar: behalten und nochmal dran', () => {
  const s = M.newGame(pics(6), 2); M.flip(s, 0); M.flip(s, mate(s, 0));
  assert.deepEqual(M.settle(s), { pair: true, by: 0 }); assert.equal(s.turn, 0); assert.equal(s.won[0].length, 1); assert.ok(s.cards[0].gone); assert.ok(!M.flip(s, 0));
});
test('kein Paar: zurückdrehen, der Nächste ist dran', () => {
  const s = M.newGame(pics(6), 2); M.flip(s, 0); M.flip(s, odd(s, 0));
  assert.deepEqual(M.settle(s), { pair: false, by: 0 }); assert.equal(s.turn, 1); assert.ok(!s.cards[0].gone);
});
test('dieselbe Karte zweimal und eine dritte gehen nicht', () => {
  const s = M.newGame(pics(6), 1); assert.ok(M.flip(s, 0)); assert.ok(!M.flip(s, 0)); assert.ok(M.flip(s, 1)); assert.ok(!M.flip(s, 2));
});
test('schlauer Bär nimmt ein bekanntes Paar, vergesslicher kennt es nicht', () => {
  const s = M.newGame(pics(6), 2), m = mate(s, 0); s.seen = [0, m];
  const a = M.botPick(s); M.flip(s, a); M.flip(s, M.botPick(s)); assert.ok(M.isPair(s));
  const t = M.newGame(pics(6), 2); M.flip(t, 0); M.flip(t, odd(t, 0)); M.settle(t, 'kind', () => .99); assert.deepEqual(t.seen, []);
});
test('Spiele enden immer, schlau braucht weniger Züge als nett', () => {
  const avg = skill => { let sum = 0; for (let g = 0; g < 200; g++) { const s = M.newGame(pics(15), 2); let n = 0;
    while (!M.over(s)) { assert.ok(M.flip(s, M.botPick(s))); assert.ok(M.flip(s, M.botPick(s))); M.settle(s, skill); assert.ok(++n < 2000); }
    assert.equal(s.won[0].length + s.won[1].length, 15); sum += n; } return sum / 200; };
  assert.ok(avg('clever') < avg('kind'));
});
test('Gleichstand nennt beide', () => { const s = M.newGame(pics(6), 2); s.won = [['a'], ['b']]; assert.deepEqual(M.leaders(s), [0, 1]); });
