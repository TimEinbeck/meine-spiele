// 10 echte Fotos zum Suchen (Open Images, alle CC BY 2.0). Flächen in Prozent des ungeschnittenen Fotos: links, oben, rechts, unten.
// Ein Ding kann mehrere Flächen haben (jede zählt als gefunden, die erste ist das Bild zur Frage). 
// n = zum Zählen: [Mehrzahl, 'ein …', Flächen], hier müssen alle gefunden werden. cut = oben und unten abgeschnitten.
Wimmelbilder.FOTO = {
  kita: { t: 'Spielzimmer', w: 1024, h: 768, by: 'U.S. Army Corps of Engineers Europe District', title: 'USACE, K-Town community celebrate opening of child care facility', url: 'https://www.flickr.com/photos/europedistrict/5679294322', d: {
    'der orange Fisch': '86.5 32.5 95 41.5', 'die Uhr': '79 11.3 83.3 17.3', 'der große Spiegel': '76 18 86 46', 'der Tisch': '13 62 50 88', 'das Gitterbett': '9.5 32 29.5 51/51.5 32.5 72.5 44', 'die blaue Rolle': '78 45.5 89 56', 'der rote Hocker': '70.2 55 75 62',
    'das kleine Spielhaus': '20.6 52.3 25 58.5', 'die schwarze Katze': '82 71.8 86 78.5', 'der Dinosaurier': '66.8 40 70.5 44.5/69.3 39.5 73.3 44.3', 'der Löwe': '59.6 42 62.5 45.3', 'das Pferd': '73.9 40.2 76.6 43.3', 'das rote Auto': '72.7 44.3 76.5 48.2', 'der grüne Stern': '91.8 62 97.5 65', 'der Hammer': '35.5 65.7 40 68.5' },
    n: ['blaue Stühle', 'ein Stuhl', '16.8 59 23 65.5/33.8 61.5 38.4 66.7/43.3 69.3 48.6 77/36.5 78 46.5 91/15 77.5 29 98/13.5 70 20.5 82'] },
  eisenbahn: { t: 'Modelleisenbahn', w: 1024, h: 678, by: 'Benjamin Shell', title: 'Layout #49: The Snowflake Resort and Railway', url: 'https://www.flickr.com/photos/benjaminshell/20045767385/', d: {
    'der Elefant': '34.5 69.5 45 80.5', 'die Lokomotive': '77 54 85.2 69', 'das Karussell': '31 41.5 43 56.5', 'das Riesenrad': '24.3 20.3 30.5 29.5', 'der kleine Leuchtturm': '61.5 38 65.3 47.5', 'der Golfschläger': '20.5 60 45 67.5/0 45 6.5 60.5', 'die karierte Fahne': '21.5 34.5 26 63/50 21 52.5 34.5/55.3 18 57.6 28.3',
    'der Seestern': '67.2 10.3 70 15.2', 'die große Muschel': '16.5 28.5 22.5 35.5', 'der blaue Ball': '16.3 56.3 18.3 59.5', 'der kleine Fisch': '84.5 9.5 87 13' },
    n: ['Waggons', 'ein Waggon', '0 65 17.5 80.5/17.5 71 29.6 82/30.8 77 49.3 83/50.5 65.5 69.8 80/68.3 61.5 78.5 74.5'] },
  startbahn: { t: 'Echter Flughafen', w: 1024, h: 768, cut: [30, 100], by: 'fdecomite', title: 'Seoul 2014', url: 'https://www.flickr.com/photos/fdecomite/14748385579', d: {
    'das blaue Flugzeug': '39 38 87.5 67', 'das weiße Flugzeug': '0 48.5 30 63.5', 'der Lastwagen': '45 61.5 63.6 72.5', 'das Auto mit der offenen Tür': '58 76 75.5 92.5', 'das Förderband': '26.3 75.5 33.6 89', 'die Brücke zum Einsteigen': '83 42.5 100 62', 'das Cockpit': '77 52.3 84 55.8',
    'das Hütchen': '42.3 69 43.5 71.3/23.8 69.5 25 71.5/3.5 68 4.6 69.8', 'der Mann mit der gelben Weste': '58.2 67.3 60 71.7' },
    n: ['große Triebwerke', 'ein Triebwerk', '20.5 58.8 26.5 66.5/37.5 59.8 44.6 68/5 59 10 63.3'] },
  safari: { t: 'Safaripark', w: 1024, h: 768, cut: [8, 84], by: 'unicron1bot', title: 'IMG_0777', url: 'https://www.flickr.com/photos/unicronbot/4074051117', d: {
    'das Auto': '81.8 56.5 100 72.8', 'die Hütte': '0 24.5 17 65', 'der Futterkorb': '42 17.5 57 32', 'das Zebra': '28 56 49.5 79.5/17 55.5 28 80/65 58 84 79', 'die Giraffe': '59 12.5 76 79/47 15.5 58.5 79/35.5 27.5 48.5 46/58 45 64 79/89 48 100 58', 'das kleine Zebra': '13 58 18.5 79.3',
    'das Autorad': '83.3 66.5 88.3 72.8', 'die Giraffe hinter dem Auto': '89 48 100 57.8' } },
  aquarium: { t: 'Aquarium', w: 1024, h: 768, by: 'alainlm', title: 'Oceanopolis, Brest', url: 'https://www.flickr.com/photos/alainlm/3548069875', d: {
    'der orange Fisch': '52 28 62 34/26 35 29.6 44/69.5 27 77.5 34.5/32.5 57 39.2 62.3/29.7 64 35.2 68.5/82 64.5 90 73.3/67 75.5 74.5 84.5/81.3 56.3 85 61.8/94.7 35.3 100 39.3', 'der schwarze Fisch': '84.7 28 99 36.7/45.7 22 57 30.3', 'der blaue Fisch': '66.3 21 75.6 31/85 17.3 93.2 25/39.7 23.3 42 26.6', 'der gelbe Schwamm': '4.8 50.5 23 64.5', 'der gestreifte Fisch': '13.5 41.5 19.2 49.7/96 11 100 19.5/81 0 97 15.5', 'der graue Fisch': '91 55.5 99.2 70.5/52.5 31 65 37.8' },
    n: ['gelbe Fische', 'ein gelber Fisch', '52.3 4 62.2 13/17.3 13 26.7 20.7/77 15.8 87.5 25.3/56.5 19.8 66 28.2/34 38 45.3 49/48.5 46.3 57.9 55.5/63.2 30.5 74.5 40'] },
  lampions: { t: 'Echte Lampions', w: 1024, h: 768, by: 'Frédérique Voisin-Demery', title: 'Déco du restaurant Bun Bo', url: 'https://www.flickr.com/photos/vialbost/17431140924', d: {
    'der große lila Lampion': '63.5 0 77.5 19.5/2 0 15 14.5', 'der grüne Lampion': '55.5 17 64.2 31/87 49 96.2 58.8/81.2 62.5 86.8 68.7', 'das blaue Licht': '18.5 54 27.5 68', 'der orange Lampion': '14.5 24 25 42.3/13.5 0 24.7 11.3/41.8 12 51.6 25/22 27 29.7 38.8/74.8 41.5 83.6 51.3/29.5 56.5 36.7 65.5/27.3 52 34 59/13 38 20 49/64.7 31.3 73.5 45/83 0 93 11.5/95.3 59 100 67',
    'der rote Lampion': '83.5 19.7 93.5 34/6.7 44.7 20 58.7/57.5 55.5 64.4 67/37.3 60.7 44 73/70.3 57 75.6 63/73.3 46 84.2 56/30 45 37 53.7/0 26 6.2 34.7/0 34 7 45/0 9 2.2 20.5/94 45 100 55/97 0 100 16.5/46 63.5 52 71', 'der dunkle Lampion': '45 33.5 60 51.2', 'der rosa Lampion': '27 12.5 38 27/27.5 31 38 44/37.5 25 49.2 44/8 13.5 16 25/51.3 67.5 58 78/63.5 53.7 70.8 62.3/42.3 55 48.2 63.3/67.5 61 75.5 68', 'der kleine gelbe Lampion ganz unten': '60.8 76 65.9 84.7', 'die weiße Lampe': '16.7 83.5 20 88' },
    n: ['rote Häuschen', 'ein Häuschen', '47.2 86.5 53.2 99/53.3 86 59.5 98.8/67.5 88.5 75 100/76 88.5 84 100/92.3 84.5 100 100'] },
  strasse: { t: 'Auf der Straße', w: 1024, h: 685, by: 'hitachiota', title: 'Road in Japan', url: 'https://www.flickr.com/photos/29664906@N04/3841119905', d: {
    'der orange Lastwagen': '53 45.5 67 72', 'die Ampel': '78 4.5 93.5 13/17.5 21.5 28.8 27.7/32.3 32.3 36 35.2/48.8 32.3 52.5 34.6/75.6 42.5 77.7 45.8', 'das große blaue Schild': '15 11 32.3 37', 'das Auto ganz vorne': '8 75.5 39.7 100', 'das kleine silberne Auto': '56.3 66 64.8 78.7', 'der Zebrastreifen': '40 94.5 100 99', 'das runde Schild': '6.2 50 10.3 62/23.3 41 25.2 46.8/3.8 55.3 6.7 59.7', 'das grüne Licht': '78.7 4.8 83.5 11.5/17.7 22 21.5 27.3', 'der orange Pfosten': '94 80.5 95.7 92/69.3 62.5 70.2 70/67.3 60 68.2 66.5' } },
  donuts: { t: 'Bunte Donuts', w: 1024, h: 680, by: 'Noriko YAMAMOTO', title: 'クリスピー・クリーム・ドーナツ', url: 'https://www.flickr.com/photos/lllnorikolll-300er/5500971667', d: {
    'der Donut mit dem Gesicht': '10 54.5 54.5 96', 'der Donut mit den bunten Streuseln': '43 33 85 78/0 33 27.5 75', 'der grüne Donut': '48 1 82 31/34.5 77 83 100', 'der weiße Donut': '24.5 20 59 54/71 58 100 100/0 18 5 35', 'der Donut mit den Nüssen': '0 75 17.5 100', 'das Schokoladen-Auge': '33.8 54 43 61.5' },
    n: ['rosa Donuts', 'ein rosa Donut', '5 6 39.5 33/69 15.5 100 57'] },
  hafen: { t: 'Echter Hafen', w: 1024, h: 683, by: 'www.GlynLowe.com', title: 'Queen Mary 2 Leaving Hamburg', url: 'https://www.flickr.com/photos/glynlowe/9591949013', d: {
    'das große weiße Schiff': '10 25 75 79', 'der Kran': '30.5 0 39.5 31.5', 'das rote Schaufelrad': '12.5 53 19.5 68', 'das kleine Boot': '65.5 88.5 94.7 100/76.3 51.5 96 58.7/1.5 52.3 14 59.7/94.5 49.5 100 54.2/66 45 74 53.5', 'die rote Fahne': '69.4 56 72.2 65/20.8 69.5 24.5 74.5/21.3 42 22.5 49.5/36.3 43 37.6 50.2', 'der Rettungsring': '67.7 88.5 70.2 93', 'der orange Schornstein': '62.8 9 65.4 19', 'das gelbe Schiff': '0 6 10 36.5', 'das hellblaue Schiff ganz vorne': '9 67 41 100' },
    n: ['goldene Kronen', 'eine Krone', '44.5 24.8 47 29.3/58.5 24.7 60.9 28.7/23.2 30.5 25.4 34.5/37.8 30.8 39.9 34.5'] },
  obststand: { t: 'Echter Obststand', w: 1024, h: 768, by: 'Matthew Hutchinson', title: 'Fruit Market, Plaza de San Miguel', url: 'https://www.flickr.com/photos/hiddenloop/4744110990', d: {
    'die Ananas': '23 35 35 46/4 15.5 20 27/15 22 35 52', 'der Kürbis': '76 62.5 90 82', 'die Waage': '75 0 92.5 47/92 0 100 34', 'der Spargel': '27 54 51 80.5/55 73.5 69 93/33 31.5 44 46/41 15.5 49 26.5/66 64.5 76.5 80', 'die grüne Paprika': '44.5 28.5 60 42', 'die Mandarine': '25 18 45.3 40.5/68 35 88 62.5', 'der gelbe Apfel': '57 46 78 76', 'der rote Apfel': '43 49 72 83/63 41 83 65', 'die kleine Tomate': '0 61 36 100', 'die große Tomate': '0 23 20.5 59.5/48.5 84.5 61.5 100', 'das Preisschild': '3 38.5 15.7 50.3/41.3 62.8 48.4 74.3/63.7 74 70 84.3/41.3 37 47.7 44/46.5 23 51.2 30/37.3 13 41.2 22.5/62.5 94 73.5 100/75.5 67 77.8 79' } },
};
{
const W = Wimmelbilder;
for (const k in W.FOTO) {
  const F = W.FOTO[k], [a, b] = F.cut || [0, 100], W0 = 1000, H0 = 1000 * F.h / F.w, sy = H0 / 100, box = s => s.split('/').map(t => t.trim().split(/\s+/).map(Number)).filter(q => q.length === 4).map(([x0, y0, x1, y1]) => ({ x: (x0 + x1) * 5, y: ((y0 + y1) / 2 - a) * sy, rx: (x1 - x0) * 5, ry: (y1 - y0) / 2 * sy }));
  F.W = W0; F.H = Math.round(H0 * (b - a) / 100); F.src = `fotos/${k}.jpg`;
  F.objs = Object.entries(F.d).flatMap(([name, s]) => box(s).map(o => ({ k: name, name, ...o })));
  if (F.n) F.objs.push(...box(F.n[2]).map(o => ({ k: '*', name: '', ...o })));
  // Für „Leicht“ nur Dinge, die groß genug sind
  F.klein = Object.keys(F.d).filter(n => { const o = F.objs.find(q => q.k === n); return Math.max(o.rx, o.ry) < 34; });
}
W.credits = () => `<details><summary>Bildnachweis der echten Fotos</summary>${Object.values(W.FOTO).map(F => `<p>${F.t}: „${F.title}“ von ${F.by}, ${F.url.replace('https://www.', '')}</p>`).join('')}<p>Alle unter CC BY 2.0 (creativecommons.org/licenses/by/2.0), verkleinert und teils zugeschnitten.</p></details>`;
}
