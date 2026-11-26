import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { openDb, seed } from '../src/db.ts';
import { overdueFee } from '../src/loans.ts';

let app: ReturnType<typeof createApp>;

beforeEach(() => {
  const db = openDb(':memory:');
  seed(db);
  app = createApp(db);
});

const post = (path: string, body: unknown) =>
  app.request(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('books', () => {
  it('listet alle Bücher nach Titel', async () => {
    const res = await app.request('/books');
    const books = await res.json();
    expect(books).toHaveLength(5);
    expect(books[0].title).toBe('Die Räuber');
  });

  it('liefert 404 für unbekannte Bücher', async () => {
    expect((await app.request('/books/999')).status).toBe(404);
  });

  it('legt ein Buch an', async () => {
    const res = await post('/books', { isbn: '9783150187784', title: 'Effi Briest', author: 'Theodor Fontane' });
    expect(res.status).toBe(201);
  });

  it('lehnt ungültige Eingaben ab', async () => {
    expect((await post('/books', { isbn: 'abc', title: '', author: 'x' })).status).toBe(400);
  });
});

describe('loans', () => {
  it('leiht ein Buch aus und gibt es zurück', async () => {
    const loan = await (await post('/loans', { bookId: 1, memberId: 1 })).json();
    expect(loan.returned_at).toBeNull();

    const returned = await (await post(`/loans/${loan.id}/return`, {})).json();
    expect(returned.returned_at).not.toBeNull();
  });

  it('berechnet keine Gebühr bei pünktlicher Rückgabe', async () => {
    const loan = await (await post('/loans', { bookId: 1, memberId: 1 })).json();
    const returned = await (await post(`/loans/${loan.id}/return`, {})).json();
    expect(returned.fee).toBe(0);
  });

  it('berechnet Mahngebühren pro angefangenem Tag', () => {
    const due = '2026-11-01T10:00:00.000Z';
    expect(overdueFee(due, new Date('2026-11-01T09:00:00.000Z'))).toBe(0);
    expect(overdueFee(due, new Date('2026-11-02T10:00:00.000Z'))).toBe(0.3);
    expect(overdueFee(due, new Date('2026-11-05T10:00:00.000Z'))).toBeCloseTo(1.2);
  });

  it('verhindert doppelte Ausleihe desselben Buchs', async () => {
    await post('/loans', { bookId: 1, memberId: 1 });
    expect((await post('/loans', { bookId: 1, memberId: 2 })).status).toBe(409);
  });

  it('begrenzt aktive Ausleihen pro Mitglied', async () => {
    for (const bookId of [1, 2, 3]) await post('/loans', { bookId, memberId: 1 });
    expect((await post('/loans', { bookId: 4, memberId: 1 })).status).toBe(409);
  });

  it('listet aktive Ausleihen eines Mitglieds', async () => {
    await post('/loans', { bookId: 1, memberId: 1 });
    const loans = await (await app.request('/members/1/loans')).json();
    expect(loans).toHaveLength(1);
  });
});
