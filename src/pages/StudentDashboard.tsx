import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, CreditCard, AlertTriangle, Bell, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { loadStudentPaymentHistory, type HistoryPayment } from '@/lib/studentPaymentHistory';
import { termFeeTotal } from "@/lib/feeRules";
import { PaidForBadge, useShopPayments } from "@/components/ShopPaymentsTable";

const announcements = [
  { title: "Term 2 Exam Timetable Released", date: "Mar 28, 2025", priority: "high" },
  { title: "School Fees Deadline: April 15", date: "Mar 25, 2025", priority: "high" },
  { title: "Sports Day – April 5th", date: "Mar 20, 2025", priority: "low" },
];

interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  registration_number: string;
  form: string | null;
  stream: string | null;
  gender: string;
  balance: number;
  is_beginner: boolean;
}

interface Payment {
  id: string;
  receipt_number: string | null;
  created_at: string;
  amount: number;
  method: string;
  status: string;
}

const StudentDashboard = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [termFees, setTermFees] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [nextTermCredit, setNextTermCredit] = useState(0);
  const [allocatedHistory, setAllocatedHistory] = useState<HistoryPayment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load profile
      const { data: prof } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, registration_number, form, stream, gender, balance, is_beginner")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!prof) return;
      setProfile(prof as Profile);

      // Load fee requirements for this student's form
      if (prof.form) {
        // Load all active fee requirements (beginner students need all categories)
        const { data: feeItems } = await supabase
          .from("fee_requirements")
          .select("*")
          .eq("is_active", true);

        if (feeItems) {
          const total = termFeeTotal(feeItems as any[], prof);
          setTermFees(total);
        }
      }

      // Current term (payments are counted per term so terms stay separate)
      const { data: curTerm } = await supabase
        .from("academic_terms")
        .select("id")
        .eq("is_current", true)
        .maybeSingle();

      // Load payments
      const { data: paymentData } = await supabase
        .from("payments")
        .select("id, receipt_number, created_at, amount, method, status, term_id")
        .eq("student_profile_id", prof.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (paymentData) {
        setPayments(paymentData);
        const paid = paymentData
          .filter((p: any) => p.status === "paid" || p.status === "completed")
          .filter((p: any) => (curTerm?.id ? p.term_id === curTerm.id : true))
          .reduce((sum: number, p: any) => sum + Number(p.amount), 0);
        setTotalPaid(prof.form === '1' ? Math.min(paid,345) : paid);
      }
      if (curTerm?.id) {
        const {data: summary, error} = await supabase.rpc('get_student_fee_summary', {_term_id: curTerm?.id}).eq('profile_id',prof.id).single();
        if (error) throw error;
        setTermFees(Number(summary.total_fees));
        setTotalPaid(Number(summary.total_paid));
        const {data: credit, error: creditError} = await supabase.rpc('get_student_fee_credit', {_term_id: curTerm.id}).eq('profile_id',prof.id).maybeSingle();
        if (creditError) throw creditError;
        setNextTermCredit(Number(credit?.next_term_credit || 0));
        if (prof.form === '1') setAllocatedHistory(await loadStudentPaymentHistory(prof.id,prof.form));
      }
    };
    load();
  }, []);

  const shop = useShopPayments(profile?.id);
  // Fee payments and uniform/trip payments in one list, each marked with what it paid for.
  const history = profile?.form === '1' ? allocatedHistory.slice(0,10).map(r => ({...r, receipt_number:r.receipt, paidFor:r.type as 'School fees' | 'Uniforms' | 'Trip' | 'School shop'})) : [
    ...payments.map(p => ({ ...p, paidFor: "School fees" as const })),
    ...shop.rows.map(r => ({ id: r.id, receipt_number: r.receipt, created_at: r.created_at, amount: r.amount, method: r.method, status: r.status, paidFor: r.type })),
  ].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 10);
  const outstanding = Math.max(0, termFees - totalPaid);

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Welcome, {profile ? `${profile.first_name} ${profile.last_name}` : "..."}
          </h2>
          <p className="text-muted-foreground">
            Reg: {profile?.registration_number || "..."} · Form {profile?.form || "—"} · {profile?.stream || "—"} Stream
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Term Fees" value={`$${termFees}`} icon={DollarSign} variant="primary" />
          <StatCard title="Paid" value={`$${totalPaid}`} icon={CreditCard} variant="success" />
          <StatCard title="Outstanding" value={`$${outstanding}`} icon={AlertTriangle} variant="warning" />
          <StatCard title="Notices" value="3" icon={Bell} variant="accent" />
        </div>

        <p className="rounded-lg border bg-primary/5 p-3">Next-term fees credit: <strong>${nextTermCredit.toFixed(2)}</strong> · Paid and outstanding include credit applied to this term.</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Payment History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary">
                    <TableHead>Receipt</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Paid for</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No payments recorded yet</TableCell>
                    </TableRow>
                  ) : history.map((p) => (
                    <TableRow key={`${p.id}-${p.paidFor}`}>
                      <TableCell className="font-medium">{p.receipt_number || "—"}</TableCell>
                      <TableCell>{new Date(p.created_at).toLocaleDateString()}</TableCell>
                      <TableCell><PaidForBadge type={p.paidFor} /></TableCell>
                      <TableCell>${p.amount}</TableCell>
                      <TableCell className="capitalize">{p.method}</TableCell>
                      <TableCell>
                        <Badge variant={p.status === "paid" || p.status === "completed" ? "default" : "secondary"} className={p.status === "paid" || p.status === "completed" ? "bg-success text-success-foreground" : "bg-warning text-warning-foreground"}>
                          {p.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {p.paidFor === "School fees" && (p.status === "paid" || p.status === "completed") && (
                          <Button variant="ghost" size="icon"><Download size={16} /></Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Announcements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {announcements.map((a, i) => (
                <div key={i} className="border-b last:border-0 pb-3 last:pb-0">
                  <div className="flex items-start gap-2">
                    <Bell size={14} className={a.priority === "high" ? "text-destructive mt-0.5" : "text-muted-foreground mt-0.5"} />
                    <div>
                      <p className="text-sm font-medium text-foreground">{a.title}</p>
                      <p className="text-xs text-muted-foreground">{a.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
