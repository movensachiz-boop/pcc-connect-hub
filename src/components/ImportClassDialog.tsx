import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { loadTermStudents } from '@/lib/academicHistory';
import { classImportStatus, resolveImportTarget, summariseTermClasses, type TermClassSummary } from '@/lib/classImport';
import { getClassDisplayNames } from '@/lib/classNames';
import { formatClass } from '@/lib/normalize';
import { useTimetable } from '@/context/TimetableContext';
import AcademicTermSelect from '@/components/AcademicTermSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

const AREAS = ['Sciences', 'Commercials', 'Arts'];

export default function ImportClassDialog({ open, onOpenChange, onImported }: {
  open: boolean; onOpenChange: (open: boolean) => void; onImported: () => void | Promise<void>;
}) {
  const { streamsForForm } = useTimetable();
  const [termId, setTermId] = useState('');
  const [classKey, setClassKey] = useState('');
  const [newForm, setNewForm] = useState('');
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const terms = useQuery({
    queryKey: ['past-terms'], enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase.from('academic_terms').select('id, name, year, term_number, is_current')
        .not('archived_at', 'is', null).order('year', { ascending: false }).order('term_number', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });
  useEffect(() => { if (!termId && terms.data?.length) setTermId(terms.data[0].id); }, [terms.data, termId]);

  const students = useQuery({ queryKey: ['term-students', termId], enabled: open && !!termId, queryFn: () => loadTermStudents(termId) });
  const pastClasses = useMemo(() => summariseTermClasses(students.data || []), [students.data]);
  const activeStudents = useQuery({
    queryKey: ['class-import-active-student-ids'], enabled: open,
    queryFn: async () => {
      const ids = new Set<string>();
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await supabase.from('profiles').select('id').is('removed_from_register_at', null).range(offset, offset + 999);
        if (error) throw error;
        for (const row of data || []) ids.add(row.id);
        if ((data?.length || 0) < 1000) return ids;
      }
    },
  });
  const activeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (!activeStudents.data) return counts;
    for (const record of students.data || []) {
      if (!activeStudents.data.has(record.id)) continue;
      const key = `${record.form}|${record.stream}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [students.data, activeStudents.data]);
  const importStatus = (cls: TermClassSummary) => classImportStatus(cls.total, activeCounts.get(`${cls.form}|${cls.stream}`) || 0);
  const source = pastClasses.find(c => `${c.form}|${c.stream}` === classKey);
  const sourceActiveCount = source ? activeCounts.get(`${source.form}|${source.stream}`) || 0 : 0;
  const sourceStatus = source ? importStatus(source) : 'not-imported';
  const alreadyImported = !!activeStudents.data && sourceStatus === 'already-imported';

  const pickClass = (key: string) => {
    setClassKey(key);
    const cls = pastClasses.find(c => `${c.form}|${c.stream}` === key);
    if (cls) { setNewForm(String(cls.formNumber)); setNewName(cls.stream); }
  };
  const pickForm = (form: string) => {
    setNewForm(form);
    if (Number(form) >= 5 && !AREAS.includes(newName)) setNewName('');
  };

  const displayNames = getClassDisplayNames();
  const suggestions = useMemo(() => {
    if (!newForm || Number(newForm) >= 5) return [];
    const named = displayNames.filter(n => n.form === newForm).map(n => n.display_name.replace(/^form\s*\d+\s*/i, '').trim());
    return [...new Set([...streamsForForm(newForm), ...named])].filter(Boolean);
  }, [newForm, displayNames, streamsForForm]);

  const target = newForm && newName.trim() ? resolveImportTarget(newForm, newName, streamsForForm(newForm), displayNames) : '';

  const runImport = async () => {
    if (!source || !newForm || !target) { toast.error('Choose a class, its new form and its new name'); return; }
    if (alreadyImported) { toast.info('This class is already on the current register'); return; }
    setSaving(true);
    try {
      const { data, error } = await supabase.rpc('import_class_from_term', {
        _term_id: termId, _form: source.form, _stream: source.stream, _new_form: newForm, _new_stream: target,
      });
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      const label = formatClass({ form: newForm, stream: target });
      if (result?.imported > 0) toast.success(`${result.imported} student(s) imported into ${label}`);
      if (result?.skipped > 0) toast.warning(`${result.skipped} student(s) were already on the current register and were left where they are`);
      await onImported();
      setClassKey(''); setNewName('');
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e.message || 'The class could not be imported');
    } finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import class from a past term</DialogTitle>
          <DialogDescription>The students join the current register under the new form and class name. The past term's records stay as they were.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Past term</label>
            <AcademicTermSelect terms={terms.data || []} value={termId} onChange={v => { setTermId(v); setClassKey(''); }} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Old class — from the past term</label>
            <Select value={classKey} onValueChange={pickClass} disabled={students.isLoading || pastClasses.length === 0}>
              <SelectTrigger className="h-9" aria-label="Class to import">
                <SelectValue placeholder={students.isLoading ? 'Loading classes…' : students.isError ? 'Could not load classes' : pastClasses.length === 0 ? 'No classes in this term' : 'Select a class…'} />
              </SelectTrigger>
              <SelectContent>
                {pastClasses.map(c => {
                  const status = importStatus(c);
                  const currentCount = activeCounts.get(`${c.form}|${c.stream}`) || 0;
                  return (
                    <SelectItem key={`${c.form}|${c.stream}`} value={`${c.form}|${c.stream}`}>
                      <span className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">Old class</span>
                      Form {c.form} {c.stream} · {c.total} students ({c.boys} boys, {c.girls} girls)
                      {activeStudents.data && status !== 'not-imported' && (
                        <span className={`ml-2 rounded px-1.5 py-0.5 text-xs font-semibold ${status === 'already-imported' ? 'bg-primary/10 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                          {status === 'already-imported' ? 'Already imported' : `Partly imported · ${currentCount} of ${c.total}`}
                        </span>
                      )}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          {source && (
            <div className="grid gap-3 sm:grid-cols-2">
              <section aria-label="Old class" className="sm:col-span-2 rounded-lg border bg-muted/40 p-3">
                <p className="text-xs font-semibold text-muted-foreground">Old class · {terms.data?.find(t => t.id === termId)?.name}</p>
                <p className="font-semibold text-foreground">Form {source.form} {source.stream}</p>
                <p className="text-xs text-muted-foreground">{source.total} students ({source.boys} boys, {source.girls} girls) · Past records stay unchanged.</p>
                {activeStudents.data && sourceStatus !== 'not-imported' && (
                  <p aria-live="polite" className={`mt-2 rounded px-2 py-1 text-xs font-semibold ${alreadyImported ? 'bg-primary/10 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                    {alreadyImported
                      ? `Already imported — all ${source.total} students are on the current register.`
                      : `Partly imported — ${sourceActiveCount} of ${source.total} students are already on the current register.`}
                  </p>
                )}
              </section>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">New form</label>
                <Select value={newForm} onValueChange={pickForm}>
                  <SelectTrigger className="h-9" aria-label="New form"><SelectValue /></SelectTrigger>
                  <SelectContent>{[1, 2, 3, 4, 5, 6].map(f => <SelectItem key={f} value={String(f)}>Form {f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">New class name</label>
                {Number(newForm) >= 5 ? (
                  <Select value={newName} onValueChange={setNewName}>
                    <SelectTrigger className="h-9" aria-label="New class name"><SelectValue placeholder="Select area…" /></SelectTrigger>
                    <SelectContent>{AREAS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
                  </Select>
                ) : (
                  <Input aria-label="New class name" className="h-9" maxLength={40} placeholder="e.g. Lithium" value={newName} onChange={e => setNewName(e.target.value)} />
                )}
              </div>
              {suggestions.length > 0 && (
                <div className="sm:col-span-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground">Existing Form {newForm} classes:</span>
                  {suggestions.map(s => (
                    <button key={s} type="button" onClick={() => setNewName(s)} className="px-2 py-0.5 rounded bg-muted text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary">{s}</button>
                  ))}
                </div>
              )}
              {target && (
                <section aria-label="New class" aria-live="polite" className="sm:col-span-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
                  <p className="text-xs font-semibold text-primary">New class · Current register</p>
                  <p className="font-semibold text-foreground">{formatClass({ form: newForm, stream: target })}</p>
                  <p className="text-xs text-muted-foreground">Import direction: Form {source.form} {source.stream} → {formatClass({ form: newForm, stream: target })}. Students already on the current register stay where they are.</p>
                </section>
              )}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={runImport} disabled={saving || !source || !target || alreadyImported || activeStudents.isLoading}><Download className="w-4 h-4 mr-1" />{alreadyImported ? 'Already imported' : saving ? 'Importing…' : 'Import class'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
