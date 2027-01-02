// Rätselreise: zusätzliche Bilder (je 100x100), alle Aufgaben und die drei Reisen.
const QuestData = (() => {
  const W = Wimmelbilder, INK = '#2b2340';
  const P = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const K = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
  const E = (x, y, a, b, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`;
  const R = (x, y, w, h, r, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;
  const Z = (d, s, w = 4) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const G = (g, x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${g}</g>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const eye = (x, y, r = 4) => K(x, y, r, INK) + K(x + r * .35, y - r * .4, r * .35, '#fff');
  const wheel = (x, y, r) => K(x, y, r, INK) + K(x, y, r * .45, '#cfd3e6');
  const beast = (n, body, belly, tail = '') => tail + E(36, 94, 11, 6, body) + E(64, 94, 11, 6, body) + E(50, 76, 25, 21, body) + E(50, 80, 15, 14, belly) +
    E(26, 74, 7, 13, body, 25) + E(74, 74, 7, 13, body, -25) + G(Art.raw[n], 16, -3, .68);

  // Schlüssel -> [Name mit Artikel, Bild]
  const T = {
    katze: ['die Katze', beast('cat', '#a6a6c0', '#e4e4f2', Z('M74 84q18 0 14-22', '#8c8ca6', 7))],
    hase: ['der Hase', beast('rabbit', '#e9def8', '#fff', K(78, 82, 8, '#fff'))],
    schwein: ['das Schwein', beast('pig', '#ffacc0', '#ffd0dc', Z('M74 80q10-2 8-9t-6 0 8 6 12-2', '#ee7f9d', 4))],
    kuh: ['die Kuh', Z('M76 80q14 0 12-18', '#cfcbd8', 5) + K(88, 60, 5, INK) + E(36, 94, 11, 6, '#4a3a3a') + E(64, 94, 11, 6, '#4a3a3a') + E(50, 76, 27, 21, '#fff') + E(34, 72, 9, 8, INK) + E(66, 84, 8, 7, INK) +
      Z('M30 16q-10-4-8-13M70 16q10-4 8-13', '#e2c48a', 7) + E(17, 28, 12, 7, '#fff', 20) + E(83, 28, 12, 7, INK, -20) + E(50, 34, 26, 27, '#fff') + P('M52 7q24 0 24 27-2 8-12 6-12-4-12-33z', INK) + E(50, 51, 22, 13, '#ffb9c6') + K(42, 50, 3, '#c96a80') + K(58, 50, 3, '#c96a80') + Z('M43 57q7 4 14 0', '#c96a80', 2.5) + eye(39, 32, 4.5) + K(62, 32, 6, '#fff') + eye(62, 32, 4.5)],
    maus: ['die Maus', Z('M72 86q24 4 20-14-4-10 4-14', '#f0a8b8', 4) + E(50, 78, 24, 18, '#b9b6c9') + E(50, 82, 14, 12, '#e9e7f2') + K(24, 24, 18, '#b9b6c9') + K(76, 24, 18, '#b9b6c9') + K(24, 24, 11, '#ffc0cf') + K(76, 24, 11, '#ffc0cf') + P('M22 40q0-22 28-22t28 22q-4 26-28 32-24-6-28-32z', '#cbc8d9') + eye(39, 40, 5) + eye(61, 40, 5) + K(50, 64, 6, '#ff7f9c') + Z('M36 60 20 56M36 65l-15 3M64 60l16-4M64 65l15 3', INK, 2)],
    huhn: ['das Huhn', P('M14 44Q4 34 6 22q10 2 16 12 0-10 8-14 6 10 6 22z', '#e9e4f2') + Z('M42 82v12M58 82v12M36 95h12M52 95h12', '#ff9f1c', 4) + P('M12 42q24 14 40-4V28a18 18 0 0 1 36 0q4 56-38 58Q12 84 12 42z', '#fff', 'stroke="#d8d2e8" stroke-width="2.5"') + P('M58 12q0-12 8-8 4-8 8 0 10-2 8 10z', '#e5383b') + eye(72, 26, 4) + P('M86 26l12 6-12 6z', '#ff9f1c') + E(84, 44, 4, 7, '#e5383b') + P('M26 52q18 12 32-2 0 22-16 22-14-2-16-20z', '#e9e4f2')],
    biene: ['die Biene', E(40, 24, 15, 22, '#dff3ff', -25) + E(62, 24, 15, 22, '#cfeaff', 20) + Z('M76 38q4-16 14-16M70 36q0-14 8-20', INK, 3) + E(50, 58, 38, 27, '#ffc21a') + P('M34 34q-8 24 0 48l11 2q-8-24 0-52zM55 31q8 26 0 54l11-3q7-24 0-48z', INK) + P('M13 52 2 58l11 6z', INK) + eye(77, 52, 4.5) + Z('M74 64q6 4 10-1', INK, 3) + K(70, 61, 4, '#ff8fa3', 'opacity=".7"')],
    fisch: ['der Fisch', P('M28 50 4 28q6 22 0 44z', '#e07a00') + P('M42 26q16-18 34 2z', '#e07a00') + P('M46 74q8 14 20 2z', '#e07a00') + E(56, 50, 36, 26, '#ff9a2e') + Z('M42 27q12 23 0 46M56 25q12 25 0 50', '#fff', 6) + eye(76, 44, 5) + Z('M78 58q6 2 10-2', INK, 3)],
    schmetterling: ['der Schmetterling', W.V.dschungel.s[2]],
    knochen: ['der Knochen', G(K(14, 38, 13, '#fff7e6') + K(14, 60, 13, '#fff7e6') + K(86, 38, 13, '#fff7e6') + K(86, 60, 13, '#fff7e6') + R(14, 38, 72, 22, 4, '#fff7e6') + Z('M26 42h46', '#fff', 4) + Z('M4 32a13 13 0 0 1 22 6h48a13 13 0 1 1 20 11 13 13 0 1 1-20 11H26A13 13 0 1 1 6 49a13 13 0 0 1-2-17', '#d9c39a', 3), 9, -14, 1, 12)],
    zahn: ['der Zahn', P('M14 30Q14 6 34 8q16 6 32 0 20-2 20 22 0 20-9 34-4 28-12 28-8 0-9-20-6-14-12 0-1 20-9 20-8 0-12-28-9-14-9-34z', '#fff', 'stroke="#c6c9e2" stroke-width="3"') + eye(38, 36, 4.5) + eye(62, 36, 4.5) + Z('M40 48q10 10 20 0', INK, 3.5) + K(30, 46, 5, '#ff8fa3', 'opacity=".6"') + K(70, 46, 5, '#ff8fa3', 'opacity=".6"')],
    zahnbuerste: ['die Zahnbürste', G(R(-50, -6, 100, 13, 6, '#2079e0') + R(-46, -3, 46, 4, 2, '#8fc4ff') + many(5, i => R(16 + i * 6.5, -24, 5, 19, 1.5, i % 2 ? '#fff' : '#8fe0da')) + P('M12-24q4-12 12-7 4-9 12-3 10-2 10 10z', '#fff', 'stroke="#bfe0f0" stroke-width="2"'), 50, 56, .96, -32)],
    banane: ['die Banane', P('M22 8l10-3 4 14q4 40 54 48 6 6-2 12-16 12-40 2Q16 66 22 22z', '#ffd21f') + Z('M30 22q2 44 52 52', '#e0a400', 4) + P('M21 9 31 4l4 10-12 4z', '#8a5a2b') + P('M86 67l8 3-3 9-8 1z', '#8a5a2b')],
    moehre: ['die Möhre', P('M54 34Q30 22 34 4q12 4 16 16Q50 4 62 0q6 12-2 24 10-8 20-4-4 14-22 16z', '#2fa84f') + P('M34 40q16-16 36 0 4 30-20 58Q28 72 34 40z', '#ff8a1f') + Z('M38 50h14M70 58H56M42 68h11M60 76h-8', '#d9620a', 3.5)],
    kaese: ['der Käse', P('M4 54 62 16q30 6 34 34z', '#ffe27a') + P('M4 54h92v34H4z', '#ffc21a') + K(26, 72, 8, '#e0a000') + K(54, 66, 6, '#e0a000') + K(76, 76, 9, '#e0a000') + E(58, 38, 9, 5, '#e8bb3a', -14) + E(36, 46, 6, 3, '#e8bb3a', -14)],
    apfel: ['der Apfel', Z('M50 28q0-14 8-22', '#7a4a22', 5) + P('M56 18q12-16 30-10-8 18-30 10z', '#2fa84f') + P('M50 28q-34-16-42 16 0 36 28 50 8 2 14-2 6 4 14 2 28-14 28-50-8-32-42-16z', '#e5383b') + Z('M20 46q2-10 10-12', '#ffb0b0', 6)],
    birne: ['die Birne', Z('M50 20q0-10 6-16', '#7a4a22', 5) + P('M56 14q12-12 26-6-8 14-26 6z', '#2fa84f') + P('M50 16q16 0 17 20 2 12 11 22 12 36-28 38-40-2-28-38 9-10 11-22 1-20 17-20z', '#b6d63a') + Z('M30 70q-2-8 5-15', '#e6f5a0', 6)],
    erdbeere: ['die Erdbeere', P('M10 36q10-16 40-14 30-2 40 14 4 34-40 62Q6 70 10 36z', '#e5383b') + [[28, 44], [50, 42], [72, 44], [38, 58], [61, 58], [50, 74]].map(([x, y]) => E(x, y, 2.6, 4, '#ffe27a')).join('') + P('M50 28q-16 10-34 2 10-10 22-12-4-8 2-14 8 2 10 8 2-6 10-8 6 6 2 14 12 2 22 12-18 8-34-2z', '#2fa84f')],
    ei: ['das Ei', P('M50 6c20 0 34 34 34 56a34 32 0 0 1-68 0C16 40 30 6 50 6z', '#fff3e0', 'stroke="#e3cba4" stroke-width="3"') + Z('M32 52q3-14 11-22', '#fff', 7)],
    milch: ['die Milch', P('M28 34 38 20h24l10 14v56q0 6-6 6H34q-6 0-6-6z', '#fff', 'stroke="#b9c3e6" stroke-width="3"') + R(36, 6, 28, 15, 4, '#2079e0') + P('M28 50h44v26H28z', '#8fc4ff') + E(42, 60, 7, 5, INK) + E(58, 67, 8, 5, INK)],
    honig: ['der Honig', P('M16 34h68q8 30-4 54-4 8-30 8t-30-8Q8 64 16 34z', '#ffb81f') + P('M14 20h72v16H14z', '#e5383b') + R(12, 18, 76, 14, 6, '#f2675f') + P('M20 36h60q0 12-8 10-6 18-12 2-8 8-14-2-12 12-16-2-10 2-10-8z', '#e08f00') + R(28, 58, 44, 26, 8, '#fff') + G(E(50, 58, 38, 27, '#ffc21a') + P('M34 34q-8 24 0 48l11 2q-8-24 0-52zM55 31q8 26 0 54l11-3q7-24 0-48z', INK) + E(44, 24, 14, 20, '#bfe8ff'), 36, 57, .28)],
    schluessel: ['der Schlüssel', G(K(0, 0, 24, '#ffc21a') + K(0, 0, 11, '#fff') + R(20, -6, 54, 12, 4, '#ffc21a') + R(52, 2, 9, 18, 2, '#ffc21a') + R(66, 2, 8, 14, 2, '#ffc21a') + Z('M-14-10q6-8 14-8', '#fff0b0', 4), 30, 30, .98, 42)],
    schloss: ['das Schloss', Z('M28 46V32a22 22 0 0 1 44 0v14', '#8d93a8', 11) + R(14, 44, 72, 50, 12, '#ffb81f') + K(50, 64, 8, INK) + P('M46 66h8l4 18H42z', INK) + Z('M24 54v22', '#ffe08a', 5)],
    schuh: ['der Schuh', P('M12 30q14 8 30 0 8 20 28 24 24 2 26 20v6H8q-4-30 4-50z', '#2079e0') + P('M4 76h92v8q0 6-8 6H12q-8 0-8-6z', '#fff', 'stroke="#c6c9e2" stroke-width="2.5"') + Z('M44 40l12-6M50 50l12-7M59 57l9-9', '#fff', 4.5) + P('M12 32q14 8 30 0l-3-8q-12 6-25 0z', '#155fb5')],
    socke: ['die Socke', P('M30 8h34v44q2 8 14 14 18 10 10 22-6 8-22 4L38 80q-10-6-8-20z', '#ff7eb6') + P('M30 24h34v10H30zM30 42h34v8l-34 2z', '#fff') + R(27, 4, 40, 12, 5, '#a04fd0') + P('M78 66q18 10 10 22-6 8-20 4 2-16 10-26z', '#a04fd0')],
    muetze: ['die Mütze', K(50, 16, 13, '#fff') + K(42, 12, 5, '#e9e7f6') + P('M14 70Q12 26 50 24t36 46z', '#e5383b') + P('M14 58q36-14 72 0v-10Q50 34 15 48z', '#ffc21a') + R(8, 66, 84, 22, 10, '#fff', 'stroke="#d8d2e8" stroke-width="2.5"') + Z('M24 72v10M37 72v10M50 72v10M63 72v10M76 72v10', '#d8d2e8', 3)],
    handschuh: ['der Handschuh', P('M30 62V34q0-26 22-26t22 26v32H34Q6 56 12 40q8-8 18 6z', '#2fa84f') + R(28, 64, 50, 24, 8, '#fff', 'stroke="#c9d8c9" stroke-width="2.5"') + P('M52 22l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', '#fff')],
    tshirt: ['das T-Shirt', P('M34 12 6 30l12 20 10-6v46h44V44l10 6 12-20-28-18q-16 12-32 0z', '#ff8a1f') + Z('M34 12q16 14 32 0', '#c95f00', 4) + P('M50 44l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z', '#ffe27a')],
    hose: ['die Hose', P('M22 10h56l8 82H58L50 42l-8 50H14z', '#2079e0') + R(21, 8, 58, 12, 3, '#155fb5') + K(50, 14, 3.5, '#ffc21a') + Z('M50 22v16M28 26q0 12-7 14M72 26q0 12 7 14', '#8fc4ff', 3)],
    hammer: ['der Hammer', G(R(-7, -20, 14, 76, 5, '#c98a4a') + R(-34, -42, 52, 26, 5, '#8d93a8') + P('M18-40q20 2 24 18-14-6-24 2z', '#8d93a8') + R(-40, -44, 12, 30, 4, '#5a5f73'), 46, 50, .95, 28)],
    nagel: ['der Nagel', R(24, 8, 52, 12, 5, '#8d93a8') + P('M42 20h16v50L50 94 42 70z', '#b7bcd0') + Z('M47 26v38', '#e9ecf6', 4)],
    nest: ['das Nest', E(34, 44, 13, 17, '#dff0ff', -10) + E(52, 40, 13, 17, '#fff3e0') + E(69, 45, 13, 17, '#dff0ff', 10) + P('M4 50q46 18 92 0-4 42-46 42T4 50z', '#a8703c') + Z('M10 62q40 18 80-2M16 74q34 16 68-2M6 52l14 8M94 52l-12 8M30 84l12-22M52 88l10-24M70 80l8-18', '#7a4a22', 3.5)],
    huette: ['die Hundehütte', P('M16 44h68v50H16z', '#d98a4a') + Z('M16 60h68M16 77h68', '#b0693a', 3) + P('M50 6 98 46H2z', '#e5383b') + P('M50 6 98 46H86L50 17 14 46H2z', '#b52529') + P('M34 94V68a16 16 0 0 1 32 0v26z', '#4a2a22') + R(36, 34, 28, 11, 4, '#fff3e0') + G(K(4, 4, 3, INK) + K(4, 8, 3, INK) + K(20, 4, 3, INK) + K(20, 8, 3, INK) + R(4, 4, 16, 4, 0, INK), 38, 33.5)],
    tasse: ['die Tasse', Z('M70 42q24-4 22 14t-26 16', '#a04fd0', 9) + P('M12 30h62v36q0 24-22 24H34Q12 90 12 66z', '#c47df0') + E(43, 30, 31, 9, '#8f5fb0') + P('M43 46l5 9 10 1-7 7 2 10-10-5-10 5 2-10-7-7 10-1z', '#fff')],
    loeffel: ['der Löffel', G(E(0, -28, 17, 23, '#b7bcd0') + E(0, -28, 11, 17, '#dfe3ef') + R(-5, -8, 10, 62, 5, '#b7bcd0'), 50, 46, .94, 32)],
    suppe: ['die Suppe', Z('M34 24q-8-8 0-16M52 22q-8-8 0-16M70 24q-8-8 0-16', '#c9c6de', 5) + P('M4 44h92q-2 44-46 44T4 44z', '#2079e0') + E(50, 44, 46, 13, '#155fb5') + E(50, 44, 38, 9, '#ff9a2e') + K(36, 43, 4, '#2fa84f') + K(58, 46, 4, '#e5383b') + K(50, 40, 3, '#ffe27a') + R(32, 86, 36, 8, 3, '#155fb5')],
    bett: ['das Bett', R(4, 20, 10, 70, 4, '#8a5433') + R(86, 42, 10, 48, 4, '#8a5433') + R(8, 60, 84, 20, 4, '#a8693a') + R(14, 40, 30, 20, 9, '#fff', 'stroke="#d8d2e8" stroke-width="2.5"') + P('M36 66V54q0-10 12-10h38v22z', '#2079e0') + [[50, 56], [64, 52], [77, 58]].map(([x, y]) => K(x, y, 3.5, '#ffe27a')).join('')],
    seife: ['die Seife', R(10, 42, 80, 44, 20, '#8fe0da') + R(22, 52, 56, 24, 12, '#6ccfc8') + K(28, 32, 12, '#dff6ff', 'stroke="#9fd8ee" stroke-width="2.5"') + K(52, 20, 15, '#dff6ff', 'stroke="#9fd8ee" stroke-width="2.5"') + K(74, 33, 9, '#dff6ff', 'stroke="#9fd8ee" stroke-width="2.5"') + K(47, 15, 4, '#fff')],
    regen: ['die Regenwolke', Z('M26 66l-6 14M46 68l-6 20M66 66l-6 14M84 66l-6 18', '#2079e0', 6) + P('M22 58a20 20 0 0 1 2-38q8-18 28-14 14 2 18 14 22-2 24 18 0 18-18 20z', '#8d93b8') + P('M28 52a14 14 0 0 1 2-26', 'none', 'stroke="#b9bedb" stroke-width="5" stroke-linecap="round"')],
    stiefel: ['die Gummistiefel', G(P('M6 6h34v50q20 2 22 20v12H6z', '#e0a800') + R(4, 86, 60, 9, 4, '#8a5f00'), 32, 0) + P('M6 6h34v50q20 2 22 20v12H6z', '#ffd21f') + R(4, 86, 60, 9, 4, '#b07c00') + R(3, 4, 40, 10, 4, '#fff0a8')],
    schneemann: ['der Schneemann', Z('M28 58 8 44M72 58l20-14M14 48l-8 2M86 48l8 2', '#7a4a22', 4) + K(50, 74, 24, '#fff', 'stroke="#c9d3ee" stroke-width="2.5"') + K(50, 38, 18, '#fff', 'stroke="#c9d3ee" stroke-width="2.5"') + R(32, 20, 36, 6, 2, INK) + R(38, 2, 24, 20, 3, INK) + R(38, 14, 24, 5, 0, '#e5383b') + K(43, 35, 2.8, INK) + K(57, 35, 2.8, INK) + Z('M43 46q7 5 14 0', INK, 2.5) + R(34, 52, 32, 7, 3, '#e5383b') + P('M58 54h8l2 18h-8z', '#e5383b') + K(50, 70, 3, INK) + K(50, 82, 3, INK)],
    stift: ['der Stift', G(P('M-9-44H9v66H-9z', '#e5383b') + R(-9, -54, 18, 12, 4, '#ff9cc4') + R(-9, -44, 18, 6, 0, '#cfd3e6') + Z('M0-36v56', '#ff8a8c', 4) + P('M-9 22H9L0 46z', '#f3d6ae') + P('M-3.500 37h7L0 46z', INK), 50, 54, 1, 38)],
    bild: ['das Bild', R(8, 12, 84, 76, 5, '#fff', 'stroke="#c6c9e2" stroke-width="3"') + K(74, 30, 9, '#ffd21f') + P('M30 50h26v24H30z', 'none', `stroke="${INK}" stroke-width="3"`) + P('M26 50l17-16 17 16z', 'none', `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`) + Z('M16 75h66M72 75V60M66 60q6-14 12 0z', INK, 3)],
    baum: ['der Baum', P('M42 56h16l5 40H37z', '#8a5433') + K(50, 32, 28, '#2e9b4a') + K(27, 46, 19, '#2e9b4a') + K(73, 46, 19, '#2e9b4a') + K(40, 22, 11, '#fff', 'opacity=".15"') + [[34, 38], [56, 24], [66, 46], [46, 50]].map(([x, y]) => K(x, y, 5, '#e5383b')).join('')],
    feuer: ['das Feuer', R(12, 80, 76, 11, 5, '#7a4a22', 'transform="rotate(8 50 85)"') + R(12, 80, 76, 11, 5, '#a8693a', 'transform="rotate(-8 50 85)"') + P('M50 4q8 18 20 28 16 18 8 36-8 14-28 14T22 68q-8-18 6-34 6 4 6 12Q46 30 50 4z', '#ff7a1f') + P('M52 36q4 12 12 20 4 22-14 24-18-2-14-20 4 2 6 6 8-12 10-30z', '#ffd21f')],
    kuchen: ['der Kuchen', R(4, 84, 92, 9, 4, '#cfd3e6') + R(12, 44, 76, 41, 6, '#f2c179') + R(12, 60, 76, 8, 0, '#fff') + P('M10 48q0-12 12-12h56q12 0 12 12 0 12-8 10-6 10-12 0-8 10-14 0-8 12-14 0-8 8-14 0-6 8-12 0-6 0-6-10z', '#ff7eb6') + [[26, 44], [44, 42], [60, 45], [76, 42]].map(([x, y], i) => K(x, y, 3, ['#fff', '#ffe27a', '#2079e0', '#fff'][i])).join('')],
    kerze: ['die Kerze', R(38, 40, 24, 56, 4, '#8fc4ff') + Z('M40 54l20-8M40 70l20-8M40 86l20-8', '#fff', 5) + Z('M50 40V30', INK, 3) + P('M50 2q14 16 10 24-4 8-10 8t-10-8q-2-8 10-24z', '#ff9a2e') + P('M50 14q6 8 4 13-2 4-4 4t-4-4q-2-5 4-13z', '#ffe27a')],
    bagger: ['der Bagger', Z('M56 44 76 14 90 46', '#e0a000', 9) + P('M82 44h17q2 20-12 22-8-4-5-22z', '#5a5f73') + R(8, 28, 32, 34, 5, '#ffc21a') + R(14, 33, 20, 17, 3, '#bfe8ff') + R(8, 50, 58, 20, 5, '#ffc21a') + R(4, 70, 68, 22, 11, INK) + [16, 38, 60].map(x => K(x, 81, 6, '#8d93a8')).join('')],
    schlitten: ['der Schlitten', Z('M4 84h74q18 0 18-22-2-10-10-6', '#e5383b', 7) + Z('M24 82V58M62 82V58', '#a8693a', 6) + R(8, 44, 72, 9, 4, '#c98a4a') + R(12, 55, 66, 7, 3, '#a8693a') + Z('M80 48Q92 30 96 16', '#7a4a22', 3)],
    koffer: ['der Koffer', W.V.flughafen.s[1]],
  };
  Object.entries({ auto: 'das Auto', rakete: 'die Rakete', blume: 'die Blume', herz: 'das Herz', sonne: 'die Sonne' }).forEach(([k, n]) => T[k] = [n, Scenes.S[k][1]]);
  T.rakete[1] = `<g stroke="#aab0d0" stroke-width="6">${T.rakete[1]}</g>`; // heller Rumpf braucht einen Rand
  for (const s in W.I) for (const k in W.I[s]) if (!T[k] && k !== 'pinguin') T[k] = [W.I[s][k][0], W.I[s][k][2]];
  T.elefant = ['der Elefant', beast('elephant', '#8498c2', '#c3d1ea')]; // dunklerer Körper, sonst sieht der Rüssel wie ein Hals aus
  T.pinguin = ['der Pinguin', beast('penguin', '#2e3a66', '#fff')];

  // ---------- Was passt zusammen? ----------
  // Stufe | gezeigt | richtig | Frage | Lösung | falsch, weit weg | falsch, ähnlicher
  const MATCH = `
1|hund|knochen|Was frisst der Hund gern?|Der Hund bekommt seinen Knochen!|schirm auto stift|banane blume apfel
1|zahn|zahnbuerste|Womit putzt du die Zähne?|Mit der Zahnbürste!|banane schuh ball|loeffel stift hammer
1|hase|moehre|Was frisst der Hase gern?|Der Hase knabbert die Möhre!|hammer auto hose|knochen fisch kaese
1|affe|banane|Was frisst der Affe gern?|Der Affe mampft die Banane!|schuh schirm stift|knochen kaese fisch
1|maus|kaese|Was mag die Maus gern?|Die Maus liebt Käse!|auto hose schirm|knochen fisch eis
1|socke|schuh|Was ziehst du über die Socke?|Den Schuh!|banane auto apfel|muetze handschuh tshirt
1|regen|schirm|Was brauchst du, wenn es regnet?|Den Regenschirm!|banane knochen kaese|brille loeffel ball
1|sonne|brille|Was trägst du, wenn die Sonne scheint?|Die Sonnenbrille!|hammer loeffel knochen|handschuh stiefel socke
1|schloss|schluessel|Was macht das Schloss auf?|Der Schlüssel!|banane socke blume|loeffel stift zahnbuerste
1|suppe|loeffel|Womit isst du die Suppe?|Mit dem Löffel!|schuh ball schirm|zahnbuerste stift schluessel
1|biene|blume|Wohin fliegt die Biene?|Zur Blume!|hammer schuh auto|kaese pilz knochen
1|teddy|bett|Wo schläft der Teddy?|Der Teddy schläft im Bett!|suppe blume banane|nest eimer huette
1|hund|huette|Wo wohnt der Hund?|In seiner Hundehütte!|banane schuh stift|nest sandburg zelt
1|feuer|feuerwehr|Wer löscht das Feuer?|Die Feuerwehr!|banane hase socke|bus bagger auto
2|papagei|nest|Wohin legt der Vogel seine Eier?|Ins Nest!|auto hose hammer|huette tasse eimer
2|huhn|ei|Was legt das Huhn?|Ein Ei!|schuh auto hammer|apfel kaese ball
2|kuh|milch|Was bekommen wir von der Kuh?|Milch!|schuh auto stift|ei honig apfel
2|biene|honig|Was macht die Biene?|Leckeren Honig!|schuh auto hose|milch ei kaese
2|nagel|hammer|Was schlägt den Nagel in die Wand?|Der Hammer!|banane fisch socke|loeffel schluessel stift
2|bild|stift|Womit malst du das Bild?|Mit dem Stift!|banane auto socke|zahnbuerste loeffel schluessel
2|schneemann|moehre|Was bekommt der Schneemann als Nase?|Eine Möhre!|auto hose hammer|banane apfel birne
2|kuchen|kerze|Was kommt auf den Geburtstagskuchen?|Die Kerze!|schuh auto hose|stift loeffel schluessel
2|pilot|flugzeug|Womit fliegt der Pilot?|Mit dem Flugzeug!|banane bett socke|bus auto segelboot
2|eimer|sandburg|Was baust du am Strand mit dem Eimer?|Eine Sandburg!|auto socke kaese|huette nest schneemann
3|apfel|baum|Wo wächst der Apfel?|Am Baum!|auto bett hose|blume kaktus pilz
3|milch|kuh|Von wem kommt die Milch?|Von der Kuh!|auto sonne schuh|huhn biene frosch
3|honig|biene|Wer macht den Honig?|Die Biene!|auto schuh ball|kuh huhn maus
3|ei|huhn|Wer legt das Ei?|Das Huhn!|auto schuh stift|kuh hase schwein
3|regen|stiefel|Was ziehst du an die Füße, wenn es regnet?|Die Gummistiefel!|auto banane ei|handschuh muetze tshirt
3|schneemann|handschuh|Was wärmt deine Hände im Schnee?|Der Handschuh!|auto banane hammer|brille stiefel hose
3|tasse|milch|Was kommt in die Tasse?|Milch!|auto schuh nagel|kaese ei seife
3|knochen|hund|Wem schmeckt der Knochen?|Dem Hund!|auto schuh blume|hase kuh biene
3|ball|seife|Der Ball ist schmutzig. Womit wird er sauber?|Mit der Seife!|auto schuh nagel|milch honig stift
3|koffer|flugzeug|Womit fliegt der Koffer in den Urlaub?|Mit dem Flugzeug!|banane bett hammer|bus bagger segelboot`.trim().split('\n').map(l => {
    const [lv, a, b, q, yes, far, near] = l.split('|'); return { id: `m-${a}-${b}`, lv: +lv, a, b, q, yes, far: far.split(' '), near: near.split(' ') };
  });

  // ---------- Was gehört nicht dazu? ----------
  // Jede Gruppe ist eine Sorte, damit es nur eine Lösung gibt.
  const ODD = `
1|sind Tiere|hund katze hase kuh loewe elefant frosch affe schwein|auto banane schuh hammer hose bett suppe
1|sind zum Fahren|auto bus feuerwehr bagger|banane katze blume socke ei kuh apfel
1|sind Obst|banane apfel birne erdbeere ananas|schuh auto hund hammer hose ball maus
1|sind zum Anziehen|tshirt hose socke muetze schuh handschuh|apfel auto katze kaese loeffel fisch
2|leben im Meer|wal delfin krebs seestern fisch|kuh loewe hase katze elefant affe
2|können fliegen|moewe papagei schmetterling fledermaus biene|krokodil schwein elefant kuh hund
2|leben auf dem Bauernhof|kuh schwein huhn hund|wal krokodil loewe tiger elefant
2|können fliegen|flugzeug hubschrauber ballon rakete|bus auto bagger feuerwehr
3|gehören in den Winter|muetze handschuh schneemann schlitten|sonnenschirm ball eis brille sandburg
3|fahren auf der Straße|auto bus feuerwehr bagger|segelboot rakete flugzeug ballon
3|leben im Dschungel|affe tiger papagei schlange krokodil|kuh huhn schwein wal pinguin`.trim().split('\n').map((l, i) => {
    const [lv, why, all, odd] = l.split('|'); return { id: 'o' + i, lv: +lv, why, all: all.split(' '), odd: odd.split(' ') };
  });

  // ---------- Richtig oder falsch? ----------
  // Bildbühnen, je 300x200
  const sky = (a, b) => R(0, 0, 300, 200, 0, a) + P('M0 150q80-26 160-6t140-8v64H0z', b);
  const cl = (x, y, s) => G(P('M0 40a26 26 0 0 1 20-38 40 40 0 0 1 72-4 30 30 0 0 1 40 42z', '#fff'), x, y, s);
  const BG = {
    wiese: sky('#bfe6ff', '#7cc95f') + cl(20, 20, .5) + K(262, 36, 20, '#ffe27a') + [[24, 178], [268, 172], [90, 188]].map(([x, y]) => K(x, y, 5, '#ff7eb6') + K(x, y, 2, '#ffe27a')).join(''),
    wasser: R(0, 0, 300, 200, 0, '#3fb0dc') + P('M0 0h300v22q-20 12-40 0t-40 0-40 0-40 0-40 0-40 0-40 0-20 0z', '#d5f2ff') + P('M0 180q80-20 160-4t140-6v30H0z', '#f0d592') + Z('M30 184q-12-22 0-40t0-36M268 180q12-20 0-38t2-30', '#2f9d55', 8) + [[70, 60], [232, 74], [246, 52], [60, 84]].map(([x, y], i) => K(x, y, 4 + i, '#fff', 'opacity=".5"')).join(''),
    himmel: R(0, 0, 300, 200, 0, '#8fd0ff') + cl(10, 130, .9) + cl(190, 140, .8) + cl(200, 20, .5) + cl(30, 26, .4),
    baum: sky('#bfe6ff', '#7cc95f') + P('M130 90h40l12 110h-64z', '#8a5433') + K(150, 60, 62, '#2e9b4a') + K(88, 84, 42, '#2e9b4a') + K(212, 84, 42, '#2e9b4a') + K(110, 40, 30, '#3fae5a') + Z('M70 122q80 14 160 0', '#8a5433', 11),
    schnee: R(0, 0, 300, 200, 0, '#a9d4f5') + P('M0 140q80-30 160-6t140-10v76H0z', '#fff') + P('M20 140l44-70 40 64z', '#dcecfb') + P('M230 130l36-56 34 52v20z', '#dcecfb') + many(16, i => K(i * 67 % 300, i * 41 % 130, 3.5, '#fff')),
    nacht: R(0, 0, 300, 200, 0, '#1d2560') + many(18, i => K(i * 73 % 300, i * 47 % 140, 2 + i % 2, '#ffe9a8')) + P('M0 160q80-26 160-6t140-8v54H0z', '#2c5a4a'),
    bett: R(0, 0, 300, 200, 0, '#f6e3c8') + R(0, 160, 300, 40, 0, '#c99a6a') + R(20, 50, 16, 130, 6, '#8a5433') + R(264, 92, 16, 88, 6, '#8a5433') + R(28, 132, 244, 30, 6, '#a8693a') + R(40, 96, 76, 38, 16, '#fff'),
    weiss: R(0, 0, 300, 200, 0, '#eef3ff'),
  };
  const on = (bg, k, x = 95, y = 50, s = 1.1, over = '') => BG[bg] + G(T[k][1], x, y, s) + over;
  const blanket = P('M104 140v-14q0-16 16-16h148v34H104z', '#2079e0') + [[140, 126], [180, 122], [220, 128], [250, 122]].map(([x, y]) => K(x, y, 5, '#ffe27a')).join('');
  const eats = (a, b) => BG.wiese + G(T[a][1], 38, 46, 1.3) + G(T[b][1], 178, 92, .8);
  const two = (a, sa, b, sb) => BG.weiss + G(T[a][1], 84 - 50 * sa, 180 - 98 * sa, sa) + G(T[b][1], 226 - 50 * sb, 180 - 98 * sb, sb);
  const one = k => BG.weiss + G(T[k][1], 78, 26, 1.45);
  // Stufe, stimmt es?, Satz, Auflösung, Bild. Bei Farben, Größen und Zahlen zeigt das Bild immer, wie es wirklich ist.
  const TRUTH = [
    [1, 0, 'Der Fisch wohnt im Baum.', 'Der Fisch wohnt doch im Wasser!', on('baum', 'fisch', 100, 22, 1)],
    [1, 1, 'Der Fisch schwimmt im Wasser.', 'Ja, im Wasser ist er zu Hause!', on('wasser', 'fisch')],
    [1, 0, 'Die Kuh fliegt am Himmel.', 'Kühe können doch nicht fliegen!', on('himmel', 'kuh', 85, 25, 1.3)],
    [1, 1, 'Die Möwe fliegt am Himmel.', 'Ja, die Möwe hat Flügel!', on('himmel', 'moewe', 85, 35, 1.3)],
    [1, 1, 'Der Hase frisst eine Möhre.', 'Ja, die schmeckt ihm!', eats('hase', 'moehre')],
    [1, 0, 'Der Hase frisst einen Schuh.', 'Der Hase frisst lieber Möhren!', eats('hase', 'schuh')],
    [1, 1, 'Der Affe frisst eine Banane.', 'Ja, lecker!', eats('affe', 'banane')],
    [1, 0, 'Der Hund frisst einen Hammer.', 'Ein Hammer ist doch kein Essen!', eats('hund', 'hammer')],
    [1, 0, 'Das Auto schläft im Bett.', 'Das Auto steht doch auf der Straße!', on('bett', 'auto', 82, 30, 1.25, blanket)],
    [1, 1, 'Der Teddy schläft im Bett.', 'Ja, gute Nacht, Teddy!', on('bett', 'teddy', 82, 34, 1.15, blanket)],
    [1, 0, 'Der Elefant wohnt im Vogelnest.', 'Der Elefant ist doch viel zu groß!', BG.baum + G(T.elefant[1], 97, 2, 1.06) + G(T.nest[1], 80, 60, 1.4)],
    [1, 1, 'Der Papagei sitzt auf dem Baum.', 'Ja, da sitzt er gern!', on('baum', 'papagei', 104, 24, 1)],
    [1, 0, 'Der Wal wohnt auf der Wiese.', 'Der Wal wohnt doch im Meer!', on('wiese', 'wal', 80, 48, 1.4)],
    [1, 1, 'Der Delfin schwimmt im Wasser.', 'Ja, Delfine schwimmen super!', on('wasser', 'delfin', 85, 42, 1.3)],
    [1, 0, 'Das Krokodil fährt mit dem Auto.', 'Das Krokodil hat doch keinen Führerschein!', BG.wiese + G(T.krokodil[1], 84, -4, 1.3) + G(T.auto[1], 72, 50, 1.5)],
    [1, 1, 'Die Maus frisst Käse.', 'Ja, Käse mag sie!', eats('maus', 'kaese')],
    [1, 1, 'Der Pinguin steht im Schnee.', 'Ja, Pinguine mögen es kalt!', on('schnee', 'pinguin', 92, 50, 1.25)],
    [1, 0, 'Das Flugzeug fliegt unter Wasser.', 'Das Flugzeug fliegt doch am Himmel!', on('wasser', 'flugzeug', 75, 36, 1.5)],
    [2, 0, 'Die Banane ist blau.', 'Die Banane ist gelb!', one('banane')],
    [2, 1, 'Die Erdbeere ist rot.', 'Ja, richtig rot!', one('erdbeere')],
    [2, 1, 'Der Frosch ist grün.', 'Ja, ganz grün!', one('frosch')],
    [2, 0, 'Das Feuerwehrauto ist grün.', 'Das Feuerwehrauto ist rot!', one('feuerwehr')],
    [2, 0, 'Der Elefant ist kleiner als die Maus.', 'Der Elefant ist viel größer!', two('elefant', 1.6, 'maus', .55)],
    [2, 1, 'Die Maus ist kleiner als der Elefant.', 'Ja, die Maus ist winzig!', two('maus', .55, 'elefant', 1.6)],
    [2, 0, 'Die Kuh macht: Miau!', 'Die Kuh macht: Muh!', one('kuh')],
    [2, 1, 'Die Katze macht: Miau!', 'Ja, miau!', one('katze')],
    [2, 1, 'Der Hund macht: Wuff!', 'Ja, wuff wuff!', one('hund')],
    [2, 0, 'Das Schwein macht: Kikeriki!', 'Das Schwein macht: Oink!', one('schwein')],
    [2, 1, 'Das Auto hat Räder.', 'Ja, damit fährt es!', one('auto')],
    [2, 0, 'Die Schlange hat viele Beine.', 'Die Schlange hat gar keine Beine!', one('schlange')],
    [2, 1, 'Das Eis ist kalt.', 'Ja, brrr, und lecker!', one('eis')],
    [2, 0, 'In der Nacht scheint die Sonne.', 'In der Nacht scheint der Mond!', on('nacht', 'sonne', 105, 20, .9)],
    [2, 0, 'Der Schneemann mag heiße Sonne.', 'In der Sonne schmilzt er doch!', on('wiese', 'schneemann', 92, 52, 1.25)],
    [3, 0, 'Die Schildkröte ist schneller als das Auto.', 'Das Auto ist viel schneller!', two('schildkroete', .9, 'auto', 1.4)],
    [3, 0, 'Der Pinguin kann fliegen.', 'Der Pinguin kann schwimmen, aber nicht fliegen!', one('pinguin')],
    [3, 1, 'Die Fledermaus schläft mit dem Kopf nach unten.', 'Ja, sie hängt beim Schlafen!', BG.nacht + K(150, 92, 66, '#ffe9a8') + Z('M30 24h240', '#8a5433', 12) + G(T.fledermaus[1], 212, 124, 1.25, 180)],
    [3, 1, 'Die Milch kommt von der Kuh.', 'Ja, von der Kuh!', two('kuh', 1.4, 'milch', .8)],
    [3, 0, 'Der Honig kommt vom Huhn.', 'Der Honig kommt von der Biene!', two('huhn', 1.3, 'honig', .8)],
    [3, 1, 'Aus dem Ei kommt ein Küken.', 'Ja, piep piep!', one('ei')],
    [3, 0, 'Bei Regen brauchst du die Sonnenbrille.', 'Bei Regen brauchst du den Regenschirm!', two('regen', 1.3, 'brille', .9)],
    [3, 1, 'Der Bus ist größer als das Auto.', 'Ja, da passen viele Leute hinein!', two('bus', 1.6, 'auto', .9)],
    [3, 0, 'Der Apfel wächst unter der Erde.', 'Der Apfel wächst am Baum!', one('apfel')],
  ].map(([lv, ok, q, yes, pic], i) => ({ id: 't' + i, lv, ok: !!ok, q, yes, pic }));
  // Quatsch-Bilder für leicht und mittel: nur schauen, kein Satz zum Verstehen. Auflösung | Bild
  const dye = (k, a, b) => T[k][1].split(a).join(b);
  const SILLY = [
    ['Der Fisch wohnt doch im Wasser!', on('baum', 'fisch', 100, 22, 1)],
    ['Kühe können doch nicht fliegen!', on('himmel', 'kuh', 85, 25, 1.3)],
    ['Der Hase frisst doch keinen Schuh!', eats('hase', 'schuh')],
    ['Der Hund frisst doch keinen Hammer!', eats('hund', 'hammer')],
    ['Ein Auto schläft doch nicht im Bett!', on('bett', 'auto', 82, 30, 1.25, blanket)],
    ['Der Elefant passt doch nicht ins Nest!', BG.baum + G(T.elefant[1], 97, 2, 1.06) + G(T.nest[1], 80, 60, 1.4)],
    ['Der Wal wohnt doch im Meer!', on('wiese', 'wal', 80, 48, 1.4)],
    ['Ein Krokodil fährt doch nicht Auto!', BG.wiese + G(T.krokodil[1], 84, -4, 1.3) + G(T.auto[1], 72, 50, 1.5)],
    ['Der Bus kann doch nicht fliegen!', on('himmel', 'bus', 80, 30, 1.4)],
    ['Die Katze wohnt doch nicht im Meer!', on('wasser', 'katze', 90, 45, 1.25)],
    ['Der Affe isst doch keine Seife!', eats('affe', 'seife')],
    ['Die Maus frisst doch keine Socke!', eats('maus', 'socke')],
    ['Bananen sind doch nicht blau!', BG.weiss + G(dye('banane', '#ffd21f', '#2f86e8').split('#e0a400').join('#155fb5'), 78, 26, 1.45)],
    ['Der Bagger fährt doch nicht im Meer!', on('wasser', 'bagger', 85, 45, 1.3)],
    ['Der Löwe kann doch nicht fliegen!', on('himmel', 'loewe', 88, 28, 1.25)],
  ].map(([yes, pic], i) => ({ id: 's' + i, yes: 'Quatsch! ' + yes, pic }));
  const SANE = [on('wasser', 'fisch'), on('himmel', 'moewe', 85, 35, 1.3), eats('hase', 'moehre'), eats('affe', 'banane'), on('bett', 'teddy', 82, 34, 1.15, blanket), on('baum', 'papagei', 104, 24, 1), on('wasser', 'delfin', 85, 42, 1.3),
    eats('maus', 'kaese'), on('schnee', 'pinguin', 92, 50, 1.25), eats('hund', 'knochen'), on('wiese', 'kuh', 85, 46, 1.3), on('himmel', 'ballon', 90, 30, 1.3), on('himmel', 'flugzeug', 75, 30, 1.5), on('wasser', 'wal', 80, 42, 1.3), on('nacht', 'rakete', 88, 22, 1.25), one('banane'), on('wiese', 'loewe', 88, 50, 1.25)]
    .map((pic, i) => ({ id: 'r' + i, pic }));
  function silly(n, level, seen, rnd) {
    const ok = fresh(rnd, SANE, n * level, seen);
    return fresh(rnd, SILLY, n, seen).map((s, i) => { const all = [s, ...ok.slice(i * level, (i + 1) * level)];
      return { id: s.id, also: all.slice(1).map(x => x.id), type: 'silly', q: 'Wo ist der Quatsch?', yes: s.yes, right: s.id, items: mix(rnd, all.map(x => x.id)), pics: Object.fromEntries(all.map(x => [x.id, x.pic])) }; });
  }
  const NUM = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
  const MANY = { ente: 'Enten', frosch: 'Frösche', apfel: 'Äpfel', erdbeere: 'Erdbeeren', krebs: 'Krebse', katze: 'Katzen', ball: 'Bälle', biene: 'Bienen' };
  function count(k, n, said) {
    const cols = n > 3 ? Math.ceil(n / 2) : n, s = n > 3 ? .82 : .95;
    return { id: 'c-' + k, ok: n === said, q: `Das sind ${NUM[said]} ${MANY[k]}.`, yes: n === said ? `Ja, ${NUM[n]} ${MANY[k]}!` : `Es sind ${NUM[n]} ${MANY[k]}!`,
      pic: BG.weiss + many(n, i => { const row = n > 3 ? i / cols | 0 : 0, c = n > 3 && row ? n - cols : cols; return G(T[k][1], 150 + ((i - row * cols) - (c - 1) / 2) * 94 - 50 * s, (n > 3 ? 10 + row * 94 : 54), s); }) };
  }

  // ---------- Aufgaben zusammenstellen ----------
  // level 1 bis 3; seen = zuletzt gespielte Aufgaben, ältestes zuerst
  const LV = { 1: [1], 2: [1, 2], 3: [2, 3] }, CHOICES = { 1: 2, 2: 3, 3: 4 };
  const pick = (rnd, a) => a[rnd() * a.length | 0];
  function mix(rnd, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }
  const fresh = (rnd, pool, n, seen) => mix(rnd, pool).sort((a, b) => seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id)).slice(0, n);
  function match(m, level, rnd) {
    const far = mix(rnd, m.far), near = mix(rnd, m.near), n = CHOICES[level] - 1;
    const wrong = level === 1 ? far : level === 2 ? [near[0], far[0]] : near;
    return { ...m, type: 'match', items: mix(rnd, [m.b, ...wrong.slice(0, n)]), right: m.b };
  }
  function odd(o, level, rnd) {
    const right = pick(rnd, o.odd);
    return { ...o, type: 'odd', q: 'Was gehört nicht dazu?', items: mix(rnd, [right, ...mix(rnd, o.all).slice(0, level + 1)]), right, yes: `Genau, ${T[right][0]}! Die anderen ${o.why}.` };
  }
  function truth(n, level, seen, rnd) {
    if (level < 3) return silly(n, level, seen, rnd); // Sätze nur auf schwer
    const pool = TRUTH.filter(t => LV[level].includes(t.lv)), c = Math.min(n, 1), yes = Math.round((n - c) / 2 + rnd() * .8 - .4), out = [];
    if (c) { // eine Aufgabe zum Zählen
      const k = fresh(rnd, Object.keys(MANY).map(k => ({ id: 'c-' + k, k })), 1, seen)[0].k, x = 3 + (rnd() * 4 | 0);
      out.push(count(k, x, rnd() < .5 ? x : x > 2 && (x === 6 || rnd() < .5) ? x - 1 : x + 1));
    }
    return mix(rnd, [...out, ...fresh(rnd, pool.filter(t => t.ok), yes, seen), ...fresh(rnd, pool.filter(t => !t.ok), n - c - yes, seen)]).map(t => ({ ...t, type: 'truth', right: t.ok ? 'ja' : 'nein', items: ['ja', 'nein'] }));
  }
  function odds(n, level, seen, rnd) {
    const pool = ODD.filter(o => LV[level].includes(o.lv)), got = fresh(rnd, pool, n, seen), out = [];
    while (got.length < n) got.push(pick(rnd, pool)); // wenige Gruppen: mit anderen Bildern noch einmal
    for (const o of got) { let t, k = 0; do t = odd(o, level, rnd); while (out.some(q => q.right === t.right) && k++ < 20); out.push(t); }
    return out;
  }
  function tasks(type, level, seen = [], rnd = Math.random) {
    const m = n => fresh(rnd, MATCH.filter(x => LV[level].includes(x.lv)), n, seen).map(x => match(x, level, rnd));
    if (type === 'match') return m(5);
    if (type === 'truth') return truth(5, level, seen, rnd);
    if (type === 'odd') return odds(5, level, seen, rnd);
    return mix(rnd, [...m(2), ...truth(2, level, seen, rnd), ...odds(1, level, seen, rnd)]);
  }

  // ---------- Reisen ----------
  // Station: Aufgabenart, Sticker, Einleitung, Abschluss, Streifen (1000x170) mit fünf Teilen, wohin das Tier am Ende läuft
  const jungle = R(0, 0, 1000, 170, 0, '#cdeea0') + many(11, i => E(i * 100, 4, 74, 24 + i % 3 * 8, i % 2 ? '#3fa55a' : '#2f8f4c')) + P('M0 128q250-16 500 0t500-4v46H0z', '#5fb95a');
  const night = R(0, 0, 1000, 170, 0, '#1d2560') + many(26, i => K(i * 173 % 1000, i * 37 % 100, 2 + i % 2, '#ffe9a8')) + P('M0 128q250-16 500 0t500-4v46H0z', '#24523f');
  const beach = R(0, 0, 1000, 170, 0, '#8fd6f8') + R(0, 66, 1000, 60, 0, '#2fa9cf') + P('M0 112q125-16 250 0t250 0 250 0 250 0v58H0z', '#f6dc9c');
  const sea = R(0, 0, 1000, 170, 0, '#bfe9fb') + P('M0 84q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0v86H0z', '#3fb0dc') + P('M0 84h210v86H0zM830 84h170v86H830z', '#f0d592');
  const hall = R(0, 0, 1000, 170, 0, '#cfe6fb') + R(0, 122, 1000, 48, 0, '#c4cadf') + R(0, 118, 1000, 8, 0, '#fff') + many(6, i => R(i * 200 - 4, 0, 8, 118, 0, '#fff'));
  const field = R(0, 0, 1000, 170, 0, '#a9dbff') + cl(120, 20, .6) + cl(560, 14, .5) + P('M0 110q250-14 500 0t500-4v30H0z', '#8cc98a') + R(0, 124, 1000, 46, 0, '#8b90a5');
  const row = (pics, s = .9, y = 62) => i => G(Array.isArray(pics) ? pics[i % pics.length] : pics, 245 + i * 118, y, s);
  const V = W.V, head = n => Art.raw[n];
  const J = {
    affe: { scene: 'dschungel', face: 'monkey', who: 'affe', goal: 'schatz', hi: 'Der Affe sucht einen Schatz. Hilfst du ihm?', bye: 'Hurra! Der Affe hat den Schatz gefunden!', at: [[240, 600], [420, 480], [600, 610], [780, 490], [930, 610]], from: [90, 520], to: [1090, 500], st: [
      ['match', 'frosch', 'Die Brücke ist kaputt! Jedes Rätsel bringt ein Brett.', 'Die Brücke ist fertig!', jungle + P('M215 120h600v50H215z', '#4fb9ea') + Z('M250 150q14-9 28 0t28 0M480 156q14-9 28 0t28 0M690 148q14-9 28 0t28 0', '#dff6ff', 4) + Z('M212 76q304 40 608 0', '#8a5433', 5), i => R(222 + i * 119, 108, 112, 20, 5, '#c98a4a') + Z(`M${236 + i * 119} 116h60`, '#a8693a', 3) + K(232 + i * 119, 118, 3, INK) + K(324 + i * 119, 118, 3, INK)],
      ['truth', 'schmetterling', 'Die Schmetterlinge haben sich versteckt. Jedes Rätsel lockt einen hervor.', 'Alle Schmetterlinge sind da!', jungle, row(V.dschungel.s, .9, 40)],
      ['odd', 'papagei', 'Der Affe hat Hunger. Jedes Rätsel bringt eine Banane.', 'Mmh, der Affe ist satt!', jungle, row(T.banane[1], .8, 62)],
      ['match', 'tiger', 'Im Dschungel ist es dunkel. Jedes Rätsel macht eine Laterne an.', 'Jetzt ist es schön hell!', night, i => G(K(50, 46, 46, '#ffe27a', 'opacity=".3"') + Z('M36 20q14-22 28 0', '#c98a4a', 4) + R(28, 20, 44, 52, 14, '#ffb81f') + R(38, 26, 24, 40, 10, '#fff0a8') + R(26, 14, 48, 9, 4, '#e5383b') + R(32, 70, 36, 9, 4, '#e5383b'), 245 + i * 118, 34)],
      ['mix', 'schatz', 'Die Schatzkiste hat fünf Schlösser. Jedes Rätsel bringt einen Schlüssel.', 'Die Schatzkiste ist offen!', jungle + G(T.schatz[1], 862, 34, 1.15), row(T.schluessel[1], .85, 50), [745, 0]]] },
    pinguin: { scene: 'strand', face: 'penguin', who: 'pinguin', goal: 'eis', hi: 'Der Pinguin möchte ein Eis. Hilfst du ihm?', bye: 'Hurra! Der Pinguin schleckt sein Eis!', at: [[250, 610], [410, 490], [590, 610], [760, 490], [910, 610]], from: [100, 550], to: [1070, 520], st: [
      ['odd', 'sandburg', 'Der Pinguin baut eine Burg. Jedes Rätsel bringt einen Turm.', 'Die Burg ist fertig!', beach, i => G(P('M10 92V40h-6V22h14v9h13v-9h16v9h13v-9h14v9h13v-9h14v18h-6v52z', '#e2a94f') + Z('M50 22V-8', '#7a4a22', 4) + P('M50-10l26 9-26 9z', ['#e5383b', '#2079e0', '#2fa84f', '#ffc21a', '#a04fd0'][i]) + P('M36 92V72a14 14 0 0 1 28 0v20z', '#8f5f24'), 222 + i * 118, 50, 1.14)],
      ['match', 'krebs', 'Der Pinguin sammelt Muscheln. Jedes Rätsel bringt eine.', 'Was für schöne Muscheln!', beach, row(V.strand.s, .8, 70)],
      ['truth', 'delfin', 'Die Ente sucht ihre Küken. Jedes Rätsel bringt eins zurück.', 'Alle Küken sind wieder da!', sea + G(T.ente[1], 846, 30, 1.1), row(T.ente[1], .72, 50), [110, 0]],
      ['odd', 'wal', 'Der Pinguin will übers Wasser. Jedes Rätsel bringt einen Stein.', 'Jetzt kann er hinüberhüpfen!', sea, i => E(283 + i * 118, 130, 50, 20, '#6f7690') + E(283 + i * 118, 122, 50, 19, '#a3a9c2') + E(268 + i * 118, 116, 16, 5, '#cfd3e6')],
      ['mix', 'eis', 'Alle Freunde möchten ein Eis. Jedes Rätsel bringt eins.', 'Alle haben ein Eis! Lecker!', beach + many(5, i => G(head(['bear', 'rabbit', 'fox', 'frog', 'cat'][i]), 222 + i * 118, 50, .82)), i => G(T.eis[1], 286 + i * 118, 84, .62)]] },
    baer: { scene: 'flughafen', face: 'bear', who: 'teddy', goal: 'flugzeug', hi: 'Der Bär fliegt in den Urlaub. Hilfst du ihm?', bye: 'Hurra! Der Bär fliegt los! Gute Reise!', at: [[250, 610], [420, 480], [600, 610], [770, 480], [920, 610]], from: [100, 530], to: [1080, 500], st: [
      ['match', 'koffer', 'Der Bär packt seinen Koffer. Jedes Rätsel bringt etwas mit.', 'Der Koffer ist gepackt!', hall + G(T.koffer[1], 862, 34, 1.15), i => G(T[['tshirt', 'hose', 'brille', 'ball', 'muetze'][i]][1], 245 + i * 118, 52, .86), [750, 0]],
      ['truth', 'bus', 'Der Bus wartet. Mit jedem Rätsel steigt ein Tier ein.', 'Alle einsteigen, los geht’s!', field + R(205, 18, 640, 124, 24, '#ffc21a') + P('M205 106h640v12H205z', '#e07a00') + many(5, i => R(232 + i * 118, 32, 96, 70, 10, '#dff3ff')) + R(822, 36, 23, 60, 6, '#bfe8ff') + wheel(300, 142, 22) + wheel(750, 142, 22), i => G(head(['lion', 'panda', 'frog', 'pig', 'elephant'][i]), 246 + i * 118, 34, .68)],
      ['odd', 'pilot', 'Wo sind die Koffer? Jedes Rätsel bringt einen.', 'Alle Koffer sind da!', hall + R(205, 128, 640, 22, 11, '#35384d') + many(12, i => K(226 + i * 54, 139, 6, '#8d93a8')), row(V.flughafen.s, .84, 48)],
      ['match', 'hubschrauber', 'Die Landebahn ist dunkel. Jedes Rätsel macht ein Licht an.', 'Die Landebahn leuchtet!', night + P('M0 130h1000v40H0z', '#4f5468') + many(9, i => R(20 + i * 118, 148, 60, 7, 2, '#fff')), i => K(283 + i * 118, 92, 42, '#ffe27a', 'opacity=".35"') + R(273 + i * 118, 104, 20, 28, 4, '#8d93a8') + K(283 + i * 118, 92, 22, ['#ff6b6b', '#ffd21f', '#5fe07a', '#6cc3f5', '#ff9cf0'][i]) + K(276 + i * 118, 85, 6, '#fff')],
      ['mix', 'flugzeug', 'Der Bär will ins Flugzeug. Jedes Rätsel bringt eine Stufe.', 'Der Bär steigt ein!', field + G(T.flugzeug[1], 800, -34, 2), i => R(262 + i * 110, 126 - i * 17, 112, 44 + i * 17, 5, i % 2 ? '#2079e0' : '#5aa2f0') + R(258 + i * 110, 120 - i * 17, 120, 12, 5, '#fff'), [700, -66]]] },
  };
  return { T, MATCH, ODD, TRUTH, SILLY, SANE, J, tasks, count, BG };
})();
