// „Unsere Reise“: Das Flugzeug fliegt nach der Uhr über die Karte, unterwegs gehen Päckchen auf.
{
const { $, store, tone, speak, confetti, show, home, screens, tile } = App, T = TripCore;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelector('main:last-of-type').insertAdjacentHTML('afterend', `<main id="trip" hidden><svg id="tmap" aria-label="Landkarte"></svg>
<div id="tsay" role="status"></div><div id="tleft"></div><button id="tbox" aria-label="Öffnen"></button><div id="moons" hidden></div><div id="gift" hidden></div></main>`);
$('tiles').insertAdjacentHTML('beforeend', '<button class="tile" id="t-trip"></button>');

// ---------- Reisedaten, nur auf diesem Gerät ----------
const trip = { flights: [], every: 60, open: [], start: '', doors: [], ...store.get('reise', {}) };
const keep = () => store.set('reise', trip);
let practice = null, hop = null, view = null, timer, gift = null, wasDone = false, last = '', boxKey = '';
function plan() {
  const real = T.legs(trip.flights), legs = real.length ? real : [{ a: 'FRA', b: 'HAN', dep: 9e15, arr: 9e15 + 432e5 }]; // ohne Angaben nur ein Beispielweg
  return { legs, real: !!real.length, n: T.gifts(legs, trip.every) };
}
function now(p) {
  if (practice) { const d = Math.min(1, (Date.now() - practice.start) / 12e4); return { phase: d < 1 ? 'fly' : 'done', ...T.at(p.legs, d), done: d }; }
  return T.status(p.legs, Date.now());
}
// Der Kalender braucht nur den Abflug, die Ankunft darf noch fehlen.
let calTry = null;
const today = () => T.toLocal(Date.now(), T.AIRPORTS[trip.flights[0]?.a]?.tz || 'Europe/Berlin').slice(0, 10);
function cal() {
  if (calTry) return calTry;
  const dep = (trip.flights[0]?.dep || '').slice(0, 10), t = today(); if (!dep || T.status(T.legs(trip.flights), Date.now()).phase !== 'before' && T.legs(trip.flights).length) return null;
  const c = T.calendar(trip.start || t, dep, t); if (c && !trip.start) { trip.start = t; keep(); } return c;
}
const doneDoors = () => calTry ? calTry.done : trip.doors;
const waiting = c => c ? c.doors.filter(d => d.free && !doneDoors().includes(d.day)) : [];
const opened = () => practice ? practice.open : trip.open;

// ---------- Zeichnungen ----------
const svg = (inner, vb = '-50 -50 100 100') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const PLANE = '<path d="M8-8-14-46h-12L-12-8zM8 8-14 46h-12L-12 8z" fill="#ffc21a" stroke="#212a6b" stroke-width="3" stroke-linejoin="round"/><path d="M-34-4-46-20h-9l6 20-6 20h9l12-16z" fill="#e5383b" stroke="#212a6b" stroke-width="3" stroke-linejoin="round"/><path d="M-50 0q4-10 20-11h54Q48-10 52 0 48 10 24 11h-54q-16-1-20-11z" fill="#fff" stroke="#212a6b" stroke-width="3"/><path d="M34-8q10 2 13 8-3 6-13 8-4-8 0-16z" fill="#6fc3ff"/><g fill="#6fc3ff"><circle cx="18" r="3.5"/><circle cx="6" r="3.5"/><circle cx="-6" r="3.5"/><circle cx="-18" r="3.5"/></g>';
const box = (a, b) => `<path d="M-34-12h68v48q0 6-6 6h-56q-6 0-6-6z" fill="${a}"/><path d="M-40-26h80v18h-80z" fill="${a}"/><path d="M-40-8h80v4h-80z" fill="#0002"/><path d="M-8-26H8v68H-8z" fill="${b}"/><path d="M0-26q-30 0-24-16 10-12 24 16 14-28 24-16 6 16-24 16z" fill="none" stroke="${b}" stroke-width="7" stroke-linejoin="round"/>`;
const PAPER = [['#e5383b', '#ffe27a'], ['#2079e0', '#fff'], ['#8a4fd3', '#ffc21a'], ['#2fa84f', '#fff'], ['#ff7eb6', '#fff']];
const HOUSE = '<path d="M-30 2h60v38h-60z" fill="#fff3dc"/><path d="M-42 6 0-36 42 6z" fill="#e5383b"/><path d="M-9 14H9v26H-9z" fill="#8a5433"/><path d="M13 10h12v12H13zM-25 10h12v12h-12z" fill="#6fc3ff"/>';
const PALM = '<ellipse cy="38" rx="44" ry="10" fill="#ffe3a0"/><path d="M-6 38Q4 10-4-14h9q8 26 2 52z" fill="#a8703c"/>' + [-160, -120, -60, -20, 20, 160].map(r => `<path d="M0 0q18-16 42 2-22-4-42-2z" transform="translate(0 -14) rotate(${r})" fill="#1f8a4a"/>`).join('') + '<circle cx="-4" cy="-9" r="5" fill="#6b4226"/><circle cx="6" cy="-8" r="5" fill="#6b4226"/>';
const num = (n, size, fill = '#212a6b', y = 0) => `<text y="${y}" dy=".36em" font-size="${size}" font-weight="900" text-anchor="middle" fill="${fill}" font-family="ui-rounded,'SF Pro Rounded',Nunito,system-ui,sans-serif">${n}</text>`;
const moon = n => `<circle r="46" fill="#ffe27a"/><path d="M14-44A46 46 0 1 1-44 14 50 50 0 0 0 14-44z" fill="#f5cd52" opacity=".55"/><circle cx="-26" cy="-22" r="6" fill="#f5cd52"/><circle cx="26" cy="27" r="7" fill="#eebf3f"/>` + (n ? num(n, 46) : `<g transform="rotate(-25) scale(.72)">${PLANE}</g>`);
const CHECK = svg('<path d="M-26 2-8 20 28-20" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>');
const NAMES = { lion: 'ein Löwe', panda: 'ein Panda', frog: 'ein Frosch', elephant: 'ein Elefant', penguin: 'ein Pinguin', monkey: 'ein Affe', turtle: 'eine Schildkröte', rabbit: 'ein Hase', cat: 'eine Katze', pig: 'ein Schwein', bear: 'ein Bär', fox: 'ein Fuchs' };
const art = n => `<g transform="translate(-50 -50)">${Art.raw[n]}</g>`;
const PYR = '<path d="M-44 32-10-26 26 32z" fill="#e8b04e"/><path d="M-10-26 26 32H4z" fill="#c98f35"/><path d="M4 32 26-4l22 36z" fill="#f2c268"/><path d="M26-4l22 36H34z" fill="#c98f35"/>';
const PEAK = '<path d="M-50 34-16-28 10 14 22-8l28 42z" fill="#8e97b8"/><path d="M-16-28-28-6l9 5 6-6 8 7 4-7z" fill="#fff"/><path d="M22-8 14 6l8 2 8-1z" fill="#fff"/>';
const BOAT = '<path d="M-38 12h76L26 34h-52z" fill="#a8632f"/><path d="M-3-40h6v52h-6z" fill="#55301a"/><path d="M6-38q34 20 28 46H6z" fill="#e5383b"/><path d="M-6-30q-26 16-24 38h24z" fill="#ff8a5c"/>';
const WHALE = '<path d="M-44 6Q-40-26-4-26 30-26 34 4l8-16 8 6-4 22Q34 30 0 30-40 30-44 6z" fill="#3c7fd0"/><path d="M-43 12Q-20 22 16 22L0 30Q-38 30-43 12z" fill="#dff0ff"/><circle cx="-26" cy="2" r="4" fill="#212a6b"/><path d="M-12-30q-2-12-12-12M-12-30q2-12 12-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>';
// Zum Antippen auf der Karte: [Länge, Breite, Bild, Ansage]
const DECO = [[38, 57, art('bear'), 'Ein Bär!'], [104, 33, art('panda'), 'Ein Panda!'], [78, 17, art('elephant'), 'Ein Elefant!'], [22, 2, art('lion'), 'Ein Löwe!'], [30, 25, PYR, 'Die Pyramiden!'], [86, 33, PEAK, 'Hohe Berge!'],
  [88, 8, WHALE, 'Ein Wal!'], [117, 13, BOAT, 'Ein Schiff!'], [62, 12, BOAT, 'Ein Schiff!'], [84, 62, art('fox'), 'Ein Fuchs!'], [114, 1, art('monkey'), 'Ein Affe!'], [75, -14, art('turtle'), 'Eine Schildkröte!'], [116, 48, art('rabbit'), 'Ein Hase!'], [-22, 44, WHALE, 'Ein Wal!'], [134, -25, art('frog'), 'Ein Frosch!'], [60, 50, art('cat'), 'Eine Katze!']];

// ---------- Karte ----------
const proj = (x, y) => [x * 10, -Math.log(Math.tan(Math.PI / 4 + y * Math.PI / 360)) * 1800 / Math.PI];
const place = id => proj(T.AIRPORTS[id].x, T.AIRPORTS[id].y);
function draw() {
  const p = plan(), m = $('tmap'), W = innerWidth, H = innerHeight, land = W > H;
  const way = p.legs.map(l => { const a = place(l.a), b = place(l.b), dx = b[0] - a[0], dy = b[1] - a[1], s = dx < 0 ? -1 : 1; // sanfter Bogen nach oben
    return `M${a}Q${(a[0] + b[0]) / 2 + dy * .14 * s} ${(a[1] + b[1]) / 2 - dx * .14 * s} ${b}`; });
  m.innerHTML = way.map(d => `<path d="${d}"/>`).join('');
  const paths = [...m.children], pts = paths.flatMap(e => { const L = e.getTotalLength(); return Array.from({ length: 21 }, (_, i) => e.getPointAtLength(L * i / 20)); });
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // Platz für Anzeigen: oben und unten in Bildschirmpunkten
  const pad = { x: land ? 124 : 100, t: 110, b: 170 }, k = Math.max((x1 - x0) / (W - 2 * pad.x), (y1 - y0) / (H - pad.t - pad.b), 420 / W);
  const vx = (x0 + x1) / 2 - W * k / 2, vy = (y0 + y1) / 2 - (H + pad.t - pad.b) * k / 2;
  m.setAttribute('viewBox', `${vx} ${vy} ${W * k} ${H * k}`);
  const ends = [...new Set(p.legs.flatMap(l => [l.a, l.b]))], gs = Array.from({ length: p.n }, (_, i) => { const a = T.at(p.legs, (i + 1) / (p.n + 1)), e = paths[a.i]; return e.getPointAtLength(e.getTotalLength() * a.t); });
  const unit = Math.min(1, Math.min(W, H) / 760) * k, spot = (q, s, inner, more = '') => `<g transform="translate(${q[0]} ${q[1]}) scale(${s * unit})" ${more}>${inner}</g>`;
  const first = place(p.legs[0].a), goal = place(p.legs.at(-1).b), near = (q, r) => [...gs.map(g => [g.x, g.y]), ...pts.map(g => [g.x, g.y]), goal, [goal[0] + 66 * unit, goal[1]], [first[0] - 66 * unit, first[1] - 50 * unit]].some(g => Math.hypot(g[0] - q[0], g[1] - q[1]) < r * unit);
  const inside = q => { const x = (q[0] - vx) / k, y = (q[1] - vy) / k; return x > 40 && x < W - 40 && y > 120 && y < H - 40 && !(x > W - 210 && y > H - 210) && !(x < 300 && y > H - 110); }; // nichts unter den Anzeigen
  const lands = ends.map(e => T.AIRPORTS[e].c).filter((c, i, a) => TripMap.countries[c] && a.indexOf(c) === i);
  m.innerHTML = `<path class="land" d="${TripMap.land}"/>${lands.map(c => `<path class="ctry ${c === T.AIRPORTS[p.legs.at(-1).b].c ? 'goal' : ''}" d="${TripMap.countries[c]}"/>`).join('')}
    ${DECO.map(([x, y, pic, t], i) => [proj(x, y), pic, t, i]).filter(d => !near(d[0], 78) && inside(d[0])).map(d => spot(d[0], .82, `<g class="in"><circle r="52" fill="transparent"/>${d[1]}</g>`, `data-deco="${d[3]}" class="deco"`)).join('')}
    ${way.map(d => `<path class="way" d="${d}" stroke-width="${8 * unit}" stroke-dasharray="${2 * unit} ${17 * unit}"/><path class="gone" d="${d}" stroke-width="${11 * unit}"/>`).join('')}
    ${p.legs.slice(1).map(l => spot(place(l.a), .2, '<circle r="50" fill="#fff" stroke="#212a6b" stroke-width="16"/>')).join('')}
    ${spot([first[0] - 66 * unit, first[1] - 50 * unit], .95, HOUSE)}${spot([goal[0] + 66 * unit, goal[1] - 4 * unit], 1.05, PALM)}
    <g id="tgifts">${gs.map((g, i) => spot([g.x, g.y], 1, '', `data-gift="${i}"`)).join('')}</g><g id="tplane"><g class="bob"><circle r="62" fill="transparent"/>${PLANE}</g></g>`;
  view = { p, unit, paths: [...m.querySelectorAll('.way')], gone: [...m.querySelectorAll('.gone')] }; view.len = view.paths.map(e => e.getTotalLength());
  view.gone.forEach((e, i) => e.style.strokeDasharray = `0 ${view.len[i] + 9}`);
  last = boxKey = ''; update();
}
const STICK = Object.values(Scenes.S).map(s => s[1]);
const sticker = i => `<circle r="50" fill="#fff"/><g transform="translate(-36 -36) scale(.72)">${STICK[i * 5 % STICK.length]}</g>`;
function update() {
  if (!view) return;
  const { p, unit, paths, gone, len } = view, s = now(p); let { i, t } = s;
  if (hop) { const d = (Date.now() - hop) / 9e3; if (d >= 1) { hop = null; tone(523, 659, 784); } else ({ i, t } = T.at(p.legs, d)); }
  const L = len[i], d = L * t, a = paths[i].getPointAtLength(d), u = paths[i].getPointAtLength(Math.max(0, d - 2)), v = paths[i].getPointAtLength(Math.min(L, d + 2));
  $('tplane').setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(v.y - u.y, v.x - u.x) * 180 / Math.PI}) scale(${1.12 * unit})`);
  gone.forEach((e, j) => e.style.strokeDasharray = `${j < i ? len[j] : j === i ? d : 0} ${len[j] + 9}`);
  const due = T.due(p.n, s.done), op = opened(), wait = Array.from({ length: due }, (_, j) => j).filter(j => !op.includes(j));
  // Text nur ändern, wenn sich etwas ändert
  const min = Math.max(1, Math.round((p.legs.at(-1).arr - Date.now()) / 6e4)), dur = x => x < 60 ? `${x} Min.` : `${x / 60 | 0} Std.${x % 60 ? ` ${x % 60} Min.` : ''}`;
  const c = s.phase === 'before' ? cal() : null, doors = waiting(c);
  const left = practice ? 'Probeflug' : s.phase === 'stop' ? `Weiterflug in ${dur(Math.max(1, Math.round((p.legs[s.i].dep - Date.now()) / 6e4)))}` : s.phase === 'fly' ? `noch ${dur(min)}` : '';
  const say = sentence(p, s, due), key = [say, left, wait, due, op.length, c?.left, doors.length].join('|');
  if (key !== last) {
    last = key; $('tleft').textContent = left;
    $('tsay').innerHTML = `<b>${say}</b>`;
    [...$('tgifts').children].forEach((g, j) => {
      const st = op.includes(j) ? 'open' : j < due ? 'ready' : 'shut'; if (g.dataset.st === st) return; g.dataset.st = st;
      g.innerHTML = `<circle r="42" fill="transparent"/><g class="in">${st === 'open' ? `<g transform="scale(.5)">${sticker(j)}</g>` : `<g transform="scale(${st === 'ready' ? .8 : .42})">${box(...PAPER[j % 5])}</g>`}</g>`;
    });
    $('tbox').className = wait.length ? 'ready' : ''; $('tbox').hidden = s.phase === 'before' || (due === p.n && !wait.length);
    $('tbox').innerHTML = svg(`<circle class="ring" r="46"/><circle class="ring on" r="46" pathLength="100" transform="rotate(-90)"/><g transform="translate(0 2) scale(.66)">${box(...PAPER[(wait[0] ?? due) % 5])}</g>`) + (wait.length > 1 ? `<b>${wait.length}</b>` : '');
  }
  if (c && key !== boxKey) { boxKey = key; $('tbox').hidden = false; $('tbox').className = doors.length ? 'ready moon' : 'moon'; $('tbox').innerHTML = svg(moon(c.left)) + (doors.length ? `<b>${doors.length}</b>` : ''); } else if (!c) boxKey = '';
  const ring = $('tbox').querySelector('.on'); if (ring) ring.style.strokeDasharray = `${wait.length ? 100 : (s.done * (p.n + 1) - due) * 100} 200`;
  if (s.phase === 'done' && !wasDone && !gift) { wasDone = true; confetti(); tone(523, 659, 784, 1047); speak('Wir sind da!'); }
}
function sentence(p, s, due) {
  if (s.phase === 'done') return 'Wir sind da!';
  if (s.phase === 'stop') return 'Umsteigen! Gleich geht es weiter.';
  if (s.phase === 'fly') { const n = p.n - due; return n > 1 ? `Noch ${n} Päckchen bis zur Landung` : n ? 'Noch ein Päckchen bis zur Landung' : 'Gleich sind wir da!'; }
  const c = cal(); if (!c) return 'Bald geht es los!';
  const n = c.left; return n > 1 ? `Noch ${n} Mal schlafen` : n === 1 ? 'Noch einmal schlafen' : 'Heute geht es los!';
}
const tellNow = () => speak(sentence(view.p, now(view.p), T.due(view.p.n, now(view.p).done)));
function bounce(el) { if (!calm) el?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-8deg)' }, { transform: 'scale(1)' }], 450); }
$('tmap').onclick = e => {
  const g = e.target.closest('[data-gift]'), d = e.target.closest('[data-deco]'), s = now(view.p);
  if (e.target.closest('#tplane')) { // vor der Reise darf das Flugzeug schon üben
    tone(392, 523, 659); if (s.phase === 'before') { if (!hop) { hop = Date.now(); loop(); } } else bounce($('tplane').firstChild); return tellNow();
  }
  if (g) {
    const i = +g.dataset.gift; if (g.dataset.st !== 'shut') return openGift(g.dataset.st === 'ready' ? nextGift() : i);
    bounce(g.querySelector('.in')); tone(220); return speak('Da ist das Flugzeug noch nicht.');
  }
  if (d) { bounce(d.firstElementChild); tone(440, 587); speak(DECO[d.dataset.deco][3]); }
};
const nextGift = () => { const n = T.due(view.p.n, now(view.p).done); for (let i = 0; i < n; i++) if (!opened().includes(i)) return i; };
$('tbox').onclick = () => {
  if (now(view.p).phase === 'before' && cal()) return openMoons(); const i = nextGift(); if (i !== undefined) return openGift(i); tone(220); speak('Das nächste Päckchen kommt bald.'); };
$('tsay').onclick = () => { tellNow(); if (now(view.p).phase === 'before' && cal()) openMoons(); };
// Beim Üben flüssig zeichnen, auf der echten Reise reicht einmal pro Sekunde
function loop() { clearTimeout(timer); if ($('trip').hidden) return; update(); timer = setTimeout(loop, practice || hop ? 33 : 1000); }

// ---------- Überraschungen ----------
const pick = (o, i) => Object.keys(o)[i % Object.keys(o).length];
const stage = (bg, inner) => { gift.el.style.background = bg; gift.el.innerHTML = svg(inner, '0 0 800 600'); return gift.el.firstChild; };
const put = (x, y, s, inner, more = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${more}>${inner}</g>`;
const later = (fn, ms) => { const g = gift; setTimeout(() => g === gift && g && fn(), ms); };
const taps = (root, fn) => root.onpointerdown = e => { const g = e.target.closest('[data-i]'); if (g) fn(g, +g.dataset.i); };
const COL = ['#e5383b', '#ffc21a', '#2fa84f', '#2079e0', '#ff7eb6', '#8a4fd3', '#ff8a1f', '#19b5b0'];
const COUNT = ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];
const GAMES = [
  function balloons(v) {
    const who = pick(NAMES, v * 5), pos = [[150, 170], [290, 120], [430, 150], [580, 110], [670, 260], [210, 320], [370, 300], [530, 310]]; let n = 0;
    const s = stage('linear-gradient(#63b8ff,#d9f1ff)', put(400, 400, 3.4, `<g class="in">${art(who)}</g>`) + pos.map(([x, y], i) => put(x, y, 1.25, `<g class="float" style="animation-delay:-${i * .7}s"><path d="M0 62q-12 30 4 60 10 20-2 44" stroke="#fff" stroke-width="3" fill="none"/><path d="M-9 70 0 54 9 70z" fill="${COL[i]}"/><ellipse rx="46" ry="58" fill="${COL[i]}"/><ellipse cx="-16" cy="-22" rx="9" ry="15" fill="#fff" opacity=".5" transform="rotate(20 -16 -22)"/></g>`, `data-i="${i}"`)).join(''));
    speak('Lass die Ballons platzen!');
    taps(s, (g, i) => { g.remove(); tone(300 + 60 * n, 180); if (++n === pos.length) { bounce(s.querySelector('.in')); finish(`Da ist ${NAMES[who]}!`); } });
  },
  function egg(v) {
    const who = ['turtle', 'penguin', 'frog', 'rabbit'][v % 4], cr = ['M-70-20l30 24 26-30 30 34', 'M16 8l26-26 28 20', 'M-40 4l-10 50 26 24', 'M30-18l16-44-24-30', 'M-14-26l-20-46 20-34']; let n = 0;
    const half = 'M-120 0Q-112-150 0-172 112-150 120 0l-30 -30l-30 30l-30 -30l-30 30l-30 -30l-30 30l-30 -30l-30 30z', low = 'M-120 0l30 -30l30 30l30 -30l30 30l30 -30l30 30l30 -30l30 30Q118 132 0 134-118 132-120 0z';
    const s = stage('linear-gradient(#ffe9a8,#9bdc8c)', '<ellipse cx="400" cy="500" rx="270" ry="50" fill="#a8703c"/><path d="M150 490q250 90 500 0M170 510q230 70 460 0M180 470q220 90 440 0" stroke="#7a4a22" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      put(400, 350, 1.2, `<g id="chick" opacity="0">${put(0, -10, 2.2, art(who))}</g><g class="in"><path id="up" d="${half}" fill="#fff6e0"/><path id="down" d="${low}" fill="#fff6e0"/><g fill="#ffb26b"><circle cx="-50" cy="-70" r="14"/><circle cx="60" cy="50" r="18"/><circle cx="40" cy="-100" r="10"/><circle cx="-60" cy="70" r="12"/></g><g id="crack" stroke="#8a5433" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"></g></g>`, 'data-i="0"'));
    speak('Klopf, klopf! Wer ist im Ei?');
    taps(s, () => {
      if (n >= 5) return; $('crack').insertAdjacentHTML('beforeend', `<path d="${cr[n]}"/>`); n++; tone(260 + 50 * n); const shell = s.querySelector('.in'); bounce(shell);
      if (n === 5) later(() => { $('crack').remove(); shell.querySelector('g').remove(); $('chick').style.opacity = 1; $('up').style.transform = 'translate(70px,-150px) rotate(38deg)'; $('down').style.transform = 'translate(0,70px)'; finish(`Hallo! Ich bin ${NAMES[who]}.`); }, 500);
    });
  },
  function rub(v) {
    const key = ['dschungel', 'meer', 'vietnam', 'weltraum', 'bauernhof', 'strasse'].filter(k => Scenes.P[k])[v % 6] || Object.keys(Scenes.P)[0], hit = new Set(); let full = false;
    gift.el.style.background = 'linear-gradient(#7a6bc4,#ffb199)';
    gift.el.innerHTML = `<div id="rub"><img alt="" src="${Scenes.url(Scenes.wrap(Scenes.P[key].s(), 1200, 900))}"><canvas width="800" height="600"></canvas></div>`;
    const c = gift.el.querySelector('canvas'), x = c.getContext('2d'); let p = null;
    x.fillStyle = '#dfe6f5'; x.fillRect(0, 0, 800, 600); x.fillStyle = '#fff';
    for (let i = 0; i < 46; i++) { x.beginPath(); x.arc((i * 173) % 840 - 10, (i * 97) % 640 - 10, 46 + i * 7 % 30, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = 120;
    speak('Wisch die Wolken weg!');
    const move = e => {
      if (!p || full) return; const r = c.getBoundingClientRect(), q = [(e.clientX - r.left) * 800 / r.width, (e.clientY - r.top) * 600 / r.height];
      x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke();
      const st = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 40) || 1; // welche Felder sind schon frei?
      for (let i = 0; i <= st; i++) { const a = p[0] + (q[0] - p[0]) * i / st, b = p[1] + (q[1] - p[1]) * i / st; for (const [u, w] of [[0, 0], [45, 0], [-45, 0], [0, 45], [0, -45]]) { const X = Math.floor((a + u) / 80), Y = Math.floor((b + w) / 75); if (X >= 0 && X < 10 && Y >= 0 && Y < 8) hit.add(Y * 10 + X); } }
      p = q; if (hit.size > 60) { full = true; c.style.opacity = 0; finish(Scenes.P[key].t + '!'); }
    };
    c.onpointerdown = e => { const r = c.getBoundingClientRect(); p = [(e.clientX - r.left) * 800 / r.width - .1, (e.clientY - r.top) * 600 / r.height]; try { c.setPointerCapture(e.pointerId); } catch {} move(e); };
    c.onpointermove = move; c.onpointerup = c.onpointercancel = () => p = null;
  },
  function move(v) {
    const [who, t] = [['cat', 'Streck dich wie eine Katze!'], ['elephant', 'Mach einen langen Rüssel!'], ['lion', 'Gähn ganz groß wie ein Löwe!'], ['bear', 'Reib dir den Bauch wie ein Bär!'], ['rabbit', 'Wackel mit der Nase wie ein Hase!'], ['turtle', 'Mach dich klein wie eine Schildkröte!']][v % 6];
    stage('linear-gradient(#ffc9de,#fff0c2)', put(400, 300, 4, `<g class="wiggle">${art(who)}</g>`)); gift.el.insertAdjacentHTML('beforeend', `<p>${t}</p>`);
    gift.el.firstChild.onpointerdown = () => { bounce(gift.el.querySelector('.wiggle')); speak(t); }; speak(t); later(() => finish('', 0), 5000);
  },
  function fish() {
    let n = 0; const ys = [90, 180, 270, 360, 440, 520];
    const s = stage('linear-gradient(#5fd3ee,#14549a)', '<path d="M-800 560q200-40 400 0t400 0 400 0 400-10 400 0v900h-2000z" fill="#ffe0a0"/><g stroke="#2f9d55" stroke-width="14" fill="none" stroke-linecap="round"><path d="M70 580q-30-60 0-110t0-90M730 580q30-50 0-100t4-70"/></g>' +
      ys.map((y, i) => `<g class="swim" style="animation-duration:${9 + i * 7 % 5}s;animation-delay:-${i * 2.3}s;animation-direction:${i % 2 ? 'alternate-reverse' : 'alternate'}">${put(400, y, i % 2 ? -1 : 1, `<g class="in"><ellipse rx="110" ry="62" fill="transparent"/><path d="M-38 0-80-30v60z" fill="${COL[(i + 1) % 8]}"/><ellipse rx="56" ry="36" fill="${COL[i]}"/><path d="M-8-34q16 34 0 68" stroke="#fff" stroke-width="7" fill="none" opacity=".7"/><circle cx="30" cy="-8" r="9" fill="#fff"/><circle cx="32" cy="-8" r="5" fill="#212a6b"/></g>`, `data-i="${i}"`)}</g>`).join(''));
    speak('Tipp alle Fische an!');
    taps(s, g => {
      if (g.dataset.got) return; g.dataset.got = 1; tone(400 + n * 70, 600 + n * 70); speak(COUNT[n]); const el = g.firstElementChild;
      if (calm) el.style.opacity = .25; else el.animate([{ transform: 'none' }, { transform: 'scale(1.5) rotate(-20deg)', offset: .4 }, { transform: 'scale(0) rotate(200deg)' }], { duration: 700, fill: 'forwards' });
      g.insertAdjacentHTML('beforeend', `<g class="bub" fill="none" stroke="#fff" stroke-width="5"><circle r="20"/><circle cx="26" cy="-26" r="10"/><circle cx="-20" cy="-34" r="7"/></g>`); if (++n === ys.length) later(() => finish('Alle Fische gefunden!'), 800);
    });
  },
  function lanterns() {
    const pos = [[110, 150], [230, 230], [350, 160], [470, 240], [590, 160], [700, 250], [290, 390], [530, 400]], notes = [392, 440, 523, 587, 659, 784, 880, 1047]; let n = 0;
    const s = stage('linear-gradient(#171a52,#5b2f8c)', '<path d="M-400 40q200 90 400 30t400 10 400 30 400-20" stroke="#8f84c9" stroke-width="5" fill="none"/><path d="M-800 520q200-50 400 0t400 0 400-10 400-10 400 0v900h-2000z" fill="#2a1c52"/>' + pos.map(([x, y], i) => put(x, y, 1.15, `<circle class="halo" r="80" fill="${COL[i]}"/><path d="M0-76v28M0 48v34" stroke="#ffc21a" stroke-width="5"/><ellipse class="lamp" rx="50" ry="44" fill="${COL[i]}"/><path d="M-22-38q-20 38 0 76M22-38q20 38 0 76M0-44v88" stroke="#0003" stroke-width="4" fill="none"/><path d="M-20-50h40v10h-40zM-20 40h40v10h-40z" fill="#ffc21a"/>`, `data-i="${i}" class="lan"`)).join(''));
    speak('Mach die Laternen an!');
    taps(s, (g, i) => { if (g.classList.contains('lit')) return tone(notes[i]); g.classList.add('lit'); tone(notes[n]); if (++n === pos.length) later(() => finish('Wie schön das leuchtet!'), 500); });
  },
  function soup() {
    const food = [['Nudeln', '<path d="M-40-12q20-24 40 0t40 0M-40 4q20-24 40 0t40 0M-40 20q20-24 40 0t40 0" stroke="#ffe08a" stroke-width="10" fill="none" stroke-linecap="round"/>'], ['Möhre', '<path d="M-16-22h32L0 48z" fill="#ff8a1f"/><path d="M0-22-18-46M0-22v-30M0-22l18-24" stroke="#2fa84f" stroke-width="9" stroke-linecap="round"/>'], ['Ei', '<ellipse rx="34" ry="42" fill="#fff"/><circle cy="6" r="18" fill="#ffb51f"/>'], ['Limette', '<circle r="36" fill="#4caf3d"/><circle r="28" fill="#d8f5a0"/><path d="M0-26v52M-23-13l46 26M-23 13l46-26" stroke="#4caf3d" stroke-width="5"/>'], ['Pilz', '<path d="M-12 0h24l4 36h-32z" fill="#fff3dc"/><path d="M-42 6Q-40-38 0-38T42 6z" fill="#c0703a"/><circle cx="-16" cy="-12" r="6" fill="#fff3dc"/><circle cx="12" cy="-18" r="7" fill="#fff3dc"/>'], ['Kräuter', '<path d="M0 44V-20" stroke="#1f7f45" stroke-width="7"/><g fill="#2fa84f"><ellipse cx="-18" cy="-4" rx="20" ry="11" transform="rotate(30 -18 -4)"/><ellipse cx="18" cy="-14" rx="20" ry="11" transform="rotate(-30 18 -14)"/><ellipse cy="-34" rx="12" ry="20"/></g>']]; let n = 0;
    const s = stage('linear-gradient(#ffe2b8,#ffb199)', '<path d="M-800 500h2400v900H-800z" fill="#a8632f"/><ellipse cx="400" cy="400" rx="230" ry="58" fill="#e8f0ff"/><ellipse cx="400" cy="400" rx="204" ry="44" fill="#d98a3d"/><g id="inpot"></g><path d="M170 400q0 160 130 176h200q130-16 130-176-20 58-230 58t-230-58z" fill="#2079e0"/><path d="M196 470q204 50 408 0" stroke="#fff" stroke-width="9" fill="none" stroke-dasharray="4 22" stroke-linecap="round"/>' +
      food.map(([, f], i) => put(90 + i * 124, i % 2 ? 190 : 120, 1.25, `<g class="in"><circle r="58" fill="#ffffffa0"/>${f}</g>`, `data-i="${i}"`)).join(''));
    speak('Wir kochen Nudelsuppe! Was kommt hinein?');
    taps(s, (g, i) => { g.remove(); tone(330 + 50 * n, 250); speak(food[i][0]); $('inpot').insertAdjacentHTML('beforeend', put(260 + n * 56, 392 + n % 2 * 16, .62, food[i][1])); if (++n === food.length) later(() => finish('Mmh, lecker!'), 900); });
  }
];
function openGift(i) {
  if (i === undefined || gift) return; clearTimeout(timer); hop = null;
  const el = $('gift'); gift = { i, el }; el.hidden = false; el.className = ''; el.style.background = ''; speak('Ein Päckchen!'); tone(440, 550);
  el.innerHTML = `<button id="unwrap" aria-label="Auspacken">${svg(box(...PAPER[i % 5]))}</button>`;
  $('unwrap').onclick = () => { tone(523, 659, 784); GAMES[i % GAMES.length](i / GAMES.length | 0); };
}
function finish(text, wait = 1100) { // Aufkleber gibt es erst am Ende, vorher bleibt das Päckchen zu
  const { i, el, door } = gift, list = door ? doneDoors() : opened(), id = door ? door.day : i; if (!list.includes(id)) { list.push(id); if (!(door ? calTry : practice)) keep(); }
  if (wait) { tone(523, 659, 784, 1047); confetti(); } if (text) speak(text);
  later(() => { el.insertAdjacentHTML('beforeend', `<button id="gdone" aria-label="Weiter">${wait ? svg(sticker(i)) : ''}<span>${CHECK}</span></button>`); $('gdone').onclick = closeGift; }, wait);
}
function closeGift() { const d = gift.door; gift = null; $('gift').hidden = true; $('gift').replaceChildren(); window.speechSynthesis?.cancel(); tone(660); last = boxKey = ''; if (d) openMoons(d); loop(); }

// ---------- Mond-Kalender vor der Reise ----------
const DOTS = [['Ein Haus!', '#e5383b', [[220, 520], [220, 300], [160, 300], [400, 110], [640, 300], [580, 300], [580, 520]]], ['Ein Stern!', '#ffc21a', [[400, 70], [460, 230], [630, 235], [495, 340], [545, 510], [400, 410], [255, 510], [305, 340], [170, 235], [340, 230]]],
  ['Ein Schiff!', '#19b5b0', [[150, 400], [380, 380], [380, 90], [590, 340], [420, 380], [660, 400], [570, 520], [240, 520]]], ['Ein Herz!', '#ff7eb6', [[400, 530], [200, 350], [170, 200], [280, 110], [400, 200], [520, 110], [630, 200], [600, 350]]], ['Ein Fisch!', '#ff8a1f', [[130, 180], [270, 270], [430, 160], [610, 210], [690, 310], [600, 420], [430, 460], [270, 350], [130, 450]]]];
const PACK = [['Der Teddy', art('bear')], ['Die Sonnenbrille', '<circle cx="-22" r="19" fill="#212a6b"/><circle cx="22" r="19" fill="#212a6b"/><path d="M-5-4h10M-40-6-46-14M40-6l6-8" stroke="#e5383b" stroke-width="7" stroke-linecap="round"/>'], ['Der Sonnenhut', '<ellipse cy="14" rx="48" ry="14" fill="#f2c268"/><path d="M-26 12q0-44 26-44t26 44z" fill="#ffd98a"/><path d="M-27 4h54v9h-54z" fill="#e5383b"/>'],
  ['Die Zahnbürste', '<path d="M-44 6h60" stroke="#2079e0" stroke-width="12" stroke-linecap="round"/><path d="M14-16h28v20H14z" fill="#fff"/><path d="M12 2h34v10H12z" fill="#2079e0"/>'], ['Der Ball', '<circle r="36" fill="#fff"/><path d="M0 0v-36a36 36 0 0 1 31 18zM0 0l31 18A36 36 0 0 1 0 36z" fill="#e5383b"/><path d="M0 0-31 18a36 36 0 0 1 0-36z" fill="#2079e0"/>'],
  ['Das Buch', '<path d="M-38-28h76v56h-76z" fill="#8a4fd3"/><path d="M-30-28v56" stroke="#fff" stroke-width="5"/><circle cx="8" r="13" fill="#ffc21a"/>'], ['Der Schwimmring', '<circle r="27" fill="none" stroke="#fff" stroke-width="20"/><circle r="27" fill="none" stroke="#ff8a1f" stroke-width="20" stroke-dasharray="21 21.4"/>'], ['Das T-Shirt', '<path d="M-18-34h36l28 20-12 20-12-6v34h-44V0l-12 6-12-20z" fill="#2fa84f"/><path d="M-10-34q10 14 20 0z" fill="#dff5d0"/>']];
const DAYS = [
  function find(v, n) { // Zahl des Tages und zwei weitere heraushören
    const asks = [n, (n * 3 + v) % 9 + 1, (n * 5 + v) % 10 + 1]; let k = 0;
    const pos = [[150, 225], [400, 228], [650, 225], [170, 450], [400, 440], [640, 450]];
    const round = () => {
      const want = asks[k], set = [want]; for (let d = 1; set.length < 6; d++) for (const q of [want + d, want - d]) if (q > 0 && set.length < 6) set.push(q);
      set.sort((a, b) => (a * 7 + n) % 11 - (b * 7 + n) % 11 || a - b);
      const s = stage('linear-gradient(#27348b,#7a6bc4)', `<g transform="translate(400 62)"><rect x="-70" y="-46" width="140" height="92" rx="46" fill="#fff"/>${num(want, 70)}</g>` + set.map((q, i) => put(...pos[i], 1.75, `<g class="in">${moon(q)}</g>`, `data-i="${q}"`)).join(''));
      speak(`Wo ist die ${want}?`); let hit = false;
      taps(s, (g, q) => { if (hit) return; if (q !== want) { tone(220); bounce(g.firstChild); return speak(`Das ist die ${q}. Wo ist die ${want}?`); }
        hit = true; tone(523, 659, 784); bounce(g.firstChild); if (++k < 3) { speak(`Ja, die ${want}!`); later(round, 1500); } else finish(`Ja, die ${want}!`); });
    };
    round();
  },
  function count(v) {
    const max = 5 + v % 6, pic = ['schmetterling', 'blume', 'stern', 'herz', 'sonne'].filter(k => Scenes.S[k]), what = Scenes.S[pic[v % pic.length]][1]; let n = 0;
    const s = stage('linear-gradient(#bfe8ff,#d9f5b8)', Array.from({ length: max }, (_, i) => put(110 + i % 5 * 145, (max > 5 ? 190 : 300) + (i / 5 | 0) * 230 + i % 2 * 50, 1.3, `<g class="in"><circle r="52" fill="#ffffffb0"/><g transform="translate(-45 -45) scale(.9)">${what}</g></g>`, `data-i="${i}"`)).join(''));
    speak('Zähl mit! Tipp alle an.');
    taps(s, g => { if (g.dataset.got) return; g.dataset.got = 1; n++; tone(330 + 40 * n); speak(String(n)); g.insertAdjacentHTML('beforeend', `<circle r="36" fill="#212a6b"/>${num(n, 46, '#fff')}`); bounce(g.firstChild); if (n === max) later(() => finish(`Das sind ${max}!`), 900); });
  },
  function dots(v) {
    const [name, col, pts] = DOTS[v % DOTS.length]; let n = 0;
    const s = stage('linear-gradient(#171a52,#3f4fb0)', `<path id="dfill" d="M${pts.join('L')}z" fill="${col}" opacity="0"/><path id="dline" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>` + pts.map(([x, y], i) => put(x, y, 1, `<g class="in"><circle r="46" fill="transparent"/><circle r="33" fill="#ffe27a"/>${num(i + 1, 38)}</g>`, `data-i="${i}"`)).join(''));
    speak('Verbinde die Zahlen! Fang bei der 1 an.');
    taps(s, (g, i) => {
      if (i < n || n === pts.length) return; if (i > n) { tone(220); const w = s.querySelector(`[data-i="${n}"]`); w.firstChild.classList.add('hint'); return speak(`Wo ist die ${n + 1}?`); }
      n++; g.style.opacity = .55; g.firstChild.classList.remove('hint'); tone(330 + 45 * n); speak(String(n)); $('dline').setAttribute('d', `M${pts.slice(0, n).join('L')}${n === pts.length ? 'z' : ''}`);
      if (n === pts.length) later(() => { s.querySelectorAll('[data-i]').forEach(e => e.remove()); $('dfill').setAttribute('opacity', 1); finish(name); }, 700);
    });
  },
  function pack(v) {
    const set = Array.from({ length: 6 }, (_, i) => PACK[(i + v * 3) % PACK.length]); let n = 0;
    const s = stage('linear-gradient(#ffe9a8,#ffc9de)', '<path d="M170 400 200 300h400l30 100z" fill="#b5502f"/><path d="M196 392 218 318h364l22 74z" fill="#ffe2b8"/><g id="incase"></g><path d="M170 400h460v150q0 20-20 20H190q-20 0-20-20z" fill="#e0693f"/><path d="M250 400h22v170h-22zM528 400h22v170h-22z" fill="#8a3a20"/><path d="M350 470q0-24 24-24h52q24 0 24 24" fill="none" stroke="#8a3a20" stroke-width="16"/>' +
      set.map(([, f], i) => put(95 + i * 122, i % 2 ? 200 : 120, 1.15, `<g class="in"><circle r="56" fill="#ffffffb0"/>${f}</g>`, `data-i="${i}"`)).join(''));
    speak('Wir packen den Koffer! Was kommt hinein?');
    taps(s, (g, i) => { g.remove(); tone(330 + 50 * n, 250); speak(set[i][0]); $('incase').insertAdjacentHTML('beforeend', put(235 + n * 66, 366 - n % 2 * 22, .7, set[i][1])); if (++n === 6) later(() => finish('Der Koffer ist voll!'), 900); });
  },
  function shadow(v) {
    const all = Object.keys(NAMES); let k = 0;
    const round = () => {
      const a = v * 3 + k, want = all[a * 5 % 12], set = [want, all[(a * 5 + 4) % 12], all[(a * 5 + 7) % 12]]; if (a % 3) set.push(...set.splice(0, a % 3)); let hit = false;
      const dark = art(want).replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#3b3270"').replace(/opacity="[^"]*"/g, '');
      const s = stage('linear-gradient(#ffd9a0,#ffb199)', put(400, 190, 3, `<g class="in" id="dark">${dark}</g>`) + set.map((w, i) => put(160 + i * 240, 470, 1.6, `<g class="in"><circle r="62" fill="#ffffffb0"/>${art(w)}</g>`, `data-i="${i}"`)).join(''));
      speak('Wem gehört der Schatten?');
      taps(s, (g, i) => { if (hit) return; bounce(g.firstChild); if (set[i] !== want) { tone(220); return speak('Das passt nicht ganz.'); }
        hit = true; $('dark').innerHTML = art(want); tone(523, 659, 784); const t = `Ja, ${NAMES[want]}!`; if (++k < 3) { speak(t); later(round, 1600); } else finish(t); });
    };
    round();
  }
];
function liftoff() { // Abflugtag: herunterzählen und starten
  let n = 5; const s = stage('linear-gradient(#2b6fd6,#ffe2b8)', `<path d="M-800 500h2400v900H-800z" fill="#6b7190"/><path d="M-800 540h2400" stroke="#fff" stroke-width="10" stroke-dasharray="60 40"/>${put(250, 400, 2.6, `<g id="go">${PLANE}</g>`)}<g data-i="0" transform="translate(560 220)"><g class="in"><circle r="120" fill="#ffe27a"/><g id="cd">${num(5, 150)}</g></g></g>`);
  speak('Heute geht es los! Tipp auf die Zahl.');
  taps(s, g => { if (n < 1) return; speak(String(n)); tone(300 + 60 * (5 - n)); bounce(g.firstChild); n--; if (n) return $('cd').innerHTML = num(n, 150);
    later(() => { g.remove(); $('go').style.transform = 'translate(230px,-190px) rotate(-22deg)'; finish('Wir fliegen los!'); }, 700); });
}
function openMoons(from) {
  const c = cal(); if (!c) return; const W = innerWidth, H = innerHeight - 110, N = c.doors.length, el = $('moons'); let best = [0, 1];
  for (let k = 1; k <= N; k++) best = [W / k, H / Math.ceil(N / k)].reduce((a, b) => Math.min(a, b)) > best[0] ? [Math.min(W / k, H / Math.ceil(N / k)), k] : best;
  const size = Math.min(150, best[0] - 10), did = doneDoors();
  el.innerHTML = `<b>${sentence(view.p, { phase: 'before' }, 0)}</b><div style="grid-template-columns:repeat(${best[1]},${size}px)">${c.doors.map((d, i) => { const st = did.includes(d.day) ? 'did' : d.free ? 'free' : 'shut';
    return `<button data-d="${i}" class="${st}" aria-label="${d.n || 'Abflug'}">${svg(moon(d.n) + (st === 'did' ? `<g transform="translate(27 30) scale(.42)">${sticker(d.n)}</g>` : ''))}</button>`; }).join('')}</div>`;
  el.hidden = false;
  el.onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b) return; const d = c.doors[b.dataset.d];
    if (!d.free) { bounce(b.firstChild); tone(330); return speak(d.n ? `Die ${d.n}! Erst noch schlafen.` : 'Da fliegen wir los!'); }
    gift = { i: d.n, el: $('gift'), door: d }; el.hidden = true; clearTimeout(timer); hop = null; gift.el.hidden = false; gift.el.className = ''; tone(523, 659, 784);
    d.n ? DAYS[d.n % DAYS.length](d.n / DAYS.length | 0, d.n) : liftoff();
  };
  if (from) el.querySelector(`[data-d="${c.doors.findIndex(d => d.day === from.day)}"] svg`)?.animate?.([{ transform: 'scale(1.5)' }, { transform: 'none' }], calm ? 1 : 500);
}

// ---------- Ein- und Ausgang ----------
screens.trip = {
  open() { practice = calTry = null; enter(); tellNow(); if (waiting(cal()).length) openMoons(); },
  back() { if (gift) return closeGift(); if (!$('moons').hidden) { $('moons').hidden = true; if (!calTry) return; } clearTimeout(timer); practice = calTry = hop = null; home(); badge(); },
  refresh() { if ($('trip').hidden) return; draw(); if (!$('moons').hidden) { if (cal()) openMoons(); else $('moons').hidden = true; } },
  settings() { $('trip-set').previousElementSibling.scrollIntoView(); },
  manage
};
function enter() { hop = null; wasDone = false; if (gift) closeGift(); $('moons').hidden = true; show('trip'); draw(); loop(); }
tile('t-trip', `<svg viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="88" r="74" fill="#6fc3ff"/><path d="M52 40q30-22 52-20 6 16-12 24t-10 24-22 16-26-12q4-20 18-32zM112 82q24-14 48 2 8 26-10 42t-26 20q-10-16-6-30t-6-34zM50 110q20-2 26 14t-8 24q-18-10-26-30z" fill="#7ccf78"/><path d="M34 126Q70 40 150 52" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round"/><g transform="translate(146 54) rotate(14) scale(.95)">${PLANE}</g></svg>`, 'Reise', () => screens.trip.open());
function badge() { // Zahl der wartenden Päckchen auf der Startseite
  const p = plan(), n = T.due(p.n, T.status(p.legs, Date.now()).done) - trip.open.filter(i => i < p.n).length + (calTry ? 0 : waiting(cal()).length), t = $('t-trip'); t.querySelector('.bdg')?.remove();
  if (n > 0) t.insertAdjacentHTML('beforeend', `<i class="bdg">${n}</i>`);
}
badge(); setInterval(() => $('home').hidden || badge(), 2e4);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { badge(); if (!gift) { loop(); if (!$('moons').hidden && cal()) openMoons(); } } });

// ---------- Einstellungen ----------
function manage(el) {
  const groups = [...new Set(Object.values(T.AIRPORTS).map(a => a.group))];
  const ports = (k, i, v) => `<select data-f="${k}" data-n="${i}" aria-label="${k === 'a' ? 'Startflughafen' : 'Zielflughafen'}"><option value="">Flughafen wählen</option>${groups.map(g => `<optgroup label="${g}">${Object.entries(T.AIRPORTS).filter(([, a]) => a.group === g).map(([id, a]) => `<option value="${id}" ${id === v ? 'selected' : ''}>${a.n}</option>`).join('')}</optgroup>`).join('')}</select>`;
  const when = (k, i, v) => `<input type="datetime-local" data-f="${k}" data-n="${i}" value="${v || ''}" aria-label="${k === 'dep' ? 'Abflug' : 'Ankunft'}">`;
  el.innerHTML = `<p class="note">Zeiten so eintragen, wie sie auf dem Ticket stehen, also immer in Ortszeit. Alles bleibt nur auf diesem Gerät.</p>
    ${trip.flights.map((f, i) => `<fieldset><legend>Flug ${i + 1}</legend><label>Von ${ports('a', i, f.a)}</label><label>Abflug ${when('dep', i, f.dep)}</label><label>Nach ${ports('b', i, f.b)}</label><label>Ankunft ${when('arr', i, f.arr)}</label>
      <p class="note" data-note="${i}"></p><div><button type="button" data-do="now" data-n="${i}">Hebt gerade ab</button><button type="button" data-do="del" data-n="${i}">Flug löschen</button></div></fieldset>`).join('')}
    ${trip.flights.length < 3 ? `<button type="button" class="tb" data-do="add">${trip.flights.length ? 'Weiterflug hinzufügen' : 'Flug eintragen'}</button>` : ''}
    <label class="line"><span>Neues Päckchen<small data-note="n"></small></span><select data-f="every">${[[30, 'alle 30 Minuten'], [45, 'alle 45 Minuten'], [60, 'jede Stunde'], [90, 'alle 90 Minuten']].map(([v, t]) => `<option value="${v}" ${v === trip.every ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <button type="button" class="tb" data-do="try">Probeflug ansehen (2 Minuten)</button><button type="button" class="tb" data-do="moons">Mond-Kalender ausprobieren</button>${trip.open.length ? '<button type="button" class="tb" data-do="shut">Päckchen wieder verschließen</button>' : ''}`;
  const notes = () => {
    trip.flights.forEach((f, i) => {
      const l = T.leg(f), m = l.err ? 0 : Math.round((l.arr - l.dep) / 6e4), pre = i && T.leg(trip.flights[i - 1]);
      const n = el.querySelector(`[data-note="${i}"]`); n.classList.toggle('bad', !!l.err);
      n.textContent = l.err || `Flugzeit ${m / 60 | 0} Std. ${m % 60} Min.` + (pre && pre.arr > l.dep ? ' Achtung: Der Flug davor landet erst später.' : '');
      el.querySelector(`[data-do="now"][data-n="${i}"]`).disabled = !!l.err;
    });
    const p = plan(); el.querySelector('[data-note="n"]').textContent = p.real ? `Ergibt ${p.n} Päckchen für die ganze Reise` : 'Die Anzahl richtet sich nach der Flugzeit';
  };
  el.oninput = el.onchange = e => { // nicht neu aufbauen, sonst schließt sich die Datumsauswahl auf dem iPad
    e.stopPropagation(); const { f, n } = e.target.dataset; if (!f) return;
    if (f === 'every') trip.every = +e.target.value; else trip.flights[n][f] = e.target.value; keep(); notes(); badge();
  };
  el.onclick = e => {
    const { do: act, n } = e.target.dataset; if (!act) return;
    if (act === 'add') { const z = trip.flights.at(-1); if (z) trip.flights.push({ a: z.b, b: '', dep: '', arr: '' }); else trip.flights.push({ a: '', b: '', dep: '', arr: '' }); }
    if (act === 'del') { trip.flights.splice(n, 1); if (!trip.flights.length) { trip.start = ''; trip.doors = []; } }
    if (act === 'now') trip.flights[n] = T.shift(trip.flights[n], Date.now());
    if (act === 'shut') trip.open = [];
    if (act === 'moons') { // alle Monde offen, gespeichert wird nichts
      $('set').hidden = true; practice = null; const t = today(), c = T.calendar(t, new Date(Date.parse(t) + 22 * 864e5).toISOString().slice(0, 10), t); c.doors.forEach(d => d.free = true); calTry = { ...c, done: [] }; enter(); return openMoons();
    }
    if (act === 'try') { calTry = null; $('set').hidden = true; practice = { start: Date.now(), open: [] }; return enter(); }
    keep(); badge(); manage(el);
  };
  notes();
}
}
