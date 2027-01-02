// Ansagen: spielt die mitgelieferten Aufnahmen ab. Fehlt ein Satz, spricht die Stimme des Geräts.
// stimme/stimme.json: Satz -> [Anfang, Länge] in stimme/stimme.bin (lauter kleine MP3-Dateien hintereinander).
const Voice = (() => {
  let ac = null, index = null, data = null, run = 0, playing = [], until = 0;
  const missing = new Set(); // zum Prüfen: was noch keine Aufnahme hat
  const ctx = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac; };
  const split = t => (t.match(/[^.!?]+[.!?]*/g) || []).map(s => s.trim()).filter(Boolean);
  const ready = Promise.all([fetch('stimme/stimme.json').then(r => r.ok ? r.json() : null), fetch('stimme/stimme.bin').then(r => r.ok ? r.arrayBuffer() : null)])
    .then(([i, d]) => { if (i && d) { index = i; data = d; } }).catch(() => {});
  function stop() {
    run++; until = 0; playing.forEach(s => { try { s.stop(); } catch {} }); playing = [];
    window.speechSynthesis?.cancel();
  }
  function device(t) {
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE';
    const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('de') && v.localService); if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  async function say(t) {
    stop(); const my = run, parts = split(t);
    try {
      const c = ctx(); until = performance.now() + 700; // gilt schon beim Laden als „spricht“
      if (!index) await Promise.race([ready, new Promise(r => setTimeout(r, 600))]);
      if (my !== run) return;
      const gone = parts.filter(p => !index?.[p]);
      if (gone.length) { if (index) gone.forEach(p => missing.add(p)); until = 0; return device(t); } // nie zwei Stimmen in einer Ansage
      const bufs = await Promise.all(parts.map(p => { const [a, n] = index[p]; return c.decodeAudioData(data.slice(a, a + n)); }));
      if (my !== run) return;
      let at = c.currentTime + .02;
      for (const b of bufs) { const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(at); playing.push(s); at += b.duration + .12; }
      until = performance.now() + (at - c.currentTime) * 1000;
    } catch { if (my === run) { until = 0; try { device(t); } catch {} } }
  }
  return { say, stop, ctx, ready, missing, split, get speaking() { return performance.now() < until || !!window.speechSynthesis?.speaking; } };
})();
