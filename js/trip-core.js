// Flughäfen und Zeitrechnung für „Unsere Reise“. Reisedaten stehen nie hier, sondern nur auf dem Gerät.
(function (root) {
  const DE = 'Europe/Berlin', VN = 'Asia/Ho_Chi_Minh';
  // Kürzel: [Name, Länge, Breite, Zeitzone, Land auf der Karte, Gruppe]
  const AIRPORTS = {};
  const add = (group, list) => list.forEach(([id, n, x, y, tz, c]) => AIRPORTS[id] = { n, x, y, tz, c, group });
  add('Deutschland', [['BER', 'Berlin', 13.5, 52.4], ['BRE', 'Bremen', 8.8, 53], ['DTM', 'Dortmund', 7.6, 51.5], ['DRS', 'Dresden', 13.8, 51.1], ['DUS', 'Düsseldorf', 6.8, 51.3], ['FRA', 'Frankfurt', 8.6, 50], ['HAM', 'Hamburg', 10, 53.6], ['HAJ', 'Hannover', 9.7, 52.5], ['CGN', 'Köln/Bonn', 7.1, 50.9], ['LEJ', 'Leipzig/Halle', 12.2, 51.4], ['MUC', 'München', 11.8, 48.4], ['NUE', 'Nürnberg', 11.1, 49.5], ['STR', 'Stuttgart', 9.2, 48.7]].map(a => [...a, DE, 'Deutschland']));
  add('Vietnam', [['CXR', 'Nha Trang (Cam Ranh)', 109.2, 12], ['DAD', 'Da Nang', 108.2, 16], ['HAN', 'Hanoi', 105.8, 21.2], ['SGN', 'Ho-Chi-Minh-Stadt (Saigon)', 106.7, 10.8], ['PQC', 'Phu Quoc', 104, 10.2]].map(a => [...a, VN, 'Vietnam']));
  add('Europa', [
    ['AMS', 'Amsterdam', 4.8, 52.3, 'Europe/Amsterdam', 'Niederlande'], ['BRU', 'Brüssel', 4.5, 50.9, 'Europe/Brussels', 'Belgien'], ['HEL', 'Helsinki', 25, 60.3, 'Europe/Helsinki', 'Finnland'],
    ['IST', 'Istanbul', 28.7, 41.3, 'Europe/Istanbul', 'Türkei'], ['CPH', 'Kopenhagen', 12.6, 55.6, 'Europe/Copenhagen', 'Dänemark'], ['LHR', 'London', -.5, 51.5, 'Europe/London', 'Großbritannien'],
    ['CDG', 'Paris', 2.5, 49, 'Europe/Paris', 'Frankreich'], ['PRG', 'Prag', 14.3, 50.1, 'Europe/Prague', 'Tschechien'], ['WAW', 'Warschau', 21, 52.2, 'Europe/Warsaw', 'Polen'],
    ['VIE', 'Wien', 16.6, 48.1, 'Europe/Vienna', 'Österreich'], ['ZRH', 'Zürich', 8.5, 47.5, 'Europe/Zurich', 'Schweiz']]);
  add('Asien', [
    ['AUH', 'Abu Dhabi', 54.7, 24.4, 'Asia/Dubai', 'VAE'], ['BKK', 'Bangkok', 100.7, 13.7, 'Asia/Bangkok', 'Thailand'], ['BOM', 'Mumbai', 72.9, 19.1, 'Asia/Kolkata', 'Indien'], ['DEL', 'Delhi', 77.1, 28.6, 'Asia/Kolkata', 'Indien'],
    ['DOH', 'Doha', 51.6, 25.3, 'Asia/Qatar', 'Katar'], ['DXB', 'Dubai', 55.4, 25.3, 'Asia/Dubai', 'VAE'], ['CAN', 'Guangzhou', 113.3, 23.4, 'Asia/Shanghai', 'China'], ['HKG', 'Hongkong', 113.9, 22.3, 'Asia/Hong_Kong'],
    ['KUL', 'Kuala Lumpur', 101.7, 2.7, 'Asia/Kuala_Lumpur', 'Malaysia'], ['PEK', 'Peking', 116.6, 40.1, 'Asia/Shanghai', 'China'], ['PVG', 'Shanghai', 121.8, 31.1, 'Asia/Shanghai', 'China'], ['ICN', 'Seoul', 126.4, 37.5, 'Asia/Seoul', 'Südkorea'],
    ['SIN', 'Singapur', 104, 1.4, 'Asia/Singapore'], ['TPE', 'Taipeh', 121.2, 25.1, 'Asia/Taipei', 'Taiwan'], ['NRT', 'Tokio', 140.4, 35.8, 'Asia/Tokyo', 'Japan']]);

  // Ortszeit am Flughafen <-> Weltzeit. So ist egal, welche Zeitzone das iPad gerade eingestellt hat.
  function offset(ms, tz) {
    const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(ms).forEach(a => p[a.type] = +a.value);
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 6e4) * 6e4;
  }
  const toUTC = (local, tz) => { const g = Date.parse(local + 'Z'); return isNaN(g) ? NaN : g - offset(g - offset(g, tz), tz); };
  const toLocal = (ms, tz) => new Date(ms + offset(ms, tz)).toISOString().slice(0, 16);

  // Ein Flug aus den Einstellungen: entweder Zeiten oder ein Grund, warum er noch nicht geht.
  function leg(f) {
    const a = AIRPORTS[f.a], b = AIRPORTS[f.b];
    if (!a || !b) return { err: 'Bitte beide Flughäfen auswählen.' };
    if (f.a === f.b) return { err: 'Start und Ziel sind gleich.' };
    if (!f.dep || !f.arr) return { err: 'Bitte Abflug und Ankunft eintragen.' };
    const dep = toUTC(f.dep, a.tz), arr = toUTC(f.arr, b.tz);
    if (!(arr > dep)) return { err: 'Die Ankunft liegt vor dem Abflug.' };
    if (arr - dep > 20 * 36e5) return { err: 'Der Flug wäre länger als 20 Stunden. Stimmt das Datum?' };
    return { a: f.a, b: f.b, dep, arr };
  }
  const legs = fs => { const r = []; for (const f of fs) { const l = leg(f); if (l.err) break; r.push(l); } return r; };
  const total = ls => ls.reduce((s, l) => s + l.arr - l.dep, 0);
  // done = Anteil der gesamten Flugzeit (0 bis 1), i/t = Flug und Anteil darin
  function status(ls, now) {
    const all = total(ls); let acc = 0;
    for (let i = 0; i < ls.length; i++) {
      const { dep, arr } = ls[i];
      if (now < dep) return { phase: i ? 'stop' : 'before', i, t: 0, done: acc / all };
      if (now < arr) return { phase: 'fly', i, t: (now - dep) / (arr - dep), done: (acc + now - dep) / all };
      acc += arr - dep;
    }
    return { phase: 'done', i: ls.length - 1, t: 1, done: 1 };
  }
  function at(ls, done) { // Anteil -> Flug und Stelle darin
    let x = done * total(ls);
    for (let i = 0; i < ls.length; i++) { const d = ls[i].arr - ls[i].dep; if (x <= d || i === ls.length - 1) return { i, t: Math.min(1, x / d) }; x -= d; }
  }
  const gifts = (ls, every) => Math.max(3, Math.min(24, Math.round(total(ls) / 6e4 / every) - 1));
  const due = (n, done) => Math.min(n, Math.floor(done * (n + 1) + 1e-9)); // Päckchen k liegt bei (k+1)/(n+1)
  function sleeps(ls, now) { const tz = AIRPORTS[ls[0].a].tz, day = ms => Date.parse(toLocal(ms, tz).slice(0, 10)); return Math.round((day(ls[0].dep) - day(now)) / 864e5); }
  const shift = (f, now) => { // „Wir heben gerade ab“: gleiche Flugdauer, neuer Start
    const l = leg(f); if (l.err) return f;
    const t = Math.floor(now / 6e4) * 6e4; return { ...f, dep: toLocal(t, AIRPORTS[f.a].tz), arr: toLocal(t + l.arr - l.dep, AIRPORTS[f.b].tz) };
  };
  // Mond-Kalender: Mond n gehört zu dem Tag, an dem noch n Mal geschlafen wird, 0 ist der Abflugtag.
  const gap = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
  const addDays = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
  function calendar(start, dep, today) { // alles als JJJJ-MM-TT; null, wenn es nichts zu zählen gibt
    const left = gap(today, dep); if (!(left >= 0 && left < 400)) return null;
    const top = Math.min(31, Math.max(left > 31 ? 31 : left, gap(start, dep) || 0));
    return { left, doors: Array.from({ length: top + 1 }, (_, i) => ({ n: top - i, day: addDays(dep, i - top), free: top - i >= left })) };
  }
  const api = { calendar, AIRPORTS, toUTC, toLocal, leg, legs, total, status, at, gifts, due, sleeps, shift };
  if (typeof module !== 'undefined') module.exports = api; else root.TripCore = api;
})(typeof self !== 'undefined' ? self : this);
