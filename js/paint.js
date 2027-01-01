{
const { $, tone, speak, hold, show, home, screens } = App, W = 1600, H = 1200;
const ink = $('ink'), cx = ink.getContext('2d', { willReadFrequently: true }), lx = $('lines').getContext('2d', { willReadFrequently: true });
const COLORS = ['#e5383b', '#ff8a1f', '#ffd21f', '#8fd14f', '#1f9d4d', '#4cc9f0', '#2065d8', '#8a4fd3', '#ff7eb6', '#8a5433', '#ffffff', '#1d1a2b'];
const NAMES = ['Rot', 'Orange', 'Gelb', 'Hellgrün', 'Grün', 'Hellblau', 'Blau', 'Lila', 'Rosa', 'Braun', 'Weiß', 'Schwarz'];
const ic = d => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const dot = r => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="${r}" fill="currentColor"/></svg>`;
const TOOLS = [['s', 'Dünner Stift', dot(5)], ['m', 'Mittlerer Stift', dot(11)], ['l', 'Dicker Stift', dot(19)],
  ['fill', 'Farbeimer', ic('<path d="M20 6 38 24 22 40 6 24zM12 14l8-8M6 24h32"/><path d="M41 30q5 8 0 11-5-3 0-11z" fill="currentColor"/>')],
  ['stamp', 'Stempel', ic('<path d="M24 5l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffc21a"/>')],
  ['erase', 'Radiergummi', ic('<path d="M18 40 6 28 26 8l16 16-16 16zM14 20l16 16M18 40h24"/>')], ['undo', 'Zurück', ic('<path d="M16 8 6 18l10 10M6 18h22a12 12 0 0 1 0 24h-8"/>')]];
const SIZE = { s: 12, m: 30, l: 70 };
let tool = 'm', color = COLORS[0], stamp = 'stern', hue = 0, lab = null, masks = new Map(), doc = null, undo = [], dirty = false, timer, urls = [];
const pts = new Map();

$('tools').innerHTML = TOOLS.map(([k, t, i]) => `<button data-t="${k}" aria-label="${t}">${i}</button>`).join('');
$('paints').innerHTML = COLORS.map((c, i) => `<button data-c="${c}" aria-label="${NAMES[i]}" style="background:${c}"></button>`).join('') + '<button data-c="rainbow" class="rb" aria-label="Regenbogen"></button>';
$('stamps').innerHTML = Object.entries(Scenes.S).map(([k, [n, p]]) => `<button data-s="${k}" aria-label="${n}"><svg viewBox="0 0 100 100">${p}</svg></button>`).join('');
function marks() {
  $('tools').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === tool));
  $('paints').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === color));
  $('stamps').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.s === stamp));
  $('stamps').hidden = tool !== 'stamp'; $('paints').hidden = tool === 'stamp';
  $('tools').style.setProperty('--c', color === '#ffffff' ? '#8a8aa8' : color === 'rainbow' ? '#ff5d8f' : color);
}
$('tools').onclick = e => {
  const t = e.target.closest('button')?.dataset.t; if (!t) return; tone(480);
  if (t === 'undo') { const u = undo.pop(); if (u) { cx.putImageData(u, 0, 0); touch(); } } else tool = t; marks();
};
$('paints').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; color = b.dataset.c; if (tool === 'erase') tool = 'm';
  speak(b.getAttribute('aria-label')); marks();
};

$('stamps').onclick = e => { const b = e.target.closest('button'); if (!b) return; stamp = b.dataset.s; speak(b.getAttribute('aria-label')); marks(); };

const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function start(tpl, saved) {
  doc = saved ? { ...saved } : { id: Date.now(), tpl }; undo = []; dirty = false; pts.clear(); lab = null; masks.clear();
  cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, H); lx.clearRect(0, 0, W, H);
  if (doc.tpl) {
    lx.drawImage(await load(Scenes.url(Scenes.wrap('<path fill="#fff" d="M0 0h800v600H0z"/>' + Scenes.C[doc.tpl], W, H))), 0, 0, W, H);
    const d = lx.getImageData(0, 0, W, H), a = d.data; // Weiß wird durchsichtig
    for (let i = 0; i < a.length; i += 4) { a[i + 3] = 255 - a[i + 1]; a[i] = a[i + 1] = 26; a[i + 2] = 43; }
    lx.putImageData(d, 0, 0); lab = regions(a);
  }
  if (saved) { const u = URL.createObjectURL(saved.ink); cx.drawImage(await load(u), 0, 0); URL.revokeObjectURL(u); }
  $('gallery').hidden = true; $('studio').hidden = false; marks();
}
const blob = c => new Promise(r => c.toBlob(r, 'image/png'));
function touch() { dirty = true; clearTimeout(timer); timer = setTimeout(save, 1500); }
async function save() {
  clearTimeout(timer); if (!dirty || !doc) return; dirty = false;
  const t = document.createElement('canvas'); t.width = 480; t.height = 360; const x = t.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 360); x.drawImage(ink, 0, 0, 480, 360); x.drawImage($('lines'), 0, 0, 480, 360);
  const rec = { id: doc.id, tpl: doc.tpl }; const [a, b] = await Promise.all([blob(ink), blob(t)]);
  try { await DB.put('paint', { ...rec, ink: a, thumb: b }); } catch {}
}
document.addEventListener('visibilitychange', () => document.hidden && save());

const pos = e => { const r = ink.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
// Flächen des Ausmalbilds durchnummerieren (0 = Linie oder winziger Fleck)
function regions(a) {
  const out = new Uint16Array(W * H), st = new Int32Array(W * H), NO = 65535; let n = 0;
  for (let s = 0; s < W * H; s++) {
    if (out[s] || a[s * 4 + 3] >= 110) continue;
    let top = 0, end = 1; st[0] = s; out[s] = ++n;
    while (top < end) {
      const i = st[top++], x = i % W;
      for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !out[j] && a[j * 4 + 3] < 110) { out[j] = n; st[end++] = j; }
    }
    if (end < 400) { for (let k = 0; k < end; k++) out[st[k]] = NO; n--; }
  }
  for (let i = 0; i < W * H; i++) if (out[i] === NO) out[i] = 0;
  return out;
}
// Wer genau auf eine Linie tippt, meint die nächste Fläche.
function near([x, y]) {
  for (let r = 0; r <= 48; r += 4) for (let k = 0; k < 16; k++) {
    const u = x + r * Math.cos(k * Math.PI / 8) | 0, v = y + r * Math.sin(k * Math.PI / 8) | 0;
    if (u >= 0 && v >= 0 && u < W && v < H && lab[v * W + u]) return [u, v, lab[v * W + u]];
  }
}
const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); };
let tx;
function mask(n) {
  if (masks.has(n)) return masks.get(n);
  const m = sheet(), d = m.createImageData(W, H), p = new Uint32Array(d.data.buffer);
  for (let i = 0; i < p.length; i++) if (lab[i] === n) p[i] = 0xff000000;
  m.putImageData(d, 0, 0); // etwas unter die Linie ziehen, damit kein weißer Saum bleibt
  for (const [x, y] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) m.drawImage(m.canvas, x, y);
  if (masks.size > 3) masks.delete(masks.keys().next().value);
  masks.set(n, m.canvas); return m.canvas;
}
function line(a, b, m) {
  if (color !== 'rainbow' || tool === 'erase') return piece(a, b, m);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 14) || 1, at = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
  for (let k = 0; k < n; k++) { hue = (hue + l / n * .3) % 360; piece(at(k), at(k + 1), m); } // kurze Stücke, damit die Farben weich wechseln
}
function piece(a, b, m) {
  if (!m) return stroke(cx, a, b);
  const w = tool === 'erase' ? 80 : SIZE[tool] || 30, x = Math.floor(Math.max(0, Math.min(a[0], b[0]) - w)), y = Math.floor(Math.max(0, Math.min(a[1], b[1]) - w));
  const u = Math.ceil(Math.min(W, Math.max(a[0], b[0]) + w)) - x, v = Math.ceil(Math.min(H, Math.max(a[1], b[1]) + w)) - y; if (u <= 0 || v <= 0) return;
  tx ||= sheet(); tx.save(); tx.beginPath(); tx.rect(x, y, u, v); tx.clip(); tx.clearRect(x, y, u, v);
  stroke(tx, a, b, true); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(m, x, y, u, v, x, y, u, v); tx.restore();
  cx.globalCompositeOperation = tool === 'erase' ? 'destination-out' : 'source-over';
  cx.drawImage(tx.canvas, x, y, u, v, x, y, u, v); cx.globalCompositeOperation = 'source-over';
}
function stroke(cx, a, b, plain) {
  cx.globalCompositeOperation = tool === 'erase' && !plain ? 'destination-out' : 'source-over';
  cx.strokeStyle = color === 'rainbow' ? `hsl(${hue},92%,56%)` : color; cx.lineWidth = tool === 'erase' ? 80 : SIZE[tool] || 30; cx.lineCap = cx.lineJoin = 'round';
  cx.beginPath(); cx.moveTo(...a); cx.lineTo(...b); cx.stroke(); cx.globalCompositeOperation = 'source-over';
}
function keep() { undo.push(cx.getImageData(0, 0, W, H)); if (undo.length > 8) undo.shift(); }
$('sheet').onpointerdown = e => {
  e.preventDefault(); const p = pos(e);
  if (tool === 'stamp') { if (!pts.size) press(p); return; }
  const at = lab && near(p);
  if (tool === 'fill') { if (!pts.size && (at || !lab)) { keep(); flood(...(at || [p[0] | 0, p[1] | 0])); tone(392, 523); touch(); } return; }
  const m = lab && App.cfg().inside; if (m && !at) return;
  if (!pts.size) keep();
  try { $('sheet').setPointerCapture(e.pointerId); } catch {}
  p.m = m ? mask(at[2]) : null; pts.set(e.pointerId, p); line(p, [p[0] + .1, p[1]], p.m);
};
const pics = {};
async function sticker(src) { // mit weißem Rand wie ein Aufkleber, damit er auf jeder Farbe zu sehen ist
  const i = await load(src), c = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = 280; return c.getContext('2d'); });
  c[0].drawImage(i, 10, 10); c[0].globalCompositeOperation = 'source-in'; c[0].fillStyle = '#fff'; c[0].fillRect(0, 0, 280, 280);
  for (let k = 0; k < 24; k++) c[1].drawImage(c[0].canvas, 8 * Math.cos(k * Math.PI / 12), 8 * Math.sin(k * Math.PI / 12));
  c[1].drawImage(i, 10, 10); return c[1].canvas;
}
async function press([x, y]) {
  const d = doc, k = stamp, i = await (pics[k] ||= sticker(Scenes.url(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="0 0 100 100">${Scenes.S[k][1]}</svg>`)));
  if (doc !== d || pts.size) return; // Bild inzwischen gewechselt
  keep(); cx.drawImage(i, x - 140, y - 140); tone(523, 659); touch();
}
$('sheet').onpointermove = e => {
  let a = pts.get(e.pointerId); if (!a) return;
  const ev = e.getCoalescedEvents?.() || []; for (const q of ev.length ? ev : [e]) { const b = pos(q); b.m = a.m; line(a, b, a.m); a = b; } pts.set(e.pointerId, a);
};
$('sheet').onpointerup = $('sheet').onpointercancel = e => { if (pts.delete(e.pointerId)) touch(); };

let rain = 0;
// Fläche füllen: bis zur Linie des Ausmalbilds oder bis zu einer anderen Farbe.
function flood(sx, sy) {
  if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
  const img = cx.getImageData(0, 0, W, H), px = new Uint32Array(img.data.buffer), d = img.data, ln = lx.getImageData(0, 0, W, H).data;
  const s = (sy * W + sx) * 4, r = d[s], g = d[s + 1], b = d[s + 2], a = d[s + 3];
  if (ln[s + 3] > 110) return;
  const ok = i => { i *= 4; return ln[i + 3] < 110 && (a < 40 ? d[i + 3] < 128 : d[i + 3] > 100 && Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) < 90); };
  const seen = new Uint8Array(W * H), st = [sy * W + sx];
  while (st.length) {
    let i = st.pop(); if (seen[i] || !ok(i)) continue;
    const y = i / W | 0, lo = y * W, hi = lo + W - 1; while (i > lo && !seen[i - 1] && ok(i - 1)) i--;
    let up = false, dn = false;
    for (; i <= hi && !seen[i] && ok(i); i++) {
      seen[i] = 1;
      if (y) { const q = !seen[i - W] && ok(i - W); if (q && !up) st.push(i - W); up = q; }
      if (y < H - 1) { const q = !seen[i + W] && ok(i + W); if (q && !dn) st.push(i + W); dn = q; }
    }
  }
  const c = color === 'rainbow' ? COLORS[rain++ % 9] : color, n = parseInt(c.slice(1), 16), // Regenbogen: jedes Mal die nächste Farbe
    v = (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (seen[y * W + x]) // 3 px Rand, damit kein weißer Saum bleibt
    for (let k = Math.max(0, y - 3); k <= Math.min(H - 1, y + 3); k += 3) for (let m = Math.max(0, x - 3); m <= Math.min(W - 1, x + 3); m += 3) px[k * W + m] = v;
  cx.putImageData(img, 0, 0);
}

async function gallery() {
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  const mine = await DB.all('paint').catch(() => []), box = $('gallery'); box.replaceChildren();
  const add = (src, label, fn, del) => {
    const d = document.createElement('div'); d.className = 'pic'; const b = document.createElement('button'); b.setAttribute('aria-label', label);
    if (src) { const i = new Image(); i.src = src; i.alt = ''; b.append(i); } else b.innerHTML = '<span class="blank">' + Scenes.icons.paint + '</span>';
    b.onclick = () => { tone(440, 550); fn(); }; d.append(b);
    if (del) { const x = document.createElement('button'); x.className = 'x'; x.textContent = '×'; x.setAttribute('aria-label', 'Bild löschen, gedrückt halten'); hold(x, del); d.append(x); }
    box.append(d);
  };
  add('', 'Leeres Blatt', () => start(null));
  for (const p of mine) { const u = URL.createObjectURL(p.thumb); urls.push(u); add(u, 'Mein Bild', () => start(null, p), async () => { await DB.del('paint', p.id); gallery(); }); }
  for (const k in Scenes.C) add(Scenes.url(Scenes.wrap(Scenes.C[k])), 'Ausmalbild ' + k, () => start(k));
  $('studio').hidden = true; box.hidden = false;
}
screens.paint = {
  open() { show('paint'); gallery(); },
  async back() { if ($('studio').hidden) return home(); await save(); doc = null; gallery(); }
};
}
