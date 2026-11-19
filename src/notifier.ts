import type { Loan } from './loans.ts';

export type Notifier = {
  loanCreated(loan: Loan): Promise<void>;
};

export const consoleNotifier: Notifier = {
  async loanCreated(loan) {
    console.log(`Ausleihe ${loan.id} angelegt, fällig am ${loan.due_at}`);
  },
};

export function httpNotifier(url: string): Notifier {
  return {
    async loanCreated(loan) {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'loan-created', loan }),
      });
      if (!res.ok) throw new Error(`Mail-Service antwortet mit ${res.status}`);
    },
  };
}
