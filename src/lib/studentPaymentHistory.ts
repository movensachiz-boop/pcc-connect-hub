import { supabase } from '@/integrations/supabase/client';
import { toShopPayments, type ShopSaleRow } from './studentShopPayments';

export const isRecordedPayment = (status: string) => !['deleted', 'voided', 'cancelled', 'canceled', 'reversed', 'refunded'].includes(status.toLowerCase());
export const isPaidPayment = (status: string) => ['paid', 'completed'].includes(status.toLowerCase());
export interface HistoryPayment { id: string; type: string; amount: number; currency: string; method: string; status: string; receipt: string | null; reference: string | null; created_at: string; description: string }
export function buildPaymentHistory(fees: any[], sales: (ShopSaleRow & {currency?: string})[]): HistoryPayment[] {
  const shop = toShopPayments(sales);
  return [
    ...fees.map(r => ({ id: r.id, type: 'School fees', amount: Number(r.amount), currency: r.currency || 'USD', method: r.method, status: r.status, receipt: r.receipt_number, reference: r.paynow_reference, created_at: r.created_at, description: r.description || 'School fees' })),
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
export async function loadStudentPaymentHistory(studentId: string, termId?: string) {
  const fees: any[] = [];
  for (;;) {
    let q = supabase.from('payments').select('id,amount,currency,method,status,receipt_number,paynow_reference,description,created_at').eq('student_profile_id',studentId).order('id').range(fees.length,fees.length+499);
    if (termId && termId !== '__all__') q = q.eq('term_id',termId);
    const {data,error} = await q;
    if (error) throw error;
    if (!data?.length) break;
    fees.push(...data);
  }
  return buildPaymentHistory(fees,await loadStudentSales(termId,studentId));
}
