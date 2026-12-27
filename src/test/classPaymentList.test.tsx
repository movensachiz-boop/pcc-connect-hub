import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => {
    const q: any = { select: () => q, eq: () => q, is: () => q, ilike: () => q, order: () => q,
      single: async () => ({ data: { id: 'term1', name: 'Term 1 2027' } }),
      range: async (offset: number) => ({ data: offset ? [] : [{ id: '1', first_name: 'Paid', last_name: 'Student', registration_number: 'REG001' }, { id: '2', first_name: 'Unpaid', last_name: 'Student', registration_number: 'REG002' }] }),
    }; return q;
  },
  rpc: () => ({ range: async (offset: number) => ({ data: offset ? [] : [{ profile_id: '1', total_fees: 345, total_paid: 100, payment_status: 'Outstanding' }, { profile_id: '2', total_fees: 345, total_paid: 0, payment_status: 'Outstanding' }] }) }),
} }));
import ClassPaymentList from '@/components/ClassPaymentList';
it('shows each student’s assessed fees, payment and outstanding amount with paid/unpaid counts', async () => {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><ClassPaymentList schoolClass={{ id: '1Lithium', form: 1, stream: 'Lithium', subjectIds: [] }} onClose={() => {}} /></QueryClientProvider>);
  const paid = await screen.findByRole('row', { name: /REG001/ });
  expect(within(paid).getByText('$100.00')).toBeInTheDocument();
  expect(within(paid).getByText('$245.00')).toBeInTheDocument();
  expect(within(paid).getByText('Partly paid')).toBeInTheDocument();
  const unpaid = screen.getByRole('row', { name: /REG002/ });
  expect(within(unpaid).getByText('$0.00')).toBeInTheDocument();
  expect(within(unpaid).getByText('Not paid')).toBeInTheDocument();
  expect(screen.getByText('Have paid').parentElement).toHaveTextContent('1');
  expect(screen.getByText('Not paid', { selector: 'p' }).parentElement).toHaveTextContent('1');
});