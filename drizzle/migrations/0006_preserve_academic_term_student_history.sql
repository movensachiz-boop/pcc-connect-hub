ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS removed_from_register_at timestamptz;
ALTER TABLE public.academic_terms ADD COLUMN IF NOT EXISTS archived_at timestamptz;
CREATE TABLE public.term_student_records (term_id uuid NOT NULL REFERENCES public.academic_terms(id),student_profile_id uuid NOT NULL,student_data jsonb NOT NULL,fee_summary jsonb NOT NULL,captured_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(term_id,student_profile_id));
GRANT SELECT ON public.term_student_records TO authenticated;
GRANT ALL ON public.term_student_records TO service_role;
ALTER TABLE public.term_student_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff and linked students read term records" ON public.term_student_records FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'owner') OR public.has_role(auth.uid(),'developer') OR public.has_role(auth.uid(),'cashier') OR public.has_role(auth.uid(),'teacher') OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=student_profile_id AND p.user_id=auth.uid()));
CREATE OR REPLACE FUNCTION public.capture_term_students(_term_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 INSERT INTO public.term_student_records(term_id,student_profile_id,student_data,fee_summary) SELECT _term_id,p.id,to_jsonb(p),COALESCE(to_jsonb(f),'{}'::jsonb) FROM public.profiles p LEFT JOIN public.get_student_fee_summary(_term_id) f ON f.profile_id=p.id WHERE p.removed_from_register_at IS NULL AND (p.created_at <= COALESCE((SELECT min(t.created_at) FROM public.academic_terms t WHERE t.created_at > (SELECT created_at FROM public.academic_terms WHERE id=_term_id)),now()) OR EXISTS (SELECT 1 FROM public.payments pay WHERE pay.student_profile_id=p.id AND pay.term_id=_term_id)) ON CONFLICT DO NOTHING;
 UPDATE public.academic_terms SET archived_at=COALESCE(archived_at,now()) WHERE id=_term_id;
END; $$;
REVOKE ALL ON FUNCTION public.capture_term_students(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.capture_term_students(uuid) TO service_role;
DO $$ DECLARE t record; BEGIN FOR t IN SELECT id FROM public.academic_terms WHERE NOT is_current ORDER BY created_at LOOP PERFORM public.capture_term_students(t.id); END LOOP; END $$;
CREATE OR REPLACE FUNCTION public.get_term_student_records(_term_id uuid) RETURNS TABLE(profile_id uuid,student_data jsonb) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 SELECT r.student_profile_id,r.student_data FROM public.term_student_records r WHERE r.term_id=_term_id AND EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NOT NULL)
 UNION ALL SELECT p.id,to_jsonb(p) FROM public.profiles p WHERE p.removed_from_register_at IS NULL AND (_term_id IS NULL OR EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NULL)); $$;
REVOKE ALL ON FUNCTION public.get_term_student_records(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_term_student_records(uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.remove_students_from_register(_student_ids uuid[],_term_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE affected integer; BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Not authorised'; END IF;
 PERFORM pg_advisory_xact_lock(20261202);
 IF NOT EXISTS(SELECT 1 FROM public.academic_terms WHERE id=_term_id AND is_current AND archived_at IS NULL) THEN RAISE EXCEPTION 'Past terms are read-only. Select the current term to remove students.'; END IF;
 UPDATE public.profiles SET removed_from_register_at=now() WHERE id=ANY(_student_ids) AND removed_from_register_at IS NULL;
 GET DIAGNOSTICS affected=ROW_COUNT; RETURN affected; END; $$;
REVOKE ALL ON FUNCTION public.remove_students_from_register(uuid[],uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.remove_students_from_register(uuid[],uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.prevent_student_history_deletion() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN RAISE EXCEPTION 'Student history is protected. Remove the student from the current register instead.'; END; $$;
CREATE TRIGGER protect_student_history BEFORE DELETE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.prevent_student_history_deletion();
CREATE OR REPLACE FUNCTION public.start_new_term(_name text,_year integer,_term_number integer,_start_date date DEFAULT CURRENT_DATE) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE new_id uuid; previous record; BEGIN
 IF NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'owner') OR public.has_role(auth.uid(),'developer')) THEN RAISE EXCEPTION 'Not authorised to start a new term'; END IF;
 PERFORM pg_advisory_xact_lock(20261202);
 IF _term_number NOT BETWEEN 1 AND 3 THEN RAISE EXCEPTION 'Term must be 1, 2 or 3'; END IF;
 IF EXISTS(SELECT 1 FROM public.academic_terms WHERE year=_year AND term_number=_term_number) THEN RAISE EXCEPTION 'This term already exists'; END IF;
 IF EXISTS(SELECT 1 FROM public.academic_terms WHERE is_current AND (year>_year OR (year=_year AND term_number>=_term_number))) THEN RAISE EXCEPTION 'New terms must follow the current term'; END IF;
 FOR previous IN SELECT id FROM public.academic_terms WHERE is_current FOR UPDATE LOOP PERFORM public.capture_term_students(previous.id); END LOOP;
 UPDATE public.academic_terms SET is_current=false,end_date=COALESCE(end_date,_start_date) WHERE is_current;
 INSERT INTO public.academic_terms(name,year,term_number,start_date,is_current) VALUES(_name,_year,_term_number,_start_date,true) RETURNING id INTO new_id; RETURN new_id; END; $$;
DO $$ DECLARE definition text; BEGIN SELECT pg_get_functiondef('public.get_student_fee_summary(uuid)'::regprocedure) INTO definition;
 definition:=replace(definition,'WHERE p.form IS NOT NULL;', $replacement$WHERE p.form IS NOT NULL AND p.removed_from_register_at IS NULL AND NOT EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NOT NULL)
 UNION ALL SELECT r.student_profile_id,COALESCE((r.fee_summary->>'total_fees')::numeric,0),COALESCE((r.fee_summary->>'total_paid')::numeric,0),COALESCE((r.fee_summary->>'balance')::numeric,0),COALESCE(r.fee_summary->>'payment_status','No Fees') FROM public.term_student_records r WHERE r.term_id=_term_id AND r.student_data->>'form' IS NOT NULL AND EXISTS(SELECT 1 FROM public.academic_terms t WHERE t.id=_term_id AND t.archived_at IS NOT NULL);$replacement$); EXECUTE definition; END $$;
CREATE OR REPLACE FUNCTION public.get_student_fee_summary() RETURNS TABLE(profile_id uuid,total_fees numeric,total_paid numeric,balance numeric,payment_status text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT * FROM public.get_student_fee_summary(public.get_current_term_id()); $$;