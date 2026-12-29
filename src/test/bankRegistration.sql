-- Rollback-only integration checks for bank registration.
-- Executed successfully as part of restore_current_term_bank_students; run through a privileged migration session.
-- Successful checks roll back all synthetic students and receipts.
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