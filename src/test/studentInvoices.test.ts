import { describe, expect, it } from 'vitest';
import { studentInvoice, eligibleInvoiceStudents } from '@/lib/studentInvoices';
const student = { id: 'student', registration_number: 'A2333E', first_name: 'Nyasha', last_name: 'Taruona', form: '1', stream: 'Blue' };
describe('2026 register to 2027 invoices', () => {
  it('excludes 2026 Forms 4–6 from the bulk invoice batch', () => {
    const students = [1,2,3,4,5,6].map(form => ({ ...student, form: String(form) }));
    expect(eligibleInvoiceStudents(students).map(s => s.form)).toEqual(['1','2','3']);
  });
  it.each([[1,2],[2,3],[3,4]])('promotes 2026 Form %i to Form %i', (from, to) => {
    expect(studentInvoice({ ...student, form: String(from) }, 2027, 1).form).toBe(to);
  });
  it('keeps registration numbers and stable unique invoice numbers', () => {
    const invoice = studentInvoice(student, 2027, 1);
    expect(invoice.student.registration_number).toBe('A2333E');
    expect(invoice.number).toBe('INV-2027-T1-A2333E');
    expect(studentInvoice({ ...student, registration_number: 'B1234C' }, 2027, 1).number).not.toBe(invoice.number);
  });
  it('uses only enrolment school fees, without admission fees, levies, books or uniforms', () => {
    expect(studentInvoice(student, 2027, 1).options).toEqual([{ name: 'School fees', amount: 270 }]);
  });
  it('offers Sciences 285 or Other 270 for learners previously in Form 3', () => {
    expect(studentInvoice({ ...student, form: '3' }, 2027, 1).options.map(o => o.amount)).toEqual([285,270]);
  });
});