export interface PaymentDueBreakdown {
  installmentId: number;
  installmentNumber: number;
  dueDate: string;
  capital: number;
  interest: number;
  lateFee: number;
  daysOverdue: number;
  total: number;
}
export interface PaymentDue {
  items: PaymentDueBreakdown[];
  totalAmount: number; // el backend no lo agrega; se suma en el frontend
}
