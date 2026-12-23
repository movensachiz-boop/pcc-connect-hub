import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toShopPayments, shopPaidTotal, type ShopPayment } from "@/lib/studentShopPayments";

/** Loads a student's uniform, trip and shop payments; optionally only those made inside a term. */
export function useShopPayments(studentId: string | null | undefined, termId?: string | null) {
  const [rows, setRows] = useState<ShopPayment[]>([]);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!studentId) { setRows([]); return; }
    let active = true;
    void (async () => {
      let query = supabase
        .from("inventory_sales")
        .select("id, total_amount, method, status, receipt_number, notes, items, created_at")
        .eq("student_profile_id", studentId)
        .order("created_at", { ascending: false });
      if (termId) {
        const { data: term } = await supabase.from("academic_terms").select("start_date, end_date").eq("id", termId).maybeSingle();
        if (term?.start_date) query = query.gte("created_at", term.start_date);
        if (term?.end_date) query = query.lte("created_at", `${term.end_date}T23:59:59`);
      }
      const { data, error } = await query;
      if (!active) return;
      setError(!!error);
      setRows(toShopPayments(data ?? []));
    })();
    return () => { active = false; };
  }, [studentId, termId]);
  return { rows, error, total: shopPaidTotal(rows) };
}

export function PaidForBadge({ type }: { type: "School fees" | ShopPayment["type"] }) {
  const fees = type === "School fees";
  return (
    <span className={`inline-block whitespace-nowrap text-xs font-medium px-2 py-0.5 rounded-full ${fees ? "bg-primary/10 text-primary" : "bg-accent/30 text-accent-foreground"}`}>
      {type}
    </span>
  );
}

export default function ShopPaymentsTable({ rows, error }: { rows: ShopPayment[]; error?: boolean }) {
  if (error) return <p className="text-sm text-destructive text-center py-4">Could not load uniform and trip payments.</p>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground text-center py-4">No uniform or trip payments yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs text-muted-foreground border-b">
          <tr>
            <th className="text-left py-2 px-3">Date</th>
            <th className="text-left py-2 px-3">Receipt</th>
            <th className="text-left py-2 px-3">Paid for</th>
            <th className="text-left py-2 px-3">Paid through</th>
            <th className="text-left py-2 px-3">Bank reference</th>
            <th className="text-right py-2 px-3">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} className="border-b last:border-0">
              <td className="py-2 px-3">{new Date(r.created_at).toLocaleDateString()}</td>
              <td className="py-2 px-3 font-mono text-xs">{r.receipt || "—"}</td>
              <td className="py-2 px-3"><PaidForBadge type={r.type} /></td>
              <td className="py-2 px-3">{r.method}</td>
              <td className="py-2 px-3 font-mono text-xs text-muted-foreground">{r.reference || "—"}</td>
              <td className="py-2 px-3 text-right font-semibold">${r.amount.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
