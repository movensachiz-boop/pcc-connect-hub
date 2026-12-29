import { describe, expect, it } from 'vitest';
import { allocateFeeCredit } from '@/lib/feeCredit';
import { vi } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

describe('next-term school fee credits', () => {
  for (const form of ['2', '3', '4', '6']) it(`carries excess for Form ${form}, not uniforms`, () => {
    expect(allocateFeeCredit(form, 270, 400)).toEqual({ feesPaid: 270, creditApplied: 0, nextTermCredit: 130 });
  });
  it('applies credit in the next term once and retains any remainder', () => {
    const first = allocateFeeCredit('2', 270, 700);
    const second = allocateFeeCredit('3', 285, 0, first.nextTermCredit);
    const third = allocateFeeCredit('3', 285, 100, second.nextTermCredit);
    expect(first.nextTermCredit).toBe(430);
    expect(second).toEqual({ feesPaid: 285, creditApplied: 285, nextTermCredit: 145 });
    expect(third).toEqual({ feesPaid: 245, creditApplied: 145, nextTermCredit: 0 });
  });
  it('does not generate fee credit for Forms 1 and 5', () => {
    expect(allocateFeeCredit('1', 345, 400).nextTermCredit).toBe(0);
    expect(allocateFeeCredit('5', 275, 400).nextTermCredit).toBe(0);
    expect(allocateFeeCredit('5', 275, 0, 100)).toEqual({feesPaid:0,creditApplied:0,nextTermCredit:100});
  });
  it('does not treat a missing fee assessment as an advance payment', () => {
    expect(allocateFeeCredit('2', 0, 400).nextTermCredit).toBe(0);
  });
});