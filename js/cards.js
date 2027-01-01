// Eigene Kartenfotos: abfotografieren, auf dem Gerät ablegen, im Kartenspiel zeigen.
// Eigene Datenbank, damit Malen und Puzzeln davon unberührt bleiben.
{
const { $, tone } = App, cfg = App.cfg;
const LIST = [...Engine.COLORS.flatMap(c => [0, 1, 2, 3, 4, 5, 6, 7, 8, 'skip', 'rev', 'd1', 'd2'].map(v => ({ c, v }))), { c: null, v: 'wild' }, { c: null, v: 'back' }];
const key = k => (k.c || 'x') + '-' + k.v, label = k => k.v === 'back' ? 'Rückseite' : Art.label(k);
const urls = new Map(); // Kartenschlüssel -> Bildadresse
const W = 448, H = 696; // Uno-Karten sind 56 x 87 mm

const open = new Promise(res => {
  try {
    const r = indexedDB.open('spielkarten', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('foto', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null);
  } catch { res(null); }
});
const run = async (mode, f) => {
  const d = await open; if (!d) throw new Error('kein Speicher');
  return new Promise((ok, no) => { const t = d.transaction('foto', mode), q = f(t.objectStore('foto')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); });
};
const setUrl = (id, blob) => { const old = urls.get(id); if (old) URL.revokeObjectURL(old); blob ? urls.set(id, URL.createObjectURL(blob)) : urls.delete(id); };
const img = id => `<img class="foto" alt="" draggable="false" src="${urls.get(id)}">`;
Art.photo = k => cfg().photos && urls.has(key(k)) ? img(key(k)) : null;
function sync() { document.body.classList.toggle('fotos', !!cfg().photos && urls.size > 0); App.redraw(); }

// ---------- Kamera ----------
let at = 0, stream = null, src = null, zoom = 1, off = [0, 0], isOpen = false, saving = false, turn = 0;
const box = document.createElement('div'); box.id = 'cam'; box.hidden = true;
box.innerHTML = `<div class="camhead"><b id="cam-t" role="status"></b><button type="button" id="cam-x">Fertig</button></div>
<div id="view"><div id="frame"></div><p id="cam-m" role="status"></p></div>
<div class="camrow"><label class="add">Foto wählen<input type="file" accept="image/*" id="cam-f"></label>
<button type="button" class="big" id="shot">Aufnehmen</button><label class="zoom">Zoom<input type="range" id="cam-z" min="1" max="6" step="0.02" value="1"></label></div>
<div id="strip"></div>`;
document.body.append(box);
const size = () => src.videoWidth ? [src.videoWidth, src.videoHeight] : [src.naturalWidth || 0, src.naturalHeight || 0];
function place() { // Kamerabild füllt den Sucher, ein gewähltes Foto mindestens den Rahmen; dazu Zoom und Verschieben
  if (!src) return; const [w, h] = size(), v = $('view'), m = stream ? v : $('frame'); if (!w) return;
  const f = Math.max(m.clientWidth / w, m.clientHeight / h) * zoom, mx = Math.max(0, (w * f - m.clientWidth) / 2), my = Math.max(0, (h * f - m.clientHeight) / 2);
  off = [Math.max(-mx, Math.min(mx, off[0])), Math.max(-my, Math.min(my, off[1]))];
  Object.assign(src.style, { width: w * f + 'px', height: h * f + 'px', left: (v.clientWidth - w * f) / 2 + off[0] + 'px', top: (v.clientHeight - h * f) / 2 + off[1] + 'px' });
}
function use(el) { if (src) { if (src.src) URL.revokeObjectURL(src.src); src.remove(); } src = el; off = [0, 0]; zoom = 1; $('cam-z').value = 1; if (el) { $('view').prepend(el); place(); } $('shot').disabled = !el; }
function stop() { turn++; stream?.getTracks().forEach(t => t.stop()); stream = null; }
async function camera() {
  stop(); use(null); const my = turn; $('cam-m').textContent = 'Kamera startet …';
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } });
    if (my !== turn || !isOpen) return st.getTracks().forEach(t => t.stop());
    stream = st; const v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = st;
    v.onloadedmetadata = v.onresize = place; await v.play(); if (my !== turn) return; use(v); $('cam-m').textContent = '';
  } catch { if (my === turn) $('cam-m').textContent = 'Die Kamera ist nicht erlaubt oder nicht verfügbar. Du kannst stattdessen ein Foto wählen.'; }
}
function strip() {
  $('strip').innerHTML = LIST.map((k, i) => `<button type="button" class="card ${urls.has(key(k)) ? 'done' : ''}" data-i="${i}" aria-label="${label(k)}${urls.has(key(k)) ? ', fotografiert' : ''}">${urls.has(key(k)) ? img(key(k)) : k.v === 'back' ? Art.drawnBack : Art.drawn(k)}</button>`).join('');
}
function aim(i) {
  at = i; $('cam-t').textContent = `${label(LIST[i])} (${urls.size === LIST.length ? 'alle fertig' : `${urls.size} von ${LIST.length} fertig`})`;
  [...$('strip').children].forEach((b, j) => b.toggleAttribute('aria-current', j === i));
  const b = $('strip').children[i]; $('strip').scrollLeft = b.offsetLeft - ($('strip').clientWidth - b.offsetWidth) / 2;
}
const firstOpen = from => { for (let n = 0; n < LIST.length; n++) { const i = (from + n) % LIST.length; if (!urls.has(key(LIST[i]))) return i; } return Math.min(from, LIST.length - 1); };
function start() { isOpen = true; box.hidden = false; strip(); aim(firstOpen(0)); camera(); }
function close() { isOpen = false; stop(); use(null); box.hidden = true; sync(); manage($('mycards')); }
$('cam-x').onclick = close;
$('strip').onclick = e => { const b = e.target.closest('button'); if (b) aim(+b.dataset.i); };
$('cam-z').oninput = e => { const z = +e.target.value; off = off.map(o => o * z / zoom); zoom = z; place(); };
$('cam-f').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const im = new Image(), u = URL.createObjectURL(f);
  im.onload = () => { if (!isOpen) return URL.revokeObjectURL(u); stop(); use(im); $('cam-m').textContent = ''; };
  im.onerror = () => { URL.revokeObjectURL(u); $('cam-m').textContent = 'Dieses Bild lässt sich nicht öffnen.'; }; im.src = u;
};
let drag = null;
$('view').onpointerdown = e => { drag = [e.clientX - off[0], e.clientY - off[1]]; $('view').setPointerCapture(e.pointerId); };
$('view').onpointermove = e => { if (drag) { off = [e.clientX - drag[0], e.clientY - drag[1]]; place(); } };
$('view').onpointerup = $('view').onpointercancel = () => drag = null;
$('shot').onclick = async () => {
  if (!src || saving || !size()[0]) return; saving = true;
  const chosen = !stream, i = at;
  try {
    const a = $('frame').getBoundingClientRect(), b = src.getBoundingClientRect(), [w, h] = size(), q = w / b.width;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    c.getContext('2d').drawImage(src, (a.left - b.left) * q, (a.top - b.top) * q, a.width * q, a.height * q, 0, 0, W, H);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)); if (!blob) throw new Error('kein Bild');
    await run('readwrite', s => s.put({ id: key(LIST[i]), blob }));
    setUrl(key(LIST[i]), blob); tone(660, 880); $('frame').classList.remove('snap'); void $('frame').offsetWidth; $('frame').classList.add('snap');
    strip(); aim(firstOpen((i + 1) % LIST.length)); $('cam-m').textContent = '';
    if (chosen && isOpen) camera();
  } catch { $('cam-m').textContent = 'Das Foto wurde nicht gespeichert. Vielleicht ist der Speicher voll.'; }
  saving = false;
};
addEventListener('resize', () => isOpen && place());
document.addEventListener('visibilitychange', () => { if (isOpen && !document.hidden && (stream || !src)) camera(); });

// ---------- Einstellungen ----------
function manage(el) {
  if (!el) return; const n = urls.size;
  el.innerHTML = `<p class="note">${n ? `${n} von ${LIST.length} Karten sind fotografiert. Fehlende Karten bleiben gezeichnet.` : 'Fotografiere deine echten Karten nacheinander ab.'} Die Fotos bleiben auf diesem Gerät und werden nirgends hochgeladen.</p>
  <button type="button" class="add" id="c-go">${n ? 'Weiter fotografieren' : 'Karten fotografieren'}</button>${n ? ' <button type="button" class="add soft" id="c-del">Alle Fotos löschen</button>' : ''}`;
  $('c-go').onclick = start;
  if (n) $('c-del').onclick = async e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Wirklich alle löschen?'; return; }
    await run('readwrite', s => s.clear()).then(() => { [...urls.keys()].forEach(k => setUrl(k)); sync(); }).catch(() => {}); manage(el);
  };
}
App.screens.cards = { manage, sync };
run('readonly', s => s.getAll()).then(a => { a.forEach(o => setUrl(o.id, o.blob)); if (a.length) sync(); }).catch(() => {});
}
