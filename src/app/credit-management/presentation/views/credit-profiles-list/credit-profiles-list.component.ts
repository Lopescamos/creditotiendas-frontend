import { Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { AuthStore } from '../../../../iam/application/auth.store';
import { CreditManagementStore } from '../../../application/credit-management.store';

@Component({
  selector: 'app-credit-profiles-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatSlideToggleModule],
  templateUrl: './credit-profiles-list.component.html',
})
export class CreditProfilesListComponent {
  private auth = inject(AuthStore);
  protected store = inject(CreditManagementStore);

  constructor() {
    effect(() => {
      const s = this.auth.activeStoreId();
      if (s) this.store.loadProfilesByStore(s);
    });
  }
  usage(p: { creditLimit: number; availableCredit: number }): number {
    return p.creditLimit <= 0 ? 0 : Math.round(((p.creditLimit - p.availableCredit) / p.creditLimit) * 100);
  }
  toggle(id: number, active: boolean) { this.store.toggleProfileStatus(id, active); }
}
