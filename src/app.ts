import { Hono } from 'hono';
import { z } from 'zod';
import { createBook, getBook, listBooks } from './books.ts';
import type { Db } from './db.ts';
import { fetchMetadata } from './metadata.ts';
import { activeLoansOfMember, createLoan, LoanError, returnLoan } from './loans.ts';

const bookInput = z.object({
  isbn: z.string().regex(/^\d{13}$/),
  title: z.string().min(1),
  author: z.string().min(1),
});

const loanInput = z.object({
  bookId: z.number().int().positive(),
  memberId: z.number().int().positive(),
});

const idParam = z.coerce.number().int().positive();

export function createApp(db: Db) {
  const app = new Hono();

  app.get('/books', (c) => c.json(listBooks(db)));

  app.get('/books/:id', (c) => {
    const book = getBook(db, idParam.parse(c.req.param('id')));
    return book ? c.json(book) : c.json({ error: 'Buch nicht gefunden' }, 404);
  });

  app.post('/books', async (c) => {
    const input = bookInput.parse(await c.req.json());
    return c.json(createBook(db, input), 201);
  });

  app.post('/books/import', async (c) => {
    const { isbn } = bookInput.pick({ isbn: true }).parse(await c.req.json());
    const metadata = await fetchMetadata(isbn);
    if (!metadata) return c.json({ error: 'ISBN unbekannt' }, 404);
    return c.json(createBook(db, { isbn, ...metadata }), 201);
  });

  app.post('/loans', async (c) => {
    const { bookId, memberId } = loanInput.parse(await c.req.json());
    return c.json(createLoan(db, bookId, memberId), 201);
  });

  app.post('/loans/:id/return', (c) => c.json(returnLoan(db, idParam.parse(c.req.param('id')))));

  app.get('/members/:id/loans', (c) =>
    c.json(activeLoansOfMember(db, idParam.parse(c.req.param('id')))),
  );

  app.onError((err, c) => {
    if (err instanceof z.ZodError) return c.json({ error: 'Ungültige Eingabe', issues: err.issues }, 400);
    if (err instanceof LoanError) return c.json({ error: err.message }, 409);
    console.error(err);
    return c.json({ error: 'Interner Fehler' }, 500);
  });

  return app;
}
