import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../domain/model/user.entity';
import { Role } from '../domain/model/role.entity';
import { UsersApiEndpoint } from '../infrastructure/users-api-endpoint';
import { RolesApiEndpoint } from '../infrastructure/roles-api-endpoint';

@Injectable({ providedIn: 'root' })
export class IamStore {
  private http = inject(HttpClient);
  private usersEp = new UsersApiEndpoint(this.http);
  private rolesEp = new RolesApiEndpoint(this.http);

  private usersSignal = signal<User[]>([]);
  private rolesSignal = signal<Role[]>([]);
  private loadingSignal = signal(false);
  private errorSignal = signal<string | null>(null);

  readonly users = this.usersSignal.asReadonly();
  readonly roles = this.rolesSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  loadUsers() {
    this.loadingSignal.set(true);
    this.usersEp.getAll().subscribe({
      next: (u) => { this.usersSignal.set(u); this.loadingSignal.set(false); },
      error: (e: Error) => { this.errorSignal.set(e.message); this.loadingSignal.set(false); },
    });
  }
  loadRoles() {
    this.rolesEp.getAll().subscribe({
      next: (r) => this.rolesSignal.set(r),
      error: (e: Error) => this.errorSignal.set(e.message),
    });
  }
  create(
    data: { email:string; password:string; firstName:string; lastName:string; role:string; storeIds?:number[]; },
    onSuccess?: (u: User) => void,
    onError?: (message: string) => void,
  ) {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    this.usersEp.createWithPassword(data).subscribe({
      next: (u) => {
        this.usersSignal.update((xs) => [...xs, u]);
        this.loadingSignal.set(false);
        onSuccess?.(u);
      },
      error: (e: Error) => {
        this.errorSignal.set(e.message);
        this.loadingSignal.set(false);
        onError?.(e.message);
      },
    });
  }
  toggleStatus(id: number, active: boolean) {
    this.usersEp.updateStatus(id, active).subscribe({
      next: (u) => this.usersSignal.update((xs) => xs.map((x) => x.id === u.id ? u : x)),
      error: (e: Error) => this.errorSignal.set(e.message),
    });
  }
  assignStore(userId: number, storeId: number) {
    this.usersEp.assignStore(userId, storeId).subscribe({
      next: (u) => this.usersSignal.update((xs) => xs.map((x) => x.id === u.id ? u : x)),
      error: (e: Error) => this.errorSignal.set(e.message),
    });
  }
  unassignStore(userId: number, storeId: number) {
    this.usersEp.unassignStore(userId, storeId).subscribe({
      next: () => this.usersSignal.update((xs) => xs.map((x) =>
        x.id === userId ? new User(x.id, x.email, x.firstName, x.lastName, x.role, x.active,
          x.stores.filter((s) => s.id !== storeId)) : x)),
      error: (e: Error) => this.errorSignal.set(e.message),
    });
  }
  updateName(id: number, firstName: string, lastName: string) {
    this.usersEp.updateName(id, firstName, lastName).subscribe({
      next: (u) => this.usersSignal.update((xs) => xs.map((x) => x.id === u.id ? u : x)),
      error: (e: Error) => this.errorSignal.set(e.message),
    });
  }

  /** Limpia la lista de usuarios de la sesion anterior para que no se filtre entre usuarios. */
  reset() {
    this.usersSignal.set([]);
    this.errorSignal.set(null);
  }
}
