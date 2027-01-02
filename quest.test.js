const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm');
const Q = vm.runInNewContext(['art', 'scenes', 'wimmel-bilder', 'quest-bilder'].map(f => fs.readFileSync(`${__dirname}/js/${f}.js`, 'utf8')).join('\n') + ';QuestData');
const has = k => assert.ok(Q.T[k]?.[1], 'Bild fehlt: ' + k);

const x0 = (type, lv) => type === 'truth' && lv < 3; // leicht und mittel ohne Sätze

test('alle Bilder der Aufgaben gibt es', () => {
  for (const m of Q.MATCH) { [m.a, m.b, ...m.far, ...m.near].forEach(has); assert.ok(m.far.length >= 3 && m.near.length >= 3, m.id); assert.ok(![...m.far, ...m.near].includes(m.b), m.id); assert.ok(m.yes && m.q.endsWith('?'), m.id); }
  for (const o of Q.ODD) { [...o.all, ...o.odd].forEach(has); assert.ok(o.all.length >= 4); assert.ok(!o.odd.some(k => o.all.includes(k)), o.why); }
  for (const j of Object.values(Q.J)) { has(j.goal); has(j.who); assert.equal(j.st.length, 5); j.st.forEach(s => has(s[1])); }
  assert.ok(!/undefined|NaN/.test(Object.values(Q.T).join('') + Q.TRUTH.map(t => t.pic).join('')));
});
test('jeder Sticker kommt nur einmal vor', () => {
  const a = Object.values(Q.J).flatMap(j => j.st.map(s => s[1])); assert.equal(new Set(a).size, 15);
});
test('jede Station hat fünf lösbare, verschiedene Aufgaben', () => {
  for (const type of ['match', 'truth', 'odd', 'mix']) for (const lv of [1, 2, 3]) for (let i = 0; i < 200; i++) {
    const t = Q.tasks(type, lv); assert.equal(t.length, 5); assert.equal(new Set(t.map(x => x.q + x.right + x.items)).size, 5);
    for (const x of t) { assert.equal(x.items.filter(k => k === x.right).length, 1); assert.equal(new Set(x.items).size, x.items.length); if (x.type === 'match') assert.equal(x.items.length, lv + 1); if (x.type === 'odd') assert.equal(x.items.length, lv + 2); }
    if (x0(type, lv)) for (const x of t) { assert.equal(x.type, 'silly'); assert.equal(x.items.length, lv + 1); x.items.forEach(k => assert.ok(x.pics[k] && !/undefined|NaN/.test(x.pics[k]))); }
    if (type === 'truth' && lv === 3) { const y = t.filter(x => x.ok).length; assert.ok(y >= 1 && y <= 4); }
  }
});
test('Zählen: Satz und Bild passen zusammen', () => {
  for (let i = 0; i < 300; i++) for (const t of Q.tasks('truth', 3).filter(x => x.id.startsWith('c-'))) assert.ok(!/undefined/.test(t.q + t.yes), t.q);
  assert.equal(Q.count('ente', 3, 3).ok, true); assert.equal(Q.count('ente', 3, 2).ok, false);
});
test('gerade Gespieltes kommt nicht gleich wieder', () => {
  for (const lv of [1, 2, 3]) { const a = Q.tasks('match', lv).map(x => x.id), b = Q.tasks('match', lv, a).map(x => x.id); assert.ok(!b.some(x => a.includes(x))); }
});
