import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import { loadStudentPaymentHistory, paidFor } from '@/lib/studentPaymentHistory';
import { generateStudentPaymentHistory } from '@/lib/generateStudentPaymentHistory';
export default function StudentPaymentStatement({student,termId,termName}: {student:any;termId?:string;termName:string}) {
  const {data:rows,isLoading,isError} = useQuery({queryKey:['student-payment-statement',student.id,termId],queryFn:()=>loadStudentPaymentHistory(student.id,termId)});
  return <section aria-label="Student payment history" className="mx-6 mb-6 rounded-2xl border bg-card p-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold text-lg">Student payment history</h3><p className="text-sm text-muted-foreground">{termName} · uniforms are separate from school fees</p></div>
      <Button disabled={!rows || isError || isLoading} onClick={()=>generateStudentPaymentHistory(student,termName,rows!)} className="gap-2"><Download size={16}/>Download payment history PDF</Button></div>
    {isLoading ? <p><Loader2 className="inline animate-spin" size={16}/> Loading payment history…</p> : isError ? <p role="alert" className="text-destructive">Could not load payment history. Close the profile and try again.</p> : <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[
        ['Fees assessed',Number(student.total_fees || 0)],['School fees paid',paidFor(rows!,'School fees')],['Uniforms paid',paidFor(rows!,'Uniforms')],['Fees outstanding',Math.max(0,Number(student.total_fees || 0)-paidFor(rows!,'School fees'))]
      ].map(([label,amount])=><div key={label} className="rounded-xl border bg-primary/5 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="font-bold text-lg text-primary">USD {Number(amount).toFixed(2)}</p></div>)}</div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left">{['Date','Paid for','Receipt / reference','Method','Status','Amount'].map(t=><th key={t} className="py-2 pr-3">{t}</th>)}</tr></thead><tbody>{rows!.map(r=><tr key={`${r.type}-${r.id}`} className="border-b"><td className="py-3 pr-3">{new Date(r.created_at).toLocaleDateString()}</td><td className="pr-3"><span className="rounded bg-primary/10 px-2 py-1 font-medium text-primary">{r.type}</span></td><td className="pr-3">{r.receipt || r.reference || '—'}</td><td className="pr-3">{r.method}</td><td className="pr-3">{r.status}</td><td className="font-semibold whitespace-nowrap">{r.currency} {r.amount.toFixed(2)}</td></tr>)}</tbody></table>{!rows!.length && <p className="py-4 text-muted-foreground">No payments recorded for this term.</p>}</div>
    </>}
  </section>;
}
