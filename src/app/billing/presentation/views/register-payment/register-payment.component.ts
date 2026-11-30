import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { BillingStore } from '../../../application/billing.store';
import { PaymentMethod } from '../../../domain/model/payment.entity';

@Component({
  selector: 'app-register-payment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule, MatButtonModule,
    MatFormFieldModule, MatSelectModule, MatInputModule],
  templateUrl: './register-payment.component.html',
})
export class RegisterPaymentComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected billing = inject(BillingStore);

  protected profileId = 0;
  protected installmentIds: number[] = [];
  readonly paymentMethods = Object.values(PaymentMethod);

  readonly form = this.fb.nonNullable.group({
    paymentDate: [new Date().toISOString().slice(0, 10), Validators.required],
    paymentMethod: [PaymentMethod.CASH as string, Validators.required],
    reference: [''],
  });

  readonly total = computed(() => this.billing.due()?.totalAmount ?? 0);

  ngOnInit() {
    const qp = this.route.snapshot.queryParamMap;
    this.profileId = Number(qp.get('profileId') ?? 0);
    this.installmentIds = (qp.get('ids') ?? '').split(',').filter(Boolean).map(Number);
    if (this.profileId && this.installmentIds.length) {
      this.billing.loadPaymentDue(this.profileId, this.installmentIds);
    }
  }

  confirm() {
    if (!this.profileId || this.installmentIds.length === 0 || this.form.invalid) return;
    if (!confirm('No se permiten pagos parciales. El sistema aplicará la prelación mora → interés → capital. ¿Confirmar pago íntegro?')) return;
    const v = this.form.getRawValue();
    this.billing.registerPayment(this.profileId, this.installmentIds,
      v.paymentDate, v.paymentMethod as PaymentMethod, v.reference || undefined);
    this.router.navigate(['/app/store/payments']);
  }
}
