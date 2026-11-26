import { DatabaseSync } from 'node:sqlite';

export type Db = DatabaseSync;

export function openDb(path: string): Db {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id     INTEGER PRIMARY KEY,
      isbn   TEXT NOT NULL UNIQUE,
      title  TEXT NOT NULL,
      author TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS members (
      id   INTEGER PRIMARY KEY,
      name TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS loans (
      id          INTEGER PRIMARY KEY,
      book_id     INTEGER NOT NULL REFERENCES books(id),
      member_id   INTEGER NOT NULL REFERENCES members(id),
      loaned_at   TEXT NOT NULL,
      due_at      TEXT NOT NULL,
      returned_at TEXT,
      fee         REAL
    );
  `);
  return db;
}

export function seed(db: Db): void {
  const book = db.prepare('INSERT INTO books (isbn, title, author) VALUES (?, ?, ?)');
  book.run('9783150000014', 'Faust. Der Tragödie erster Teil', 'Johann Wolfgang von Goethe');
  book.run('9783150000526', 'Die Räuber', 'Friedrich Schiller');
  book.run('9783150002001', 'Nathan der Weise', 'Gotthold Ephraim Lessing');
  book.run('9783150001592', 'Woyzeck', 'Georg Büchner');
  book.run('9783150000564', 'Kabale und Liebe', 'Friedrich Schiller');

  const member = db.prepare('INSERT INTO members (name) VALUES (?)');
  member.run('Erika Mustermann');
  member.run('Max Mustermann');
}
