import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
export interface CreditProfileResource extends BaseResource {
  clientEmail?: string; // solo al crear; el backend no lo devuelve en el recurso
  storeId?: number; userId?: number;
  currencyId?: number;
  creditLimit?: number; availableCredit?: number;
  interestRate?: number; rateType?: string;
  capitalizationPeriod?: string | null;
  lateInterestRate?: number; lateInterestRateType?: string;
  maxTermDays?: number; cutoffDay?: number; paymentDay?: number;
  active?: boolean;
}
export interface CreditProfilesResponse extends BaseResponse { creditProfiles?: CreditProfileResource[]; }
