import { z } from 'zod';

export const bookInput = z.object({
  isbn: z.string().regex(/^\d{13}$/),
  title: z.string().min(1),
  author: z.string().min(1),
});

export const loanInput = z.object({
  bookId: z.number().int().positive(),
  memberId: z.number().int().positive(),
});

export const idParam = z.coerce.number().int().positive();
