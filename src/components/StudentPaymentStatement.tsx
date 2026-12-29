import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import { loadStudentPaymentHistory, paidFor } from '@/lib/studentPaymentHistory';
import { generateStudentPaymentHistory } from '@/lib/generateStudentPaymentHistory';
export default function StudentPaymentStatement({student}: {student:any}) {
  const {data:rows,isLoading,isError} = useQuery({queryKey:['student-payment-statement',student.id,student.form,'all-terms'],queryFn:()=>loadStudentPaymentHistory(student.id,student.form)});
  const credit = useQuery({queryKey:['student-fee-credit',student.id],queryFn:async()=>{
    const {data:term,error:termError}=await supabase.from('academic_terms').select('id').eq('is_current',true).single();
    if(termError) throw termError;
    const {data,error}=await supabase.rpc('get_student_fee_credit',{_term_id:term.id}).eq('profile_id',student.id).maybeSingle();
    if(error) throw error;
    return data;
  }});
  return <section aria-label="Student payment history" className="mx-6 mb-6 rounded-2xl border bg-card p-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold text-lg">Student payment history</h3><p className="text-sm text-muted-foreground">All terms · uniforms are separate from school fees · deleted and voided payments excluded</p></div>
      <Button disabled={!rows || isError || isLoading} onClick={()=>generateStudentPaymentHistory(student,'All terms',rows!)} className="gap-2"><Download size={16}/>Download payment history PDF</Button></div>
    <p className="text-sm">Current next-term fees credit: <strong>{credit.isError ? 'Unavailable' : credit.isLoading ? 'Loading…' : `USD ${Number(credit.data?.next_term_credit || 0).toFixed(2)}`}</strong> · This is not an extra payment; original receipts remain in the history below.</p>
    {isLoading ? <p><Loader2 className="inline animate-spin" size={16}/> Loading payment history…</p> : isError ? <p role="alert" className="text-destructive">Could not load payment history. Close the profile and try again.</p> : <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[
        ['School fees paid — all terms',paidFor(rows!,'School fees')],['Uniforms paid — all terms',paidFor(rows!,'Uniforms')],['Trip payments — all terms',paidFor(rows!,'Trip')]
      ].map(([label,amount])=><div key={label} className="rounded-xl border bg-primary/5 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="font-bold text-lg text-primary">USD {Number(amount).toFixed(2)}</p></div>)}</div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left">{['Date','Paid for','Receipt / reference','Method','Status','Amount'].map(t=><th key={t} className="py-2 pr-3">{t}</th>)}</tr></thead><tbody>{rows!.map(r=><tr key={`${r.type}-${r.id}`} className="border-b"><td className="py-3 pr-3">{new Date(r.created_at).toLocaleDateString()}</td><td className="pr-3"><span className="rounded bg-primary/10 px-2 py-1 font-medium text-primary">{r.type}</span></td><td className="pr-3">{r.receipt || r.reference || '—'}</td><td className="pr-3">{r.method}</td><td className="pr-3">{r.status}</td><td className="font-semibold whitespace-nowrap">{r.currency} {r.amount.toFixed(2)}</td></tr>)}</tbody></table>{!rows!.length && <p className="py-4 text-muted-foreground">No payments recorded across any term.</p>}</div>
    </>}
  </section>;
}
