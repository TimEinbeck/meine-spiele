{
const { $, store, cfg, tone, speak, show, home, win, screens, tile } = App, W = Wimmelbilder;
const LEVELS = { 1: { size: 122, single: 5, same: 3, folk: 5 }, 2: { size: 102, single: 7, same: 4, folk: 13 }, 3: { size: 86, single: 9, same: 6, folk: 26 } };
const WORD = ['', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs'];
let level = store.get('wi-lv', 1), g = null, timers = [];
if (!LEVELS[level]) level = 1;
const pic = s => `<svg viewBox="-4 -8 108 112" aria-hidden="true">${s}</svg>`;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const el = document.createElement('main'); el.id = 'wimmel'; el.hidden = true;
el.innerHTML = '<div id="wi-pick"><div id="wi-lv" role="radiogroup" aria-label="Schwierigkeit"></div><div id="wi-scenes"></div></div><div id="wi-play" hidden></div>';
$('puzzle').after(el);
const btn = document.createElement('button'); btn.className = 'tile'; btn.id = 't-wimmel'; $('tiles').append(btn);
tile('t-wimmel', `<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M134 116l44 42" stroke="#8a5433" stroke-width="20" stroke-linecap="round"/><circle cx="90" cy="76" r="70" fill="#35406f"/><circle cx="90" cy="76" r="58" fill="#bfe8ff"/><g transform="translate(43 30) scale(.94)">${Art.raw.monkey}</g><path d="M48 50q12-20 32-24" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".8"/></svg>`, 'Suchen', () => screens.wimmel.open());

// ---------- Anordnen: jedes Mal neu, Suchdinge zuerst und mit Abstand ----------
function arrange(scene, lv, rnd = Math.random) {
  const L = LEVELS[lv], zones = W.ZONES[scene], out = [], V = W.V[scene];
  // Sucht den freiesten Platz; need = Mindestabstand in Bildgrößen zu Suchdingen und zu Leuten.
  const put = (o, tries, need, folk = need) => {
    const [x0, y0, w, h] = zones[o.z]; let best = null;
    for (let i = 0; i < tries; i++) {
      const x = x0 + rnd() * w, y = y0 + rnd() * h; let d = 9;
      for (const q of out) d = Math.min(d, Math.hypot(q.x - x, q.y - y) / L.size / (q.k ? need || 1 : folk || 1));
      if (!best || d > best.d) best = { x, y, d };
    }
    if (need && best.d < 1) return;
    o.x = best.x; o.y = best.y; o.s = L.size / 100 * (.9 + .2 * (best.y - y0) / h); out.push(o);
  };
  const items = Object.entries(W.I[scene]).map(([k, [name, z, svg, foot]]) => ({ k, name, z, svg, foot }));
  const same = V.s.slice(0, L.same).map((svg, i) => ({ k: '*', name: '', z: V.o[i % V.o.length], svg }));
  for (const o of [...items, ...same]) put(o, 90);
  for (let i = 0; i < L.folk; i++) put({ k: '', z: 'u', svg: W.person(rnd, scene) }, 50, .78, .6);
  out.sort((a, b) => 'owu'.indexOf(a.z) - 'owu'.indexOf(b.z) || a.y - b.y);
  return out;
}
const draw = (scene, objs) => `<svg viewBox="0 0 1200 720">${W.B[scene]()}${objs.map((o, i) => `<g data-i="${i}" transform="translate(${o.x - 50 * o.s} ${o.y - 50 * o.s}) scale(${o.s})">${o.z === 'u' ? `<ellipse cx="50" cy="${o.foot || 96}" rx="32" ry="6" opacity=".16"/>` : ''}<g class="wi-b">${o.svg}</g></g>`).join('')}</svg>`;

// ---------- Auswahl ----------
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.900 7.500.9-5.600 5.100 1.500 7.400L12 18.100l-6.600 3.700 1.500-7.400L1.300 9.300l7.500-.9z"/></svg>';
function levels() { $('wi-lv').innerHTML = [1, 2, 3].map(n => `<button role="radio" aria-checked="${n === level}" aria-label="${['Leicht', 'Mittel', 'Schwer'][n - 1]}" data-n="${n}">${STAR.repeat(n)}</button>`).join(''); }
$('wi-lv').onclick = e => { const b = e.target.closest('button'); if (!b) return; level = +b.dataset.n; store.set('wi-lv', level); tone(480); speak(b.getAttribute('aria-label')); levels(); };
function choose() {
  stop(); g = null; $('wi-play').hidden = true; $('wi-play').replaceChildren(); $('wi-pick').hidden = false; levels();
  if (!$('wi-scenes').firstChild) for (const k in W.B) {
    const b = document.createElement('button'); b.dataset.s = k; b.innerHTML = draw(k, arrange(k, 1)) + W.TITEL[k]; $('wi-scenes').append(b);
    // Mehrere Zeichnungen auf einer Seite: Farbverläufe brauchen eigene Namen.
    b.querySelectorAll('linearGradient').forEach(d => { b.querySelectorAll(`[fill="url(#${d.id})"]`).forEach(x => x.setAttribute('fill', `url(#v${d.id})`)); d.id = 'v' + d.id; });
    b.onclick = () => { tone(440, 550); start(k); };
  }
}

// ---------- Suchen ----------
function stop() { timers.forEach(clearTimeout); timers = []; }
const later = (f, ms) => { const c = g; timers.push(setTimeout(() => { if (g === c && c) f(); }, ms)); };
function start(scene) {
  stop(); const objs = arrange(scene, level), L = LEVELS[level], last = store.get('wi-last', {});
  // Was letztes Mal gesucht wurde, kommt erst wieder dran, wenn nichts Neues mehr da ist.
  const old = last[scene] || [], keys = shuffle(Object.keys(W.I[scene])).sort((a, b) => old.includes(a) - old.includes(b)).slice(0, L.single);
  last[scene] = keys; store.set('wi-last', last);
  const tasks = shuffle(keys.slice()); tasks.splice(Math.ceil(tasks.length / 2), 0, '*'); // das Zählen kommt in der Mitte
  g = { scene, objs, tasks, at: 0, left: [], miss: 0, busy: false };
  $('wi-pick').hidden = true; $('wi-play').hidden = false;
  $('wi-play').innerHTML = `<button id="wi-ask"></button>${draw(scene, objs)}`;
  $('wi-ask').onclick = () => { if (g && !g.busy) { tone(480); speak(g.text); } };
  $('wi-play').querySelector(':scope>svg').onpointerdown = tap; ask();
}
function ask() {
  const k = g.tasks[g.at], V = W.V[g.scene], all = g.objs.filter(o => o.k === k);
  g.left = all; g.total = all.length; g.miss = 0; g.busy = false;
  g.text = k === '*' ? `Finde ${WORD[all.length].toLowerCase()} ${V.t}!` : `Wo ist ${all[0].name}?`;
  bar(); speak(g.text); wait();
}
function bar() {
  const k = g.tasks[g.at], n = g.total - g.left.length;
  const dots = k === '*' ? Array.from({ length: g.total }, (_, i) => `<i class="${i < n ? 'n' : ''}"></i>`) : g.tasks.map((_, i) => `<i class="${i < g.at || (i === g.at && !g.left.length) ? 'd' : ''}"></i>`);
  $('wi-ask').innerHTML = pic(k === '*' ? W.V[g.scene].s[0] : W.I[g.scene][k][2]) + `<span><b>${g.text}</b><span id="wi-dots">${dots.join('')}</span></span>`;
}
function wait() { // wer lange sucht, hört die Frage noch einmal und bekommt dann Hilfe
  stop(); const quiet = () => document.hidden || !$('set').hidden;
  later(() => quiet() || speak(g.text), 15000); later(() => quiet() ? wait() : help(), 30000);
}
const node = o => $('wi-play').querySelector(`[data-i="${g.objs.indexOf(o)}"]`);
const unhelp = () => $('wi-play').querySelectorAll('.wi-halo').forEach(e => e.remove());
function help() {
  if (!cfg().wihelp || $('wi-play').querySelector('.wi-halo')) return;
  const n = node(g.left[0]); n.parentNode.append(n); // nach vorn holen, damit nichts davor steht
  n.insertAdjacentHTML('afterbegin', '<circle class="wi-halo" cx="50" cy="50" r="62" fill="#ffe14d" fill-opacity=".75" stroke="#fff" stroke-width="7"/>');
  tone(523, 659); speak('Schau mal, da leuchtet es!');
}
const play = (n, c) => { n.classList.remove('wi-hop', 'wi-no'); void n.getBoundingClientRect(); n.classList.add(c); };
function tap(e) {
  if (!g || g.busy) return; e.preventDefault();
  const svg = e.currentTarget, m = svg.getScreenCTM(), x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d;
  let hit = null, best = 1; // nächstes Ding unter dem Finger, das Gesuchte bekommt etwas Vorsprung
  for (const o of g.objs) {
    const want = g.left.includes(o), r = Math.max(50 * o.s, 30 / m.a) * (want ? 1.25 : 1), d = Math.hypot(o.x - x, o.y - y) / r;
    if (d < best) { best = d; hit = o; }
  }
  if (!hit) return tone(260);
  const n = node(hit);
  if (g.left.includes(hit)) return found(hit, n);
  play(n, 'wi-no');
  if (!hit.k) { tone(392, 440); return speak('Hallo!'); }
  if (hit.got) { tone(300); return speak('Das hast du schon!'); }
  tone(240); speak(hit.k === '*' ? `Das ist ${W.V[g.scene].e}.` : `Das ist ${hit.name}.`);
  if (++g.miss >= 3) { g.miss = 0; later(help, 1400); }
}
function found(o, n) {
  g.left = g.left.filter(q => q !== o); unhelp(); stop(); n.parentNode.append(n); play(n, 'wi-hop');
  n.insertAdjacentHTML('beforeend', '<g><circle cx="84" cy="14" r="15" fill="#2fa84f" stroke="#fff" stroke-width="4"/><path d="M77 14l5 6 9-11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>');
  const k = g.tasks[g.at], c = g.total - g.left.length; if (k === '*') o.got = true; bar(); tone(587, 784);
  if (g.left.length) { g.miss = 0; speak(WORD[c]); return wait(); }
  g.busy = true; speak(k === '*' ? `${WORD[c]}! Super!` : `Da ist ${o.name}!`);
  const mark = n.lastChild;
  later(() => { if (k !== '*') mark.remove(); g.at++; if (g.at < g.tasks.length) return ask(); speak('Super! Alles gefunden!'); win(pic(W.I[g.scene].pinguin[2]), 'Alles gefunden!', true, choose, 'Noch ein Bild'); }, 1900);
}
screens.wimmel = { open() { show('wimmel'); choose(); }, back() { speechSynthesis?.cancel(); g ? choose() : (stop(), home()); }, arrange, state: () => g };
}
