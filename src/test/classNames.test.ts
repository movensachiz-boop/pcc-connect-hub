import { afterEach, describe, expect, it } from 'vitest';
import { displayClassLabel, resolveClassName, setClassDisplayNames } from '../lib/classNames';
import { formatClass } from '../lib/normalize';
import { buildBankCollections, type BankFeeRow } from '../lib/bankTransactions';
import { resolveDisplayName } from '../../supabase/functions/_shared/classDisplayNames';

afterEach(() => setClassDisplayNames([]));
describe('shared class-name changes', () => {
  it('changes the displayed name without changing student class identifiers', () => {
    const profile = { form: '3', stream: 'Gold' };
    setClassDisplayNames([{ ...profile, display_name: 'Form 3 Eagles' }]);
    expect(formatClass(profile)).toBe('Form 3 Eagles');
    expect(profile).toEqual({ form: '3', stream: 'Gold' });
  });
  it('resolves the same name for bank responses and document class labels', () => {
    const rows = [{ form: '3', stream: 'Blue', display_name: 'Form 3 Green' }];
    setClassDisplayNames(rows);
    expect(displayClassLabel('Form 3 — Blue')).toBe('Form 3 Green');
    expect(displayClassLabel('3Blue')).toBe('Form 3 Green');
    expect(resolveDisplayName(rows, 'Form 3', 'blue', 'Form 3 Blue')).toBe('Form 3 Green');
  });
  it('uses the latest name when rebuilding historical bank transactions', () => {
    const fee: BankFeeRow = { id: '1', amount: 10, currency: 'USD', receipt_number: 'RCP-1', paynow_reference: 'NBS-1', bank_name: 'National Building Society', description: 'Tuition — NBS', created_at: '2026-12-02', status: 'paid', profiles: { form: '3', stream: 'Blue', first_name: 'Test', last_name: 'Learner', registration_number: 'T0001T' } };
    setClassDisplayNames([{ form: '3', stream: 'Blue', display_name: 'Form 3 Green' }]);
    expect(buildBankCollections([fee], [])[0].className).toBe('Form 3 Green');
    setClassDisplayNames([{ form: '3', stream: 'Blue', display_name: 'Form 3 Yellow' }]);
    expect(buildBankCollections([fee], [])[0].className).toBe('Form 3 Yellow');
    expect(buildBankCollections([fee], [])[0].registration).toBe('T0001T');
  });
  it('keeps unrelated classes and unlinked learners unchanged', () => {
    setClassDisplayNames([{ form: '3', stream: 'Blue', display_name: 'Form 3 Green' }]);
    expect(resolveClassName('4', 'Blue', 'Form 4 Blue')).toBe('Form 4 Blue');
    expect(formatClass(null)).toBe('—');
    expect(displayClassLabel('Form 1 External')).toBe('Form 1 External');
  });
  it('resolves A-level timetable shorthand without changing learning areas', () => {
    setClassDisplayNames([{ form: '5', stream: 'Commercials', display_name: 'Form 5 Business' }]);
    expect(displayClassLabel('5C')).toBe('Form 5 Business');
    expect(formatClass({ form: '5', stream: 'Commercials' })).toBe('Form 5 Business');
  });
});