import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Term { id: string; name: string; year: number; is_current: boolean }

export default function AcademicTermSelect({ terms, value, onChange, all = false }: {
  terms: Term[]; value: string; onChange: (value: string) => void; all?: boolean;
}) {
  const years = [...new Set(terms.map(t => t.year))].sort((a, b) => b - a);
  return <Select value={value} onValueChange={onChange}>
    <SelectTrigger className="w-full sm:w-56" aria-label="Academic year and term"><SelectValue placeholder="Year / term" /></SelectTrigger>
    <SelectContent>
      {all && <SelectItem value="__all__">Current register · all payments</SelectItem>}
      {years.map(year => <SelectGroup key={year}>
        <SelectLabel>{year} records</SelectLabel>
        {terms.filter(t => t.year === year).map(t => <SelectItem key={t.id} value={t.id}>{t.name}{t.is_current ? ' (current)' : ''}</SelectItem>)}
      </SelectGroup>)}
    </SelectContent>
  </Select>;
}