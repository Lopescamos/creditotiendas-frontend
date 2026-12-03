import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { UserStoreRef } from './user-store-ref';
export class AuthenticatedUser implements BaseEntity {
  constructor(
    public id: number,
    public email: string,
    public fullName: string,
    public role: string,
    public token: string,
    public stores: UserStoreRef[] = [],
  ) {}
}
