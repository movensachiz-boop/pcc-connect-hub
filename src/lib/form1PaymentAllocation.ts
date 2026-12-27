/** Allocate cumulative USD fee collections per term without changing receipts. */
export function form1PaymentAllocation(paid: number) {
  return { feesPaid: Math.min(paid, 345), uniformsPaid: Math.max(0, paid - 345) };
}
