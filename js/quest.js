// Rätselreise: einem Tier auf dem Weg helfen, je Station fünf Aufgaben, am Ende ein Sticker.
{
const { $, store, cfg, tone, speak, show, home, win, screens, tile } = App, Q = QuestData, { T, J } = Q;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// st: je Reise, wie oft jede Station geschafft ist; seen: zuletzt gespielte Aufgaben
const sv = { j: 'affe', st: {}, seen: [], ...store.get('quest', {}) };
const keep = () => store.set('quest', sv), won = k => sv.st[k] ||= [0, 0, 0, 0, 0], next = k => won(k).indexOf(0);
if (!J[sv.j]) sv.j = 'affe';
const pic = s => `<svg viewBox="-4 -8 108 112" aria-hidden="true">${s}</svg>`, of = k => T[k][1], cap = t => t[0].toUpperCase() + t.slice(1);
const ORD = ['eins', 'zwei', 'drei', 'vier', 'fünf'];
let g = null, view = 'map', timers = [], at = null;

const el = document.createElement('main'); el.id = 'quest'; el.hidden = true;
el.innerHTML = '<div id="q-map"><div id="q-who"></div><svg id="q-way" viewBox="0 0 1200 720"></svg></div><div id="q-play" hidden><button id="q-ask"></button><div id="q-stage"></div><svg id="q-strip" viewBox="0 0 1000 170" aria-hidden="true"></svg></div><div id="q-album" hidden></div>';
document.querySelector('main:last-of-type').after(el);
$('tiles').append(Object.assign(document.createElement('button'), { className: 'tile', id: 't-quest' }));
tile('t-quest', `<svg viewBox="0 0 200 170" aria-hidden="true"><rect x="6" y="10" width="188" height="150" rx="26" fill="#8fd98a"/><path d="M34 138q60 14 56-26t50-30 22-44" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 17"/><g transform="translate(14 66) scale(.84)">${Art.raw.monkey}</g><circle cx="146" cy="52" r="40" fill="#ffc21a" stroke="#fff" stroke-width="6"/><path d="M132 42q0-14 15-14t15 13q0 9-9 13-6 3-6 9M147 75v.1" fill="none" stroke="#212a6b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`, 'Rätsel', () => screens.quest.open());

// ---------- Zeit und Sprache ----------
function stop() { timers.forEach(clearTimeout); timers = []; }
const later = (f, ms) => { const c = g; timers.push(setTimeout(() => { if (g === c) f(); }, ms)); };
// Erst weiter, wenn zu Ende gesprochen ist (höchstens 7 Sekunden)
function after(ms, f, max = 7000) { later(() => window.speechSynthesis?.speaking && max > 0 && cfg().voice ? after(200, f, max - 200) : f(), ms); }
const quiet = () => window.speechSynthesis?.cancel();
function part(v) { view = v; for (const k of ['map', 'play', 'album']) $('q-' + k).hidden = k !== v; }

// ---------- Landkarte ----------
const STICKER = (k, n) => `<circle cx="50" cy="48" r="55" fill="${n > 1 ? '#ffc21a' : '#fff'}"/>${n > 1 ? '<circle cx="50" cy="48" r="47" fill="#fff6d6"/>' : ''}<g transform="translate(13 10) scale(.74)">${of(k)}</g>${n > 1 ? '<path d="M88 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffe14d" stroke="#c98a00" stroke-width="2.500" stroke-linejoin="round"/>' : ''}`;
const lv = k => { const n = next(k); return n < 0 ? 5 : n; };
function map(walk) {
  stop(); g = null; part('map'); const k = sv.j, j = J[k], n = next(k), pts = [j.from, ...j.at, j.to];
  $('q-who').innerHTML = Object.keys(J).map(x => `<button data-j="${x}" aria-pressed="${x === k}" aria-label="${cap(T[J[x].who][0])}">${Art.face(J[x].face)}<span>${won(x).map(c => `<i class="${c ? 'd' : ''}"></i>`).join('')}</span></button>`).join('') +
    `<button id="q-book" aria-label="Stickeralbum"><svg viewBox="0 0 100 100"><path d="M8 20q22-10 42 4 20-14 42-4v64q-22-10-42 4-20-14-42-4z" fill="#a04fd0"/><path d="M14 16q20-8 36 6v60q-16-12-36-6zM86 16q-20-8-36 6v60q16-12 36-6z" fill="#fff"/><g transform="translate(18 30) scale(.27)">${of('herz')}</g><g transform="translate(56 30) scale(.27)">${Scenes.S.stern[1]}</g><path d="M50 22v60" stroke="#d8d2e8" stroke-width="3"/></svg></button>`;
  // Farbverläufe brauchen eigene Namen, weil die Hintergründe auch im Wimmelbild stehen.
  const bg = Wimmelbilder.B[j.scene]().replace(/id="(w\w)"/g, 'id="q$1"').replace(/url\(#(w\w)\)/g, 'url(#q$1)');
  const way = pts.slice(1).map((p, i) => { const a = pts[i], mx = (a[0] + p[0]) / 2; return `C${mx} ${a[1]} ${mx} ${p[1]} ${p[0]} ${p[1]}`; }).join('');
  $('q-way').innerHTML = `${bg}<path d="M${pts[0]}${way}" class="w1"/><path d="M${pts[0]}${way}" class="w2"/><g transform="translate(${j.to[0] - 85} ${j.to[1] - 120}) scale(1.7)">${of(j.goal)}</g>` +
    j.at.map(([x, y], i) => { const c = won(k)[i], now = i === n;
      return `<g data-i="${i}" role="button" aria-label="Station ${i + 1}" transform="translate(${x} ${y})" class="${c ? 'done' : now ? 'now' : 'lock'}"><circle r="74" fill="transparent"/><g class="in">${now ? '<circle r="60" class="halo"/>' : ''}${c ? `<g transform="translate(-52 -50) scale(1.04)">${STICKER(j.st[i][1], c)}</g>` : `<circle r="50" fill="${now ? '#ffc21a' : '#e3e1f0'}" stroke="#fff" stroke-width="8"/><text y="20" text-anchor="middle" font-size="58" font-weight="900" fill="${now ? '#212a6b' : '#a29fc0'}">${i + 1}</text>`}</g></g>`; }).join('') + `<g id="q-me">${of(j.who)}</g>`;
  const spot = i => i < 0 ? pts[6] : i ? j.at[i - 1] : j.from; // das Tier wartet vor der nächsten Station
  const put = p => $('q-me').style.transform = `translate(${p[0] - 55}px,${p[1] - (p === j.from ? 90 : 150)}px) scale(1.1)`;
  if (walk && at && !calm) { put(at); $('q-me').getBoundingClientRect(); $('q-me').classList.add('go'); }
  at = n < 0 ? [pts[6][0] - 110, pts[6][1] + 100] : spot(n); put(at);
}
$('q-who').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; tone(480);
  if (b.id === 'q-book') return album();
  sv.j = b.dataset.j; keep(); at = null; map(); hello();
};
function hello() { const n = next(sv.j); speak(n === 0 ? J[sv.j].hi : n < 0 ? 'Alles geschafft! Du darfst jede Station noch einmal spielen.' : `Weiter geht es mit Station ${ORD[n]}!`); }
$('q-way').onclick = e => {
  const s = e.target.closest('[data-i]'); if (!s) { if (e.target.closest('#q-me')) { tone(392, 523); hello(); } return; }
  const i = +s.dataset.i;
  if (s.classList.contains('lock')) { tone(240); play(s, 'q-no'); return speak(`Zuerst kommt Station ${ORD[next(sv.j)]}.`); }
  tone(440, 550); start(i);
};
const play = (n, c) => { n.classList.remove('q-no', 'q-hop'); void n.getBoundingClientRect(); n.classList.add(c); };

// ---------- Station ----------
const LIVE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/></svg>';
const CHECK = '<svg viewBox="0 0 100 100"><path d="M22 54l20 20 38-46" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg viewBox="0 0 100 100"><path d="M28 28l44 44M72 28 28 72" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"/></svg>';
function start(i) {
  stop(); const s = J[sv.j].st[i];
  g = { i, s, list: Q.tasks(s[0], cfg().qlevel, sv.seen), n: -1, miss: 0, busy: false, text: s[2] };
  sv.seen = [...sv.seen, ...g.list.flatMap(t => [t.id, ...(t.also || [])])].slice(-80); keep();
  part('play'); strip(); ask(s[2]);
  $('q-stage').className = 'intro'; $('q-stage').innerHTML = `<div class="q-hero">${pic(of(J[sv.j].who))}</div><button id="q-go" aria-label="Los"><svg viewBox="0 0 100 100"><path d="M32 20l48 30-48 30z" fill="#212a6b" stroke="#212a6b" stroke-width="10" stroke-linejoin="round"/></svg></button>`;
  $('q-go').onclick = () => { tone(523, 659); task(); };
}
function ask(t) { g.text = t; $('q-ask').innerHTML = `<i>${LIVE}</i><b></b>`; $('q-ask').lastChild.textContent = t; speak(t); }
$('q-ask').onclick = () => { if (g && !g.busy) { tone(480); speak(g.text); } };
function strip() { // unten wächst, was die Station braucht; was noch fehlt, ist blass
  const [, , , , bg, piece] = g.s;
  $('q-strip').innerHTML = bg + [0, 1, 2, 3, 4].map(i => `<g class="pc ${i < g.n ? '' : 'miss'}">${piece(i)}</g>`).join('') + `<g id="q-walk">${`<g transform="translate(70 42)">${of(J[sv.j].who)}</g>`}</g>`;
}
function task() {
  stop(); g.n++; g.miss = 0; g.busy = false; const t = g.list[g.n], box = $('q-stage'); ask(t.q); box.className = t.type + ' n' + t.items.length;
  const b = k => `<button class="q-c" data-k="${k}" aria-label="${T[k][0]}">${pic(of(k))}</button>`;
  box.innerHTML = t.type === 'truth' ? `<svg class="q-pic" viewBox="0 0 300 200">${t.pic}</svg><div class="q-yn"><button class="q-c yes" data-k="ja" aria-label="Richtig">${CHECK}</button><button class="q-c no" data-k="nein" aria-label="Falsch">${CROSS}</button></div>`
    : t.type === 'silly' ? `<div class="q-set">${t.items.map((k, i) => `<button class="q-c" data-k="${k}" aria-label="Bild ${i + 1}"><svg viewBox="0 0 300 200">${t.pics[k]}</svg></button>`).join('')}</div>`
    : t.type === 'match' ? `<div class="q-hero">${pic(of(t.a))}</div><div class="q-set">${t.items.map(b).join('')}</div>` : `<div class="q-set">${t.items.map(b).join('')}</div>`;
  wait();
}
const away = () => document.hidden || !$('set').hidden;
function wait() { // wer lange überlegt, hört die Frage noch einmal und bekommt dann Hilfe
  stop(); later(() => away() || speak(g.text), 15000); later(() => away() ? wait() : help(), 35000);
}
const btn = k => $('q-stage').querySelector(`.q-c[data-k="${k}"]`);
function help() {
  const t = g.list[g.n], b = btn(t.right); if (b.classList.contains('hint')) return;
  b.classList.add('hint'); tone(523, 659); speak(t.type === 'odd' ? `Die anderen ${t.why}.` : 'Schau mal, da leuchtet es!');
}
$('q-stage').onclick = e => {
  const b = e.target.closest('.q-c'); if (!b || !g || g.busy || g.n < 0) return;
  const t = g.list[g.n], k = b.dataset.k;
  if (k === t.right) return right(t, b);
  tone(240); play(b, 'q-no'); wait(); g.miss++;
  const again = g.miss > 1 ? '' : ' Probier es noch einmal!';
  speak(t.type === 'truth' ? `Schau genau hin. ${t.q}` : t.type === 'silly' ? 'Das ist richtig so. Wo ist der Quatsch?' : t.type === 'odd' ? `${cap(T[k][0])} gehört dazu.${again}` : `${cap(T[k][0])}? Das passt nicht.${again}`);
  if (g.miss >= 2) after(900, help, 4000);
};
function right(t, b) {
  g.busy = true; stop(); tone(587, 784); b.classList.remove('hint'); play(b, 'q-hop'); $('q-stage').classList.add('ok'); b.classList.add('win-c');
  if (t.type !== 'truth') b.insertAdjacentHTML('beforeend', `<i class="q-ok">${CHECK}</i>`);
  speak(t.yes); $('q-ask').lastChild.textContent = t.yes;
  later(() => { const p = $('q-strip').querySelectorAll('.pc')[g.n]; p.classList.remove('miss'); p.classList.add('new'); tone(660, 880); }, 500);
  after(2000, () => g.n < 4 ? task() : done());
}
function done() {
  const [, k, , fin, , , to = [870, 0]] = g.s, j = J[sv.j], c = ++won(sv.j)[g.i], goal = c === 1 && next(sv.j) < 0; keep();
  $('q-stage').className = 'intro'; $('q-stage').innerHTML = `<div class="q-hero q-hop">${pic(of(j.who))}</div>`;
  ask(fin); tone(523, 659, 784); $('q-walk').style.transform = `translate(${to[0] - 70}px,${to[1]}px)`; $('q-walk').classList.add('go');
  after(2600, () => {
    const t = c === 1 ? 'Ein neuer Sticker!' : c === 2 ? 'Ein Gold-Sticker!' : 'Geschafft!';
    speak(t + (goal ? ' ' + j.bye : ' Super gemacht!'));
    win(`<svg viewBox="-12 -14 124 124"><circle cx="50" cy="48" r="61" fill="#b9d3f7"/>${STICKER(k, c)}</svg>`, goal ? j.bye : t, true, () => { quiet(); map(true); }, 'Weiter');
  });
}

// ---------- Stickeralbum ----------
function album() {
  stop(); g = null; part('album'); const n = Object.keys(J).reduce((a, k) => a + won(k).filter(Boolean).length, 0);
  $('q-album').innerHTML = Object.entries(J).map(([k, j]) => `<div class="q-row">${Art.face(j.face)}${j.st.map((s, i) => { const c = won(k)[i];
    return c ? `<button data-k="${s[1]}" aria-label="${T[s[1]][0]}"><svg viewBox="-10 -12 120 120">${STICKER(s[1], c)}</svg></button>` : '<span aria-hidden="true">?</span>'; }).join('')}</div>`).join('');
  speak(n ? `Dein Stickeralbum! Du hast ${n === 1 ? 'einen' : n} Sticker.` : 'Dein Stickeralbum! Hier kommen deine Sticker hinein.');
}
$('q-album').onclick = e => { const b = e.target.closest('button'); if (!b) return; tone(523, 659); play(b, 'q-hop'); speak(`${cap(T[b.dataset.k][0])}!`); };

function manage(box) {
  box.innerHTML = '<p class="note">Gilt ab der nächsten Station. Nach zwei Fehlversuchen leuchtet die Lösung.</p><button type="button" id="q-reset">Sticker löschen und von vorn beginnen</button>';
  let sure = false;
  $('q-reset').onclick = () => {
    if (!sure) { sure = true; return $('q-reset').textContent = 'Wirklich alle Sticker löschen?'; }
    sv.st = {}; sv.seen = []; at = null; keep(); $('q-reset').textContent = 'Gelöscht'; $('q-reset').disabled = true;
    if (!el.hidden) map();
  };
}
screens.quest = { open() { show('quest'); at = null; map(); hello(); }, back() { quiet(); if (view === 'map') { stop(); g = null; home(); } else map(); }, manage, state: () => g };
}
