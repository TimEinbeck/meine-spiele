// Spielregeln ohne Oberfläche. Kartenwerte: Zahl 0-8 | 'skip' | 'rev' | 'd1' | 'd2' | 'wild'
(function (root) {
  const COLORS = ['red', 'yellow', 'green', 'blue'];
  const ORIGINAL = {
    skip: true, rev: true, wild: true, d1: true, d2: true, // Aktionskarten
    uno: true,          // "Uno!" rufen, sonst 2 Strafkarten
    drawUntil: false,   // ziehen, bis eine Karte passt
    stack: false,       // Ziehkarten weitergeben
    after: 'play',      // gezogene Karte passt: 'play' = gleich legen (Original) | 'choose' = aussuchen | 'keep' = behalten
    handSize: 5, bots: 2, skill: 'normal'
  };
  const LEVELS = {
    easy:   { skip: false, rev: false, wild: false, d1: false, d2: false, uno: true, drawUntil: false, stack: false },
    medium: { skip: true, rev: true, wild: true, d1: false, d2: false, uno: true, drawUntil: false, stack: false },
    full:   { skip: true, rev: true, wild: true, d1: true, d2: true, uno: true, drawUntil: false, stack: false },
    hard:   { skip: true, rev: true, wild: true, d1: true, d2: true, uno: true, drawUntil: true, stack: true }
  };
  const isDraw = v => v === 'd1' || v === 'd2';

  function shuffle(a, rng) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function buildDeck(o) {
    const d = []; let id = 0;
    for (const c of COLORS) {
      for (let n = 0; n <= 8; n++) d.push({ id: id++, c, v: n });
      for (const v of ['skip', 'rev', 'd1', 'd2']) if (o[v]) d.push({ id: id++, c, v });
      if (o.wild) d.push({ id: id++, c: null, v: 'wild' });
    }
    return d;
  }
  function newGame(opts, rng = Math.random) {
    const o = { ...ORIGINAL, ...opts };
    const draw = shuffle(buildDeck(o), rng);
    const hands = Array.from({ length: o.bots + 1 }, () => draw.splice(0, o.handSize));
    // Die erste offene Karte ist immer eine Zahlenkarte.
    const first = draw.splice(draw.findIndex(c => typeof c.v === 'number'), 1)[0];
    return { o, hands, draw, discard: [first], color: first.c, turn: 0, dir: 1,
             pending: 0, drawn: null, unoDue: null, winner: null };
  }
  const top = s => s.discard[s.discard.length - 1];
  function canPlay(s, card) {
    if (s.pending) return isDraw(card.v);
    if (s.drawn !== null && card.id !== s.drawn) return false;
    return card.v === 'wild' || card.c === s.color || card.v === top(s).v;
  }
  const playable = (s, p) => s.hands[p].filter(c => canPlay(s, c));
  const nextOf = (s, p, n = 1) => {
    const k = s.hands.length; return (((p + s.dir * n) % k) + k) % k;
  };
  function take(s, p, n, rng) {
    const got = [];
    while (got.length < n) {
      if (!s.draw.length) {
        if (s.discard.length < 2) break;
        s.draw = shuffle(s.discard.splice(0, s.discard.length - 1), rng);
      }
      got.push(s.draw.pop());
    }
    s.hands[p].push(...got);
    if (s.hands[p].length > 1 && s.unoDue === p) s.unoDue = null;
    return got;
  }
  function endTurn(s, n = 1) { s.turn = nextOf(s, s.turn, n); s.drawn = null; }

  // Liefert, was passiert ist: { hit: Spieler, cards: [...], skipped: Spieler }
  function play(s, id, color, rng = Math.random) {
    const p = s.turn, hand = s.hands[p], i = hand.findIndex(c => c.id === id);
    if (s.winner !== null || i < 0 || !canPlay(s, hand[i])) throw new Error('ungültiger Zug');
    const card = hand[i];
    if (card.v === 'wild' && !COLORS.includes(color)) throw new Error('Farbe fehlt');
    hand.splice(i, 1); s.discard.push(card);
    s.color = card.v === 'wild' ? color : card.c;
    s.unoDue = null;
    const ev = {};
    if (!hand.length) { s.winner = p; s.drawn = null; return ev; }
    if (s.o.uno && hand.length === 1) s.unoDue = p;
    let steps = 1;
    if (card.v === 'rev') {
      s.dir *= -1;
      if (s.hands.length === 2) { steps = 2; ev.skipped = 1 - p; } // zu zweit: nochmal dran
    } else if (card.v === 'skip') {
      ev.skipped = nextOf(s, p); steps = 2;
    } else if (isDraw(card.v)) {
      const n = card.v === 'd1' ? 1 : 2;
      if (s.o.stack) s.pending += n;
      else { ev.hit = nextOf(s, p); ev.cards = take(s, ev.hit, n, rng); steps = 2; }
    }
    endTurn(s, steps);
    return ev;
  }
  // Ziehen. Liefert { cards, again } - again: derselbe Spieler ist noch dran.
  function draw(s, rng = Math.random) {
    const p = s.turn;
    if (s.winner !== null || s.drawn !== null) throw new Error('ungültiges Ziehen');
    s.unoDue = null;
    if (s.pending) {
      const cards = take(s, p, s.pending, rng);
      s.pending = 0; endTurn(s); return { cards, again: false, penalty: true };
    }
    const cards = take(s, p, 1, rng);
    if (cards.length && canPlay(s, cards[0])) {
      if (s.o.after === 'keep') { endTurn(s); return { cards, again: false }; }
      s.drawn = cards[0].id; return { cards, again: true }; }
    if (cards.length && s.o.drawUntil) return { cards, again: true };
    endTurn(s); return { cards, again: false };
  }
  function pass(s) { if (s.drawn === null || s.o.after !== 'choose') throw new Error('kein Passen'); endTurn(s); }
  function callUno(s) { s.unoDue = null; }
  function catchUno(s, rng = Math.random) {
    const p = s.unoDue; s.unoDue = null;
    return { p, cards: take(s, p, 2, rng) };
  }

  function botChoose(s, rng = Math.random) {
    const p = s.turn, opts = playable(s, p);
    if (!opts.length) return null;
    const count = {}; s.hands[p].forEach(c => { if (c.c) count[c.c] = (count[c.c] || 0) + 1; });
    const best = COLORS.slice().sort((a, b) => (count[b] || 0) - (count[a] || 0))[0];
    const victim = nextOf(s, p), mean = c => isDraw(c.v) || c.v === 'skip';
    const score = c => {
      let r = rng();
      if (s.o.skill === 'kind' && mean(c) && victim === 0) r -= 5;
      if (s.o.skill === 'clever') {
        r += (count[c.c] || 0) * 0.5;
        if (c.v === 'wild') r -= 3;
        if (mean(c)) r += s.hands[victim].length <= 2 ? 6 : 1;
      }
      return r;
    };
    const card = opts.map(c => [score(c), c]).sort((a, b) => b[0] - a[0])[0][1];
    return { id: card.id, color: card.v === 'wild' ? best : undefined };
  }
  const api = { COLORS, ORIGINAL, LEVELS, newGame, top, canPlay, playable, nextOf, play, draw, pass,
                callUno, catchUno, botChoose, buildDeck, isDraw };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
