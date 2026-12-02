ALTER POLICY "Authenticated users can view fee requirements" ON public.fee_requirements TO authenticated USING (
 (select public.has_role((select auth.uid()), 'admin')) OR
 (select public.has_role((select auth.uid()), 'developer')) OR
 (select public.has_role((select auth.uid()), 'owner')) OR
 (select public.has_role((select auth.uid()), 'cashier')) OR
 (select public.has_role((select auth.uid()), 'teacher')) OR
 (select public.has_role((select auth.uid()), 'timetable_manager')) OR
 (is_active AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = (select auth.uid())))
);
ALTER POLICY "Staff can view terms" ON public.academic_terms TO authenticated USING (
 (select public.has_role((select auth.uid()), 'admin')) OR
 (select public.has_role((select auth.uid()), 'developer')) OR
 (select public.has_role((select auth.uid()), 'owner')) OR
 (select public.has_role((select auth.uid()), 'cashier')) OR
 (select public.has_role((select auth.uid()), 'teacher')) OR
 (select public.has_role((select auth.uid()), 'timetable_manager')) OR
 EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = (select auth.uid()))
);