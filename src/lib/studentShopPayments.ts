// Uniform, trip and school-shop payments shown beside a student's fee payments.
// They never count towards the fee balance; this only labels them for display.
export interface ShopSaleRow {
  id: string;
  total_amount: number;
  method: string | null;
  status: string;
  receipt_number: string | null;
  notes: string | null;
  items?: unknown;
  created_at: string;
}
export interface ShopPayment {
  id: string;
  type: 'Uniforms' | 'Trip' | 'School shop';
  viaBank: boolean;
  amount: number;
  method: string;
  status: string;
  receipt: string | null;
  reference: string | null;
  created_at: string;
}

const BANK_NOTE = /^NBS (UNIFORMS|TRIP) — bank reference (\S+)/i;

export function toShopPayments(sales: ShopSaleRow[]): ShopPayment[] {
  return sales.map(sale => {
    const bank = (sale.notes || '').match(BANK_NOTE);
    const itemText = Array.isArray(sale.items) ? sale.items.map((i: any) => `${i?.name ?? ''} ${i?.category ?? ''}`).join(' ') : '';
    const type: ShopPayment['type'] = bank
      ? (bank[1].toUpperCase() === 'TRIP' ? 'Trip' : 'Uniforms')
      : /trip/i.test(itemText) ? 'Trip' : /uniform/i.test(itemText) ? 'Uniforms' : 'School shop';
    return {
      id: sale.id, type, viaBank: !!bank,
      amount: Number(sale.total_amount),
      method: bank ? 'Bank (NBS)' : (sale.method || '—'),
      status: sale.status, receipt: sale.receipt_number,
      reference: bank ? bank[2] : null,
      created_at: sale.created_at,
    };
  }).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export const shopPaidTotal = (rows: ShopPayment[]) =>
  rows.filter(r => r.status === 'paid' || r.status === 'completed').reduce((sum, r) => sum + r.amount, 0);
