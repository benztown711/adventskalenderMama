# 005 Abschluss-Puzzlespiel (24 Teile selbst zusammensetzen, Foto 4:3)

Status: umgesetzt

## Ziel
Nach dem letzten Türchen setzt Mama das Familienfoto selbst zusammen: 24 gemischte Teile werden an die richtige Stelle getauscht. Erst dann kommt das bisherige Finale (Satz, Video, Konfetti). Das Foto wird nicht beschnitten: das Puzzle ist ab jetzt 4:3 statt 3:2.

## Ablauf
Letztes Türchen schließen ("Zu deiner Überraschung") → Puzzlespiel → gelöst → Finale aus Spec 001.

## Akzeptanzkriterien
- [x] AK1: Nach dem letzten Türchen erscheint zuerst das Puzzlespiel, nicht das Finale. Vorher (nicht alle 24 offen) gibt es kein Spiel.
- [x] AK2: Das Spiel zeigt alle 24 Teile (gleiche Puzzleform und Foto wie `PUZZLE_PHOTO`) gemischt auf dem 6 x 4 Raster. Beim Start liegt kein Teil richtig.
- [x] AK3: Bedienung per Antippen: erst ein Teil antippen (wird markiert), dann ein zweites antippen, beide tauschen die Plätze. Erneutes Antippen hebt die Markierung auf. Funktioniert mit Touch und Maus.
- [x] AK4: Ein Teil auf dem richtigen Platz rastet ein (sichtbar markiert) und lässt sich nicht mehr bewegen.
- [x] AK5: Knopf "Vorschau" zeigt das fertige Foto, nochmal drücken oder das Foto antippen blendet es aus. Knopf "Hilfe" setzt ein falsches Teil auf den richtigen Platz.
- [x] AK6: Sind alle 24 Teile richtig, startet nach kurzer Freude automatisch das Finale. Danach zeigt der Knopf "Überraschung nochmal ansehen" nur das Finale, ohne erneutes Spiel.
- [x] AK7: Schließen oder Neuladen mitten im Spiel verliert nichts Wichtiges: Das Finale gilt erst nach gelöstem Spiel als gesehen. Bis dahin heißt der Knopf unter dem Puzzle "Puzzle zusammensetzen" und startet das Spiel neu gemischt.
- [x] AK8: Auf Handybreite kein Querscrollen, Teile groß genug zum Antippen (Brett füllt die Breite), keine JavaScript-Fehler, auch ohne Fotodatei (Platzhalterbild).
- [x] AK9: Das Puzzle (Brett im Haus, Spiel, Finale) ist 4:3. `assets/puzzle.jpg` ist das Familienfoto ohne Beschnitt (1200 x 900).

## Tests
- `tests/005-abschluss-puzzlespiel.spec.js`, je AK ein Test mit AK-Kürzel im Namen.
- Bestehende Tests aus Spec 001 (Finale) angepasst: Der Weg zum Finale führt jetzt über das Spiel, ein Hilfsmittel (`solvePuzzle` in `tests/helpers.js`) löst es per echten Klicks.

## Abhängigkeiten / Risiken
- Baut auf Spec 001 (Puzzle, Finale) und Spec 003 (Spiel-Dialog) auf. Das Seitenverhältnis 4:3 ersetzt die 3:2-Angabe aus Spec 001.
- Gemischter Zustand wird nicht gespeichert (bewusst einfach).
- Kein Ziehen mit dem Finger, nur Tippen: robuster auf dem Handy, kein Konflikt mit Scrollen.
- Das Repo ist öffentlich: das Foto ist damit für jeden abrufbar, der den Link kennt (Atti ist informiert).

## Offene Inhalte (liefert Atti/Lenny)
- Keine, das Foto liegt bei.
