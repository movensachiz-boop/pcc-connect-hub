CREATE OR REPLACE FUNCTION public.get_student_fee_summary(_term_id uuid)
 RETURNS TABLE(profile_id uuid, total_fees numeric, total_paid numeric, balance numeric, payment_status text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    p.id AS profile_id,
    COALESCE(fee_calc.total_fees, 0) AS total_fees,
    COALESCE(pay_calc.total_paid, 0) AS total_paid,
    COALESCE(pay_calc.total_paid, 0) - COALESCE(fee_calc.total_fees, 0) AS balance,
    CASE
      WHEN COALESCE(fee_calc.total_fees, 0) = 0 THEN 'No Fees'
      WHEN COALESCE(pay_calc.total_paid, 0) >= COALESCE(fee_calc.total_fees, 0) THEN
        CASE WHEN COALESCE(pay_calc.total_paid, 0) > COALESCE(fee_calc.total_fees, 0) THEN 'Overpaid' ELSE 'Paid in Full' END
      ELSE 'Outstanding'
    END AS payment_status
  FROM profiles p
  LEFT JOIN LATERAL (
    SELECT SUM(fr.amount) AS total_fees
    FROM fee_requirements fr
    WHERE fr.is_active = true
      AND p.form = ANY(fr.form_levels)
      AND (
        (p.is_beginner = true AND fr.returning_only = false)
        OR (p.is_beginner = false AND fr.beginner_only = false)
      )
      AND ((p.is_beginner = true) OR (fr.category = 'fees'))
      AND (fr.learning_area IS NULL OR lower(btrim(fr.learning_area)) = lower(btrim(p.stream)))
      AND (
        fr.gender = 'all'
        OR fr.gender = CASE WHEN p.gender = 'male' THEN 'boys' WHEN p.gender = 'female' THEN 'girls' ELSE 'all' END
      )
  ) fee_calc ON true
  LEFT JOIN LATERAL (
    SELECT SUM(pay.amount) AS total_paid
    FROM payments pay
    WHERE pay.student_profile_id = p.id
      AND pay.status IN ('paid', 'completed')
      AND (_term_id IS NULL OR pay.term_id = _term_id)
  ) pay_calc ON true
  WHERE p.form IS NOT NULL AND p.removed_from_register_at IS NULL AND NOT EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NOT NULL)
 UNION ALL SELECT r.student_profile_id,COALESCE((r.fee_summary->>'total_fees')::numeric,0),COALESCE((r.fee_summary->>'total_paid')::numeric,0),COALESCE((r.fee_summary->>'balance')::numeric,0),COALESCE(r.fee_summary->>'payment_status','No Fees') FROM public.term_student_records r WHERE r.term_id=_term_id AND r.student_data->>'form' IS NOT NULL AND EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NOT NULL);
$function$;