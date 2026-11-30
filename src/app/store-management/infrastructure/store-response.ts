import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
export interface StoreResource extends BaseResource {
  ruc?: string; legalName?: string; tradeName?: string;
  address?: string; phone?: string; active?: boolean;
}
export interface StoresResponse extends BaseResponse { stores?: StoreResource[]; }
