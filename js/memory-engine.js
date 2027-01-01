// Spielregeln fürs Memory, ohne Anzeige, damit sie sich testen lassen.
(root => {
  // So gut merkt sich der Bär eine aufgedeckte Karte (Wahrscheinlichkeit je Karte).
  const SKILL = { kind: .3, normal: .6, clever: .95 };
  function newGame(pics, players, rnd = Math.random) { // pics: ein Schlüssel je Paar
    const cards = [...pics, ...pics].map(k => ({ k, gone: false }));
    for (let i = cards.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [cards[i], cards[j]] = [cards[j], cards[i]]; }
    return { cards, players, turn: 0, won: Array.from({ length: players }, () => []), open: [], seen: [] };
  }
  const canFlip = (s, i) => !!s.cards[i] && !s.cards[i].gone && s.open.length < 2 && !s.open.includes(i);
  function flip(s, i) { if (!canFlip(s, i)) return false; s.open.push(i); return true; }
  const isPair = s => s.open.length === 2 && s.cards[s.open[0]].k === s.cards[s.open[1]].k;
  // Zug abschließen: Ein Paar behalten und nochmal, sonst ist der Nächste dran.
  function settle(s, skill = 'normal', rnd = Math.random) {
    if (s.open.length < 2) return null;
    const pair = isPair(s), by = s.turn, [a, b] = s.open;
    if (pair) { s.cards[a].gone = s.cards[b].gone = true; s.won[by].push(s.cards[a].k); s.seen = s.seen.filter(i => i !== a && i !== b); }
    else {
      for (const i of s.open) { s.seen = s.seen.filter(x => x !== i); if (rnd() < SKILL[skill]) s.seen.push(i); }
      s.turn = (s.turn + 1) % s.players;
    }
    s.open = []; return { pair, by };
  }
  const over = s => s.cards.every(c => c.gone);
  // Wählt die nächste Karte für den Bären. Er nutzt nur, was er selbst gesehen und behalten hat.
  function botPick(s, rnd = Math.random) {
    const free = s.cards.map((c, i) => i).filter(i => canFlip(s, i)), any = a => a[rnd() * a.length | 0];
    const known = s.seen.filter(i => free.includes(i)), fresh = free.filter(i => !s.seen.includes(i));
    if (s.open.length) { const m = known.find(i => s.cards[i].k === s.cards[s.open[0]].k); return m ?? any(fresh.length ? fresh : free); }
    const p = known.find(i => known.some(j => j !== i && s.cards[j].k === s.cards[i].k));
    return p ?? any(fresh.length ? fresh : free);
  }
  function leaders(s) { const m = Math.max(...s.won.map(w => w.length)); return s.won.map((w, i) => i).filter(i => s.won[i].length === m); }
  const api = { newGame, canFlip, flip, isPair, settle, over, botPick, leaders };
  if (typeof module !== 'undefined') module.exports = api; else root.MemoryEngine = api;
})(typeof self !== 'undefined' ? self : this);
