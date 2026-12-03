export interface ScheduledInstallment {
  number: number;
  dueDate: string;
  capital: number;
  interest: number;
  amount: number;
  remainingBalance: number;
}
