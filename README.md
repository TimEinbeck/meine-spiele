# Meine Spiele

Offline-Kinderspiele als Web-App fürs iPad. Kein Build nötig.

- Regeltests: `node --test engine.test.js memory.test.js trip.test.js quest.test.js`
- Bei jeder Änderung `VERSION` in `sw.js` erhöhen, sonst behalten installierte Geräte die alte Fassung.
- Landkarte in `js/trip-map.js`: vereinfacht aus Natural Earth (gemeinfrei). Flugdaten nie ins Repo, sie stehen nur in den Einstellungen auf dem Gerät.
- Fotos in `fotos/` (Wimmelbild): Open Images, alle CC BY 2.0. Urheber und Links stehen in `js/wimmel-fotos.js` und in den Einstellungen.
