import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { setClassDisplayNames, type ClassDisplayName } from '@/lib/classNames';

const client: SupabaseClient = supabase;
const Context = createContext({ revision: 0, refresh: async () => {} });
export const useClassNames = () => useContext(Context);

export function ClassNamesProvider({ children }: { children: ReactNode }) {
  const [revision, setRevision] = useState(0);
  const refresh = async () => {
    const { data, error } = await client.from('class_display_names').select('form, stream, display_name');
    if (error) return;
    setClassDisplayNames((data ?? []) as ClassDisplayName[]);
    setRevision(value => value + 1);
  };
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 30000);
    const onFocus = () => { void refresh(); };
    window.addEventListener('focus', onFocus);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', onFocus); };
  }, []);
  return <Context.Provider value={{ revision, refresh }}>{children}</Context.Provider>;
}