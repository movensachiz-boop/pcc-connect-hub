CREATE OR REPLACE FUNCTION public.get_student_fee_summary(_term_id uuid)
RETURNS TABLE(profile_id uuid,total_fees numeric,total_paid numeric,balance numeric,payment_status text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
SELECT x.id,x.fees,x.paid,x.paid-x.fees,
CASE WHEN x.fees=0 THEN 'No Fees' WHEN x.paid>x.fees THEN 'Overpaid' WHEN x.paid=x.fees THEN 'Paid in Full' ELSE 'Outstanding' END
FROM (
 SELECT p.id,
 CASE WHEN p.form='1' THEN 345::numeric ELSE COALESCE(f.total_fees,0) END fees,
 CASE WHEN p.form='1' THEN LEAST(COALESCE(pay.total_paid,0),345::numeric) ELSE COALESCE(pay.total_paid,0) END paid
 FROM public.profiles p
 LEFT JOIN LATERAL (
 SELECT SUM(fr.amount) total_fees FROM public.fee_requirements fr
 WHERE fr.is_active AND p.form=ANY(fr.form_levels)
 AND ((p.is_beginner AND NOT fr.returning_only) OR (NOT p.is_beginner AND NOT fr.beginner_only))
 AND (p.is_beginner OR fr.category='fees')
 AND (fr.learning_area IS NULL OR lower(btrim(fr.learning_area))=lower(btrim(p.stream)))
 AND (fr.gender='all' OR fr.gender=CASE WHEN p.gender='male' THEN 'boys' WHEN p.gender='female' THEN 'girls' ELSE 'all' END)
 ) f ON true
 LEFT JOIN LATERAL (
 SELECT SUM(CASE WHEN p.form='1' AND pay.currency<>'USD' THEN 0 ELSE pay.amount END) total_paid
 FROM public.payments pay WHERE pay.student_profile_id=p.id AND pay.status IN ('paid','completed') AND (_term_id IS NULL OR pay.term_id=_term_id)
 ) pay ON true
 WHERE p.form IS NOT NULL AND p.removed_from_register_at IS NULL
 AND NOT EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NOT NULL)
) x
UNION ALL
SELECT r.student_profile_id,COALESCE((r.fee_summary->>'total_fees')::numeric,0),COALESCE((r.fee_summary->>'total_paid')::numeric,0),COALESCE((r.fee_summary->>'balance')::numeric,0),COALESCE(r.fee_summary->>'payment_status','No Fees') FROM public.term_student_records r WHERE r.term_id=_term_id AND r.student_data->>'form' IS NOT NULL AND EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NOT NULL);
$function$;