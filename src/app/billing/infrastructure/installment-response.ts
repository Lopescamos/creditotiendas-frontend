import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
export interface InstallmentResource extends BaseResource {
  creditSaleId?: number;
  number?: number; dueDate?: string;
  capital?: number; interest?: number; fixedInstallment?: number;
  remainingBalance?: number; status?: string; paymentDate?: string | null;
}
export interface InstallmentsResponse extends BaseResponse { installments?: InstallmentResource[]; }
