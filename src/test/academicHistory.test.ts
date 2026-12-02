import { describe, expect, it } from 'vitest';
import { historicalProfile } from '@/lib/academicHistory';

describe('academic-year student history', () => {
  const term32026 = [{ id: 'learner', registration_number: 'A2333E', first_name: 'Nyasha', last_name: 'Taruona', form: '3', stream: 'Blue' }];
  it('keeps the 2026 class when the learner changes class in 2027', () => {
    const current = { ...term32026[0], form: '4', stream: 'Gold' };
    expect(historicalProfile('learner', current, term32026)).toMatchObject({ form: '3', stream: 'Blue', registration_number: 'A2333E' });
  });
  it('keeps the 2026 learner visible when absent from the 2027 register', () => {
    expect(historicalProfile('learner', null, term32026)).toEqual(term32026[0]);
  });
});