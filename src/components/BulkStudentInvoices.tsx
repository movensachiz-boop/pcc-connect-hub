import { useState } from 'react';
import { FileDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import AcademicTermSelect from './AcademicTermSelect';
import { loadTermStudents } from '@/lib/academicHistory';
import { studentInvoice, savedEnrolmentFees, eligibleInvoiceStudents } from '@/lib/studentInvoices';
import { buildStudentInvoices } from '@/lib/generateStudentInvoices';
import { useToast } from '@/hooks/use-toast';

export default function BulkStudentInvoices({ terms }: { terms: { id: string; name: string; year: number; is_current: boolean }[] }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<{ blob: Blob; count: number } | null>(null);
  const yearTerms = terms.filter(t => t.year === 2026);
  const prepare = async () => {
    setBusy(true); setReady(null);
    try {
      const records = await loadTermStudents(source);
      const selected = eligibleInvoiceStudents(records);
      const saved = savedEnrolmentFees();
      const invoices = selected.map(s => studentInvoice(s, 2027, 1, saved));
      const blob = await buildStudentInvoices(invoices, terms.find(t => t.id === source)?.name || '2026');
      setReady({ blob, count: invoices.length });
    } catch (error) { toast({ title: 'Invoices could not be prepared', description: error instanceof Error ? error.message : 'Please try again.', variant: 'destructive' }); }
    finally { setBusy(false); }
  };
  const download = () => {
    if (!ready) return;
    const url = URL.createObjectURL(ready.blob);
    const link = document.createElement('a'); link.href = url; link.download = 'PCC_Student_Invoices_Term_1_2027.pdf';
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  return <>
    <Button variant="outline" className="gap-2" disabled={!yearTerms.length} onClick={() => { setSource(yearTerms.find(t => /Term 3/i.test(t.name))?.id || yearTerms[0]?.id || ''); setReady(null); setOpen(true); }}><FileDown size={16} /> Bulk Invoices</Button>
    <Dialog open={open} onOpenChange={v => { if (!busy) setOpen(v); }}>
      <DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>Student invoices · Term 1 2027</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2"><Label>2026 student register</Label><AcademicTermSelect terms={yearTerms} value={source} onChange={v => { setSource(v); setReady(null); }} /></div>
          <p className="text-sm text-muted-foreground">2026 Forms 1–3 only · Forms 4–6 excluded</p>
          <dl className="grid grid-cols-2 gap-2 text-sm border-y border-border py-3"><dt>2026 Form 1</dt><dd>Form 2 · $270</dd><dt>2026 Form 2</dt><dd>Form 3 · $270</dd><dt>2026 Form 3</dt><dd>Form 4 · Sciences $285 / Other $270</dd></dl>
          {ready && <p role="status" className="text-sm font-medium">{ready.count} numbered invoices ready</p>}
        </div>
        <DialogFooter><Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Close</Button>{ready ? <Button className="gap-2" onClick={download}><FileDown size={16} /> Download all invoices (PDF)</Button> : <Button disabled={busy || !source} onClick={prepare} className="gap-2">{busy && <Loader2 size={16} className="animate-spin" />}{busy ? 'Preparing invoices…' : 'Prepare all invoices'}</Button>}</DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}