{
const { $, store, cfg, tone, speak, show, home, win, screens } = App;
const SIZES = { 12: [4, 3], 20: [5, 4], 30: [6, 5], 48: [8, 6], 60: [10, 6] };
let count = store.get('pz-n', 12), cur = null, urls = [], drag = null;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };

// ---------- Auswahl ----------
async function motifs() {
  const own = await DB.all('photo').catch(() => []);
  urls.forEach(u => URL.revokeObjectURL(u)); urls = own.map(p => URL.createObjectURL(p.blob));
  return [...own.map((p, i) => ({ id: 'p' + p.id, src: urls[i], t: 'Eigenes Bild' })), ...Object.keys(Scenes.P).map(k => ({ id: k, src: Scenes.url(Scenes.wrap(Scenes.P[k].s(), 1600, 1200)), t: Scenes.P[k].t }))];
}
async function choose() {
  cur = null; $('jig').hidden = true; $('jig').replaceChildren(); $('chooser').hidden = false;
  $('counts').innerHTML = Object.keys(SIZES).map(n => `<button role="radio" aria-checked="${+n === count}" data-n="${n}">${n}</button>`).join('');
  const sv = store.get('pz'), box = $('motifs'), all = await motifs(); box.replaceChildren();
  const add = (m, n, saved) => {
    const d = document.createElement('div'); d.className = 'pic' + (saved ? ' go' : ''); const b = document.createElement('button'); b.setAttribute('aria-label', m.t + (saved ? ' weiterpuzzeln' : ''));
    const i = new Image(); i.src = m.src; i.alt = ''; b.append(i); if (saved) b.insertAdjacentHTML('beforeend', `<b>Weiter · ${saved.done.length} von ${n}</b>`);
    b.onclick = () => { tone(440, 550); start(m, n || count, saved); }; d.append(b); box.append(d);
  };
  const m = sv && all.find(a => a.id === sv.id); if (m && SIZES[sv.n]) add(m, sv.n, sv);
  all.forEach(a => add(a));
}
$('counts').onclick = e => {
  const n = +e.target.dataset.n; if (!n) return; count = n; store.set('pz-n', n); tone(480); speak(n + ' Teile');
  $('counts').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', +b.dataset.n === n));
};

// ---------- Puzzle ----------
async function start(m, n, saved) {
  const img = await load(m.src), tall = img.height > img.width, [a, b] = SIZES[n], ar = tall ? 3 / 4 : 4 / 3;
  const w = Math.min(img.width, img.height * ar), pic = canvas(tall ? 1050 : 1400, tall ? 1400 : 1050);
  pic.getContext('2d').drawImage(img, (img.width - w) / 2, (img.height - w / ar) / 2, w, w / ar, 0, 0, pic.width, pic.height);
  const order = saved?.order || Array.from({ length: n }, (_, i) => i);
  if (!saved) for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  cur = { id: m.id, n, pic, ar, cols: tall ? b : a, rows: tall ? a : b, order, done: saved?.done || [], miss: 0, tip: null };
  $('chooser').hidden = true; $('jig').hidden = false; layout(); keep();
}
const keep = () => cur.done.length < cur.n ? store.set('pz', { id: cur.id, n: cur.n, order: cur.order, done: cur.done }) : store.del('pz');
// Nase (+1) oder Loch (-1) je Kante; der Rand ist gerade (0).
const knob = (c, r, v) => ((c * 7 + r * 13 + v * 5 + c * r) % 2 ? 1 : -1);
function outline(x, c, r, w, h, t) {
  const { cols, rows } = cur;
  const side = (ax, ay, bx, by, k) => { // Kante von a nach b, Nase zeigt nach links der Laufrichtung (außen)
    if (!k) return x.lineTo(bx, by);
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = uy * k, ny = -ux * k;
    const p = (s, o) => [ax + dx * s + nx * o * t, ay + dy * s + ny * o * t];
    x.lineTo(...p(.4, 0)); x.bezierCurveTo(...p(.46, .25), ...p(.3, .45), ...p(.34, .72)); x.bezierCurveTo(...p(.38, 1.06), ...p(.62, 1.06), ...p(.66, .72));
    x.bezierCurveTo(...p(.7, .45), ...p(.54, .25), ...p(.6, 0)); x.lineTo(bx, by);
  };
  x.beginPath(); x.moveTo(t, t);
  side(t, t, t + w, t, r ? -knob(c, r - 1, 1) : 0);
  side(t + w, t, t + w, t + h, c < cols - 1 ? knob(c, r, 0) : 0);
  side(t + w, t + h, t, t + h, r < rows - 1 ? knob(c, r, 1) : 0);
  side(t, t + h, t, t, c ? -knob(c - 1, r, 0) : 0); x.closePath();
}
// Platz für Brett und Teile, nie größer als der sichtbare Bildschirm.
function area() {
  const r = $('jig').getBoundingClientRect();
  return { width: Math.min(r.width, innerWidth - r.left), height: Math.min(r.height, innerHeight - r.top) };
}
// Das iPad meldet beim Drehen und Starten manchmal erst eine falsche Größe und die richtige ohne resize-Ereignis.
// Dann lägen Teile außerhalb des Bildschirms, deshalb wird bei jeder Abweichung neu ausgelegt.
function fit() {
  if (!cur || drag || $('puzzle').hidden || $('jig').hidden) return false;
  const a = area(); if (a.width < 50 || a.height < 50 || Math.abs(a.width - cur.aw) < 2 && Math.abs(a.height - cur.ah) < 2) return false;
  layout(); return true;
}
new ResizeObserver(fit).observe($('jig'));
const later = () => [0, 150, 500, 1200].forEach(ms => setTimeout(fit, ms));
for (const ev of ['resize', 'orientationchange', 'pageshow']) addEventListener(ev, later);
window.visualViewport?.addEventListener('resize', later); document.addEventListener('visibilitychange', later);
function layout() {
  const { cols, rows, pic, ar, n, order, done } = cur, box = $('jig'), A = area(), land = A.width > A.height, gap = 14;
  // Brett so groß wie möglich, daneben oder darunter bleibt Platz für die Teile.
  const share = .62, maxW = land ? A.width * share : A.width, maxH = land ? A.height : A.height * share;
  const bw = Math.min(maxW, maxH * ar), bh = bw / ar, w = bw / cols, h = bh / rows, t = Math.min(w, h) * .24, dpr = Math.min(2, devicePixelRatio || 1);
  const bx = land ? 0 : (A.width - bw) / 2, by = land ? (A.height - bh) / 2 : 0;
  Object.assign(cur, { w, h, t, bx, by, aw: A.width, ah: A.height, el: [] });
  const board = document.createElement('div'); board.id = 'board'; board.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`;
  if (cfg().ghost === 'lines') {
    const g = canvas(bw * dpr, bh * dpr), x = g.getContext('2d'); x.scale(dpr, dpr); x.lineWidth = 2; x.strokeStyle = '#a7a2c4';
    for (let i = 0; i < n; i++) { x.save(); x.translate(i % cols * w - t, (i / cols | 0) * h - t); outline(x, i % cols, i / cols | 0, w, h, t); x.stroke(); x.restore(); }
    board.append(g);
  } else if (cfg().ghost === 'pic') { const g = canvas(bw, bh); g.getContext('2d').drawImage(pic, 0, 0, g.width, g.height); g.style.opacity = .25; board.append(g); }
  box.replaceChildren(board);
  const T = land ? { x: bw + gap, y: 62, w: A.width - bw - gap, h: A.height - 62 } : { x: 0, y: bh + gap, w: A.width, h: A.height - bh - gap };
  const pw = w + 2 * t, ph = h + 2 * t; let best = { s: 0 };
  for (let k = 1; k <= n; k++) { const q = Math.ceil(n / k), s = Math.min(1, T.w / k / pw, T.h / q / ph); if (s > best.s) best = { s, k, q }; }
  order.forEach((i, slot) => {
    const c = i % cols, r = i / cols | 0, el = canvas(pw * dpr, ph * dpr), x = el.getContext('2d');
    x.scale(dpr, dpr); outline(x, c, r, w, h, t); x.save(); x.clip();
    const sx = pic.width / bw; x.drawImage(pic, 0, 0, pic.width, pic.height, t - c * w, t - r * h, pic.width / sx, pic.height / sx); x.restore();
    x.lineWidth = 1.6; x.strokeStyle = '#1d1a2b99'; x.stroke();
    el.className = 'bit'; el.dataset.i = i; el.style.width = pw + 'px'; el.style.height = ph + 'px';
    const o = { el, x: bx + c * w - t, y: by + r * h - t, s: best.s, hx: T.x + (slot % best.k + .5) * T.w / best.k - pw / 2, hy: T.y + ((slot / best.k | 0) + .5) * T.h / best.q - ph / 2 };
    cur.el[i] = o; if (done.includes(i)) { place(o, o.x, o.y, 1); el.classList.add('fix'); board.after(el); } else { place(o, o.hx, o.hy, o.s); box.append(el); }
  });
  if (cur.tip !== null) glow(cur.tip);
}
// Hilfe: Der richtige Platz leuchtet, bis das Teil liegt oder ein anderes dran ist.
function unglow() { document.querySelectorAll('#jig .spot').forEach(e => e.remove()); cur.el.forEach(o => o.el.classList.remove('ask')); cur.tip = null; }
function glow(i) {
  unglow(); if (!cfg().pzhelp) return;
  const { w, h, t, cols } = cur, o = cur.el[i], g = canvas((w + 2 * t) * 2, (h + 2 * t) * 2), x = g.getContext('2d');
  x.scale(2, 2); outline(x, i % cols, i / cols | 0, w, h, t); x.fillStyle = '#ffd21ecc'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#e07a00'; x.stroke();
  g.className = 'spot'; g.style.cssText = `left:${o.x}px;top:${o.y}px;width:${w + 2 * t}px;height:${h + 2 * t}px`;
  cur.tip = i; o.help = true; o.el.classList.add('ask'); $('jig').append(g);
}
function place(o, x, y, s) { o.cx = x; o.cy = y; o.el.style.transform = `translate(${x}px,${y}px) scale(${s})`; }
$('jig').onpointerdown = e => {
  if (drag || !cur || fit()) return; let el = e.target.closest('.bit:not(.fix)');
  if (!el) return; e.preventDefault(); const o = cur.el[+el.dataset.i], A = $('jig').getBoundingClientRect();
  try { $('jig').setPointerCapture(e.pointerId); } catch {}
  drag = { o, id: e.pointerId, A }; const i = +el.dataset.i; if (o.help) glow(i); else unglow(); el.classList.add('up'); $('jig').append(el); tone(360); move(e);
};
function move(e) { const { o, A } = drag; place(o, e.clientX - A.left - (cur.w / 2 + cur.t), e.clientY - A.top - (cur.h / 2 + cur.t) - 14, 1); }
$('jig').onpointermove = e => { if (drag?.id === e.pointerId) move(e); };
$('jig').onpointerup = $('jig').onpointercancel = e => {
  if (drag?.id !== e.pointerId) return; const { o } = drag, i = +o.el.dataset.i; drag = null; o.el.classList.remove('up'); setTimeout(fit, 300);
  if (e.type === 'pointerup' && Math.hypot(o.cx - o.x, o.cy - o.y) < Math.min(cur.w, cur.h) * .5) {
    place(o, o.x, o.y, 1); o.el.classList.add('fix'); $('board').after(o.el); cur.done.push(i); cur.miss = 0; unglow(); tone(587, 784); keep();
    if (cur.done.length === cur.n) { const c = cur; setTimeout(() => { if (cur !== c) return; speak('Geschafft! Super!'); const u = c.pic.toDataURL('image/jpeg', .8); win(`<img src="${u}" alt="">`, 'Geschafft!', true, choose, 'Noch ein Puzzle'); }, 700); }
  } else {
    // Nur ein Ablegen auf dem Brett zählt als Versuch, Zurücklegen nicht.
    const mx = o.cx + cur.w / 2 + cur.t - cur.bx, my = o.cy + cur.h / 2 + cur.t - cur.by;
    if (e.type === 'pointerup' && mx > 0 && my > 0 && mx < cur.w * cur.cols && my < cur.h * cur.rows && ++cur.miss >= 3) {
      cur.miss = 0; if (cfg().pzhelp && cur.tip !== i) { glow(i); tone(523, 659); speak('Schau mal, da leuchtet es!'); }
    }
    place(o, o.hx, o.hy, o.s);
  }
};

// ---------- Eigene Bilder (im Elternbereich) ----------
async function add(files, box) {
  let bad = 0, id = Date.now();
  for (const f of files) {
    const u = URL.createObjectURL(f);
    try {
      const i = await load(u), k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = canvas(i.width * k, i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      await DB.put('photo', { id: id++, blob: await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(), 'image/jpeg', .88)) });
    } catch { bad++; }
    URL.revokeObjectURL(u);
  }
  await manage(box); if (bad) box.insertAdjacentHTML('beforeend', `<p class="note">${bad === 1 ? 'Ein Bild konnte' : bad + ' Bilder konnten'} nicht gelesen werden.</p>`);
}
async function manage(box) {
  const own = await DB.all('photo').catch(() => []); box.replaceChildren();
  for (const p of own) {
    const d = document.createElement('div'), i = new Image(), b = document.createElement('button'), u = URL.createObjectURL(p.blob);
    i.onload = () => URL.revokeObjectURL(u); i.src = u; i.alt = 'Eigenes Bild'; b.type = 'button'; b.textContent = 'Löschen';
    b.onclick = async () => { if (b.dataset.sure) { await DB.del('photo', p.id); manage(box); } else { b.dataset.sure = 1; b.textContent = 'Wirklich?'; } };
    d.append(i, b); box.append(d);
  }
}
screens.puzzle = {
  open() { show('puzzle'); choose(); }, add, manage,
  back() { drag = null; cur ? choose() : home(); },
  refresh() { if (!$('puzzle').hidden) cur ? (drag = null, layout()) : choose(); }
};
}
