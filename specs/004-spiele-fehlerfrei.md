# 004 Spiele fehlerfrei (Pfeile rücken nicht, Blöcke landen am Finger)

Status: umgesetzt

## Ziel
Was Mama sieht, stimmt immer mit dem Spiel überein. Kein Pfeil wandert, kein Block landet versetzt.

## Fehlerbilder (gemeldet von Atti)
- Pfeile: Nach dem Hinausgleiten eines Pfeils rückten die übrigen Pfeile im Raster nach. Sichtbar zeigte ein Pfeil frei nach außen, galt intern aber als blockiert und kostete ein Herz.
- Blöcke (beim Prüfen gefunden): Bei Formen mit leerer Ecke oben links (z. B. Treppe) landete der Block beim Antippen eine Spalte versetzt oder wurde fälschlich abgelehnt (Tage 11, 17, 20, 23).

## Akzeptanzkriterien
- [x] AK1: Pfeile: Jedes Feld hat eine feste Rasterposition. Nach jedem Zug steht jeder sichtbare Pfeil genau an seiner Position im Spiel, auch bei reduzierter Bewegung.
- [x] AK2: Blöcke: Beim Antippen landet das oberste Plätzchen des Blocks (links in der obersten Reihe) genau auf dem angetippten Feld, auch bei Formen mit leerer Ecke oben links.
- [x] AK3: Alle 24 Level lassen sich mit echten Klicks lösen, ohne JavaScript-Fehler, und Bild und Spielstand stimmen nach jedem Zug überein.

## Tests
- `tests/004-spiele-fehlerfrei.spec.js`, je AK ein Test.

## Abhängigkeiten / Risiken
- Keine. Level, Sterne und Abläufe aus Spec 003 bleiben unverändert.
