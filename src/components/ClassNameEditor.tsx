import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Pencil, Save, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useTimetable } from '@/context/TimetableContext';
import { useClassNames } from '@/context/ClassNamesContext';
import { formatClass } from '@/lib/normalize';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const client: SupabaseClient = supabase;
export default function ClassNameEditor() {
  const { classes } = useTimetable();
  const { revision, refresh } = useClassNames();
  const [rows, setRows] = useState<{ form: string; stream: string }[]>([]);
  const [editing, setEditing] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      const { data, error } = await supabase.from('profiles').select('form, stream');
      if (error) { toast.error('Could not load registered classes'); return; }
      const unique = new Map<string, { form: string; stream: string }>();
      for (const c of classes) {
        const row = { form: String(c.form), stream: c.learningArea ?? c.stream };
        unique.set(`${row.form}|${row.stream}`, row);
      }
      for (const p of data ?? []) {
        if (!p.form || !p.stream) continue;
        unique.set(`${p.form}|${p.stream}`, { form: p.form, stream: p.stream });
      }
      if (active) setRows([...unique.values()].sort((a, b) => Number(a.form) - Number(b.form) || a.stream.localeCompare(b.stream)));
    })();
    return () => { active = false; };
  }, [classes]);
  const save = async (row: { form: string; stream: string }) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 80) { toast.error('Enter a class name between 1 and 80 characters'); return; }
    setSaving(true);
    try {
      const { error } = await client.from('class_display_names').upsert({ ...row, display_name: trimmed }, { onConflict: 'form,stream' });
      if (error) throw error;
      await refresh();
      setEditing('');
      toast.success('Class name saved');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not save class name'); }
    finally { setSaving(false); }
  };
  return <section className="space-y-3" data-revision={revision}>
    <h3 className="text-lg font-semibold">Class names</h3>
    <div className="overflow-x-auto border rounded-md">
      <table className="w-full text-sm"><thead className="bg-muted"><tr><th className="p-3 text-left">Form / Stream</th><th className="p-3 text-left">Class name</th><th className="p-3 text-right">Actions</th></tr></thead>
        <tbody>{rows.map(row => {
          const id = `${row.form}|${row.stream}`;
          const label = formatClass(row);
          return <tr key={id} className="border-t"><td className="p-3">{row.form} / {row.stream}</td><td className="p-3">{editing === id ? <Input aria-label={`Class name for ${row.form} ${row.stream}`} value={name} maxLength={80} disabled={saving} onChange={event => setName(event.target.value)} /> : label}</td><td className="p-3 text-right">{editing === id ? <div className="flex justify-end gap-1"><Button size="icon" variant="outline" title="Save class name" aria-label="Save class name" disabled={saving} onClick={() => void save(row)}><Save size={16} /></Button><Button size="icon" variant="ghost" title="Cancel" aria-label="Cancel class name edit" disabled={saving} onClick={() => setEditing('')}><X size={16} /></Button></div> : <Button size="icon" variant="ghost" title={`Edit ${label}`} aria-label={`Edit ${label}`} onClick={() => { setEditing(id); setName(label); }}><Pencil size={16} /></Button>}</td></tr>;
        })}</tbody></table>
    </div>
  </section>;
}