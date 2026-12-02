import { supabase } from '@/integrations/supabase/client';

export interface AcademicStudentRecord {
  id: string;
  first_name: string;
  last_name: string;
  registration_number: string;
  form: string | null;
  stream: string | null;
  [key: string]: any;
}

export async function loadTermStudents(termId: string | null): Promise<AcademicStudentRecord[]> {
  const students: AcademicStudentRecord[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.rpc('get_term_student_records', { _term_id: termId as any }).range(offset, offset + 999);
    if (error) throw error;
    for (const row of data || []) students.push(row.student_data as unknown as AcademicStudentRecord);
    if ((data?.length || 0) < 1000) return students;
  }
}

export function historicalProfile<T>(profileId: string, live: T, records: AcademicStudentRecord[]): T | AcademicStudentRecord {
  return records.find(record => record.id === profileId) || live;
}