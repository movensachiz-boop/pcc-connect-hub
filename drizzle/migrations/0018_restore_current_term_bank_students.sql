CREATE FUNCTION public.bank_registration_eligible(_status text, _amount numeric, _bank_origin boolean, _payment_term uuid, _current_term uuid) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$ SELECT coalesce(lower(_status) IN ('paid','completed') AND _amount > 0 AND _bank_origin AND _payment_term = _current_term, false) $$;
REVOKE ALL ON FUNCTION public.bank_registration_eligible(text,numeric,boolean,uuid,uuid) FROM PUBLIC, anon, authenticated;
CREATE FUNCTION public.restore_student_after_bank_payment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE active_term public.academic_terms%ROWTYPE; payment_term uuid; bank_origin boolean; paid_amount numeric;
BEGIN
 IF NOT (coalesce(auth.role(),'') = 'service_role' OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'owner') OR public.has_role(auth.uid(),'developer') OR public.has_role(auth.uid(),'cashier')) THEN RETURN NEW; END IF;
 SELECT * INTO active_term FROM public.academic_terms WHERE is_current ORDER BY start_date DESC,id LIMIT 1;
 IF active_term.id IS NULL THEN RETURN NEW; END IF;
 IF TG_TABLE_NAME = 'payments' THEN
   payment_term := NEW.term_id; paid_amount := NEW.amount;
   bank_origin := NEW.bank_name = 'National Building Society' AND coalesce(NEW.paynow_reference,'') <> '' AND coalesce(NEW.description,'') ~ ' — NBS( \(.*\))?$';
 ELSE
   paid_amount := NEW.total_amount;
   bank_origin := coalesce(NEW.notes,'') ~* '^NBS (UNIFORMS|TRIP) — bank reference \S+';
   IF NEW.created_at >= active_term.start_date::timestamptz AND (active_term.end_date IS NULL OR NEW.created_at < (active_term.end_date+1)::timestamptz) AND NOT EXISTS (SELECT 1 FROM public.academic_terms t WHERE t.start_date > active_term.start_date AND NEW.created_at >= t.start_date::timestamptz) THEN payment_term := active_term.id; END IF;
 END IF;
 IF public.bank_registration_eligible(NEW.status,paid_amount,bank_origin,payment_term,active_term.id) THEN
   UPDATE public.profiles SET removed_from_register_at = NULL WHERE id = NEW.student_profile_id AND removed_from_register_at IS NOT NULL;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.restore_student_after_bank_payment() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER restore_bank_fee_student AFTER INSERT OR UPDATE OF status, amount, bank_name, paynow_reference, description, term_id, student_profile_id ON public.payments FOR EACH ROW EXECUTE FUNCTION public.restore_student_after_bank_payment();
CREATE TRIGGER restore_bank_shop_student AFTER INSERT OR UPDATE OF status, total_amount, notes, created_at, student_profile_id ON public.inventory_sales FOR EACH ROW EXECUTE FUNCTION public.restore_student_after_bank_payment();
DO $$
DECLARE term uuid; old_term uuid; sid uuid; pid uuid; stamp timestamptz; snapshot_before text; snapshot_after text;
BEGIN
 SELECT id,start_date::timestamptz INTO term,stamp FROM public.academic_terms WHERE is_current LIMIT 1;
 SELECT id INTO old_term FROM public.academic_terms WHERE NOT is_current ORDER BY start_date DESC LIMIT 1;
 IF term IS NULL THEN RAISE EXCEPTION 'Current term required for bank registration checks'; END IF;
 IF NOT public.bank_registration_eligible('paid',119,true,term,term) THEN RAISE EXCEPTION 'Confirmed current payment must qualify'; END IF;
 IF NOT public.bank_registration_eligible('completed',252,true,term,term) THEN RAISE EXCEPTION 'Completed current payment must qualify'; END IF;
 IF public.bank_registration_eligible('pending',119,true,term,term) THEN RAISE EXCEPTION 'Pending must not qualify'; END IF;
 IF public.bank_registration_eligible('paid',0,true,term,term) THEN RAISE EXCEPTION 'Zero must not qualify'; END IF;
 IF public.bank_registration_eligible('paid',119,false,term,term) THEN RAISE EXCEPTION 'Manual payment must not qualify'; END IF;
 IF public.bank_registration_eligible('paid',119,true,old_term,term) THEN RAISE EXCEPTION 'Old term must not qualify'; END IF;
 SELECT md5(string_agg(student_data::text || fee_summary::text,'' ORDER BY term_id,student_profile_id)) INTO snapshot_before FROM public.term_student_records;
 BEGIN
   PERFORM set_config('request.jwt.claim.role','service_role',true);
   INSERT INTO public.profiles(registration_number,first_name,last_name,form,stream,removed_from_register_at) VALUES ('BANK-CHECK-'||gen_random_uuid()::text,'Rollback','Bank check','4','Yellow',now()) RETURNING id INTO sid;
   INSERT INTO public.payments(student_profile_id,amount,currency,method,status,bank_name,paynow_reference,description,term_id) VALUES(sid,119,'USD','Bank Transfer','pending','National Building Society',gen_random_uuid()::text,'Tuition / School Fees — NBS',term) RETURNING id INTO pid;
   IF (SELECT removed_from_register_at IS NULL FROM public.profiles WHERE id=sid) THEN RAISE EXCEPTION 'Pending payment restored student'; END IF;
   UPDATE public.payments SET status='paid' WHERE id=pid;
   IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=sid AND removed_from_register_at IS NULL AND form='4' AND stream='Yellow') THEN RAISE EXCEPTION 'Confirmed payment did not preserve assigned class'; END IF;
   UPDATE public.profiles SET removed_from_register_at=now(),form=NULL,stream=NULL WHERE id=sid;
   INSERT INTO public.inventory_sales(student_profile_id,total_amount,currency,method,status,items,notes,created_at) VALUES(sid,252,'USD','Bank Transfer','paid','[]','NBS UNIFORMS — bank reference rollback-check',stamp-interval '1 day');
   IF (SELECT removed_from_register_at IS NULL FROM public.profiles WHERE id=sid) THEN RAISE EXCEPTION 'Old shop payment restored student'; END IF;
   INSERT INTO public.inventory_sales(student_profile_id,total_amount,currency,method,status,items,notes,created_at) VALUES(sid,252,'USD','Bank Transfer','paid','[]','NBS UNIFORMS — bank reference rollback-current-check',stamp+interval '1 hour');
   IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=sid AND removed_from_register_at IS NULL AND form IS NULL AND stream IS NULL) THEN RAISE EXCEPTION 'Current shop payment must allow unassigned class'; END IF;
   SELECT md5(string_agg(student_data::text || fee_summary::text,'' ORDER BY term_id,student_profile_id)) INTO snapshot_after FROM public.term_student_records;
   IF snapshot_before IS DISTINCT FROM snapshot_after THEN RAISE EXCEPTION 'Bank registration changed term snapshots'; END IF;
   RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='Rollback successful bank registration checks';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
END $$;