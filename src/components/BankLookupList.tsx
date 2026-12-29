import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StudentProfileDrawer from '@/components/StudentProfileDrawer';

const PAGE_SIZE = 25;
export default function BankLookupList() {
  const { role } = useUserRole();
  const [params, setParams] = useSearchParams();
  const search = params.get('lookup-search') || '';
  const result = params.get('lookup-result') || 'all';
  const page = Math.max(0, Number(params.get('lookup-page')) || 0);
  const profileId = params.get('lookup-profile');
  const allowed = role === 'admin' || role === 'developer';
  function change(key: string, value: string) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== 'lookup-page' && key !== 'lookup-profile') next.delete('lookup-page');
      return next;
    }, { replace: true });
  }
  const lookups = useQuery({
    queryKey: ['bank-lookup-list', search, result, page], enabled: allowed,
    queryFn: async () => {
      const rows: any[] = [];
      let total = 0;
      for (;;) {
        let q = supabase.from('bank_api_logs')
          .select('id, endpoint, registration_number, status_code, error, created_at', { count: 'exact' })
          .eq('method', 'GET').like('endpoint', '/students%')
          .order('created_at', { ascending: false }).order('id', { ascending: false })
          .range(page * PAGE_SIZE + rows.length, page * PAGE_SIZE + PAGE_SIZE - 1);
        if (search.trim()) q = q.ilike('registration_number', `%${search.trim().replace(/[%_]/g, '')}%`);
        if (result === 'found') q = q.eq('status_code', 200);
        if (result === 'failed') q = q.gte('status_code', 400);
        const { data, error, count } = await q;
        if (error) throw error;
        total = count ?? total;
        if (!data?.length) break;
        rows.push(...data);
        if (rows.length >= PAGE_SIZE || page * PAGE_SIZE + rows.length >= total) break;
      }
      const registrations = [...new Set(rows.map(row => row.registration_number).filter(Boolean))];
      const profiles: any[] = [];
      if (registrations.length) {
        for (;;) {
          const { data, error } = await supabase.from('profiles')
            .select('id, registration_number, first_name, last_name, form, stream, removed_from_register_at')
            .in('registration_number', registrations).order('id').range(profiles.length, profiles.length + 24);
          if (error) throw error;
          if (!data?.length) break;
          profiles.push(...data);
        }
      }
      return { total, rows: rows.map(row => ({ ...row, profile: profiles.find(p => p.registration_number === row.registration_number) })) };
    },
  });
  if (!allowed) return null;
  return <Card className="shadow-card border-primary/30">
    <CardHeader className="flex-row items-center justify-between">
      <CardTitle className="text-base">Bank lookup list</CardTitle>
      <Button size="sm" variant="outline" disabled={lookups.isFetching} onClick={() => void lookups.refetch()}>Refresh bank lookups</Button>
    </CardHeader>
    <CardContent className="space-y-3">
      <p className="text-sm text-muted-foreground">All dates · Bank searches and payment-history requests. A lookup does not confirm payment or register a student.</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input aria-label="Search bank lookups" placeholder="Registration number or reference searched by the bank" value={search} onChange={e => change('lookup-search', e.target.value)} />
        <Select value={result} onValueChange={v => change('lookup-result', v)}>
          <SelectTrigger aria-label="Bank lookup result" className="sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All results</SelectItem><SelectItem value="found">Successful requests</SelectItem><SelectItem value="failed">Unsuccessful requests</SelectItem></SelectContent>
        </Select>
      </div>
      {lookups.isPending ? <p>Loading bank lookups…</p> : lookups.isError ? <p role="alert" className="text-destructive">Bank lookups could not be loaded. Please refresh.</p> : <>
        <p className="text-xs text-muted-foreground">{lookups.data.total.toLocaleString()} lookup requests</p>
        <div className="overflow-x-auto"><table aria-label="Bank lookup requests" className="w-full text-xs text-left">
          <thead><tr className="border-b">{['Date', 'Reference searched', 'Student', 'Class / register', 'Request', 'Result'].map(label => <th key={label} className="p-2 font-medium">{label}</th>)}</tr></thead>
          <tbody>{lookups.data.rows.map(row => <tr key={row.id} className="border-b border-border/60">
            <td className="p-2 whitespace-nowrap">{new Date(row.created_at).toLocaleString('en-GB')}</td>
            <td className="p-2 font-mono">{row.registration_number || 'Whole register'}</td>
            <td className="p-2">{row.profile ? <button className="text-primary underline" onClick={() => change('lookup-profile', row.profile.id)} aria-label={`View lookup student ${row.profile.registration_number}`}>{row.profile.first_name} {row.profile.last_name}</button> : row.registration_number ? 'No matching student registration' : '—'}</td>
            <td className="p-2">{row.profile ? <>{row.profile.form ? `Form ${row.profile.form} ${row.profile.stream || ''}` : 'Class not assigned'}<div className="text-muted-foreground">{row.profile.removed_from_register_at ? 'Removed from current register' : 'On current register'}</div></> : '—'}</td>
            <td className="p-2">{row.endpoint === '/students' ? 'Requested student list' : row.endpoint.endsWith('/payments') ? 'Requested payment history' : 'Student lookup'}</td>
            <td className="p-2"><Badge variant={row.status_code < 300 ? 'secondary' : 'outline'}>{row.status_code < 300 ? 'Successful' : row.error === 'student_not_found' ? 'Student not found' : 'Unsuccessful'}</Badge><div className="text-muted-foreground">{row.error?.replace(/_/g, ' ')} {row.status_code}</div></td>
          </tr>)}</tbody>
        </table></div>
        {!lookups.data.rows.length && <p className="text-sm text-muted-foreground">No bank lookups match these filters.</p>}
        <div className="flex items-center justify-between"><Button variant="outline" size="sm" disabled={page === 0 || lookups.isFetching} onClick={() => change('lookup-page', String(page - 1))}>Previous lookups</Button><span className="text-xs">Page {page + 1}</span><Button variant="outline" size="sm" disabled={(page + 1) * PAGE_SIZE >= lookups.data.total || lookups.isFetching} onClick={() => change('lookup-page', String(page + 1))}>Next lookups</Button></div>
      </>}
    </CardContent>
    <StudentProfileDrawer open={!!profileId} studentId={profileId} onOpenChange={open => { if (!open) change('lookup-profile', ''); }} />
  </Card>;
}