import { describe, expect, it } from 'vitest';
import { classImportStatus, resolveImportTarget, summariseTermClasses } from '@/lib/classImport';

describe('importing a class from a past term', () => {
  const student = (form: any, stream: any, gender = 'male') => ({ id: `${form}${stream}${Math.random()}`, first_name: 'A', last_name: 'B', registration_number: 'K0023T', form, stream, gender });

  it('counts each past class with its boys and girls', () => {
    const classes = summariseTermClasses([student('1', 'G1'), student('1', 'G1', 'female'), student('2', 'Blue', 'female')]);
    expect(classes).toEqual([
      { form: '1', stream: 'G1', formNumber: 1, total: 2, boys: 1, girls: 1 },
      { form: '2', stream: 'Blue', formNumber: 2, total: 1, boys: 0, girls: 1 },
    ]);
  });

  it('leaves out records without a usable form or class', () => {
    expect(summariseTermClasses([student('Form 3', null), student(null, null), student('3', ' ')])).toEqual([]);
  });

  it('states when an old class is not, partly or already imported', () => {
    expect(classImportStatus(47, 0)).toBe('not-imported');
    expect(classImportStatus(47, 20)).toBe('partly-imported');
    expect(classImportStatus(47, 47)).toBe('already-imported');
  });

  const names = [{ form: '3', stream: 'Gold', display_name: 'Form 3 Lithium' }];

  it('saves a new name as typed', () => {
    expect(resolveImportTarget(2, ' Lithium ', [], names)).toBe('Lithium');
    expect(resolveImportTarget(2, 'Form 2 Lithium', [], names)).toBe('Lithium');
  });

  it('joins an existing class instead of adding a second spelling', () => {
    expect(resolveImportTarget(1, 'lethium', ['LETHIUM', 'Platinum'], names)).toBe('LETHIUM');
  });

  it('joins the class behind a display name the school chose', () => {
    expect(resolveImportTarget(3, 'Lithium', [], names)).toBe('Gold');
    expect(resolveImportTarget(3, 'Form 3 Lithium', [], names)).toBe('Gold');
  });

  it('keeps Form 5-6 on the learning areas', () => {
    expect(resolveImportTarget(5, 's', [], names)).toBe('Sciences');
    expect(resolveImportTarget(6, 'arts', [], names)).toBe('Arts');
  });
});
