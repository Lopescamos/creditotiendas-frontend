import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Installment } from '../domain/model/installment.entity';
import { PaymentDue, PaymentDueBreakdown } from '../domain/model/payment-due.entity';
import { InstallmentAssembler } from './installment-assembler';
import { InstallmentResource, InstallmentsResponse } from './installment-response';

interface InstallmentPaymentDueResource {
  installmentId: number; number: number; dueDate: string; daysLate: number;
  lateFee: number; interest: number; capital: number; total: number;
}

export class InstallmentsApiEndpoint {
  private assembler = new InstallmentAssembler();
  constructor(private http: HttpClient) {}

  // US-07: plan de cuotas con estado real
  listBySale(creditSaleId: number): Observable<Installment[]> {
    const url = `${environment.apiBaseUrl}/api/v1/credit-sales/${creditSaleId}/installments`;
    return this.http.get<InstallmentResource[] | InstallmentsResponse>(url).pipe(
      map((r) => Array.isArray(r)
        ? r.map((x) => this.assembler.toEntityFromResource(x))
        : this.assembler.toEntitiesFromResponse(r as InstallmentsResponse)),
    );
  }

  // US-05: vencimientos del día por tienda
  listDueByStore(storeId: number): Observable<Installment[]> {
    const url = `${environment.apiBaseUrl}/api/v1/stores/${storeId}/installments-due`;
    return this.http.get<InstallmentResource[] | InstallmentsResponse>(url).pipe(
      map((r) => Array.isArray(r)
        ? r.map((x) => this.assembler.toEntityFromResource(x))
        : this.assembler.toEntitiesFromResponse(r as InstallmentsResponse)),
    );
  }

  // US-05 / US-10: desglose exigible (capital + interés + mora)
  // El backend devuelve una lista plana (sin total agregado); se arma el PaymentDue aqui.
  paymentDue(creditProfileId: number, installmentIds: number[]): Observable<PaymentDue> {
    const url = `${environment.apiBaseUrl}/api/v1/credit-profiles/${creditProfileId}/payment-due`;
    const params = new HttpParams().set('installmentIds', installmentIds.join(','));
    return this.http.get<InstallmentPaymentDueResource[]>(url, { params }).pipe(
      map((rows): PaymentDue => {
        const items: PaymentDueBreakdown[] = rows.map((r) => ({
          installmentId: r.installmentId, installmentNumber: r.number, dueDate: r.dueDate,
          capital: r.capital, interest: r.interest, lateFee: r.lateFee,
          daysOverdue: r.daysLate, total: r.total,
        }));
        return { items, totalAmount: items.reduce((s, i) => s + i.total, 0) };
      }),
    );
  }
}
