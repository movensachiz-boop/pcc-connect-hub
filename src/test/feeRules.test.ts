import { describe, expect, it } from 'vitest';
import { termFeeTotal, type FeeRule } from '../lib/feeRules';
import { shopPaidTotal, toShopPayments } from '../lib/studentShopPayments';

const fee = (amount: number, form_levels: string[], learning_area: string | null = null): FeeRule =>
  ({ category: 'fees', form_levels, learning_area, gender: 'all', amount });
// The school's fee list.
const rules: FeeRule[] = [
  fee(345, ['1']), fee(270, ['2', '3', '4']), fee(15, ['3', '4'], 'Gold'),
  fee(275, ['5', '6'], 'Arts'), fee(275, ['5', '6'], 'Commercials'), fee(285, ['5', '6'], 'Sciences'),
  { category: 'uniforms', form_levels: ['1', '2', '3', '4', '5', '6'], learning_area: null, gender: 'all', amount: 45 },
];
const total = (form: string, stream: string) => termFeeTotal(rules, { form, stream, gender: 'male', is_beginner: false });

describe('school fees per class', () => {
  it('charges every Form 1 student $345', () => {
    expect(total('1', 'Blue')).toBe(345);
    expect(total('1', 'LETHIUM')).toBe(345);
  });
  it('charges Form 2 $270', () => expect(total('2', 'G1')).toBe(270));
  it('charges Form 3 and 4 Gold $285 and the other streams $270', () => {
    expect(total('3', 'Gold')).toBe(285);
    expect(total('4', 'gold')).toBe(285);
    expect(total('3', 'yellow')).toBe(270);
    expect(total('4', 'Blue')).toBe(270);
  });
  it('charges Form 5 and 6 Arts and Commercials $275 and Sciences $285', () => {
    for (const form of ['5', '6']) {
      expect(total(form, 'Arts')).toBe(275);
      expect(total(form, 'Commercials')).toBe(275);
      expect(total(form, 'Sciences')).toBe(285);
    }
  });
});

describe('uniform payments beside fee payments', () => {
  const sale = { id: '1', total_amount: 252, method: 'Cash', status: 'paid', receipt_number: 'INV-0032', created_at: '2026-12-19T09:29:21Z', items: [{ name: 'Uniforms', category: 'Uniforms' }], notes: 'NBS UNIFORMS — bank reference 179767243722969831-UNIFORMS (M MUGADZA)' };
  it('labels a bank uniform payment as Uniforms paid through the bank', () => {
    const [row] = toShopPayments([sale]);
    expect(row).toMatchObject({ type: 'Uniforms', viaBank: true, method: 'Bank (NBS)', amount: 252, receipt: 'INV-0032', reference: '179767243722969831-UNIFORMS' });
  });
  it('labels trips and counter sales separately', () => {
    const rows = toShopPayments([{ ...sale, id: '2', notes: 'NBS TRIP — bank reference 55-TRIP' }, { ...sale, id: '3', notes: null, total_amount: 45 }]);
    expect(rows.map(r => [r.type, r.viaBank])).toEqual([['Trip', true], ['Uniforms', false]]);
    expect(shopPaidTotal(rows)).toBe(297);
  });
});
