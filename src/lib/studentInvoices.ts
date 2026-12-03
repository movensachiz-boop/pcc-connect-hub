import { ENROLMENT_PRESETS } from '@/data/enrolmentDocs';
import type { EnrolmentDocData } from '@/lib/generateEnrolmentDoc';

export interface InvoiceStudent {
  id: string; registration_number: string; first_name: string; last_name: string;
  form: string | null; stream: string | null; gender?: string;
}
export interface StudentInvoice {
  number: string; student: InvoiceStudent; form: number; year: number; term: number;
  options: { name: string; amount: number }[];
}

export function eligibleInvoiceStudents<T extends InvoiceStudent>(students: T[]): T[] {
  return students.filter(student => {
    const form = Number(String(student.form || '').replace(/^form\s*/i, ''));
    return form >= 1 && form <= 3;
  });
}

export function savedEnrolmentFees(): Record<string, EnrolmentDocData> {
  try { return JSON.parse(localStorage.getItem('pcc_enrolment_docs_v1') || '{}'); }
  catch { return {}; }
}

export function studentInvoice(student: InvoiceStudent, year: number, term: number, saved: Record<string, EnrolmentDocData> = {}): StudentInvoice {
  const previousForm = Number(String(student.form || '').replace(/^form\s*/i, ''));
  if (!Number.isInteger(previousForm) || previousForm < 1 || previousForm > 6) throw new Error(`Missing form for ${student.registration_number}`);
  if (!student.registration_number) throw new Error('A registration number is required for every invoice');
  const form = previousForm <= 3 ? previousForm + 1 : previousForm;
  const gender = student.gender === 'female' ? 'girls' : 'boys';
  const group = form <= 4 ? 'f1-4' : /science/i.test(student.stream || '') ? 'l6u6-sci' : 'l6u6-comm';
  const preset = ENROLMENT_PRESETS.find(p => p.id === `${group}-${gender}`);
  const fees = saved[preset?.id || '']?.fees || preset?.data.fees || [];
  const feeRow = fees.find(f => /^fees$/i.test(f.label.trim()));
  const amount = Number(feeRow?.amount.replace(/[^\d.]/g, ''));
  if (!Number.isFinite(amount) || amount <= 0) throw new Error(`Missing enrolment fee for ${student.registration_number}`);
  return {
    number: `INV-${year}-T${term}-${student.registration_number.toUpperCase()}`,
    student, form, year, term,
    options: previousForm === 3 ? [{ name: 'Sciences', amount: 285 }, { name: 'Other', amount: 270 }] : [{ name: 'School fees', amount }],
  };
}