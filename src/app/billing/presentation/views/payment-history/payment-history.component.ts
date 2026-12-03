import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { BillingStore } from '../../../application/billing.store';
import { AuthStore } from '../../../../iam/application/auth.store';
import { CreditManagementStore } from '../../../../credit-management/application/credit-management.store';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule],
  templateUrl: './payment-history.component.html',
})
export class PaymentHistoryComponent implements OnInit {
  @Input() id!: string; // llega via withComponentInputBinding() desde /app/store/credit-profiles/:id/payments

  private auth = inject(AuthStore);
  protected billing = inject(BillingStore);
  protected credit = inject(CreditManagementStore);

  ngOnInit() {
    const profileId = Number(this.id);
    if (profileId) this.billing.loadPayments(profileId);
    const storeId = this.auth.activeStoreId();
    if (storeId) this.credit.loadProfilesByStore(storeId);
  }

  clientLabel(): string {
    const profileId = Number(this.id);
    const p = this.credit.profiles().find((x) => x.id === profileId);
    return p ? `${p.clientFullName} · ${p.clientEmail}` : `perfil de crédito #${profileId}`;
  }
}
