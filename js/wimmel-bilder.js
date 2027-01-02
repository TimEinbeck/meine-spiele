// Wimmelbilder: drei Hintergründe (1200x720) und alle Suchdinge (je 100x100), alles selbst gezeichnet.
const Wimmelbilder = (() => {
  const P = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const K = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
  const E = (x, y, a, b, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`;
  const R = (x, y, w, h, r, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;
  const Z = (d, s, w = 4) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const G = (g, x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${g}</g>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const INK = '#2b2340';
  const eye = (x, y, r = 4) => K(x, y, r, INK) + K(x + r * .35, y - r * .4, r * .35, '#fff');
  const wheel = (x, y, r) => K(x, y, r, INK) + K(x, y, r * .45, '#cfd3e6');

  // Ganzes Tier: Kopf aus art.js auf einem kleinen Körper.
  const beast = (n, body, belly, tail = '') => tail + E(36, 94, 11, 6, body) + E(64, 94, 11, 6, body) + E(50, 76, 25, 21, body) + E(50, 80, 15, 14, belly) +
    E(26, 74, 7, 13, body, 25) + E(74, 74, 7, 13, body, -25) + G(Art.raw[n], 16, -3, .68);

  const SKIN = ['#ffd9b8', '#f2bd94', '#c98a5c', '#8f5a3a'], HAIR = ['#3b2a24', '#7a4a22', '#e8b64c', '#c9562b', '#1d1a2b', '#b9b6c9'];
  const WEAR = ['#e5383b', '#ffc21a', '#2fa84f', '#2079e0', '#a04fd0', '#ff8a1f', '#ff7eb6', '#1fa6a0', '#f4f4ff'], PANTS = ['#35406f', '#6a5a8c', '#8a6a4a', '#4a7a6a', '#4f5468'];
  function body({ skin, hair, top, legs, style, arm, bare }) {
    const h = [P('M31 24q0-21 19-21t19 21q-8-10-19-10t-19 10z', hair), P('M30 46q-4-43 20-43t20 43h-9V20q-11-6-22 0v26z', hair), K(50, 3, 8, hair) + P('M31 24q0-20 19-20t19 20q-8-9-19-9t-19 9z', hair),
      P('M31 21q0-18 19-18t19 18z', legs) + R(28, 18, 36, 6, 3, legs), P('M31 25q-2-20 19-22 21 2 19 22-6-6-6-11-14 6-26 0 0 5-6 11z', hair) + K(28, 30, 7, hair) + K(72, 30, 7, hair)][style];
    const a = arm ? Z('M34 50 20 36M66 50l12 16', skin, 8) : Z('M34 50 24 66M66 50l10 16', skin, 8);
    return Z('M43 72v20M57 72v20', bare ? skin : legs, 10) + E(41, 96, 8, 4, INK) + E(59, 96, 8, 4, INK) + a + P('M34 52q0-10 16-10t16 10v24H34z', top) + (bare ? P('M34 66h32v14H52l-2-5-2 5H34z', legs) : '') +
      K(50, 25, 18, skin) + h + K(43, 27, 2.6, INK) + K(57, 27, 2.6, INK) + Z('M45 34q5 4 10 0', INK, 2.4) + K(38, 32, 3, '#ff8fa3', 'opacity=".5"') + K(62, 32, 3, '#ff8fa3', 'opacity=".5"');
  }
  const pick = (r, a) => a[r() * a.length | 0];
  const person = (r, kind) => {
    const back = kind === 'flughafen' && r() < .35 ? R(26, 44, 48, 30, 10, pick(r, WEAR.slice(0, 8))) : '';
    return back + body({ skin: pick(r, SKIN), hair: pick(r, HAIR), top: pick(r, WEAR), legs: pick(r, PANTS), style: r() * 5 | 0, arm: r() < .4, bare: kind === 'strand' }) +
      (kind === 'dschungel' ? P('M22 20q28-12 56 0-4 5-28 5t-28-5z', '#c9a45c') + P('M34 17q0-17 16-17t16 17z', '#dbb970') : '');
  };
  const case_ = f => Z('M38 26V12h24v14', '#5a5f73', 5) + R(18, 26, 64, 62, 10, f) + Z('M34 36v42M50 36v42M66 36v42', '#00000030', 4) + wheel(30, 92, 6) + wheel(70, 92, 6) + K(30, 36, 5, '#fff', 'opacity=".5"');
  const shell = f => P('M50 86Q4 62 14 34q8-16 20-10 6-14 16-14t16 14q12-6 20 10 10 28-36 52z', f) + Z('M50 82V18M46 80 28 30M54 80l18-50M42 78 16 44M58 78l26-34', '#ffffffa0', 4) + P('M38 80h24l-4 12H42z', f);
  const fly_ = (a, b) => E(28, 34, 22, 26, a, -25) + E(72, 34, 22, 26, a, 25) + E(33, 70, 16, 18, b, 20) + E(67, 70, 16, 18, b, -20) + K(27, 32, 8, '#fff', 'opacity=".7"') + K(73, 32, 8, '#fff', 'opacity=".7"') + Z('M47 20Q42 8 34 8M53 20q5-12 13-12', INK, 3) + E(50, 52, 6, 32, INK);

  // Schlüssel: [Name mit Artikel, Ort, Bild]. Orte: o = oben, w = Mitte (Rollfeld/Wasser), u = unten
  const pinguin = ['der Pinguin', 'u', beast('penguin', '#2e3a66', '#fff') + Z('M22 78v-8', '#8a5433', 3)];
  const ballon = ['der Ballon', 'o', P('M30 56 42 78M70 56 58 78', 'none', `stroke="#7a4a22" stroke-width="2.5"`) + K(50, 34, 32, '#e5383b') + P('M50 2q-20 32 0 64 20-32 0-64z', '#ffc21a') + P('M50 2q-44 24-20 54 4 8 20 10-34-32 0-64zM50 2q44 24 20 54-4 8-20 10 34-32 0-64z', '#2079e0') + R(39, 77, 22, 18, 4, '#b0743f') + Z('M40 84h20', '#7a4a22', 2.5)];
  const I = {
    flughafen: {
      flugzeug: ['das Flugzeug', 'o', Scenes.S.flugzeug[1]],
      hubschrauber: ['der Hubschrauber', 'o', P('M58 42 92 36l4-14 4 1-1 24-40 12z', '#1f8f4a') + P('M8 56q2-26 34-26 28 0 28 24 0 20-26 20H26Q8 74 8 56z', '#2fa84f') + P('M12 54q4-18 26-19v19z', '#bfe8ff') + R(44, 38, 14, 14, 3, '#bfe8ff') + R(38, 18, 5, 14, 1, INK) + R(2, 15, 78, 6, 3, INK) + Z('M24 74v8M54 74v8M14 84h54', INK, 4)],
      ballon,
      bus: ['der Bus', 'w', R(3, 22, 94, 56, 10, '#ffc21a') + many(4, i => R(9 + i * 20, 31, 16, 18, 3, '#bfe8ff')) + R(88, 31, 9, 22, 2, '#bfe8ff') + P('M3 58h94v8H3z', '#e07a00') + wheel(24, 78, 11) + wheel(74, 78, 11)],
      feuerwehr: ['das Feuerwehrauto', 'w', P('M4 24 70 12l2 7L6 31z', '#dfe3ef') + Z('M20 22l2 6M34 19l2 6M48 17l2 6', '#8d93a8', 3) + R(3, 32, 64, 42, 4, '#e5383b') + P('M67 32h16l14 20v22H67z', '#c9252b') + P('M72 38h9l9 14H72z', '#bfe8ff') + R(72, 24, 10, 8, 3, '#2079e0') + R(10, 40, 16, 16, 3, '#ffd9d9') + R(32, 40, 16, 16, 3, '#ffd9d9') + P('M3 62h94v5H3z', '#fff') + wheel(22, 76, 11) + wheel(78, 76, 11)],
      rucksack: ['der Rucksack', 'u', Z('M40 18q0-12 10-12t10 12', '#1b6b3a', 5) + R(12, 48, 16, 30, 7, '#1f8f4a') + R(72, 48, 16, 30, 7, '#1f8f4a') + P('M22 42q0-28 28-28t28 28v42q0 10-10 10H32q-10 0-10-10z', '#2fa84f') + R(30, 56, 40, 28, 7, '#ffc21a') + Z('M34 66h32', '#c98a00', 4) + R(44, 62, 12, 9, 3, '#fff') + Z('M30 40h40', '#1b6b3a', 4)],
      teddy: ['der Teddy', 'u', beast('bear', '#b0743f', '#f0cfa4') + P('M50 62 34 54v16zM50 62l16-8v16z', '#e5383b') + K(50, 62, 4, '#a62c27')],
      pilot: ['der Pilot', 'u', body({ skin: SKIN[1], hair: HAIR[0], top: '#27348b', legs: '#1d2560', style: 0 }) + P('M46 42h8l-4 7zM48 49h4l2 14-4 4-4-4z', '#fff') + Z('M22 62l7 3M71 65l7-3', '#ffc21a', 4) + P('M28 14Q30 0 50 0t22 14z', '#27348b') + R(30, 12, 40, 6, 2, '#1d2560') + P('M32 18q18-5 36 0-18 8-36 0z', INK) + P('M50 2l3 5 5 .5-4 3.500 1 5-5-3-5 3 1-5-4-3.500 5-.5z', '#ffc21a')],
      hund: ['der Hund', 'u', Z('M76 78q16-2 14-18', '#a8683a', 7) + E(36, 94, 11, 6, '#c98a55') + E(64, 94, 11, 6, '#c98a55') + E(50, 76, 25, 21, '#c98a55') + E(50, 80, 15, 14, '#fff3e2') + K(50, 36, 28, '#c98a55') + E(21, 38, 10, 22, '#7a4a28', 12) + E(79, 38, 10, 22, '#7a4a28', -12) + E(50, 46, 16, 12, '#fff3e2') + E(50, 41, 7, 5, INK) + eye(39, 31, 4.5) + eye(61, 31, 4.5) + P('M46 52h8v6q-4 6-8 0z', '#ff7f9c') + R(32, 60, 36, 6, 3, '#e5383b') + K(50, 67, 5, '#ffc21a')],
      schirm: ['der Regenschirm', 'u', Z('M50 46v40q0 9 9 9t8-9', '#7a4a22', 5) + P('M4 50Q8 10 50 10t46 40q-8-9-15 0-8-9-16 0-7-9-15 0-8-9-15 0-8-9-16 0-7-9-15 0z', '#a04fd0') + P('M35 50Q36 20 50 10q14 10 15 40-7-9-15 0-8-9-15 0z', '#d49bf0') + Z('M50 10V4', '#7a4a22', 4)],
      kinderwagen: ['der Kinderwagen', 'u', Z('M82 42 96 24', '#5a5f73', 5) + P('M14 44h72q-4 30-30 30H42Q18 74 14 44z', '#1fa6a0') + P('M14 44Q14 12 48 10v34z', '#17807b') + Z('M14 44Q28 20 48 10M30 44q4-20 18-34', '#8fe0da', 3) + K(60, 38, 11, SKIN[0]) + K(56, 37, 1.8, INK) + K(64, 37, 1.8, INK) + Z('M57 42q3 3 6 0', INK, 2) + P('M48 44h38q-1 8-4 13H52z', '#ffe27a') + Z('M34 72l-6 12M66 72l6 12', '#5a5f73', 4) + wheel(28, 86, 10) + wheel(72, 86, 10)],
      kamera: ['die Kamera', 'u', R(34, 16, 32, 16, 5, '#4f5468') + R(6, 26, 88, 58, 12, '#35384d') + P('M6 46h88v20H6z', '#e5383b') + K(50, 56, 23, '#cfd3e6') + K(50, 56, 17, '#26263f') + K(50, 56, 10, '#2079e0') + K(45, 50, 4, '#fff') + R(74, 32, 12, 8, 2, '#ffe27a') + R(14, 20, 14, 7, 3, '#e5383b')],
      kopfhoerer: ['der Kopfhörer', 'u', Z('M16 62V50a34 34 0 0 1 68 0v12', '#ff7eb6', 9) + R(6, 50, 20, 36, 9, '#a04fd0') + R(74, 50, 20, 36, 9, '#a04fd0') + R(20, 52, 9, 32, 4, INK) + R(71, 52, 9, 32, 4, INK)],
      kaktus: ['der Kaktus', 'u', Z('M50 62V20', '#2fa84f', 22) + Z('M44 52H24V36M56 44h20V28', '#2fa84f', 12) + Z('M46 18v40M54 18v40', '#8fd98a', 2.5) + K(50, 9, 7, '#ff7eb6') + P('M28 62h44l-6 32H34z', '#d8693a') + R(25, 58, 50, 10, 3, '#b8502a')],
      wecker: ['der Wecker', 'u', Z('M30 84l-8 10M70 84l8 10', '#8a5433', 6) + K(26, 20, 13, '#ffc21a') + K(74, 20, 13, '#ffc21a') + K(50, 54, 37, '#2079e0') + K(50, 54, 29, '#fff') + Z('M50 54V36M50 54l13 8', INK, 5) + many(4, i => `<circle cx="50" cy="30" r="2.500" fill="${INK}" transform="rotate(${i * 90} 50 54)"/>`) + K(50, 54, 4, '#e5383b')],
      pinguin: [pinguin[0], 'u', pinguin[2] + R(72, 72, 24, 22, 4, '#ffc21a') + Z('M79 72v-6h10v6', '#c98a00', 3)],
    },
    strand: {
      moewe: ['die Möwe', 'o', P('M44 52Q24 16 2 26q20 6 28 34zM54 50Q66 10 96 14 76 26 72 58z', '#cfd6ea') + E(50, 60, 27, 15, '#fff', -8) + P('M22 66 6 74l20 2z', '#9aa3c0') + K(74, 50, 12, '#fff') + eye(77, 47, 3) + P('M84 49l14 4-14 5z', '#ff9f1c')],
      drachen: ['der Drachen', 'o', Z('M50 76q-16 6-4 12t-8 10', '#2b2340', 2.5) + P('M50 2 82 34 50 78 18 34z', '#ffc21a') + P('M50 2v32H18zM50 34v44l32-44z', '#e5383b') + eye(41, 40, 3.5) + eye(59, 40, 3.5) + Z('M43 50q7 6 14 0', INK, 3) + P('M44 86l-10-4v9zM44 86l10-4v9z', '#2079e0')],
      ballon,
      segelboot: ['das Segelboot', 'w', R(47, 6, 5, 66, 2, '#7a4a22') + P('M55 10q34 26 34 54H55z', '#ff8a1f') + P('M44 18Q16 42 14 64h30z', '#fff') + P('M6 70h88q-8 22-24 22H28Q12 92 6 70z', '#e5383b') + P('M10 78h80l-3 6H13z', '#fff')],
      delfin: ['der Delfin', 'w', P('M6 74Q2 54 22 34 44 12 72 24q12 6 24 20-14 2-26 0Q56 56 40 54 26 54 22 72l8 14q-14-2-16-8-8 4-14-2z', '#5b9be0') + P('M70 44Q56 56 40 54q-8 0-13 7 4-16 22-16z', '#dff0ff') + P('M40 22Q36 6 24 6q6 10 4 22z', '#3f7cc4') + P('M50 50q0 14-12 18 0-10 2-16z', '#3f7cc4') + eye(70, 33, 3.5) + Z('M78 42q8 2 14 1', '#3f7cc4', 2)],
      wal: ['der Wal', 'w', Z('M40 26V12M40 14Q30 2 24 12M40 14q10-12 16-2', '#bfe8ff', 5) + P('M4 62q0-34 38-34 32 0 38 26 8-4 6-20-10-4-12-14 14-2 18 8 8-6 8-10 4 10-4 18-2 52-46 52Q4 88 4 62z', '#35569c') + P('M6 68q24 10 58 4-6 16-22 16Q12 88 6 68z', '#dfe9ff') + Z('M16 74l6 10M28 76l4 11M40 76l2 11', '#a9bbe0', 2.5) + eye(24, 56, 4)],
      ente: ['die Badeente', 'w', P('M10 56q14 6 24-2h40q20-2 22-16 6 48-38 50Q12 88 10 56z', '#ffd21f') + K(34, 34, 24, '#ffd21f') + P('M2 36q12-10 20 0-6 12-20 8z', '#ff8a1f') + eye(34, 27, 4.5) + P('M50 62q18 12 34-4-6 22-22 20-10-2-12-16z', '#f0b400')],
      krebs: ['der Krebs', 'u', Z('M24 66 8 74M26 74 14 88M76 66l16 8M74 74l12 14M24 54 14 40M76 54l10-14', '#c9252b', 5) + P('M14 42Q-2 32 4 14q6 10 12 8 2-10 12-8 4 20-14 28zM86 42q16-10 10-28-6 10-12 8-2-10-12-8-4 20 14 28z', '#e5383b') + Z('M40 44V32M60 44V32', '#e5383b', 5) + E(50, 62, 31, 23, '#e5383b') + K(40, 28, 8, '#fff') + K(60, 28, 8, '#fff') + K(41, 28, 4, INK) + K(59, 28, 4, INK) + Z('M40 66q10 9 20 0', INK, 3.5)],
      sandburg: ['die Sandburg', 'u', P('M28 20V4l16 6-14 6z', '#e5383b') + Z('M28 30V4', '#7a4a22', 3) + P('M8 92V48h6v-8h8v8h6v-8h8v8h6v10h16V48h6v-8h8v8h6v-8h8v8h6v44z', '#e2a94f') + P('M18 40h20V30h-5v-6h-5v6h-5v-6h-5z', '#d2953a') + P('M42 92V78a8 8 0 0 1 16 0v14z', '#8f5f24') + Z('M14 62h10M74 60h10M66 78h12M20 78h10', '#c98a35', 3)],
      eimer: ['der Eimer', 'u', Z('M18 32q2-26 32-26t32 26', '#8d93a8', 4) + P('M14 32h72l-10 60H24z', '#2079e0') + R(10, 27, 80, 11, 5, '#155fb5') + P('M50 46l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z', '#ffd21f')],
      ball: ['der Wasserball', 'u', K(50, 50, 43, '#fff') + P('M50 50 50 7a43 43 0 0 1 37 21.500z', '#e5383b') + P('M50 50 87 71.500a43 43 0 0 1-37 21.500z', '#ffc21a') + P('M50 50 13 71.500a43 43 0 0 1 0-43z', '#2079e0') + K(50, 50, 8, '#fff') + E(34, 26, 9, 5, '#ffffffb0', -40)],
      sonnenschirm: ['der Sonnenschirm', 'u', R(47, 40, 6, 56, 3, '#fff', 'stroke="#c9c6de" stroke-width="1.500"') + P('M2 48Q6 8 50 6t48 42z', '#2fa84f') + P('M26 48Q28 14 50 6q22 8 24 42z', '#fff') + P('M42 48Q42 16 50 6q8 10 8 42z', '#2fa84f') + K(50, 6, 4, '#ffc21a')],
      schildkroete: ['die Schildkröte', 'u', P('M6 72q-6-2-4-8l14 4z', '#6cbf5c') + E(26, 84, 10, 9, '#6cbf5c') + E(60, 84, 10, 9, '#6cbf5c') + K(83, 52, 15, '#8fd873') + P('M8 78q0-46 36-46t34 46z', '#3f8f4f') + P('M44 40l12 10-4 14H36l-4-14zM18 72l8-16 6 16zM70 72l-8-16-6 16z', '#8fc96a') + eye(87, 48, 4) + Z('M84 59q5 3 9-1', INK, 2.5)],
      eis: ['das Eis', 'u', P('M28 50h44L50 98z', '#e2a04a') + Z('M36 54l20 28M64 54 44 82M46 52l16 18M54 52 38 70', '#b87528', 2.5) + K(34, 40, 17, '#ff9cc4') + K(66, 40, 17, '#fff2c9') + K(50, 24, 18, '#8a5433') + K(50, 5, 6, '#e5383b') + R(24, 47, 52, 8, 4, '#f0bb6a')],
      seestern: ['der Seestern', 'u', P('M50 6q7 0 10 24 24-2 28 4t-17 24q12 24 6 28T50 76Q30 92 23 86t6-28Q8 40 12 34t28-4Q43 6 50 6z', '#ff7847') + K(50, 22, 3, '#ffc9a8') + K(76, 40, 3, '#ffc9a8') + K(24, 40, 3, '#ffc9a8') + K(32, 74, 3, '#ffc9a8') + K(68, 74, 3, '#ffc9a8') + eye(43, 46, 4) + eye(57, 46, 4) + Z('M43 56q7 7 14 0', INK, 3)],
      brille: ['die Sonnenbrille', 'u', Z('M8 40 2 26M92 40l6-14', '#e85d9a', 5) + P('M4 36h40q4 32-20 32T4 36zM56 36h40q4 32-20 32T56 36z', INK, 'stroke="#e85d9a" stroke-width="6"') + Z('M44 42q6-5 12 0', '#e85d9a', 6) + Z('M14 44l8 12M66 44l8 12', '#8f8aae', 4)],
      kokosnuss: ['die Kokosnuss', 'u', Z('M62 30 78 2l10 4', '#ff7eb6', 5) + K(50, 58, 36, '#7a4a28') + E(50, 38, 31, 15, '#fff') + E(50, 39, 24, 10, '#dff3f5') + Z('M28 66l6 10M46 78h9M70 64l-4 12', '#a8703c', 3.5) + K(34, 28, 9, '#ff8a1f') + K(34, 28, 4, '#ffd21f')],
      pinguin: [pinguin[0], 'u', pinguin[2] + E(50, 82, 34, 11, '#ff8a1f') + E(50, 79, 20, 5, '#2e3a66') + Z('M20 82l7 2M36 90l4-5M62 86l4 5M80 82l-7 2', '#fff', 6)],
    },
    dschungel: {
      affe: ['der Affe', 'o', beast('monkey', '#8a5433', '#f2c49b', Z('M72 84q22 4 18-18-2-10-10-6', '#8a5433', 6))],
      papagei: ['der Papagei', 'o', P('M40 76 34 99h9l7-20z', '#2079e0') + P('M50 78l4 21 8-3-3-22z', '#ffc21a') + P('M28 42Q28 8 54 8q26 2 24 32-2 44-28 46-22-4-22-44z', '#e5383b') + P('M30 46q22 2 22 38-26-4-22-38z', '#2079e0') + P('M34 50q12 4 14 20-14-4-14-20z', '#ffc21a') + K(60, 30, 11, '#fff') + eye(61, 30, 4.5) + P('M72 26q22 2 14 22-4-8-14-8z', '#3b3550')],
      schlange: ['die Schlange', 'o', Z('M14 84h56q18 0 18-14T70 56H34q-16 0-16-14t16-14h28', '#2fa84f', 15) + Z('M20 84h48q12-1 12-14T68 56H36q-10-1-10-14t10-14h20', '#ffe27a', 4).replace('/>', ' stroke-dasharray="2 12"/>') + E(70, 27, 18, 14, '#2fa84f') + eye(70, 21, 4) + eye(80, 23, 4) + Z('M87 31l9 4M96 35l3-3M96 35l1 5', '#e5383b', 3)],
      fledermaus: ['die Fledermaus', 'o', P('M50 44Q30 14 2 24q8 8 6 26 10-6 16 4 8-6 14 6zM50 44Q70 14 98 24q-8 8-6 26-10-6-16 4-8-6-14 6z', '#5a4a86') + P('M36 32 34 14l14 12zM64 32l2-18-14 12z', '#7a68ad') + E(50, 50, 20, 26, '#7a68ad') + E(50, 60, 12, 12, '#b5a6dc') + eye(43, 40, 4.5) + eye(57, 40, 4.5) + Z('M44 49q6 5 12 0', INK, 2.5) + P('M45 50l2 5 2-4zM51 51l2 4 2-5z', '#fff')],
      krokodil: ['das Krokodil', 'w', P('M2 66q20-14 34-14l8-10 7 8 8-9 8 9 8-7 6 12q18 4 17 16-2 12-20 12H30Q14 80 2 66z', '#3f9a4a') + P('M8 70h50l-3 5-5-4-5 5-5-5-5 5-5-5-5 5-5-5-5 4z', '#fff') + K(40, 44, 9, '#3f9a4a') + K(40, 43, 6, '#fff') + K(39, 43, 3, INK) + K(9, 62, 2.500, '#1f5f2a') + Z('M60 66h24M66 74h16', '#2b7836', 3) + Z('M0 86q10-7 20 0t20 0 20 0 20 0 20 0', '#dff6ff', 5)],
      nilpferd: ['das Nilpferd', 'w', K(28, 20, 9, '#8d83a8') + K(72, 20, 9, '#8d83a8') + K(28, 20, 4.5, '#f5b5c8') + K(72, 20, 4.5, '#f5b5c8') + E(50, 40, 30, 27, '#a49bbf') + E(50, 62, 37, 24, '#b8b0d0') + E(38, 54, 4, 5.500, '#5f5680') + E(62, 54, 4, 5.500, '#5f5680') + eye(39, 33, 5) + eye(61, 33, 5) + Z('M26 68q24 16 48 0', '#5f5680', 3.5) + R(36, 73, 8, 8, 2, '#fff') + R(56, 73, 8, 8, 2, '#fff') + Z('M0 90q10-7 20 0t20 0 20 0 20 0 20 0', '#dff6ff', 5)],
      loewe: ['der Löwe', 'u', beast('lion', '#f0b04a', '#fff0cf', Z('M74 82q20-2 16-20', '#f0b04a', 5) + K(90, 60, 7, '#c9661c'))],
      tiger: ['der Tiger', 'u', Z('M74 82q22 0 16-24', '#ff9430', 7) + Z('M84 78l4 5M88 68l7 1', INK, 3.5) + E(36, 94, 11, 6, '#ff9430') + E(64, 94, 11, 6, '#ff9430') + E(50, 76, 25, 21, '#ff9430') + E(50, 80, 14, 14, '#fff3e2') + Z('M27 70l8 2M27 80l8 0M73 70l-8 2M73 80l-8 0', INK, 4) + K(27, 14, 10, '#ff9430') + K(73, 14, 10, '#ff9430') + K(27, 14, 5, '#fff3e2') + K(73, 14, 5, '#fff3e2') + K(50, 33, 28, '#ff9430') + E(41, 43, 12, 10, '#fff3e2') + E(59, 43, 12, 10, '#fff3e2') + Z('M50 7v10M41 9l2 8M59 9l-2 8M23 30l9 2M24 40l8 0M77 30l-9 2M76 40l-8 0', INK, 4) + eye(39, 29, 4.5) + eye(61, 29, 4.5) + P('M45 37h10l-5 6z', '#ff6f8c') + Z('M50 43q-5 7-10 2M50 43q5 7 10 2', INK, 2.5)],
      elefant: ['der Elefant', 'u', beast('elephant', '#a3b5d6', '#c3d1ea')],
      frosch: ['der Frosch', 'u', E(18, 86, 16, 9, '#3f9a36') + E(82, 86, 16, 9, '#3f9a36') + E(50, 74, 30, 20, '#56b848') + E(50, 78, 18, 14, '#d5f2b8') + G(Art.raw.frog, 14, -6, .72)],
      panda: ['der Panda', 'u', beast('panda', '#2b2340', '#fff') + Z('M80 92 92 40', '#4fae4a', 6) + P('M92 42q10-14 8-20-12 4-10 18z', '#2f8f4c')],
      ananas: ['die Ananas', 'u', P('M50 36Q36 20 24 18q12-2 18 4Q36 8 38 2q10 4 12 16Q52 6 62 2q2 8-4 20 6-6 18-4-12 2-26 18z', '#2f9d55') + E(50, 65, 27, 33, '#ffb81f') + Z('M28 52l34 42M25 66l22 30M38 36l38 42M72 52 38 94M75 66 53 96M62 36 24 78', '#d98500', 2.5)],
      pilz: ['der Pilz', 'u', P('M36 54h28q0 24 8 40H28q8-16 8-40z', '#fff3e0') + P('M4 56Q6 12 50 10t46 46q-46 14-92 0z', '#e5383b') + K(50, 28, 9, '#fff') + K(26, 42, 8, '#fff') + K(74, 42, 8, '#fff') + K(50, 50, 6, '#fff')],
      schatz: ['die Schatzkiste', 'u', P('M10 46Q10 16 30 14h42q18 4 18 32z', '#8a5433') + P('M14 48q36-22 72 0z', '#ffd21f') + K(34, 42, 6, '#ffe98a') + K(52, 38, 6, '#ffe98a') + K(68, 42, 6, '#ff7eb6') + R(8, 48, 84, 44, 5, '#a8693a') + P('M8 58h84v5H8z', '#7a4323') + R(18, 48, 8, 44, 0, '#ffc21a') + R(74, 48, 8, 44, 0, '#ffc21a') + R(41, 52, 18, 20, 4, '#ffc21a') + K(50, 60, 3.5, INK) + R(48.500, 60, 3, 7, 1, INK)],
      zelt: ['das Zelt', 'u', P('M50 10 98 90H2z', '#ff8a1f') + P('M50 10 74 90H26z', '#ffd9a0') + P('M50 24 62 90H38z', '#4a3550') + Z('M50 12V2', '#7a4a22', 3) + P('M50 2l14 4-14 5z', '#2079e0') + Z('M0 91h100', '#b85a00', 4)],
      fernglas: ['das Fernglas', 'u', R(42, 34, 16, 20, 3, '#5a5f73') + P('M18 20h22l6 52H8zM60 20h22l10 52H54z', '#3a3f55') + R(16, 12, 26, 12, 4, '#8d93a8') + R(58, 12, 26, 12, 4, '#8d93a8') + E(27, 76, 20, 12, '#23263a') + E(73, 76, 20, 12, '#23263a') + E(27, 76, 15, 8, '#8fd6ff') + E(73, 76, 15, 8, '#8fd6ff') + E(23, 74, 4, 2, '#fff') + E(69, 74, 4, 2, '#fff')],
      pinguin: [pinguin[0], 'u', pinguin[2] + P('M16 16q34-12 68 0-6 6-34 6t-34-6z', '#c9a45c') + P('M30 13Q30-4 50-4t20 17z', '#dbb970') + Z('M31 11h38', '#8a5433', 4)],
    },
  };
  // Flache Dinge: Höhe des Schattens, damit sie nicht schweben
  Object.entries({ kamera: 85, kopfhoerer: 87, brille: 69, seestern: 89, schirm: 95 }).forEach(([k, y]) => { (I.flughafen[k] || I.strand[k])[3] = y; });
  // Mehrfach vorhanden, zum Mitzählen: Mehrzahl, Einzelbilder, Orte
  const V = {
    flughafen: { t: 'Koffer', e: 'ein Koffer', o: 'u', s: ['#e5383b', '#2079e0', '#ffc21a', '#2fa84f', '#ff7eb6', '#ff8a1f'].map(case_) },
    strand: { t: 'Muscheln', e: 'eine Muschel', o: 'u', s: ['#ff9cc4', '#ffb37a', '#c79bea', '#ff7f9c', '#f6a5d8', '#8fc8e8'].map(shell) },
    dschungel: { t: 'Schmetterlinge', e: 'ein Schmetterling', o: 'ou', s: [['#ff8a1f', '#ffc21a'], ['#2079e0', '#6cc3f5'], ['#e85d9a', '#ffb3d6'], ['#a04fd0', '#d49bf0'], ['#ffd21f', '#ff8a1f'], ['#e5383b', '#ff9c8a']].map(a => fly_(...a)) },
  };

  // ---------- Hintergründe ----------
  const grad = (id, ...st) => `<linearGradient id="${id}" x2="0" y2="1">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const cloud = (x, y, s) => G(P('M0 40a26 26 0 0 1 20-38 40 40 0 0 1 72-4 30 30 0 0 1 40 42z', '#fff', 'opacity=".9"'), x, y, s);
  const palm = (x, y, s) => G(P('M-10 190Q8 80-4 0h16q10 90 2 190z', '#a8703c') + Z('M-2 40h14M0 80h13M-1 120h14M-5 160h17', '#8a5730', 3) + [-70, -25, 20, 65, 115, 160, 205].map(r => `<path d="M0 0q50-44 110 8-56-12-110-8z" fill="${r % 2 ? '#2f9d55' : '#1f7f45'}" transform="translate(6 2) rotate(${r})"/>`).join(''), x, y, s);
  const bush = (x, y, s, f) => G(E(0, 0, 46, 34, f) + E(-40, 14, 34, 26, f) + E(40, 14, 34, 26, f) + Z('M-20-8q8-10 18-8M22 0q8-8 16-4M-46 10q6-8 14-6', '#ffffff40', 4), x, y, s);
  const fern = (x, y, s, f) => G([-64, -38, -12, 14, 40, 66].map(r => `<path d="M0 0q-16-44 0-96 16 52 0 96z" fill="${f}" transform="rotate(${r})"/>`).join(''), x, y, s);
  const B = {
    flughafen: () => `<defs>${grad('wh', [0, '#4f9fe8'], [1, '#d3ecff'])}</defs>` + P('M0 0h1200v720H0z', '#e9edf8') + P('M0 58h1200v262H0z', 'url(#wh)') + cloud(130, 110, 1) + cloud(470, 90, .8) + cloud(770, 130, 1.1) + cloud(1010, 84, .8) +
      P('M0 250q200-46 420-10 260-50 480-4 180-30 300 0v30H0z', '#8cc98a') + G(P('M-12 0h24l6 120h-36z', '#cfd6ea') + P('M-34-34h68L24 2h-48z', '#6fa8dc') + R(-38, -42, 76, 10, 4, '#e5383b') + Z('M0-42v-22', '#8d93a8', 4), 600, 162, .85) +
      P('M0 258h1200v66H0z', '#8b90a5') + many(12, i => R(i * 104 + 14, 288, 56, 6, 2, '#fff')) +
      many(7, i => R(i * 198 + 0, 58, 10, 266, 0, '#fff')) + P('M0 50h1200v12H0zM0 316h1200v12H0z', '#fff') + P('M0 0h1200v52H0z', '#35406f') +
      [[150, '#ffc21a', 'M-22 0h34M2-12l12 12-12 12'], [420, '#ffc21a', 'M0 13v-26M-12-1 0-13 12-1'], [780, '#ffc21a', 'M14-12-8 0l22 12'], [1050, '#ffc21a', 'M0-12v24M-12 0h24']].map(([x, c, d]) => R(x - 46, 8, 92, 36, 8, c) + `<path d="${d}" transform="translate(${x} 26)" fill="none" stroke="#35406f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`).join('') +
      P('M0 328h1200v392H0z', '#dfe3f1') + P('M0 328h1200v26H0z', '#c4cadf') + many(7, i => P(`M0 ${372 + i * i * 7 + i * 12}h1200v3H0z`, '#cdd3e6')) + many(15, i => `<path d="M${600 + (i - 7) * 86} 354 ${600 + (i - 7) * 190} 720" stroke="#cdd3e6" stroke-width="3"/>`) +
      P('M0 560q300-60 600-20t600-30v66q-300 70-600 30T0 626z', '#b9a5e6', 'opacity=".45"'),
    strand: () => `<defs>${grad('ws', [0, '#4fb4f5'], [1, '#d5f2ff'])}${grad('wm', [0, '#1c8fc4'], [1, '#62d3da'])}</defs>` + P('M0 0h1200v230H0z', 'url(#ws)') + K(1080, 92, 52, '#ffe27a') + cloud(150, 60, 1.1) + cloud(480, 110, .8) + cloud(790, 60, 1) +
      P('M170 216q10-92 52-96t54 96zM250 216q8-62 40-64t40 64z', '#6c9c8c') + P('M860 216q14-70 54-74t60 74zM940 216q10-100 56-104t60 104z', '#7dae92') +
      P('M0 210h1200v240H0z', 'url(#wm)') + many(22, i => Z(`M${i * 167 % 1160} ${240 + i * 53 % 150}q14-10 28 0t28 0`, '#ffffff90', 4)) +
      P('M0 418q150-26 300 0t300 0 300 0 300 0v302H0z', '#fff') + P('M0 430q150-26 300 0t300 0 300 0 300 0v290H0z', '#f6dc9c') + P('M0 560q300-60 620-14t580-16v190H0z', '#f0d08a') +
      many(70, i => K(i * 211 % 1200, 455 + i * 97 % 255, 2 + i % 3, '#dcb468')) + [[210, 500, '#e5383b', -12], [610, 590, '#2079e0', 8], [960, 500, '#a04fd0', -6]].map(([x, y, c, r]) => G(R(0, 0, 170, 74, 8, '#fff') + many(4, i => R(14 + i * 40, 0, 20, 74, 0, c)), x, y, 1, r)).join('') + palm(40, 250, 1.3) + palm(1150, 260, 1.25),
    dschungel: () => `<defs>${grad('wd', [0, '#f5f3a8'], [1, '#8fd98a'])}</defs>` + P('M0 0h1200v720H0z', 'url(#wd)') + K(600, 130, 90, '#fffbd0', 'opacity=".8"') + P('M0 190q150-90 320-20 180-110 380-10 200-80 500 10v200H0z', '#7cc97a') + P('M0 270q200-80 420-20 260-70 480 0 160-40 300 0v130H0z', '#56ae62') +
      [[120, 46], [380, 34], [820, 36], [1080, 48]].map(([x, w]) => P(`M${x - w * .5} 0h${w}q-6 200 ${w * .5} 370H${x - w}q${w * .6}-170 ${w * .5}-370z`, '#8a5f3c') + Z(`M${x - 6} 60v90M${x + 8} 180v100`, '#6f4a2c', 4)).join('') +
      many(13, i => E(i * 100, 6 + i % 2 * 16, 86, 46, i % 2 ? '#2f8f4c' : '#3fa55a')) + [[230, 120], [560, 90], [690, 150], [960, 110]].map(([x, l], i) => Z(`M${x} 30q${i % 2 ? 24 : -24} ${l / 2} 0 ${l}`, '#2b7a40', 6) + E(x - 8, 30 + l * .5, 12, 6, '#3fa55a', 30) + E(x + 6, 30 + l, 12, 6, '#3fa55a', -30)).join('') +
      P('M0 340q300-26 600 0t600-6v100q-300 30-600 4T0 440z', '#4fb9ea') + many(14, i => Z(`M${i * 173 % 1150} ${362 + i * 37 % 62}q12-8 24 0t24 0`, '#c9efff', 4)) +
      P('M0 414q300 24 600 0t600 2v304H0z', '#5fb95a') + P('M0 570q300-40 640 0t560-10v160H0z', '#4aa64f') + many(40, i => Z(`M${i * 229 % 1190} ${476 + i * 83 % 230}l5-14 4 14 6-10`, '#3a8f42', 4)) +
      bush(40, 448, 1, '#2f8f4c') + bush(620, 444, .8, '#3a9a52') + bush(1160, 446, 1.1, '#2f8f4c') + fern(330, 470, .7, '#2b8045') + fern(900, 468, .75, '#2b8045') + fern(20, 724, 1.2, '#2b8045') + fern(1185, 724, 1.2, '#2b8045'),
  };
  const ZONES = {
    flughafen: { o: [70, 120, 1060, 90], w: [70, 270, 1060, 24], u: [55, 400, 1090, 248] },
    strand: { o: [150, 70, 850, 80], w: [130, 280, 940, 86], u: [60, 480, 1080, 168] },
    dschungel: { o: [70, 105, 1060, 150], w: [70, 360, 1060, 20], u: [60, 500, 1080, 148] },
  };
  const TITEL = { flughafen: 'Flughafen', strand: 'Strand', dschungel: 'Dschungel' };
  // Werkzeuge für weitere Szenen (js/wimmel-dinge.js, js/wimmel-mehr.js)
  const kit = { P, K, E, R, Z, G, many, INK, eye, wheel, beast, body, pick, SKIN, HAIR, WEAR, PANTS, shell, grad, cloud, palm, bush, fern };
  return { I, V, B, ZONES, TITEL, FOLK: {}, person, kit };
})();
