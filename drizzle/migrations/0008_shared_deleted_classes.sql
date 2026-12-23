CREATE TABLE public.deleted_classes (
  form text NOT NULL,
  stream text NOT NULL,
  deleted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (form, stream),
  CONSTRAINT deleted_classes_stream_normalised CHECK (stream = lower(btrim(stream)) AND length(stream) BETWEEN 1 AND 80),
  CONSTRAINT deleted_classes_form_valid CHECK (form IN ('1','2','3','4','5','6'))
);
GRANT SELECT, INSERT, DELETE ON public.deleted_classes TO authenticated;
GRANT ALL ON public.deleted_classes TO service_role;
ALTER TABLE public.deleted_classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read deleted classes" ON public.deleted_classes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Class managers delete classes" ON public.deleted_classes FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'developer')) OR (select public.has_role((select auth.uid()), 'timetable_manager')));
CREATE POLICY "Class managers restore classes" ON public.deleted_classes FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'developer')) OR (select public.has_role((select auth.uid()), 'timetable_manager')));