import { useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { isPaidPayment } from '@/lib/studentPaymentHistory';
import type { AppRole } from './useUserRole';

export function useBankPaymentNotifications(role: AppRole | null) {
  useEffect(() => {
    if (!role || !['admin', 'cashier', 'owner', 'developer'].includes(role)) return;
    let active = true;
    const seen = new Set<string>();
    const announce = async (row: any, inventory: boolean) => {
      if (!isPaidPayment(String(row.status || ''))) return;
      if (inventory ? !/^NBS (UNIFORMS|TRIP) — bank reference /i.test(row.notes || '') : row.bank_name !== 'National Building Society') return;
      const key = `${inventory ? 'inventory' : 'fee'}-${row.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      let who = 'Student payment';
      if (row.student_profile_id) {
        const { data } = await supabase.from('profiles').select('first_name,last_name,registration_number').eq('id', row.student_profile_id).maybeSingle();
        if (data) who = `${data.first_name} ${data.last_name} (${data.registration_number})`;
      }
      if (!active) return;
      const purpose = inventory ? (/^NBS TRIP /i.test(row.notes) ? 'Trip' : 'Uniforms') : (/levy/i.test(row.description || '') ? 'Levy' : 'School fees');
      toast.success(`Bank payment received — ${row.currency || 'USD'} ${Number(inventory ? row.total_amount : row.amount).toFixed(2)}`, {
        id: `bank-payment-${key}`,
        description: `${who} · ${purpose}${row.receipt_number ? ` · Receipt ${row.receipt_number}` : ''}`,
        duration: 8000,
        position: 'bottom-right',
        style: { pointerEvents: 'none' },
      });
    };
    const channel = supabase.channel(`staff-bank-notifications-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'payments', filter: 'bank_name=eq.National Building Society' }, payload => { void announce(payload.new, false); })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'inventory_sales' }, payload => { void announce(payload.new, true); })
      .subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, [role]);
}