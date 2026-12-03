import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';

export interface PurchaseRequestLineResource {
  productId?: number; quantity?: number; unitPrice?: number; subtotal?: number;
}

export interface PurchaseRequestResource extends BaseResource {
  creditProfileId?: number;
  details?: PurchaseRequestLineResource[]; totalAmount?: number;
  status?: string; requestedAt?: string; respondedAt?: string | null;
  rejectionReason?: string | null; generatedSaleId?: number | null;
}
export interface PurchaseRequestsResponse extends BaseResponse { purchaseRequests?: PurchaseRequestResource[]; }
