CREATE OR REPLACE FUNCTION public.import_class_from_term(_term_id uuid, _form text, _stream text, _new_form text, _new_stream text)
RETURNS TABLE(imported integer, skipped integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE v_new_stream text := btrim(COALESCE(_new_stream, '')); v_imported integer; v_total integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Not authorised'; END IF;
  PERFORM pg_advisory_xact_lock(20261202);
  IF NOT EXISTS (SELECT 1 FROM public.academic_terms WHERE id = _term_id AND archived_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Classes can only be imported from a past term';
  END IF;
  IF _new_form IS NULL OR _new_form !~ '^[1-6]$' THEN RAISE EXCEPTION 'Form must be 1 to 6'; END IF;
  IF length(v_new_stream) < 1 OR length(v_new_stream) > 40 THEN RAISE EXCEPTION 'Enter a class name between 1 and 40 characters'; END IF;

  SELECT count(*) INTO v_total FROM public.term_student_records r
  WHERE r.term_id = _term_id
    AND r.student_data->>'form' IS NOT DISTINCT FROM _form
    AND r.student_data->>'stream' IS NOT DISTINCT FROM _stream;
  IF v_total = 0 THEN RAISE EXCEPTION 'That class has no students in the selected term'; END IF;

  -- Only the live register changes; the past term's saved records stay as they are.
  UPDATE public.profiles p
  SET form = _new_form, stream = v_new_stream, removed_from_register_at = NULL
  WHERE p.removed_from_register_at IS NOT NULL
    AND p.id IN (
      SELECT r.student_profile_id FROM public.term_student_records r
      WHERE r.term_id = _term_id
        AND r.student_data->>'form' IS NOT DISTINCT FROM _form
        AND r.student_data->>'stream' IS NOT DISTINCT FROM _stream
    );
  GET DIAGNOSTICS v_imported = ROW_COUNT;

  -- Importing into a class on purpose lifts its earlier deletion.
  DELETE FROM public.deleted_classes d
  WHERE d.form = _new_form AND (
    d.stream = lower(v_new_stream)
    OR (_new_form IN ('5','6') AND left(d.stream, 1) = left(lower(v_new_stream), 1))
  );

  RETURN QUERY SELECT v_imported, v_total - v_imported;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.import_class_from_term(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.import_class_from_term(uuid, text, text, text, text) TO authenticated, service_role;