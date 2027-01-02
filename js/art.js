// Alle Bilder sind selbst gezeichnete SVGs, damit nichts nachgeladen werden muss.
const Art = (() => {
  const c = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
  const e = (x, y, rx, ry, f, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${rot} ${x} ${y})"/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const ln = (d, w = 3, s = '#2b2340') => p(d, 'none', `stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
  const eyes = (y = 50, dx = 15, r = 5) => [50 - dx, 50 + dx].map(x => c(x, y, r, '#2b2340') + c(x + r * .35, y - r * .4, r * .35, '#fff')).join('');
  const smile = (y = 68, w = 8) => ln(`M${50 - w} ${y}q${w} ${w} ${w * 2} 0`);
  const cheeks = (y = 62, dx = 25) => c(50 - dx, y, 5, '#ff8fa3', 'opacity=".6"') + c(50 + dx, y, 5, '#ff8fa3', 'opacity=".6"');
  const two = f => f(1) + `<g transform="translate(100 0) scale(-1 1)">${f(-1)}</g>`;
  const A = {
    turtle: e(50, 62, 42, 30, '#3f8f4f') + e(50, 58, 34, 23, '#6cbf5c') + ln('M50 36v44M30 44l8 28M70 44l-8 28M18 60h64', 3, '#3f8f4f') + c(50, 42, 24, '#a8dd7d') + eyes(38, 10, 4.5) + smile(49, 7) + cheeks(46, 17),
    lion: Array.from({ length: 12 }, (_, i) => c(50 + 34 * Math.cos(i * .5236), 51 + 34 * Math.sin(i * .5236), 13, '#c9661c')).join('') + c(50, 52, 31, '#ffc65c') + e(50, 64, 13, 10, '#fff0cf') + eyes(47, 13) + p('M44 57h12l-6 7z', '#7a3d14') + smile(66, 6),
    elephant: two(() => e(19, 46, 19, 25, '#7f93b8') + e(20, 46, 12, 17, '#f5b5c8')) + c(50, 47, 29, '#a3b5d6') + eyes(42, 13) + ln('M50 55v18q0 14 13 11', 15, '#a3b5d6') + ln('M44 64h12M44 72h12', 2, '#7f93b8') + cheeks(55, 20),
    frog: two(() => c(28, 27, 15, '#56b848') + c(28, 26, 10, '#fff') + c(30, 27, 5, '#2b2340')) + e(50, 57, 39, 31, '#56b848') + e(50, 70, 27, 15, '#b9e89a') + ln('M27 60q23 20 46 0', 3.5) + cheeks(55, 31),
    pig: two(() => p('M17 15l26 10-18 20z', '#ee7f9d')) + c(50, 53, 36, '#ffacc0') + e(50, 61, 16, 12, '#f47f9f') + e(44, 61, 3, 5, '#9c3c59') + e(56, 61, 3, 5, '#9c3c59') + eyes(44, 17) + smile(76, 7),
    panda: two(() => c(21, 24, 14, '#2b2340')) + c(50, 53, 37, '#fff') + two(() => e(34, 49, 10, 13, '#2b2340', 25)) + c(35, 49, 4.5, '#fff') + c(65, 49, 4.5, '#fff') + e(50, 62, 6, 4.5, '#2b2340') + smile(69, 7),
    cat: two(() => p('M15 12l30 15-25 24z', '#8c8ca6') + p('M21 21l15 9-12 11z', '#ffb3c4')) + c(50, 54, 35, '#a6a6c0') + ln('M50 21v11M40 23l3 9M60 23l-3 9', 4, '#77779a') + eyes(50, 15, 5.5) + p('M45 60h10l-5 6z', '#ff7f9c') + ln('M50 66q-6 8-12 2M50 66q6 8 12 2') + ln('M12 58l15 3M12 69l15-2M88 58l-15 3M88 69l-15-2', 2),
    penguin: c(50, 52, 39, '#2e3a66') + two(() => e(37, 54, 17, 23, '#fff')) + e(50, 69, 24, 15, '#fff') + eyes(47, 13) + p('M39 58q11-8 22 0-11 14-22 0z', '#ff9f1c') + cheeks(66, 23),
    monkey: two(() => c(13, 51, 13, '#8a5433') + c(14, 51, 7.5, '#f2c49b')) + c(50, 50, 37, '#8a5433') + two(() => c(38, 46, 14, '#f2c49b')) + e(50, 66, 25, 17, '#f2c49b') + eyes(46, 11) + ln('M47 58h.1M53 58h.1', 3.5, '#8a5433') + smile(67, 11),
    bear: two(() => c(21, 23, 15, '#8f5a32') + c(22, 24, 8, '#dba777')) + c(50, 53, 38, '#b0743f') + e(50, 65, 17, 13, '#f0cfa4') + e(50, 59, 6.5, 4.5, '#2b2340') + eyes(47, 16) + smile(67, 7),
    rabbit: two(() => e(33, 26, 9, 24, '#f6f0ff', -8) + e(33, 27, 4.5, 17, '#ffb3c4', -8)) + c(50, 62, 32, '#f6f0ff') + eyes(58, 14) + e(50, 67, 4.5, 3.5, '#ff7f9c') + p('M45 74h10v8h-10z', '#fff', 'stroke="#c9bfe0"') + ln('M50 71v10M42 73q4 3 8 0 4 3 8 0', 2) + cheeks(68, 22),
    tiger: two(() => c(22, 22, 13, '#f08a24') + c(23, 23, 7, '#fff0dc')) + c(50, 53, 37, '#f79a32') + two(() => e(39, 67, 14, 12, '#fff5e6')) + ln('M50 17v13M39 20l3 10M61 20l-3 10M14 48l13 3M14 62l12-1M86 48l-13 3M86 62l-12-1', 5, '#3b2a2a') + eyes(48, 15, 5.5) + p('M43 58h14l-7 8z', '#e8607c') + ln('M50 65q-6 8-12 2M50 65q6 8 12 2'),
    giraffe: two(() => ln('M39 22V8', 5, '#c98a2b') + c(39, 8, 5.5, '#7a4a1e') + e(17, 37, 14, 7, '#f2bd4b', 20)) + e(50, 46, 29, 32, '#ffd067') + c(33, 28, 6, '#c9822b') + c(67, 30, 7, '#c9822b') + c(50, 22, 5, '#c9822b') + e(50, 71, 25, 19, '#fff0cf') + eyes(46, 15, 5.5) + c(42, 65, 2.5, '#8a5a2b') + c(58, 65, 2.5, '#8a5a2b') + smile(76, 8) + cheeks(58, 27),
    fox: two(() => p('M12 10l30 18-24 24z', '#d9541e') + p('M19 21l15 10-12 12z', '#4a2a2a')) + p('M12 42q38-36 76 0-4 34-38 48Q16 76 12 42z', '#f47a2c') + two(() => p('M14 52q22-2 36 38-32-12-36-38z', '#fff5ea')) + eyes(50, 15) + e(50, 79, 6, 5, '#2b2340')
  };
  const ORDER = ['turtle', 'lion', 'elephant', 'frog', 'giraffe', 'panda', 'tiger', 'penguin', 'monkey'];
  const HEX = { red: '#e5383b', yellow: '#ffc21a', green: '#2fa84f', blue: '#2079e0' };
  const COLORNAME = { red: 'Rot', yellow: 'Gelb', green: 'Grün', blue: 'Blau' };
  const face = n => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">${A[n]}</svg>`;
  const txt = (x, y, s, t, f, more = '') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" fill="${f}" text-anchor="middle" font-family="ui-rounded,'SF Pro Rounded',Nunito,system-ui,sans-serif" ${more}>${t}</text>`;
  const skip = s => `<circle cx="50" cy="50" r="36" fill="none" stroke="${s}" stroke-width="13"/><path d="M25 75 75 25" stroke="${s}" stroke-width="13"/>`;
  const rev = s => `<g fill="none" stroke="${s}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M14 66V50q0-16 16-16h50M64 16l18 18-18 18"/><path d="M86 48v10q0 16-16 16H20M36 56 18 74l18 18"/></g>`;
  const wild = '<path d="M50 50V8a42 42 0 0 1 42 42z" fill="#ffc21a"/><path d="M50 50h42a42 42 0 0 1-42 42z" fill="#2fa84f"/><path d="M50 50v42A42 42 0 0 1 8 50z" fill="#2079e0"/><path d="M50 50H8A42 42 0 0 1 50 8z" fill="#e5383b"/>';
  const RAYS = `<g fill="#fff" opacity=".16">${Array.from({ length: 12 }, (_, i) => `<path d="M50 79 41 -41h18z" transform="rotate(${i * 30} 50 79)"/>`).join('')}</g>`;
  function inner(k, v) {
    const ink = k.c === 'yellow' ? '#3a2c00' : '#fff';
    const bg = k.c ? HEX[k.c] : '#26263f';
    const at = (g, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
    const twice = g => g + `<g transform="rotate(180 50 70)">${g}</g>`; // Ecken oben links und unten rechts
    const edge = 'stroke="#26263f" stroke-width="2.5"';
    let mid, tag;
    if (typeof v === 'number') { // großes Tier mit weißem Rand wie ein Aufkleber, damit es auf jeder Farbe gut zu sehen ist
      const a = A[ORDER[v]];
      mid = RAYS + at(`<g stroke="#fff" stroke-width="9" stroke-linejoin="round">${a}</g>${a}`, 7, 31, .86);
      tag = txt(17, 33, 36, v, ink) + `<g transform="rotate(180 50 70)">${txt(12, 23, 24, v, ink)}</g>`;
    } else if (v === 'd1' || v === 'd2') {
      const one = (x, y, r, f) => `<g transform="rotate(${r} ${x + 17} ${y + 24})"><rect x="${x}" y="${y}" width="34" height="48" rx="6" fill="#fff" ${edge}/><rect x="${x + 4}" y="${y + 4}" width="26" height="40" rx="3" fill="${f}"/></g>`;
      const [f1, f2] = Object.keys(HEX).filter(n => n !== k.c).map(n => HEX[n]);
      mid = RAYS + (v === 'd1' ? one(33, 46, 0, f1) : one(20, 48, -12, f1) + one(46, 44, 10, f2));
      tag = twice(txt(24, 31, 30, v === 'd1' ? '+1' : '+2', ink));
    } else {
      const g = v === 'skip' ? skip(ink) : v === 'rev' ? rev(ink) : `<circle cx="50" cy="50" r="48" fill="#fff"/>${wild}`;
      mid = (k.c ? RAYS : '') + at(g, 11, 31, .78); tag = twice(at(g, 6, 6, .25));
    }
    return `<svg viewBox="0 0 100 140" aria-hidden="true"><path fill="${bg}" d="M0 0h100v140H0z"/>${mid}${tag}</svg>`;
  }
  const back = `<svg viewBox="0 0 100 140" aria-hidden="true"><path fill="#212a6b" d="M0 0h100v140H0z"/><circle cx="50" cy="112" r="62" fill="#4350a8"/><circle cx="74" cy="34" r="12" fill="#ffe7ad"/><path d="M20 78l60-20-22 40-12-12z" fill="#fff"/><path d="M46 86l34-28-27 33z" fill="#c9c6ee"/></svg>`;
  const ring = `<svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 62A33 33 0 1 1 50 83M34 69 19 61 10 76"/></svg>`;
  const names = { skip: 'Aussetzen', rev: 'Richtungswechsel', d1: 'Zieh eine', d2: 'Zieh zwei', wild: 'Farbe wünschen' };
  const label = k => (k.c ? COLORNAME[k.c] + ' ' : '') + (names[k.v] ?? k.v);
  // photo(k) liefert ein eigenes Kartenfoto oder null (siehe cards.js)
  return { raw: A, face, photo: () => null, drawn: k => inner(k, k.v), drawnBack: back,
    card(k) { return this.photo(k) || inner(k, k.v); }, get back() { return this.photo({ c: null, v: 'back' }) || back; }, ring, label, HEX, COLORNAME };
})();
