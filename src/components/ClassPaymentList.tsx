import { form1PaymentAllocation } from '@/lib/form1PaymentAllocation';
import { loadFeeCredits } from '@/lib/feeCredit';
import { loadTermFeeCollections } from '@/lib/studentPaymentHistory';
import { useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { formatClass } from '@/lib/normalize';
import type { SchoolClass } from '@/types/school';

export default function ClassPaymentList({ schoolClass, onClose }: { schoolClass: SchoolClass | null; onClose: () => void }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['class-payment-list', schoolClass?.form, schoolClass?.learningArea ?? schoolClass?.stream],
    enabled: !!schoolClass,
    queryFn: async () => {
      const { data: term, error: termError } = await supabase.from('academic_terms').select('id,name').eq('is_current', true).single();
      if (termError) throw termError;
      const students: any[] = [];
      for (;;) {
        const { data: page, error } = await supabase.from('profiles').select('id,first_name,last_name,registration_number')
          .is('removed_from_register_at', null).eq('form', String(schoolClass!.form))
          .ilike('stream', (schoolClass!.learningArea ?? schoolClass!.stream).replace(/[\\%_]/g, '\\$&'))
          .order('id').range(students.length, students.length + 499);
        if (error) throw error;
        if (!page?.length) break;
        students.push(...page);
      }
      const fees: any[] = [];
      for (;;) {
        const { data: page, error } = await supabase.rpc('get_student_fee_summary', { _term_id: term.id }).range(fees.length, fees.length + 499);
        if (error) throw error;
        if (!page?.length) break;
        fees.push(...page);
      }
      const collections = String(schoolClass!.form) === '1' ? await loadTermFeeCollections(term.id) : {};
      const credits = await loadFeeCredits(term.id);
      const byId = new Map(fees.map(f => [f.profile_id, f]));
      return { term: term.name, students: students.map(s => {
        const fee = byId.get(s.id);
        if (!fee) throw new Error('Fee assessment missing');
        return { ...s, credit: Number(credits.get(s.id)?.next_term_credit || 0), uniforms: String(schoolClass!.form) === '1' ? form1PaymentAllocation(collections[s.id] || 0).uniformsPaid : 0, assessed: Number(fee.total_fees), paid: Number(fee.total_paid), outstanding: Math.max(0, Number(fee.total_fees) - Number(fee.total_paid)), status: fee.payment_status };
      }).sort((a,b) => `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`)) };
    },
  });
  return <Dialog open={!!schoolClass} onOpenChange={open => !open && onClose()}>
    <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>{schoolClass ? formatClass({ form: String(schoolClass.form), stream: schoolClass.learningArea ?? schoolClass.stream }) : 'Class'} — student payments</DialogTitle>
        <DialogDescription>{data?.term || 'Current term'} · Paid includes applied fee credit. Form 1: amounts above $345 go to uniforms. Forms 2, 3, 4 and 6: excess goes to next-term fees. Form 5 is unchanged. Removed students are excluded.</DialogDescription></DialogHeader>
      {isLoading ? <p>Loading class payments…</p> : isError ? <p role="alert" className="text-destructive">Could not load class payments. Close this list and try again.</p> : data && <>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[
          ['Students', data.students.length], ['Have paid', data.students.filter(s => s.paid > 0).length], ['Not paid', data.students.filter(s => s.paid === 0).length], ['Fully paid', data.students.filter(s => s.outstanding === 0).length],
        ].map(([label, count]) => <div key={label} className="rounded-lg border bg-primary/5 p-3"><p className="text-sm text-muted-foreground">{label}</p><p className="text-xl font-bold">{count}</p></div>)}</div>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left">{['Registration number','Student name','Fees (USD)','Paid (USD)','Outstanding (USD)','Excess to uniforms (USD)','Next-term fees credit (USD)','Payment status'].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>
          {data.students.map(s => <tr key={s.id} className="border-b"><td className="p-3 font-mono">{s.registration_number}</td><td className="p-3 font-medium">{s.first_name} {s.last_name}</td><td className="p-3">${s.assessed.toFixed(2)}</td><td className="p-3 text-primary font-semibold">${s.paid.toFixed(2)}</td><td className="p-3 text-destructive font-semibold">${s.outstanding.toFixed(2)}</td><td className="p-3 font-semibold">${s.uniforms.toFixed(2)}</td><td className="p-3 font-semibold">${s.credit.toFixed(2)}</td><td className="p-3"><Badge variant={s.outstanding === 0 ? 'secondary' : 'destructive'}>{s.paid === 0 && s.outstanding > 0 ? 'Not paid' : s.outstanding > 0 ? 'Partly paid' : s.status}</Badge></td></tr>)}
        </tbody></table>{!data.students.length && <p className="py-6 text-center text-muted-foreground">No students on the current register in this class.</p>}</div>
      </>}
    </DialogContent>
  </Dialog>;
}