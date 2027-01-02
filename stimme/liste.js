// Alle Sätze, die die App sprechen kann: `node stimme/liste.js` gibt sie als JSON aus (Satz -> Aussprache).
// Neue Ansagen hier ergänzen und aufnehmen, sonst spricht an der Stelle die Gerätestimme.
const fs = require('fs'), vm = require('vm'), path = require('path'), R = process.argv[2] || path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(R, f), 'utf8'), c = vm.createContext({});
for (const f of ['art', 'scenes', 'wimmel-bilder', 'quest-bilder', 'wimmel-dinge', 'wimmel-mehr', 'wimmel-fotos']) if (fs.existsSync(path.join(R, `js/${f}.js`))) vm.runInContext(read(`js/${f}.js`), c);
const { Art, Scenes, W, Q } = vm.runInContext('({ Art, Scenes, W: Wimmelbilder, Q: QuestData })', c);
// Feste Listen stehen in den Spieldateien, hier nur herausgelesen
const grab = (f, name) => { const s = read(`js/${f}.js`), m = s.match(new RegExp(`const ${name} = ([\\[{][\\s\\S]*?[\\]}]);(?=\\s)`)); return m[1]; };
const list = (f, name) => vm.runInContext('(' + grab(f, name) + ')', c);
const firsts = (f, name) => [...grab(f, name).matchAll(/\['([^']+)'/g)].map(m => m[1]);
const out = new Set(), add = (...t) => t.flat().forEach(s => (s.match(/[^.!?]+[.!?]*/g) || []).forEach(p => p.trim() && out.add(p.trim())));
const cap = t => t[0].toUpperCase() + t.slice(1), upto = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const WORD = ['', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben'];

// Startseite, Karten
add('Karten', 'Malen', 'Puzzeln', 'Memory', 'Suchen', 'Reise', 'Rätsel');
add('Andersherum!', 'Uno!', 'Erwischt! Du hast Uno vergessen.', 'Leg eine Plus-Karte oder zieh!', 'Die passt! Legen oder behalten? Leg sie hin!', 'Zieh eine Karte!', 'Du bist dran!', 'Du hast eine passende Karte!', 'Welche Farbe?', 'Du hast gewonnen!', 'Nochmal?', 'Super!', 'Du setzt aus!', 'Du ziehst eine Karte!');
add(Object.values(Art.COLORNAME), upto(2, 12).flatMap(n => [`Du ziehst ${n} Karten!`, `Du musst ${n} ziehen!`]));
for (const b of ['Der Bär', 'Der Hase', 'Der Fuchs']) add(`${b} zieht eine Karte!`, `${b} setzt aus!`, `${b} hat Uno vergessen!`, `${b} hat gewonnen!`, upto(2, 12).map(n => `${b} zieht ${n} Karten!`));
// Malen, Puzzle
add(firsts('paint', 'TOOLS').length ? [...grab('paint', 'TOOLS').matchAll(/\['\w+', '([^']+)'/g)].map(m => m[1]) : [], list('paint', 'NAMES'), 'Regenbogen', Object.values(Scenes.S).map(s => s[0]));
add([12, 20, 30, 48, 60].map(n => n + ' Teile'), 'Geschafft! Super!', 'Schau mal, da leuchtet es!');
// Memory
add(Object.values(list('memory', 'ANIMALS')), [...grab('memory', 'THINGS').matchAll(/^  \w+: \['([^']+)'/gm)].map(m => m[1]), Object.values(list('memory', 'MODES')), list('memory', 'SIZES').map(n => n + ' Paare'), 'Tiere', 'Viele Sachen', 'Alles gemischt', 'Eigene Fotos', 'Ein Paar!', 'Alle gefunden!', 'Gleich viele! Alle gewinnen! Beide gewinnen!');
for (const [, n] of [...list('memory', 'KIDS'), ['', 'Der Bär']]) add(`${n} ist dran!`, `${n} hat gewonnen!`);
// Wimmelbild
add('Leicht', 'Mittel', 'Schwer', 'Hallo!', 'Das hast du schon!', 'Alles gefunden!', WORD.slice(1), WORD.slice(1).map(w => w + '!'));
for (const s in W.I) { for (const k in W.I[s]) { const n = W.I[s][k][0]; add(`Wo ist ${n}?`, `Das ist ${n}.`, `Da ist ${n}!`); } add(`Das ist ${W.V[s].e}.`, WORD.slice(3, 7).map(w => `Finde ${w.toLowerCase()} ${W.V[s].t}!`)); }
for (const f of Object.values(W.FOTO || {})) {
  for (const n of Object.keys(f.d)) add(`Wo ist ${n}?`, `Das ist ${n}.`, `Da ist ${n}!`);
  if (f.n) add(`Das ist ${f.n[1]}.`, WORD.slice(2).map(w => `Finde ${w.toLowerCase()} ${f.n[0]}!`));
}
if (W.FOTO) add('Gemalt', 'Fotos');
// Reise
add('Wir sind da!', 'Umsteigen! Gleich geht es weiter.', 'Noch ein Päckchen bis zur Landung', 'Gleich sind wir da!', 'Bald geht es los!', 'Noch einmal schlafen', 'Heute geht es los!', 'Da ist das Flugzeug noch nicht.', 'Das nächste Päckchen kommt bald.', 'Ein Päckchen!', 'Die Pyramiden!', 'Hohe Berge!', 'Ein Wal!');
add(upto(2, 24).map(n => `Noch ${n} Päckchen bis zur Landung`), upto(2, 60).map(n => `Noch ${n} Mal schlafen`));
add(firsts('trip', 'DOTS'), firsts('trip', 'PACK'), list('trip', 'COUNT'), 'Nudeln', 'Möhre', 'Ei', 'Limette', 'Pilz', 'Kräuter');
for (const n of Object.values(list('trip', 'NAMES'))) add(`${cap(n)}!`, `Ja, ${n}!`, `Da ist ${n}!`, `Ich bin ${n}.`);
add(Object.values(Scenes.P).map(p => p.t + '!'));
add([...read('js/trip.js').matchAll(/(?:speak|finish)\('([^']+)'/g)].map(m => m[1]), [...read('js/trip.js').matchAll(/\['\w+', '([^']+ wie [^']+!|Mach [^']+!)'\]/g)].map(m => m[1]));
for (const n of upto(1, 40)) add(`Wo ist die ${n}?`, `Das ist die ${n}.`, `Ja, die ${n}!`, `Die ${n}!`, String(n));
add('Erst noch schlafen.', 'Da fliegen wir los!', upto(5, 10).map(n => `Das sind ${n}!`));
// Rätselreise
add('Alles geschafft! Du darfst jede Station noch einmal spielen.', 'Schau genau hin.', 'Probier es noch einmal!', 'Das passt nicht.', 'Was gehört nicht dazu?', 'Ein neuer Sticker!', 'Ein Gold-Sticker!', 'Geschafft!', 'Super gemacht!', 'Dein Stickeralbum!', 'Hier kommen deine Sticker hinein.', 'Du hast einen Sticker.', upto(2, 15).map(n => `Du hast ${n} Sticker.`));
add(['eins', 'zwei', 'drei', 'vier', 'fünf'].flatMap(w => [`Weiter geht es mit Station ${w}!`, `Zuerst kommt Station ${w}.`]));
for (const m of Q.MATCH) { add(m.q, m.yes); for (const k of [...m.far, ...m.near]) add(`${cap(Q.T[k][0])}?`); }
for (const o of Q.ODD) { add(`Die anderen ${o.why}.`); o.odd.forEach(k => add(`Genau, ${Q.T[k][0]}!`)); o.all.forEach(k => add(`${cap(Q.T[k][0])} gehört dazu.`)); }
for (const t of Q.TRUTH) add(t.q, t.yes);
add('Das ist richtig so.', 'Wo ist der Quatsch?');
for (let i = 0; i < 300; i++) for (const n of [1, 2, 3]) for (const t of Q.tasks('truth', n)) add(t.q, t.yes);
for (const k of ['ente', 'frosch', 'apfel', 'erdbeere', 'krebs', 'katze', 'ball', 'biene']) for (const n of upto(2, 6)) for (const s of [n - 1, n, n + 1]) if (s > 1 && s < 7) { const q = Q.count(k, n, s); add(q.q, q.yes); }
for (const j of Object.values(Q.J)) { add(j.hi, j.bye); for (const s of j.st) { add(s[2], s[3], `${cap(Q.T[s[1]][0])}!`); } }

// Zahlen als Wörter, damit jede Stimme sie richtig liest
const ONE = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'], TEN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig'];
const word = n => n < 20 ? ONE[n] : (n % 10 ? (n % 10 === 1 ? 'ein' : ONE[n % 10]) + 'und' : '') + TEN[n / 10 | 0];
const spoken = s => cap(s.replace(/\bdie (\d+)/gi, (_, n) => _.slice(0, 4) + cap(word(+n))).replace(/\d+/g, n => word(+n)).replace('Gold-Sticker', 'Goldsticker').replace('T-Shirt', 'Tieschört')) + (/[.!?]$/.test(s) ? '' : '.');
const all = Object.fromEntries([...out].map(s => [s, spoken(s)]));
if (require.main === module) console.log(JSON.stringify(all, null, 1)); else module.exports = all;
