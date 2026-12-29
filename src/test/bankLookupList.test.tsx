import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ eq: vi.fn(), like: vi.fn(), in: vi.fn(), role: 'admin' }));
vi.mock('@/hooks/useUserRole', () => ({ useUserRole: () => ({ role: state.role }) }));
vi.mock('@/components/StudentProfileDrawer', () => ({ default: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => {
  const q: any = { select: () => q, eq: (...a: any[]) => { state.eq(...a); return q; }, like: (...a: any[]) => { state.like(...a); return q; },
    in: (...a: any[]) => { state.in(...a); return q; }, order: () => q,
    range: async (offset: number) => ({ error: null, count: 2, data: offset ? [] : table === 'profiles' ? [{ id: 'profile', registration_number: 'A1234B', first_name: 'Known', last_name: 'Student', form: '2', stream: 'Silver' }] : [
      { id: '1', endpoint: '/students/A1234B', registration_number: 'A1234B', status_code: 200, error: null, created_at: '2026-12-29T07:00:00Z' },
      { id: '2', endpoint: '/students/Unknown', registration_number: 'Unknown', status_code: 404, error: 'student_not_found', created_at: '2026-12-29T07:00:00Z' },
    ] }) }; return q;
} } }));
import BankLookupList from '@/components/BankLookupList';
afterEach(cleanup);
function show() { render(<MemoryRouter><QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><BankLookupList /></QueryClientProvider></MemoryRouter>); }
it('reads only lookup requests, links exact registrations and leaves unmatched references unlinked', async () => {
  state.role = 'admin'; show();
  expect(await screen.findByRole('button', {name:'View lookup student A1234B'})).toBeInTheDocument();
  expect(screen.getByText('No matching student registration')).toBeInTheDocument();
  expect(screen.getByText('Student not found')).toBeInTheDocument();
  expect(state.eq).toHaveBeenCalledWith('method', 'GET');
  expect(state.like).toHaveBeenCalledWith('endpoint', '/students%');
  expect(state.in).toHaveBeenCalledWith('registration_number', ['A1234B', 'Unknown']);
  expect(screen.getByText(/does not confirm payment or register a student/)).toBeInTheDocument();
});
it('keeps the list hidden for roles without existing bank-log access', () => {
  state.role = 'cashier'; show();
  expect(screen.queryByText('Bank lookup list')).not.toBeInTheDocument();
});