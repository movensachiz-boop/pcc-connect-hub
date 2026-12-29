import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';

export default function StudentBankLookup({ registration }: { registration: string }) {
  const lookup = useQuery({
    queryKey: ['student-bank-lookup', registration],
    enabled: !!registration,
    queryFn: async () => {
      const { data, error, count } = await supabase.from('bank_api_logs')
        .select('status_code, created_at', { count: 'exact' })
        .eq('method', 'GET').ilike('registration_number', registration)
        .in('endpoint', [`/students/${registration}`, `/students/${registration}/payments`])
        .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(1);
      if (error) throw error;
      return { latest: data?.[0], count: count ?? 0 };
    },
  });
  return <Card className="mx-6 mb-6 p-5 border-primary/30 bg-primary/5" aria-label="Student bank lookup">
    <h4 className="font-semibold mb-2">Bank lookup</h4>
    {lookup.isPending ? <p className="text-sm text-muted-foreground">Checking bank lookup records…</p>
      : lookup.isError ? <p className="text-sm text-destructive">Bank lookup records could not be loaded.</p>
      : lookup.data?.latest ? <>
        <Badge variant="outline">{lookup.data.latest.status_code === 200 ? 'Bank lookup found student' : 'Bank lookup unsuccessful'}</Badge>
        <p className="text-sm mt-2">{lookup.data.count} lookup requests · Latest: {new Date(lookup.data.latest.created_at).toLocaleString()}</p>
      </> : <p className="text-sm text-muted-foreground">No bank lookup records visible for this registration number.</p>}
    <p className="text-sm text-muted-foreground mt-2">A lookup checks student details; it does not confirm payment. Confirmed payments are shown separately in payment history.</p>
  </Card>;
}