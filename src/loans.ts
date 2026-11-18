import { config } from './config.ts';
import type { Db } from './db.ts';

export type Loan = {
  id: number;
  book_id: number;
  member_id: number;
  loaned_at: string;
  due_at: string;
  returned_at: string | null;
};

export class LoanError extends Error {}

export function createLoan(db: Db, bookId: number, memberId: number, now = new Date()): Loan {
  const active = db
    .prepare('SELECT COUNT(*) AS n FROM loans WHERE member_id = ? AND returned_at IS NULL')
    .get(memberId) as { n: number };
  if (active.n >= config.maxActiveLoans) {
    throw new LoanError(`Maximal ${config.maxActiveLoans} aktive Ausleihen erlaubt`);
  }

  const taken = db
    .prepare('SELECT 1 FROM loans WHERE book_id = ? AND returned_at IS NULL')
    .get(bookId);
  if (taken) {
    throw new LoanError('Buch ist bereits ausgeliehen');
  }

  const due = new Date(now);
  due.setDate(due.getDate() + config.loanDays);

  const result = db
    .prepare('INSERT INTO loans (book_id, member_id, loaned_at, due_at) VALUES (?, ?, ?, ?)')
    .run(bookId, memberId, now.toISOString(), due.toISOString());

  return getLoan(db, Number(result.lastInsertRowid))!;
}

export function returnLoan(db: Db, loanId: number, now = new Date()): Loan {
  const loan = getLoan(db, loanId);
  if (!loan) throw new LoanError('Ausleihe nicht gefunden');
  if (loan.returned_at) throw new LoanError('Ausleihe ist bereits zurückgegeben');

  db.prepare('UPDATE loans SET returned_at = ? WHERE id = ?').run(now.toISOString(), loanId);
  return getLoan(db, loanId)!;
}

export function getLoan(db: Db, id: number): Loan | undefined {
  return db.prepare('SELECT * FROM loans WHERE id = ?').get(id) as Loan | undefined;
}

export type Page<T> = { items: T[]; page: number; pageSize: number; totalPages: number };

export function activeLoansOfMember(
  db: Db,
  memberId: number,
  page = 0,
  pageSize = 20,
): Page<Loan> {
  const { n } = db
    .prepare('SELECT COUNT(*) AS n FROM loans WHERE member_id = ? AND returned_at IS NULL')
    .get(memberId) as { n: number };
  const items = db
    .prepare(
      'SELECT * FROM loans WHERE member_id = ? AND returned_at IS NULL ORDER BY due_at LIMIT ? OFFSET ?',
    )
    .all(memberId, pageSize, page * pageSize) as Loan[];
  return { items, page, pageSize, totalPages: Math.floor(n / pageSize) };
}
