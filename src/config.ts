export const config = {
  port: Number(process.env.PORT ?? 3000),
  dbPath: process.env.DB_PATH ?? ':memory:',
  maxActiveLoans: 3,
  loanDays: 28,
  feePerDayEuro: 0.3,
};
