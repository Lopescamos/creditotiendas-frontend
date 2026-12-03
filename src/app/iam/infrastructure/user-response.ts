import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
import { UserStoreRef } from '../domain/model/user-store-ref';
export interface UserResource extends BaseResource {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  active?: boolean;
  stores?: UserStoreRef[];
  storeIds?: number[];
}
export interface UsersResponse extends BaseResponse { users?: UserResource[]; }
