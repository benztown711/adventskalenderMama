# 005 Abschluss-Puzzlespiel (24 Teile selbst zusammensetzen)

Status: entwurf

## Ziel
Nach dem letzten Türchen setzt Mama das Familienfoto selbst zusammen: 24 gemischte Teile werden an die richtige Stelle getauscht. Erst dann kommt das bisherige Finale (Satz, Video, Konfetti).

## Ablauf
Letztes Türchen schließen ("Zu deiner Überraschung") → Puzzlespiel → gelöst → Finale aus Spec 001.

## Akzeptanzkriterien
- [ ] AK1: Nach dem letzten Türchen erscheint zuerst das Puzzlespiel, nicht das Finale. Vorher (nicht alle 24 offen) gibt es kein Spiel.
- [ ] AK2: Das Spiel zeigt alle 24 Teile (gleiche Puzzleform und Foto wie `PUZZLE_PHOTO`) gemischt auf dem 6 x 4 Raster. Beim Start liegt kein Teil richtig.
- [ ] AK3: Bedienung per Antippen: erst ein Teil antippen (wird markiert), dann ein zweites antippen, beide tauschen die Plätze. Erneutes Antippen hebt die Markierung auf. Funktioniert mit Touch und Maus.
- [ ] AK4: Ein Teil auf dem richtigen Platz rastet ein (sichtbar markiert) und lässt sich nicht mehr bewegen.
- [ ] AK5: Knopf "Vorschau" zeigt das fertige Foto, solange er gedrückt oder aktiv ist. Knopf "Hilfe" setzt ein falsches Teil auf den richtigen Platz.
- [ ] AK6: Sind alle 24 Teile richtig, startet nach kurzer Freude (Fugen verschwinden) automatisch das Finale. Der Knopf "Überraschung nochmal ansehen" zeigt nur das Finale, ohne erneutes Spiel.
- [ ] AK7: Schließen oder Neuladen mitten im Spiel verliert nichts Wichtiges: Das Finale gilt erst nach gelöstem Spiel als gesehen, das Spiel startet neu gemischt.
- [ ] AK8: Auf Handybreite kein Querscrollen, Teile groß genug zum Antippen (Brett füllt die Breite), keine JavaScript-Fehler, auch ohne Fotodatei (Platzhalterbild).

## Tests
- `tests/005-abschluss-puzzlespiel.spec.js`, je AK ein Test mit AK-Kürzel im Namen.
- Bestehende Tests aus Spec 001 (Finale) werden angepasst: Weg zum Finale führt jetzt über das Spiel, ein Test-Hilfsmittel löst das Spiel per echten Klicks (wie `solveGame`).

## Abhängigkeiten / Risiken
- Baut auf Spec 001 (Puzzle, Finale) und Spec 003 (Spiel-Dialog) auf.
- Gemischter Zustand wird nicht gespeichert (bewusst einfach).
- Kein Ziehen mit dem Finger, nur Tippen: robuster auf dem Handy, kein Konflikt mit Scrollen.

## Offene Inhalte (liefert Atti/Lenny)
- Foto `assets/puzzle.jpg` (Vorschlag: das Familienfoto mit Weihnachtsbaum, oben leicht beschnitten auf 3:2)
