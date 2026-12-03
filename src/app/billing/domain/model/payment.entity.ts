import { BaseEntity } from '../../../shared/domain/model/base-entity';
export enum PaymentMethod {
  CASH = 'CASH', BANK_TRANSFER = 'BANK_TRANSFER', YAPE = 'YAPE',
  PLIN = 'PLIN', DEBIT_CARD = 'DEBIT_CARD', CREDIT_CARD = 'CREDIT_CARD',
}
export interface PaymentAllocation {
  installmentId: number;
  lateFeeAmount: number;
  interestAmount: number;
  capitalAmount: number;
}
export class Payment implements BaseEntity {
  constructor(
    public id: number,
    public creditProfileId: number,
    public paymentDate: string,
    public paymentMethod: PaymentMethod,
    public reference: string | null,
    public totalAmount: number,
    public allocations: PaymentAllocation[],
  ) {}
}
