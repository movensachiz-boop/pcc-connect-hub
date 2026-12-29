import { supabase } from '@/integrations/supabase/client';

export const carriesFeeCredit = (form: string | null) => ['2', '3', '4', '6'].includes(form || '');

/** Mirrors the term ledger; receipts remain at their original amounts. */
export function allocateFeeCredit(form: string | null, fees: number, paid: number, incoming = 0) {
  const creditApplied = carriesFeeCredit(form) && fees > 0 ? Math.min(incoming, Math.max(0, fees - paid)) : 0;
  const nextTermCredit = carriesFeeCredit(form) && fees > 0
    ? Math.max(0, paid + incoming - fees)
    : incoming;
  return { creditApplied, nextTermCredit, feesPaid: carriesFeeCredit(form) && fees > 0 ? Math.min(fees, paid + creditApplied) : paid };
}

export async function loadFeeCredits(termId: string) {
  const rows: { profile_id: string; credit_applied: number; next_term_credit: number }[] = [];
  for (;;) {
    const { data, error } = await supabase.rpc('get_student_fee_credit', { _term_id: termId }).order('profile_id').range(rows.length, rows.length + 499);
    if (error) throw error;
    if (!data?.length) break;
    rows.push(...data);
  }
  return new Map(rows.map(row => [row.profile_id, row]));
}