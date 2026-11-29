# Review-Regeln

Diese Regeln gelten für jedes Review in diesem Repo, egal ob Mensch oder Tool.

## Was ein Review prüft

1. **Geldbeträge sind Integer in Cent.** Nie `number` mit Nachkommastellen, nie `REAL` in der Datenbank. Felder heißen `…_cents`.
2. **SQL nur mit Parametern.** Werte aus Requests kommen ausschließlich über `?`-Platzhalter in die Query, nie per String-Verkettung oder Template-String.
3. **Fehler nicht verschlucken.** Unerwartete Fehler gehen an den zentralen Error-Handler in `src/app.ts` (500). Ein `catch`, der ein leeres oder Standard-Ergebnis zurückgibt, täuscht Erfolg vor.
4. **Keine Secrets im Code.** Schlüssel, Tokens und Passwörter kommen aus Umgebungsvariablen über `src/config.ts`.
5. **Promises werden awaited.** Fire-and-forget nur mit `void` und eigener Fehlerbehandlung; eine unbehandelte Rejection beendet den Node-Prozess.
6. **Neue Endpunkte haben Tests** in `test/`, inklusive mindestens eines Fehlerfalls.

## Was ein Review nicht kommentiert

- Formatierung, Import-Reihenfolge, Anführungszeichen
- Benennung nach Geschmack, solange sie eindeutig ist
- Fehlende Kommentare oder JSDoc
- Vorschläge, die nichts mit der Änderung zu tun haben
