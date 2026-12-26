import { describe, it, expect } from 'vitest';
import { isClassDeleted, parseLegacyDeletedId, toDeletedClass } from '@/lib/deletedClasses';

describe('deleted classes stay deleted', () => {
  const deleted = [toDeletedClass({ form: 3, stream: 'G1' }), toDeletedClass({ form: 5, stream: 'Sciences', learningArea: 'Sciences' })];

  it('hides a deleted class however the register spells it', () => {
    expect(isClassDeleted(deleted, { form: '3', stream: ' g1 ' })).toBe(true);
    expect(isClassDeleted(deleted, { form: 3, stream: 'G1' })).toBe(true);
  });

  it('keeps the same stream in another form and other streams', () => {
    expect(isClassDeleted(deleted, { form: 2, stream: 'G1' })).toBe(false);
    expect(isClassDeleted(deleted, { form: 3, stream: 'Gold' })).toBe(false);
  });

  it('matches Form 5-6 learning areas by full name or initial', () => {
    expect(isClassDeleted(deleted, { form: 5, stream: 'S' })).toBe(true);
    expect(isClassDeleted(deleted, { form: 5, stream: 'Sciences' })).toBe(true);
    expect(isClassDeleted(deleted, { form: 6, stream: 'Sciences' })).toBe(false);
    expect(isClassDeleted(deleted, { form: 5, stream: 'Arts' })).toBe(false);
  });

  it('carries over deletions remembered by the older per-device list', () => {
    expect(parseLegacyDeletedId('3gold')).toEqual({ form: '3', stream: 'gold' });
    expect(parseLegacyDeletedId('5s')).toEqual({ form: '5', stream: 's' });
    expect(parseLegacyDeletedId('nonsense')).toBeNull();
  });
});

import { activeStreamsForForm } from '@/lib/deletedClasses';

describe('class pickers never offer a deleted class', () => {
  const classes = [{ form: 1, stream: 'G1' }, { form: 1, stream: 'G22' }, { form: 1, stream: 'LETHIUM' }, { form: 5, stream: 'Sciences', learningArea: 'Sciences' }];
  const registered = [{ form: '1', stream: 'G22' }, { form: '1', stream: 'LETHIUM' }, { form: '1', stream: 'emerald' }, { form: '2', stream: 'Blue' }, { form: '5', stream: 'Sciences' }];
  const deleted = [toDeletedClass({ form: 1, stream: 'G1' }), toDeletedClass({ form: 1, stream: 'G22' })];

  it('leaves out deleted classes even when students are still registered in them', () => {
    expect(activeStreamsForForm('1', classes, registered, deleted)).toEqual(['emerald', 'LETHIUM']);
  });

  it('offers classes that only exist on the register and accepts "Form 2"', () => {
    expect(activeStreamsForForm('Form 2', classes, registered, deleted)).toEqual(['Blue']);
  });

  it('lists a Form 5-6 learning area once', () => {
    expect(activeStreamsForForm(5, classes, registered, [])).toEqual(['Sciences']);
  });
});
