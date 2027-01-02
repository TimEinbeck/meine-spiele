// Memory: Paare suchen, allein, zu zweit oder gegen den Bären.
{
const { $, store, cfg, tone, speak, show, home, win, screens, tile } = App, M = MemoryEngine;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const SIZES = [15, 18, 24, 30, 36];
const MODES = { solo: 'Allein', duo: 'Zu zweit', tri: 'Zu dritt', quad: 'Zu viert', bear: 'Gegen den Computer' };
const KIDS = [['lion', 'Der Löwe'], ['elephant', 'Der Elefant'], ['frog', 'Der Frosch'], ['penguin', 'Der Pinguin']]; // echte Spieler reihum
const WHO = { solo: [['lion', 'Du']], duo: KIDS.slice(0, 2), tri: KIDS.slice(0, 3), quad: KIDS, bear: [['lion', 'Du'], ['bear', 'Der Bär']] };
const ANIMALS = { turtle: 'Schildkröte', lion: 'Löwe', elephant: 'Elefant', frog: 'Frosch', pig: 'Schwein', panda: 'Panda', cat: 'Katze', penguin: 'Pinguin', monkey: 'Affe', bear: 'Bär', rabbit: 'Hase', fox: 'Fuchs', tiger: 'Tiger', giraffe: 'Giraffe' };
const INK = '#2b2340', P = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const LN = (d, w, s = INK) => P(d, 'none', `stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`), R = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const wheel = (x, y, r) => C(x, y, r, '#2b2b3a') + C(x, y, r * .45, '#cfd3e6');
const turn = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} 50 50)">${f}</g>`).join('');
const THINGS = {
  auto: ['Auto', P('M24 50 34 29q2-4 7-4h22q5 0 8 4l11 21z', '#b51f2c') + P('M33 48l7-15h10v15zM55 33h8l9 15H55z', '#bfe6ff') + R(8, 47, 84, 25, 11, '#e5383b') + C(87, 57, 4, '#ffe27a') + wheel(28, 73, 11) + wheel(72, 73, 11)],
  bagger: ['Bagger', LN('M50 48 72 20 88 46', 8, '#e89a00') + P('M78 44h18q1 20-14 20-9-2-4-20z', '#6b7085') + P('M18 30h30l6 32H18z', '#ffc21a') + R(25, 36, 18, 15, 3, '#bfe6ff') + R(10, 68, 56, 20, 10, '#3a3a4c') + [22, 38, 54].map(x => C(x, 78, 5, '#cfd3e6')).join('')],
  flugzeug: ['Flugzeug', P('M40 44 26 14h12l26 30z', '#b9c6e6') + P('M14 46 4 22h13l17 22z', '#e5383b') + P('M8 44h62q24 2 26 13-4 12-26 12H34Q12 66 8 44z', '#fff', 'stroke="#9fb0d8" stroke-width="2"') + P('M78 47q10 2 13 7H78z', '#27348b') + [36, 48, 60].map(x => C(x, 53, 4, '#4aaef0')).join('') + P('M46 62 24 88h15l29-26z', '#ffc21a')],
  ball: ['Ball', C(50, 50, 38, '#fff') + P('M50 50V12a38 38 0 0 1 33 19zM50 50l33 19a38 38 0 0 1-33 19z', '#e5383b') + P('M50 50 17 69a38 38 0 0 1 0-38z', '#2079e0') + P('M50 50l33-19a38 38 0 0 1 0 38z', '#ffc21a') + C(50, 50, 7, '#fff') + `<circle cx="50" cy="50" r="38" fill="none" stroke="#c6c2dd" stroke-width="2"/>`],
  apfel: ['Apfel', P('M50 32q-34-16-38 18 2 34 26 40 7 2 12-2 5 4 12 2 24-6 26-40-4-34-38-18z', '#e5383b') + LN('M50 32q0-14 8-20', 5, '#7a4323') + P('M56 22q12-16 30-8-10 16-30 8z', '#56b848') + LN('M24 46q2-9 10-10', 5, '#ff9a9c')],
  banane: ['Banane', P('M70 10q18 48-14 68-22 14-44 4-4-6 2-10 30 2 40-20 6-18 4-40z', '#ffd21f') + P('M58 12l2-8h9l1 8z', '#7a4323') + LN('M66 22q8 34-16 48-14 8-30 8', 3, '#d99e00') + C(13, 78, 4, '#7a4323')],
  eis: ['Eis', P('M28 48h44L50 96z', '#e0a45c') + LN('M36 64l16-16M42 78l22-26M64 64 48 48M58 78 36 52', 2, '#b87a35') + C(35, 40, 16, '#ff9ebb') + C(65, 40, 16, '#8a5433') + C(50, 25, 18, '#fff3c9') + C(50, 7, 5, '#e5383b')],
  sonne: ['Sonne', turn(10, P('M43 18 50 2l7 16z', '#ff9f1c')) + C(50, 50, 29, '#ffd21f') + C(40, 46, 4, INK) + C(60, 46, 4, INK) + LN('M38 58q12 12 24 0', 4)],
  boot: ['Schiff', P('M46 8v52H14z', '#fff', 'stroke="#c6c2dd" stroke-width="2"') + P('M53 18v42h30z', '#ffc21a') + LN('M50 6v60', 4, '#7a4323') + P('M8 64h84l-14 22H22z', '#2079e0') + LN('M4 92q12-8 23 0t23 0 23 0 23 0', 4, '#53b9ea')],
  rakete: ['Rakete', P('M40 76h20L50 98z', '#ff9f1c') + P('M32 52 16 74v10l20-10zM68 52l16 22v10L64 74z', '#e5383b') + P('M50 4q24 24 16 72H34Q26 28 50 4z', '#e9ecf7') + P('M50 4q10 10 14 24H36Q40 14 50 4z', '#e5383b') + C(50, 46, 9, '#27348b') + C(50, 46, 6, '#6cc3f5')],
  haus: ['Haus', R(66, 16, 10, 24, 1, '#8a5433') + R(20, 44, 60, 46, 2, '#ffe0a3') + P('M8 48 50 12l42 36z', '#d9541e') + R(42, 62, 18, 28, 2, '#8a5433') + R(26, 54, 12, 12, 1, '#6cc3f5') + R(65, 54, 12, 12, 1, '#6cc3f5')],
  blume: ['Blume', LN('M50 50v46', 6, '#2e8b4a') + P('M50 84q6-20 28-18-4 20-28 18z', '#56b848') + [0, 60, 120, 180, 240, 300].map(r => `<circle cx="50" cy="20" r="13" fill="#c05be0" transform="rotate(${r} 50 38)"/>`).join('') + C(50, 38, 12, '#ffd21f')],
  schirm: ['Regenschirm', LN('M50 50v32q0 10 9 10t9-9', 5, '#7a4323') + P('M6 54a44 44 0 0 1 88 0q-11-9-22 0-11-9-22 0-11-9-22 0-11-9-22 0z', '#1fa59a') + P('M28 54q2-32 22-44 20 12 22 44-11-9-22 0-11-9-22 0z', '#7fe0d4') + C(50, 9, 4, '#7a4323')],
  ballon: ['Heißluftballon', LN('M34 62l8 16M66 62l-8 16', 2.5, '#7a4323') + C(50, 38, 34, '#ff8a1f') + P('M50 4q-22 34 0 68 22-34 0-68z', '#fff3c9') + P('M24 60h52L62 72H38z', '#d9541e') + R(39, 78, 22, 17, 4, '#a8632f')],
  schmetterling: ['Schmetterling', [1, -1].map(k => `<g transform="translate(50 0) scale(${k} 1)">` + P('M2 46Q12 8 40 16q10 24-38 38z', '#2079e0') + P('M2 52q40 2 32 26-18 18-32-18z', '#53b9ea') + C(27, 29, 6, '#ffd21f') + C(22, 69, 5, '#fff') + LN('M1 30q4-14 12-18', 2.5) + '</g>').join('') + R(46, 28, 8, 50, 4, INK)],
  geschenk: ['Geschenk', R(16, 42, 68, 48, 4, '#8a4fd3') + R(10, 30, 80, 16, 4, '#a66bea') + R(43, 30, 14, 60, 0, '#ffd21f') + LN('M50 29Q26 30 30 14q14-6 20 15 6-21 20-15 4 16-20 15', 6, '#ffc21a')],
  zug: ['Zug', R(14, 22, 30, 42, 4, '#e5383b') + R(20, 29, 18, 15, 2, '#bfe6ff') + R(40, 40, 44, 26, 8, '#2fa84f') + P('M64 42l-3-20h18l-3 20z', '#2b2b3a') + R(9, 16, 40, 8, 3, '#8f1d22') + P('M82 66h12l-12-16z', '#ffc21a') + R(12, 62, 74, 7, 2, '#2b2b3a') + wheel(28, 75, 12) + wheel(54, 78, 9) + wheel(76, 78, 9)],
  erdbeere: ['Erdbeere', P('M50 94Q12 66 16 40q8-18 34-10 26-8 34 10 4 26-34 54z', '#e5243f') + [[32, 46], [50, 44], [68, 46], [40, 60], [60, 60], [50, 75]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.6" fill="#ffe27a"/>`).join('') + P('M50 32 24 24l16-6-4-12 14 8 14-8-4 12 16 6z', '#3f9d3f')],
  karotte: ['Karotte', LN('M68 30 64 8M70 30 82 10M72 32l20-8', 7, '#3f9d3f') + P('M62 24q18 2 16 18L14 92q-6 0-4-8z', '#ff8a1f') + LN('M52 42l9 8M38 60l8 7M60 62l-7-6', 3.5, '#d9620a')],
  pilz: ['Pilz', P('M38 50h24l5 36q-17 10-34 0z', '#fff1d8') + P('M6 56q4-46 44-46t44 46q-44 14-88 0z', '#d62839') + C(32, 34, 7, '#fff') + C(56, 24, 7, '#fff') + C(74, 42, 7, '#fff') + C(50, 46, 6, '#fff')],
  torte: ['Torte', R(14, 46, 72, 40, 6, '#ffb0c8') + P('M14 54v-4q0-12 12-12h48q12 0 12 12v4q-6 14-12 0-6 16-12 0-6 14-12 0-6 16-12 0-6 14-12 0-6 14-12 0z', '#fff6ea') + R(6, 84, 88, 7, 3, '#9fb0d8') + [[30, '#2079e0'], [50, '#2fa84f'], [70, '#8a4fd3']].map(([x, f]) => R(x - 3, 20, 6, 20, 2, f) + P(`M${x} 6q7 8 0 13-7-5 0-13z`, '#ff9f1c')).join('')],
  schluessel: ['Schlüssel', `<circle cx="29" cy="50" r="17" fill="none" stroke="#e0a100" stroke-width="12"/>` + LN('M50 50h42M78 52v14M90 52v10', 10, '#e0a100')],
  uhr: ['Uhr', C(50, 54, 38, '#1fa59a') + C(50, 54, 29, '#fff') + LN('M50 54V34M50 54l14 8', 5) + C(50, 54, 4, '#e5383b') + LN('M50 29v.1M75 54h.1M50 79v.1M25 54h.1', 5, '#8d93b3') + LN('M20 88l-7 7M80 88l7 7', 7, '#16766e') + C(22, 16, 11, '#ffc21a') + C(78, 16, 11, '#ffc21a')],
  tanne: ['Tannenbaum', R(43, 78, 14, 18, 2, '#7a4323') + P('M50 42 84 82H16z', '#1f7f45') + P('M50 22 77 58H23z', '#2f9d55') + P('M50 4 69 34H31z', '#46b86c')],
  fisch: ['Fisch', P('M66 50 96 26v48z', '#e87400') + P('M34 28q14-20 32 4z', '#e87400') + `<ellipse cx="42" cy="50" rx="36" ry="26" fill="#ff9f1c"/>` + P('M44 24q12 26 0 52h10q14-26 0-50z', '#fff') + C(22, 44, 6, '#fff') + C(21, 44, 3.2, INK) + LN('M9 58q6 4 12 1', 3)],
  herz: ['Herz', P('M50 90Q4 58 8 34 14 10 36 14q10 2 14 14 4-12 14-14 22-4 28 20 4 24-42 56z', '#ff4f87') + LN('M21 36q1-10 11-11', 6, '#ffc0d4')],
  brille: ['Sonnenbrille', LN('M10 42 4 30M90 42l6-12', 6, '#8a4fd3') + P('M8 38h36v14q-2 18-18 18T8 52zM56 38h36v14q-2 18-18 18T56 52z', '#3a2a6b', 'stroke="#8a4fd3" stroke-width="6" stroke-linejoin="round"') + LN('M44 44q6-5 12 0', 6, '#8a4fd3') + LN('M17 54l10-9M65 54l10-9', 4, '#a99be0')],
  kaefer: ['Marienkäfer', C(50, 26, 17, INK) + LN('M42 12 34 3M58 12l8-9', 3) + C(50, 58, 36, '#e5383b') + LN('M50 24v70', 4) + [[33, 46], [67, 46], [29, 68], [71, 68], [43, 82], [57, 82]].map(([x, y]) => C(x, y, 6, INK)).join('') + C(43, 21, 3.5, '#fff') + C(57, 21, 3.5, '#fff')]
};
const TINT = ['#ffe9ec', '#fff3cc', '#e0f5e2', '#dff0ff', '#eee6fb', '#ffe8d6'];
const svg = (inner, bg) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="${bg}"/><g transform="translate(9 9) scale(.82)">${inner}</g></svg>`;
const BACK = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="#4350a8"/><g fill="#5a68c4"><circle cx="12" cy="14" r="9"/><circle cx="88" cy="14" r="9"/><circle cx="12" cy="86" r="9"/><circle cx="88" cy="86" r="9"/></g><path d="M50 18l9.5 20.5 22.5 2.7-16.6 15.4 4.4 22.2L50 67.800 30.200 78.800l4.4-22.2L18 41.200l22.5-2.7z" fill="#ffe7ad" stroke="#ffe7ad" stroke-width="5" stroke-linejoin="round"/></svg>`;
const ICON = `<svg viewBox="0 0 200 170" aria-hidden="true"><g transform="rotate(-9 60 90)"><rect x="12" y="38" width="88" height="88" rx="14" fill="#4350a8"/><path transform="translate(14 40) scale(.84)" d="M50 18l9.5 20.5 22.5 2.7-16.6 15.4 4.4 22.2L50 67.800 30.200 78.800l4.4-22.2L18 41.200l22.5-2.7z" fill="#ffe7ad"/></g><g transform="rotate(8 142 84)"><rect x="98" y="34" width="92" height="92" rx="14" fill="#fff3cc" stroke="#ffc21a" stroke-width="5"/><g transform="translate(106 42) scale(.76)">${Art.raw.panda}</g></g></svg>`;

// Ein Motiv hat einen Schlüssel: a:Tier, d:Ding oder p:Foto.
const animals = Object.keys(ANIMALS).filter(k => Art.raw[k]).map(k => 'a:' + k), things = Object.keys(THINGS).map(k => 'd:' + k);
const every = [...animals, ...things], photo = new Map();
const pic = k => k[0] === 'p' ? `<img src="${photo.get(k)}" alt="">` : svg(k[0] === 'a' ? Art.raw[k.slice(2)] : THINGS[k.slice(2)][1], TINT[every.indexOf(k) % TINT.length]);
const name = k => k[0] === 'p' ? 'Eigenes Foto' : k[0] === 'a' ? ANIMALS[k.slice(2)] : THINGS[k.slice(2)][0];
const exists = k => k[0] === 'p' ? photo.has(k) : every.includes(k);
async function loadPhotos() { // kleine quadratische Fassungen, bei Hochformat eher der obere Teil (Gesichter)
  const own = await DB.all('photo').catch(() => []), ids = own.map(p => 'p:' + p.id);
  [...photo.keys()].forEach(k => ids.includes(k) || photo.delete(k));
  for (const p of own) {
    const k = 'p:' + p.id; if (photo.has(k)) continue; const u = URL.createObjectURL(p.blob);
    try {
      const i = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
      const c = document.createElement('canvas'), q = Math.min(i.width, i.height); c.width = c.height = 420;
      c.getContext('2d').drawImage(i, (i.width - q) / 2, (i.height - q) * .3, q, q, 0, 0, 420, 420); photo.set(k, c.toDataURL('image/jpeg', .85));
    } catch {}
    URL.revokeObjectURL(u);
  }
}
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SETS = { tiere: ['Tiere', () => animals, () => mix(things)], dinge: ['Viele Sachen', () => things, () => mix(animals)], bunt: ['Alles gemischt', () => every, () => []], fotos: ['Eigene Fotos', () => [...photo.keys()], () => [...mix(animals), ...mix(things)]] };
const draw = (set, n) => [...mix(SETS[set][1]()), ...SETS[set][2]()].slice(0, n); // zu wenige Fotos: mit Tieren, dann Sachen auffüllen

document.body.insertBefore(Object.assign(document.createElement('main'), { id: 'memory', hidden: true, innerHTML: `
<div id="m-choose"><div id="m-counts" role="radiogroup" aria-label="Anzahl der Paare"></div><div id="m-modes" role="radiogroup" aria-label="Wer spielt"></div><div id="m-sets" class="grid"></div></div>
<div id="m-play" hidden><div id="m-who"></div><div id="m-board"></div></div>` }), $('menu'));
$('tiles').append(Object.assign(document.createElement('button'), { className: 'tile', id: 't-memory' }));

// ---------- Auswahl ----------
let count = store.get('mem-n', 15), mode = store.get('mem-mode', 'solo'), g = null, run = 0, busy = false;
if (!SIZES.includes(count)) count = 15; if (!MODES[mode]) mode = 'solo';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad = inner => `<span class="pad">${inner}</span>`;
const FACES = { solo: Art.face('lion'), ...Object.fromEntries(['duo', 'tri', 'quad'].map(k => [k, WHO[k].map(w => Art.face(w[0])).join('')])), bear: Art.face('lion') + pad(Art.face('bear')) };
async function choose() {
  const my = ++run; g = null; busy = false; $('m-play').hidden = true; $('m-choose').hidden = false; radios();
  await loadPhotos(); if (my !== run) return;
  const sv = store.get('mem'), box = $('m-sets'); box.replaceChildren();
  const add = (keys, label, text, fn) => {
    const d = document.createElement('div'), b = document.createElement('button'); d.className = 'pic' + (text ? ' go' : ''); b.setAttribute('aria-label', label);
    if (keys.length < 4) keys = keys.slice(0, 1);
    b.innerHTML = `<span class="four${keys.length < 2 ? ' one' : ''}">${keys.map(pic).join('')}</span>` + (text ? `<b>${text}</b>` : ''); b.onclick = () => { tone(440, 550); fn(); }; d.append(b); box.append(d);
  };
  if (sv && WHO[sv.mode] && sv.s?.cards?.every(c => exists(c.k))) {
    const left = [...new Set(sv.s.cards.filter(c => !c.gone).map(c => c.k))], all = sv.s.cards.length / 2;
    add([...new Set(sv.s.cards.map(c => c.k))].slice(0, 4), 'Weiterspielen', `Weiter · ${all - left.length} von ${all}`, () => begin(sv));
  }
  for (const k of ['tiere', 'dinge', 'bunt', 'fotos']) {
    if (k === 'fotos' && !photo.size) continue;
    const keys = k === 'bunt' ? ['a:frog', 'd:rakete', 'd:eis', 'a:penguin'] : k === 'tiere' ? ['a:lion', 'a:elephant', 'a:monkey', 'a:turtle'] : k === 'dinge' ? ['d:auto', 'd:ballon', 'd:apfel', 'd:boot'] : [...photo.keys()].slice(0, 4);
    add(keys, SETS[k][0], '', () => { speak(SETS[k][0]); begin({ mode, set: k, s: M.newGame(draw(k, count), WHO[mode].length) }); });
  }
}
function radios() {
  $('m-counts').innerHTML = SIZES.map(n => `<button role="radio" aria-checked="${n === count}" aria-label="${n} Paare" data-n="${n}">${n}</button>`).join('');
  $('m-modes').innerHTML = Object.keys(MODES).map(k => `<button role="radio" aria-checked="${k === mode}" aria-label="${MODES[k]}" data-m="${k}"><span class="who">${FACES[k]}</span><b>${k === 'bear' ? 'Computer' : MODES[k]}</b></button>`).join('');
}
$('m-counts').onclick = e => { const n = +e.target.dataset.n; if (!n) return; count = n; store.set('mem-n', n); tone(480); speak(n + ' Paare'); radios(); };
$('m-modes').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; store.set('mem-mode', mode); tone(480); speak(MODES[mode]); radios(); };

// ---------- Spiel ----------
const save = () => M.over(g.s) ? store.del('mem') : store.set('mem', { ...g, s: { ...g.s, open: [] } });
function begin(x) {
  const my = ++run; g = x; busy = false; $('m-choose').hidden = true; $('m-play').hidden = false; save();
  $('m-board').replaceChildren(...g.s.cards.map((c, i) => {
    const b = document.createElement('button'); b.className = 'mc' + (c.gone ? ' gone' : ''); b.dataset.i = i; b.setAttribute('aria-label', `Karte ${i + 1}, verdeckt`); if (c.gone) b.disabled = true;
    b.innerHTML = `<span><i class="bk">${BACK}</i><i class="fr"></i></span>`; return b;
  }));
  who(); layout(); next(my);
}
function who() {
  const { s } = g;
  $('m-play').dataset.p = s.players;
  $('m-who').innerHTML = WHO[g.mode].map(([a], i) => { // je Paar eine Lage, obenauf das zuletzt gefundene Bild
    const w = s.won[i], last = w[w.length - 1];
    return `<div class="mp ${s.turn === i && s.players > 1 ? 'on' : ''}"><div class="st"><div class="top">${last ? pic(last) : ''}</div>${'<i></i>'.repeat(w.length)}</div><div class="f">${g.mode === 'bear' && i ? pad(Art.face(a)) : Art.face(a)}<b>${w.length}</b></div></div>`;
  }).join('');
  stacks();
}
function stacks() { // alle Lagen gleich dick, damit man die Stapel vergleichen kann; dünner erst, wenn der höchste nicht mehr passt
  const st = $('m-who').querySelector('.st'), room = st.clientHeight - st.clientWidth - 6, most = Math.max(1, ...g.s.won.map(w => w.length));
  $('m-who').style.setProperty('--lh', Math.max(1.5, Math.min(14, room / most)) + 'px');
}
function layout() { // so viele Spalten, dass die Karten am größten werden; volle Reihen gehen vor
  const A = $('m-board').getBoundingClientRect(), n = g.s.cards.length, gap = n > 40 ? 8 : 12; let best = { q: 0, v: 0 };
  for (let c = 2; c <= n; c++) { const r = Math.ceil(n / c), q = Math.min((A.width - gap * (c - 1)) / c, (A.height - gap * (r - 1)) / r), v = q * (n % c ? .8 : 1); if (v > best.v) best = { q, v, c }; }
  $('m-board').style.gap = gap + 'px'; $('m-board').style.setProperty('--q', Math.floor(best.q) + 'px'); $('m-board').style.setProperty('--c', best.c);
}
const el = i => $('m-board').children[i];
function face(i, up) { // Das Bild steckt nur in der Karte, solange sie offen ist
  const b = el(i), k = g.s.cards[i].k; if (up) b.querySelector('.fr').innerHTML = pic(k);
  b.classList.toggle('up', up); b.setAttribute('aria-label', up ? name(k) : `Karte ${i + 1}, verdeckt`);
}
async function next(my) {
  const { s } = g, bot = g.mode === 'bear' && s.turn === 1; busy = bot; // das Kind darf sofort weitertippen
  if (s.players > 1) { await sleep(600); if (my !== run || (s.open.length && !bot)) return; speak(s.turn || g.mode !== 'bear' ? WHO[g.mode][s.turn][1] + ' ist dran!' : 'Du bist dran!'); }
  if (bot) bear(my);
}
async function bear(my) {
  busy = true;
  for (let n = 0; n < 2; n++) { await sleep(n ? 1100 : 1300); if (my !== run) return; open(M.botPick(g.s)); }
  settle(my);
}
function open(i) { if (!M.flip(g.s, i)) return false; face(i, true); tone(g.s.open.length === 1 ? 440 : 520); if (g.s.cards[i].k[0] !== 'p') speak(name(g.s.cards[i].k)); return true; }
$('m-board').onclick = e => {
  const b = e.target.closest('.mc'); if (!b || !g || busy) return;
  if (open(+b.dataset.i) && g.s.open.length === 2) { busy = true; settle(run); }
};
async function settle(my) {
  const { s } = g, two = s.open.slice(), ok = M.isPair(s);
  await sleep(ok ? 850 : 1900); if (my !== run) return;
  const r = M.settle(s, cfg().skill); save();
  if (!r.pair) { two.forEach(i => face(i, false)); tone(260); who(); next(my); return; }
  tone(587, 784, 988); speak('Ein Paar!'); two.forEach(i => el(i).classList.add('yes')); await sleep(700); if (my !== run) return;
  await Promise.all(two.map(i => take(el(i), $('m-who').children[r.by].querySelector('.top')))); if (my !== run) return;
  two.forEach(i => { const b = el(i); b.className = 'mc gone'; b.disabled = true; b.setAttribute('aria-label', 'Leerer Platz'); });
  who(); if (M.over(s)) return finish(my);
  if (g.mode === 'bear' && s.turn === 1) bear(my); else busy = false; // Paar gefunden: nochmal
}
async function take(from, to) {
  if (calm || document.hidden) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const an = from.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})` }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
  await Promise.race([an.finished.catch(() => {}), sleep(700)]); from.classList.add('gone'); an.cancel();
}
async function finish(my) {
  await sleep(1500); if (my !== run) return; // Zeit, die fertigen Stapel zu vergleichen
  const { s, set } = g, W = WHO[g.mode], best = M.leaders(s), tie = s.players > 1 && best.length > 1, bear = g.mode === 'bear' && !tie && best[0] === 1;
  const t = s.players === 1 ? 'Alle gefunden!' : tie ? `Gleich viele! ${best.length > 2 ? 'Alle' : 'Beide'} gewinnen!` : best[0] || g.mode !== 'bear' ? W[best[0]][1] + ' hat gewonnen!' : 'Du hast gewonnen!';
  const m = g.mode, n = s.cards.length / 2, art = tie ? `<div class="both">${best.map(i => Art.face(W[i][0])).join('')}</div>` : Art.face(W[best[0]][0]);
  win(art, t, !bear, async () => { await loadPhotos(); begin({ mode: m, set, s: M.newGame(draw(set, n), W.length) }); });
  speak(t + (bear ? ' Nochmal?' : ' Super!'));
}
const quiet = () => window.speechSynthesis?.cancel();
screens.memory = {
  open() { show('memory'); choose(); },
  back() { quiet(); g ? choose() : (run++, home()); },
  refresh() { if (g) { layout(); stacks(); } else choose(); }
};
tile('t-memory', ICON, 'Memory', () => screens.memory.open());
}
