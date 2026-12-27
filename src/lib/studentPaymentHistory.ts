import { form1PaymentAllocation } from './form1PaymentAllocation';
import { supabase } from '@/integrations/supabase/client';
import { toShopPayments, type ShopSaleRow } from './studentShopPayments';

export const isRecordedPayment = (status: string) => !['deleted', 'voided', 'cancelled', 'canceled', 'reversed', 'refunded'].includes(status.toLowerCase());
export const isPaidPayment = (status: string) => ['paid', 'completed'].includes(status.toLowerCase());
export interface HistoryPayment { id: string; type: string; amount: number; currency: string; method: string; status: string; receipt: string | null; reference: string | null; created_at: string; description: string }
export function buildPaymentHistory(fees: any[], sales: (ShopSaleRow & {currency?: string})[], allocation?: { form: string | null; termId: string }): HistoryPayment[] {
  const shop = toShopPayments(sales);
  const used = new Map<string, number>();
  const allocated = fees.filter(r => isRecordedPayment(r.status)).sort((a,b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)).flatMap(r => {
    if (allocation?.form !== '1' || r.term_id !== allocation.termId || r.currency !== 'USD' || !isPaidPayment(r.status)) return [r];
    const prior = used.get(r.term_id) || 0;
    const next = prior + Number(r.amount);
    used.set(r.term_id, next);
    const amount = form1PaymentAllocation(next).feesPaid - form1PaymentAllocation(prior).feesPaid;
    const excess = Number(r.amount) - amount;
    return [...(amount ? [{...r, amount}] : []), ...(excess ? [{...r, amount: excess, allocatedType: 'Uniforms', description: 'Form 1 payment above USD 345 allocated to uniforms'}] : [])];
  });
  return [
    ...allocated.map(r => ({ id: r.id, type: r.allocatedType || 'School fees', amount: Number(r.amount), currency: r.currency || 'USD', method: r.method, status: r.status, receipt: r.receipt_number, reference: r.paynow_reference, created_at: r.created_at, description: r.description || 'School fees' })),
    ...shop.map(r => ({ ...r, currency: sales.find(s => s.id === r.id)?.currency || 'USD', description: r.type })),
  ].filter(r => isRecordedPayment(r.status)).sort((a,b) => b.created_at.localeCompare(a.created_at));
}
export function paidFor(rows: HistoryPayment[], type: string, currency = 'USD') {
  return rows.filter(r => r.type === type && r.currency === currency && isPaidPayment(r.status)).reduce((n,r) => n+r.amount,0);
}
export async function loadStudentSales(termId?: string, studentId?: string) {
  let term: {start_date: string; end_date: string | null} | null = null;
  if (termId && termId !== '__all__') {
    const result = await supabase.from('academic_terms').select('start_date,end_date').eq('id',termId).single();
    if (result.error) throw result.error;
    term = result.data;
  }
  const rows: any[] = [];
  for (;;) {
    let q = supabase.from('inventory_sales').select('id,student_profile_id,total_amount,currency,method,status,receipt_number,notes,items,created_at').order('id').range(rows.length, rows.length+499);
    if (studentId) q = q.eq('student_profile_id',studentId);
    if (term) { q = q.gte('created_at',term.start_date); if (term.end_date) q = q.lt('created_at',new Date(new Date(term.end_date+'T00:00:00Z').getTime()+86400000).toISOString()); }
    const {data,error} = await q;
    if (error) throw error;
    if (!data?.length) break;
    rows.push(...data);
  }
  return rows;
}
export async function loadStudentPaymentHistory(studentId: string, form?: string | null) {
  const fees: any[] = [];
  for (;;) {
    let q = supabase.from('payments').select('id,amount,currency,method,status,receipt_number,paynow_reference,description,created_at,term_id').eq('student_profile_id',studentId).order('id').range(fees.length,fees.length+499);
    const {data,error} = await q;
    if (error) throw error;
    if (!data?.length) break;
    fees.push(...data);
  }
  let allocation: {form: string; termId: string} | undefined;
  if (form === '1') {
    const {data, error} = await supabase.from('academic_terms').select('id').eq('is_current',true).single();
    if (error) throw error;
    allocation = {form, termId: data.id};
  }
  return buildPaymentHistory(fees,await loadStudentSales(undefined,studentId),allocation);
}

export async function loadTermFeeCollections(termId: string): Promise<Record<string, number>> {
  const totals: Record<string, number> = {};
  let offset = 0;
  for (;;) {
    const { data, error } = await supabase.from('payments').select('student_profile_id,amount').eq('term_id',termId).eq('currency','USD').in('status',['paid','completed']).order('id').range(offset,offset+499);
    if (error) throw error;
    if (!data?.length) break;
    for (const row of data) totals[row.student_profile_id] = (totals[row.student_profile_id] || 0) + Number(row.amount);
    offset += data.length;
  }
  return totals;
}
