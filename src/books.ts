import type { Db } from './db.ts';

export type Book = {
  id: number;
  isbn: string;
  title: string;
  author: string;
};

export function findAllBooks(db: Db): Book[] {
  return db.prepare('SELECT id, isbn, title, author FROM books ORDER BY title').all() as Book[];
}

export function findBookById(db: Db, id: number): Book | undefined {
  return db.prepare('SELECT id, isbn, title, author FROM books WHERE id = ?').get(id) as
    | Book
    | undefined;
}

export function createBook(db: Db, input: Omit<Book, 'id'>): Book {
  const result = db
    .prepare('INSERT INTO books (isbn, title, author) VALUES (?, ?, ?)')
    .run(input.isbn, input.title, input.author);
  return { id: Number(result.lastInsertRowid), ...input };
}
