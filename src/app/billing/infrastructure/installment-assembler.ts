import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { Installment, InstallmentStatus } from '../domain/model/installment.entity';
import { InstallmentResource, InstallmentsResponse } from './installment-response';
export class InstallmentAssembler implements BaseAssembler<Installment, InstallmentResource, InstallmentsResponse> {
  // creditProfileId no viene en este recurso; el caller lo completa (ver BillingStore.loadDueByStore)
  toEntityFromResource(r: InstallmentResource): Installment {
    return new Installment(r.id, r.creditSaleId ?? 0, 0,
      r.number ?? 0, r.dueDate ?? '',
      r.capital ?? 0, r.interest ?? 0, r.fixedInstallment ?? 0,
      r.remainingBalance ?? 0,
      (r.status as InstallmentStatus) ?? InstallmentStatus.PENDING,
      r.paymentDate ?? null);
  }
  toResourceFromEntity(e: Installment): InstallmentResource {
    return { id: e.id, creditSaleId: e.creditSaleId,
      number: e.installmentNumber, dueDate: e.dueDate,
      capital: e.capital, interest: e.interest, fixedInstallment: e.installmentAmount,
      remainingBalance: e.remainingBalance, status: e.status, paymentDate: e.paidAt };
  }
  toEntitiesFromResponse(res: InstallmentsResponse): Installment[] {
    return (res.installments ?? []).map((i) => this.toEntityFromResource(i));
  }
}
