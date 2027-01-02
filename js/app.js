{
const $ = id => document.getElementById(id), E = Engine;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
const BOTS = [{ n: 'Der Bär', a: 'bear' }, { n: 'Der Hase', a: 'rabbit' }, { n: 'Der Fuchs', a: 'fox' }];
const DEFAULTS = { ...E.ORIGINAL, hint: 'soon', sound: true, voice: true, ghost: 'pic', pzhelp: true, inside: true, wihelp: true, qlevel: 2, photos: true, name: '' };
let cfg = { ...DEFAULTS, ...store.get('cfg', {}) };
if (typeof cfg.ghost === 'boolean') cfg.ghost = cfg.ghost ? 'pic' : 'off'; // frühere Fassung kannte nur an/aus
let s = null, gen = 0, busy = false, hintTimer, unoDone = null, msg = '';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const save = () => s && s.winner === null ? store.set('game', s) : store.del('game');

// ---------- Ton und Sprache ----------
let ac;
function tone(...notes) {
  if (!cfg.sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .1;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24);
    });
  } catch {}
}
function speak(t) {
  if (!cfg.voice || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE';
    const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('de') && v.localService); if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch {}
}
function say(t, spoken = t) { msg = t; $('say').innerHTML = t ? '<span></span>' : ''; if (t) $('say').firstChild.textContent = t; if (spoken) speak(spoken); }

// ---------- Anzeige ----------
const cardEl = (k, tag = 'button') => {
  const b = document.createElement(tag); b.className = 'card'; b.innerHTML = Art.card(k);
  b.dataset.id = k.id; b.setAttribute('aria-label', Art.label(k)); return b;
};
const myTurn = () => s && s.turn === 0 && s.winner === null && !busy;
function render() {
  $('bots').innerHTML = s.hands.slice(1).map((h, i) => `<div class="bot ${s.turn === i + 1 && s.winner === null ? 'on' : ''}">${Art.face(BOTS[i].a)}<div class="fan">${'<i></i>'.repeat(Math.min(h.length, 9))}</div><b class="cnt">${h.length}</b></div>`).join('');
  $('deck').innerHTML = `<div class="card">${Art.back}</div>`.repeat(Math.min(3, Math.max(1, s.draw.length)));
  $('pile').replaceChildren(cardEl(E.top(s), 'div'));
  $('pile').style.setProperty('--cur', Art.HEX[s.color]);
  $('dir').innerHTML = s.hands.length > 2 ? Art.ring : ''; $('dir').className = s.dir > 0 ? 'back' : '';
  renderHand();
}
function renderHand() {
  const ord = k => (k.c ? E.COLORS.indexOf(k.c) : 9) * 100 + (typeof k.v === 'number' ? k.v : 50);
  const hand = s.hands[0].slice().sort((a, b) => ord(a) - ord(b)), box = $('hand');
  const fit = two => {
    box.classList.toggle('two', two); box.replaceChildren();
    const rows = two ? [hand.slice(0, Math.ceil(hand.length / 2)), hand.slice(Math.ceil(hand.length / 2))] : [hand];
    let min = 999;
    for (const r of rows) {
      const row = document.createElement('div'); row.className = 'hrow'; r.forEach(k => row.append(cardEl(k))); box.append(row);
      const w = row.firstChild ? row.firstChild.offsetWidth : 0, W = box.clientWidth;
      const step = r.length > 1 ? Math.min(w + 10, (W - w - 8) / (r.length - 1)) : w; min = Math.min(min, step);
      [...row.children].forEach((el, i) => { if (i) el.style.marginLeft = step - w + 'px'; });
    }
    return min;
  };
  if (fit(false) < 54 && hand.length > 8) fit(true);
  const mine = myTurn(); box.classList.toggle('mine', mine && cfg.hint !== 'off');
  clearTimeout(hintTimer);
  if (mine) {
    const ok = E.playable(s, 0).map(k => k.id);
    const mark = () => { if (!ok.length) $('deck').classList.add('glow');
      box.querySelectorAll('.card').forEach(el => { if (ok.includes(+el.dataset.id)) el.classList.add('ok', 'glow'); }); };
    $('deck').classList.remove('glow');
    if (cfg.hint === 'now' || s.drawn !== null) mark(); else if (cfg.hint === 'soon') hintTimer = setTimeout(mark, 6000);
  } else $('deck').classList.remove('glow');
}
async function fly(from, to, html, ms = 420) {
  if (calm || document.hidden) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'card fly'; el.innerHTML = html; el.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px`;
  document.body.append(el);
  const h = el.offsetHeight;
  const an = el.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - h / 2}px) scale(${Math.min(1.3, b.width / a.width)})` }], { duration: ms, easing: 'ease-in-out' });
  await Promise.race([an.finished.catch(() => {}), sleep(ms + 200)]); el.remove();
}
const seat = p => p ? $('bots').children[p - 1].firstElementChild : $('hand');
async function deal(p, n) { for (let i = 0; i < n; i++) { tone(330); await fly($('deck').firstChild, p ? seat(p) : ($('hand').querySelector('.card') || $('hand')), Art.back, 300); } }

// ---------- Ablauf ----------
async function afterPlay(p, ev, g) {
  tone(520, 660); save(); render();
  const card = E.top(s), who = q => q ? BOTS[q - 1].n : 'Du';
  if (s.winner !== null) return finish();
  if (ev.hit !== undefined) {
    const n = ev.cards.length, w = n === 1 ? 'eine Karte' : n + ' Karten';
    say(ev.hit ? `${who(ev.hit)} zieht ${w}!` : `Du ziehst ${w}!`); await deal(ev.hit, n); if (g !== gen) return; render(); await sleep(900);
  } else if (card.v === 'skip' || (card.v === 'rev' && ev.skipped !== undefined)) {
    say(ev.skipped ? `${who(ev.skipped)} setzt aus!` : 'Du setzt aus!'); await sleep(1300);
  } else if (card.v === 'rev') { say('Andersherum!'); await sleep(1100); }
  else if (card.v === 'wild') { say(`${Art.COLORNAME[s.color]}!`, Art.COLORNAME[s.color]); await sleep(1000); }
}
// "Uno!" rufen bzw. andere erwischen. Zeigt einen Knopf und wartet auf das Kind.
function callButton(text, ms) {
  return new Promise(res => {
    const b = document.createElement('button'); b.className = 'big call'; b.textContent = text; b.id = 'call';
    const done = v => { clearTimeout(t); b.remove(); unoDone = null; res(v); };
    const t = setTimeout(() => done(false), ms); unoDone = done; b.onclick = () => done(true); $('act').replaceChildren(b);
  });
}
async function unoCheck(g) {
  const p = s.unoDue; if (p === null) return;
  if (p === 0) {
    say('Nur noch eine Karte!', ''); const ok = await callButton('Uno!', 6000); if (g !== gen) return;
    if (ok) { E.callUno(s); tone(520, 660, 880); say('Uno!'); await sleep(900); }
    else await penalty(g, 'Erwischt! Du hast Uno vergessen.');
  } else if (Math.random() < .75) { E.callUno(s); say(`${BOTS[p - 1].n} ruft: Uno!`, 'Uno!'); await sleep(1100); }
  else {
    say(''); const ok = await callButton('Erwischt!', 4500); if (g !== gen) return;
    if (ok) await penalty(g, `${BOTS[p - 1].n} hat Uno vergessen!`); else E.callUno(s);
  }
  save();
}
async function penalty(g, t) { const r = E.catchUno(s); save(); say(t); await deal(r.p, r.cards.length); if (g !== gen) return; render(); await sleep(1300); }

async function run(g) {
  while (g === gen && s.winner === null) {
    busy = true; await unoCheck(g); if (g !== gen) return;
    if (s.turn === 0) {
      busy = false; render(); buttons();
      const stuck = !E.playable(s, 0).length;
      if (s.pending) say(stuck ? `Du musst ${s.pending} ziehen!` : 'Leg eine Plus-Karte oder zieh!');
      else if (s.drawn !== null) say(s.o.after === 'choose' ? 'Die passt! Legen oder behalten?' : 'Die passt! Leg sie hin!'); else if (stuck) say('Zieh eine Karte!'); else say('Du bist dran!');
      return;
    }
    const p = s.turn; say(''); render(); await sleep(1100); if (g !== gen) return;
    const m = E.botChoose(s);
    if (m) {
      const k = s.hands[p].find(c => c.id === m.id); await fly(seat(p), $('pile'), Art.card(k)); if (g !== gen) return;
      await afterPlay(p, E.play(s, m.id, m.color), g);
    } else if (s.drawn !== null) E.pass(s);
    else { const r = E.draw(s); save(); say(`${BOTS[p - 1].n} zieht.`, ''); await deal(p, r.cards.length); if (g !== gen) return; render(); await sleep(350); }
  }
}
const go = () => run(++gen);
function buttons() {
  $('act').replaceChildren();
  if (s.turn === 0 && s.drawn !== null && s.o.after === 'choose') {
    const b = document.createElement('button'); b.className = 'big'; b.id = 'keep'; b.textContent = 'Behalten';
    b.onclick = () => { if (!myTurn()) return; E.pass(s); save(); $('act').replaceChildren(); go(); }; $('act').append(b);
  }
}
function nudge(el) { tone(200); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
$('hand').onclick = async ev => {
  const el = ev.target.closest('.card'); if (!el || !myTurn()) return;
  const k = s.hands[0].find(c => c.id === +el.dataset.id);
  if (!E.canPlay(s, k)) return nudge(el);
  let color; const g = gen;
  if (k.v === 'wild' && s.hands[0].length > 1) { color = await pickColor(); if (!color || g !== gen || !myTurn()) return; }
  else if (k.v === 'wild') color = s.color;
  busy = true; $('act').replaceChildren(); clearTimeout(hintTimer);
  const cur = $('hand').querySelector(`[data-id="${k.id}"]`) || el; cur.style.visibility = 'hidden';
  await fly(cur, $('pile'), Art.card(k)); if (g !== gen) return;
  const r = E.play(s, k.id, color); await afterPlay(0, r, g); if (g === gen && s.winner === null) go();
};
$('deck').onclick = async () => {
  if (!myTurn()) return;
  if (s.drawn !== null) return nudge($('deck'));
  if (!s.pending && E.playable(s, 0).length) { // Regel: ziehen nur, wenn nichts passt
    nudge($('deck')); say('Du hast eine passende Karte!');
    const ok = E.playable(s, 0).map(k => k.id);
    if (cfg.hint !== 'off') $('hand').querySelectorAll('.card').forEach(el => ok.includes(+el.dataset.id) && el.classList.add('ok', 'glow'));
    return;
  }
  busy = true; const g = gen, r = E.draw(s); save(); clearTimeout(hintTimer); $('deck').classList.remove('glow');
  await deal(0, r.cards.length); if (g !== gen) return; render(); await sleep(r.again ? 100 : 700); if (g === gen) go();
};
let picked;
function pickColor() { $('pick').hidden = false; speak('Welche Farbe?'); return new Promise(r => picked = c => { $('pick').hidden = true; r(c); }); }
$('colors').innerHTML = E.COLORS.map(c => `<button data-c="${c}" aria-label="${Art.COLORNAME[c]}" style="background:${Art.HEX[c]}"></button>`).join('');
$('pick').onclick = e => picked(e.target.dataset.c);

// Gewonnen-Fenster, auch fürs Puzzle
let onAgain;
function win(pic, t, good, again, label = 'Nochmal') {
  $('winner').innerHTML = pic; $('wintext').textContent = t; $('again').textContent = label; $('end').hidden = false; onAgain = again;
  if (good) { tone(523, 659, 784, 1047); confetti(); } else tone(440, 392, 440);
}
function finish() {
  gen++; busy = true; save(); $('act').replaceChildren(); say('', '');
  const w = s.winner, t = w ? `${BOTS[w - 1].n} hat gewonnen!` : 'Du hast gewonnen!';
  win(Art.face(w ? BOTS[w - 1].a : 'lion'), t, !w, () => begin()); speak(t + (w ? ' Nochmal?' : ' Super!'));
}
function confetti() {
  if (calm) return;
  for (let i = 0; i < 60; i++) {
    const e = document.createElement('i'); e.style.left = Math.random() * 100 + 'vw'; e.style.background = Object.values(Art.HEX)[i % 4]; $('party').append(e);
    e.animate([{ transform: 'none' }, { transform: `translate(${Math.random() * 200 - 100}px,110vh) rotate(${Math.random() * 1400}deg)` }], { duration: 2200 + Math.random() * 2200, delay: Math.random() * 900 }).onfinish = () => e.remove();
  }
}
const screens = { game: { back: home } }; let cur = 'home';
function show(name) {
  cur = name; document.querySelectorAll('main').forEach(m => m.hidden = m.id !== name);
  $('menu').hidden = name === 'home'; $('end').hidden = $('pick').hidden = $('which').hidden = true;
}
function begin(saved) { gen++; if (unoDone) unoDone(false); s = saved || E.newGame(cfg); busy = false; $('act').replaceChildren(); save(); show('game'); render(); tone(440, 550); go(); }
function home() {
  if (s) { gen++; if (unoDone) unoDone(false); save(); s = null; clearTimeout(hintTimer); }
  window.speechSynthesis?.cancel(); show('home');
}
$('start').onclick = () => begin(); $('again').onclick = () => { $('end').hidden = true; onAgain(); }; $('resume').onclick = () => begin(store.get('game'));
$('which').onclick = e => { if (e.target === $('which')) $('which').hidden = true; };
$('menu').onclick = () => screens[cur].back();
const tile = (id, pic, t, fn) => { $(id).innerHTML = pic + `<b>${t}</b>`; $(id).onclick = () => { tone(440, 550); speak(t); fn(); }; };
const cardTile = () => tile('t-cards', `<span class="fan3">${[['red', 1], ['yellow', 3], ['blue', 7]].map(([c, v]) => `<i class="card">${Art.card({ c, v })}</i>`).join('')}</span>`, 'Karten',
  () => store.get('game') ? $('which').hidden = false : begin());
cardTile();
tile('t-paint', Scenes.icons.paint, 'Malen', () => screens.paint.open());
tile('t-puzzle', Scenes.icons.puzzle, 'Puzzeln', () => screens.puzzle.open());

// ---------- Elternbereich: nur durch Gedrückthalten ----------
function hold(b, fn) {
  let t, fired; const stop = () => { clearTimeout(t); t = null; };
  b.onpointerdown = () => { fired = false; t = setTimeout(() => { t = null; fired = true; fn(); }, 1000); };
  b.onpointerup = () => { if (t) { $('tip').hidden = false; setTimeout(() => $('tip').hidden = true, 1800); } stop(); };
  b.onpointerleave = b.onpointercancel = stop; b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if (e.key === 'Enter') fn(); };
}
hold($('gear'), () => { settings(); screens[cur]?.settings?.(); });

const TOG = [['skip', 'Aussetzen', 'Der Nächste ist nicht dran'], ['rev', 'Richtungswechsel', 'Es geht andersherum weiter'], ['wild', 'Farbe wünschen', 'Passt immer, neue Farbe aussuchen'], ['d1', 'Zieh 1', 'Der Nächste zieht eine Karte und setzt aus'], ['d2', 'Zieh 2', 'Der Nächste zieht zwei Karten und setzt aus'], ['uno', '„Uno!“ rufen', 'Wer es vergisst, zieht zwei Karten']];
const HARD = [['drawUntil', 'Ziehen, bis es passt', 'Statt nur einer Karte'], ['stack', 'Ziehkarten weitergeben', 'Mit eigener Plus-Karte kontern, der Nächste zieht alles']];
function settings() {
  const esc = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const tog = ([k, t, d]) => `<label class="line"><span>${t}<small>${d || ''}</small></span><input class="sw" type="checkbox" id="o-${k}" data-k="${k}" ${cfg[k] ? 'checked' : ''}></label>`;
  const seg = (k, opts, val = cfg[k], cls = '') => `<div class="seg ${cls}" role="radiogroup">${opts.map(([v, t]) => `<label><input type="radio" name="${k}" value="${v}" ${v === val ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, x) => `<div class="line col"><span>${t}</span>${x}</div>`;
  const level = Object.keys(E.LEVELS).find(l => Object.entries(E.LEVELS[l]).every(([k, v]) => cfg[k] === v));
  const y = $('form').scrollTop;
  $('form').innerHTML = `<div class="head"><h2>Einstellungen</h2><button type="button" id="close">Fertig</button></div>
  <h3>Regeln</h3>${seg('level', [['easy', 'Leicht'], ['medium', 'Mittel'], ['full', 'Original'], ['hard', 'Schwer']], level, 'wide')}
  ${TOG.map(tog).join('')}<h3>Zusatzregeln</h3>${HARD.map(tog).join('')}
  ${row('Gezogene Karte passt', seg('after', [['play', 'gleich legen'], ['choose', 'aussuchen'], ['keep', 'behalten']]))}
  <h3>Spiel</h3>${row('Mitspieler', seg('bots', [[1, '1'], [2, '2'], [3, '3']]))}${row('Karten am Anfang', seg('handSize', [[3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7']]))}
  ${row('Mitspieler spielen', seg('skill', [['kind', 'nett'], ['normal', 'normal'], ['clever', 'schlau']]))}
  <p class="note">Regeln und Mitspieler gelten ab dem nächsten neuen Spiel. „nett“, „normal“ oder „schlau“ gilt auch für den Bären beim Memory.</p>
  <h3>Eigene Karten</h3><div id="mycards"></div>${tog(['photos', 'Kartenfotos benutzen', 'Aus: gezeichnete Karten'])}
  <h3>Malen</h3>${tog(['inside', 'Nicht über den Rand malen', 'Der Stift färbt nur die Fläche, in der er ansetzt'])}
  <h3>Eigene Bilder</h3><p class="note">Für Puzzles und Memory. Die Bilder bleiben auf diesem Gerät und werden nirgends hochgeladen.</p><div id="own"></div>
  <label class="add">Bilder hinzufügen<input type="file" id="o-file" accept="image/*" multiple></label>
  ${row('Puzzle-Vorlage', seg('ghost', [['pic', 'blasses Bild'], ['lines', 'Umrisse'], ['off', 'leer']]))}
  ${tog(['pzhelp', 'Puzzle-Hilfe', 'Nach drei Fehlversuchen leuchtet der richtige Platz'])}
  <h3>Wimmelbild</h3>${tog(['wihelp', 'Such-Hilfe', 'Nach drei Fehlversuchen oder 30 Sekunden leuchtet das Gesuchte'])}${Wimmelbilder.credits()}
  <h3>Rätselreise</h3>${row('Rätsel', seg('qlevel', [[1, 'leicht'], [2, 'mittel'], [3, 'schwer']]))}<div id="quest-set"></div>
  <h3>Unsere Reise</h3><div id="trip-set"></div>
  <h3>Hilfe und Ton</h3>${row('Passende Karten leuchten', seg('hint', [['now', 'sofort'], ['soon', 'nach 6 s'], ['off', 'nie']]))}
  ${tog(['voice', 'Ansagen vorlesen'])}${tog(['sound', 'Töne'])}
  <label class="line"><span>Name des Kindes<small>Bleibt nur auf diesem Gerät</small></span><input type="text" id="o-name" maxlength="20" autocomplete="off" value="${esc(cfg.name)}"></label>`;
  $('set').hidden = false; $('form').scrollTop = y; screens.puzzle.manage($('own')); screens.cards.manage($('mycards')); screens.trip.manage($('trip-set')); screens.quest.manage($('quest-set'));
}
$('form').onsubmit = e => e.preventDefault();
$('form').oninput = e => { if (e.target.id === 'o-name') { cfg.name = e.target.value.trim(); store.set('cfg', cfg); title(); } };
$('form').onchange = e => {
  const t = e.target; if (t.id === 'o-name') return;
  if (t.id === 'o-file') return screens.puzzle.add([...t.files], $('own')).then(() => t.value = '');
  if (t.dataset.k) cfg[t.dataset.k] = t.checked;
  else if (t.name === 'level') Object.assign(cfg, E.LEVELS[t.value]);
  else cfg[t.name] = isNaN(t.value) ? t.value : +t.value;
  store.set('cfg', cfg); if (t.dataset.k === 'photos') screens.cards.sync(); settings();
};
$('form').onclick = e => { if (e.target.id === 'close') { $('set').hidden = true; if (s) renderHand(); else screens[cur]?.refresh?.(); } };
function title() { const n = cfg.name; $('title').textContent = n ? (/[sßxz]$/i.test(n) ? n + '’' : n + 's') + ' Spiele' : 'Meine Spiele'; }

// ---------- Start ----------
title(); show('home'); addEventListener('resize', () => s ? render() : screens[cur]?.refresh?.());
document.addEventListener('gesturestart', e => e.preventDefault());
window.App = { redraw: () => { cardTile(); if (s) render(); }, $, store, cfg: () => cfg, tone, speak, confetti, hold, show, home, win, screens, tile };
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  if (navigator.serviceWorker.controller) { // neue Fassung geladen: auf der Startseite gleich übernehmen
    let once; navigator.serviceWorker.oncontrollerchange = () => { if (!once && cur === 'home' && $('set').hidden) { once = true; location.reload(); } };
  }
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)
    .then(() => { $('offline').textContent = 'Bereit für offline'; navigator.storage?.persist?.(); }).catch(() => {});
}
}
