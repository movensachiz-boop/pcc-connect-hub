CREATE TABLE public.class_display_names (
 form text NOT NULL,
 stream text NOT NULL,
 display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 80),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (form, stream),
 UNIQUE (display_name)
);
GRANT SELECT ON public.class_display_names TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.class_display_names TO authenticated;
GRANT ALL ON public.class_display_names TO service_role;
ALTER TABLE public.class_display_names ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Class names are public labels" ON public.class_display_names FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Administrators create class names" ON public.class_display_names FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'developer'));
CREATE POLICY "Administrators edit class names" ON public.class_display_names FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'developer')) WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'developer'));
CREATE POLICY "Administrators reset class names" ON public.class_display_names FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'developer'));
CREATE TRIGGER class_names_updated_at BEFORE UPDATE ON public.class_display_names FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();