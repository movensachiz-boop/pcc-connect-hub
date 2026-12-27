import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
const mocks = vi.hoisted(() => ({ handlers: [] as any[], success: vi.fn(), remove: vi.fn(), channel: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: mocks.success } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  channel: mocks.channel, removeChannel: mocks.remove,
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { first_name: 'Sample', last_name: 'Learner', registration_number: 'S0001A' } }) }) }) }),
} }));
import { useBankPaymentNotifications } from '@/hooks/useBankPaymentNotifications';
const fee = { id: 'f1', bank_name: 'National Building Society', status: 'paid', student_profile_id: 's1', amount: 100, currency: 'USD', receipt_number: 'R1' };
beforeEach(() => {
  vi.clearAllMocks(); mocks.handlers.length = 0;
  mocks.channel.mockImplementation(() => {
    const channel = { on: (_: any, filter: any, handler: any) => { mocks.handlers.push({ filter, handler }); return channel; }, subscribe: () => channel };
    return channel;
  });
});
describe('quiet bank-payment notifications', () => {
  it('alerts a cashier without taking focus, and announces each payment once', async () => {
    const input = document.createElement('input'); document.body.append(input); input.focus(); input.value = 'Work in progress';
    const { unmount } = renderHook(() => useBankPaymentNotifications('cashier'));
    await mocks.handlers[0].handler({ new: fee });
    await waitFor(() => expect(mocks.success).toHaveBeenCalledTimes(1));
    expect(mocks.success).toHaveBeenCalledWith('Bank payment received — USD 100.00', expect.objectContaining({ description: 'Sample Learner (S0001A) · School fees · Receipt R1', duration: 8000, position: 'bottom-right', style: { pointerEvents: 'none' } }));
    expect(document.activeElement).toBe(input); expect(input.value).toBe('Work in progress');
    await mocks.handlers[0].handler({ new: fee }); expect(mocks.success).toHaveBeenCalledTimes(1);
    unmount(); expect(mocks.remove).toHaveBeenCalledTimes(1); input.remove();
  });
  it('includes bank uniforms but not manual, pending or deleted payments', async () => {
    renderHook(() => useBankPaymentNotifications('cashier'));
    for (const status of ['pending', 'deleted']) await mocks.handlers[0].handler({ new: { ...fee, status } });
    await mocks.handlers[0].handler({ new: { ...fee, bank_name: 'Other' } });
    await mocks.handlers[1].handler({ new: { id: 'manual', status: 'paid', notes: 'Cash uniforms' } });
    expect(mocks.success).not.toHaveBeenCalled();
    await mocks.handlers[1].handler({ new: { ...fee, id: 'u1', total_amount: 45, notes: 'NBS UNIFORMS — bank reference B1' } });
    await waitFor(() => expect(mocks.success).toHaveBeenCalledWith('Bank payment received — USD 45.00', expect.objectContaining({ description: expect.stringContaining('Uniforms') })));
  });
  it('does not subscribe students or teachers to staff bank notifications', () => {
    renderHook(() => useBankPaymentNotifications('student'));
    renderHook(() => useBankPaymentNotifications('teacher'));
    expect(mocks.channel).not.toHaveBeenCalled();
  });
});