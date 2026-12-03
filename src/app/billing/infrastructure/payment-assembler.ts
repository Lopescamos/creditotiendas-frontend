import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { Payment, PaymentMethod } from '../domain/model/payment.entity';
import { PaymentResource, PaymentsResponse } from './payment-response';
export class PaymentAssembler implements BaseAssembler<Payment, PaymentResource, PaymentsResponse> {
  toEntityFromResource(r: PaymentResource): Payment {
    return new Payment(r.id, r.creditProfileId ?? 0,
      r.paymentDate ?? '', (r.paymentMethod as PaymentMethod) ?? PaymentMethod.CASH, r.reference ?? null,
      r.totalAmount ?? 0, r.allocations ?? []);
  }
  toResourceFromEntity(e: Payment): PaymentResource {
    return { id: e.id, creditProfileId: e.creditProfileId,
      paymentDate: e.paymentDate, paymentMethod: e.paymentMethod, reference: e.reference,
      totalAmount: e.totalAmount, allocations: e.allocations };
  }
  toEntitiesFromResponse(res: PaymentsResponse): Payment[] {
    return (res.payments ?? []).map((p) => this.toEntityFromResource(p));
  }
}
