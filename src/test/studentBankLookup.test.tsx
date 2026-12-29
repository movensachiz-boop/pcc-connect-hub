import { render, screen, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ status: 200, count: 3, eq: vi.fn(), endpoints: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => {
  const q: any = { select: () => q, eq: (...args: any[]) => { state.eq(...args); return q; },
    ilike: () => q, in: (...args: any[]) => { state.endpoints(...args); return q; }, order: () => q,
    limit: async () => ({ data: state.count ? [{ status_code: state.status, created_at: '2026-12-29T07:00:00Z' }] : [], count: state.count, error: null }) };
  return q;
} } }));
import StudentBankLookup from '@/components/StudentBankLookup';
afterEach(cleanup);
function show() { render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><StudentBankLookup registration="A1234B" /></QueryClientProvider>); }
it('highlights a successful lookup without treating it as a payment', async () => {
  state.status = 200; state.count = 3; show();
  expect(await screen.findByText('Bank lookup found student')).toBeInTheDocument();
  expect(screen.getByText(/does not confirm payment/)).toBeInTheDocument();
  expect(state.eq).toHaveBeenCalledWith('method', 'GET');
  expect(state.endpoints).toHaveBeenCalledWith('endpoint', ['/students/A1234B', '/students/A1234B/payments']);
});
it('does not claim a failed lookup registered the student', async () => {
  state.status = 404; state.count = 1; show();
  expect(await screen.findByText('Bank lookup unsuccessful')).toBeInTheDocument();
  expect(screen.queryByText('Bank lookup found student')).not.toBeInTheDocument();
});
it('does not claim inaccessible lookup records never happened', async () => {
  state.count = 0; show();
  expect(await screen.findByText('No bank lookup records visible for this registration number.')).toBeInTheDocument();
});