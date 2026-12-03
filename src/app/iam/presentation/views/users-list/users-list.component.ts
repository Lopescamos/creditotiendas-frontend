import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { IamStore } from '../../../application/iam.store';
import { StoreManagementStore } from '../../../../store-management/application/store-management.store';
import { UserStoreRef } from '../../../domain/model/user-store-ref';
import { roleLabels } from '../../../../shared/domain/model/user-role.enum';
import { UserRole } from '../../../../shared/domain/model/user-role.enum';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatIconModule, MatButtonModule, MatSlideToggleModule,
    MatSelectModule, MatFormFieldModule, MatInputModule,
  ],
  templateUrl: './users-list.component.html',
})
export class UsersListComponent implements OnInit {
  protected store = inject(IamStore);
  protected storeMgmt = inject(StoreManagementStore);
  protected readonly roleLabels = roleLabels;
  protected readonly UserRole = UserRole;

  protected editingId = signal<number | null>(null);
  protected editFirstName = '';
  protected editLastName = '';
  protected storeToAssign: Record<number, number | null> = {};

  ngOnInit() {
    this.store.loadUsers();
    this.storeMgmt.loadStores();
  }

  toggle(id: number, active: boolean) { this.store.toggleStatus(id, active); }

  isStoreAdmin(role: string): boolean { return role === UserRole.StoreAdmin; }
  roleLabel(k: string) { return this.roleLabels[k] ?? k; }

  /** El backend de /users todavia no siempre manda tradeName; si falta, se resuelve contra StoreManagementStore. */
  storeName(s: UserStoreRef): string {
    return s.tradeName || this.storeMgmt.stores().find((x) => x.id === s.id)?.nombreComercial || `Tienda #${s.id}`;
  }

  assignableStores(assigned: UserStoreRef[]) {
    const assignedIds = assigned.map((s) => s.id);
    return this.storeMgmt.stores().filter((s) => !assignedIds.includes(s.id));
  }

  assignStore(userId: number) {
    const storeId = this.storeToAssign[userId];
    if (!storeId) return;
    this.store.assignStore(userId, storeId);
    this.storeToAssign[userId] = null;
  }

  unassignStore(userId: number, storeId: number) {
    this.store.unassignStore(userId, storeId);
  }

  startEdit(id: number, firstName: string, lastName: string) {
    this.editingId.set(id);
    this.editFirstName = firstName;
    this.editLastName = lastName;
  }
  cancelEdit() { this.editingId.set(null); }
  saveEdit(id: number) {
    if (!this.editFirstName.trim() || !this.editLastName.trim()) return;
    this.store.updateName(id, this.editFirstName.trim(), this.editLastName.trim());
    this.editingId.set(null);
  }
}
