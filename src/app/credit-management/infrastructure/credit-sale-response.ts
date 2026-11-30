import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
import { PaymentPlan } from '../domain/model/payment-plan.entity';

export interface LineItemResource {
  productId?: number; quantity?: number; unitPrice?: number; subtotal?: number;
}

export interface CreditSaleResource extends BaseResource {
  creditProfileId?: number;
  details?: LineItemResource[]; totalAmount?: number;
  installmentCount?: number; graceDays?: number; termDays?: number; modality?: string;
  fixedInstallment?: number; financedCapital?: number;
  interestRateSnapshot?: number; rateTypeSnapshot?: string;
  capitalizationPeriodSnapshot?: string | null;
  lateInterestRateSnapshot?: number; lateInterestRateTypeSnapshot?: string;
  paymentPlan?: PaymentPlan | null;
  status?: string; saleDate?: string; originPurchaseRequestId?: number | null;
}
export interface CreditSalesResponse extends BaseResponse { creditSales?: CreditSaleResource[]; }
