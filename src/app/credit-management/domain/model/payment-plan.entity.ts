import { ScheduledInstallment } from './scheduled-installment.entity';
export interface PaymentPlan {
  financedCapital: number;
  fixedInstallment: number;
  totalInterest: number;
  totalToPay: number;
  installments: ScheduledInstallment[];
}
