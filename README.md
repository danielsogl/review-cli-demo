# Bibliothek-API

Kleine REST-API für eine Stadtbibliothek: Bücher, Mitglieder, Ausleihen. Node 24+, TypeScript (läuft ohne Build direkt in Node), Hono, Zod, `node:sqlite`.

```sh
npm install
npm test
npm start          # http://localhost:3000, In-Memory-DB mit Beispieldaten
```

## Endpunkte

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/books` | alle Bücher |
| GET | `/books/:id` | ein Buch |
| POST | `/books` | Buch anlegen (`isbn`, `title`, `author`) |
| POST | `/loans` | Buch ausleihen (`bookId`, `memberId`) |
| POST | `/loans/:id/return` | Buch zurückgeben |
| GET | `/members/:id/loans` | aktive Ausleihen eines Mitglieds |

## Branches

Neben `main` gibt es mehrere Feature-Branches mit offenen Änderungen. Review-Regeln: [REVIEW.md](REVIEW.md).
