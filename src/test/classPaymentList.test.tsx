import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const state = vi.hoisted(() => ({ form: 1 }));
import { expect, it, vi } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => {
    const q: any = { select: () => q, eq: () => q, is: () => q, ilike: () => q, order: () => q, in: () => q,
      single: async () => ({ data: { id: 'term1', name: 'Term 1 2027' } }),
      range: async (offset: number) => ({ data: offset ? [] : table === 'payments' ? [{student_profile_id:'1',amount:400}] : [{ id: '1', first_name: 'Paid', last_name: 'Student', registration_number: 'REG001' }, { id: '2', first_name: 'Unpaid', last_name: 'Student', registration_number: 'REG002' }] }),
    }; return q;
  },
  rpc: (name: string) => { const q: any = { order: () => q, range: async (offset: number) => ({ data: offset ? [] : name === 'get_student_fee_credit' ? (state.form === 2 ? [{profile_id:'1',credit_applied:0,next_term_credit:130}] : []) : [{ profile_id: '1', total_fees: state.form === 2 ? 270 : 345, total_paid: state.form === 2 ? 270 : 345, payment_status: 'Paid in Full' }, { profile_id: '2', total_fees: state.form === 2 ? 270 : 345, total_paid: 0, payment_status: 'Outstanding' }] }) }; return q; },
} }));
import ClassPaymentList from '@/components/ClassPaymentList';
it('shows each student’s assessed fees, payment and outstanding amount with paid/unpaid counts', async () => {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><ClassPaymentList schoolClass={{ id: '1Lithium', form: 1, stream: 'Lithium', subjectIds: [] }} onClose={() => {}} /></QueryClientProvider>);
  const paid = await screen.findByRole('row', { name: /REG001/ });
  expect(within(paid).getAllByText('$345.00')[0]).toBeInTheDocument();
  expect(within(paid).getByText('$55.00')).toBeInTheDocument();
  expect(within(paid).getByText('Paid in Full')).toBeInTheDocument();
  const unpaid = screen.getByRole('row', { name: /REG002/ });
  expect(within(unpaid).getAllByText('$0.00')).toHaveLength(3);
  expect(within(unpaid).getByText('Not paid')).toBeInTheDocument();
  expect(within(paid).queryByText('Overpaid')).not.toBeInTheDocument();
  expect(screen.getByText('Have paid').parentElement).toHaveTextContent('1');
  expect(screen.getByText('Not paid', { selector: 'p' }).parentElement).toHaveTextContent('1');
});
it('shows next-term fees credit separately with no excess uniforms for Form 2', async () => {
  state.form = 2;
  render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><ClassPaymentList schoolClass={{id:'2Lithium',form:2,stream:'Lithium',subjectIds:[]}} onClose={()=>{}}/></QueryClientProvider>);
  const row = await screen.findByRole('row',{name:/REG001/});
  expect(within(row).getByText('$130.00')).toBeInTheDocument();
  expect(within(row).getAllByText('$270.00')).toHaveLength(2);
  expect(within(row).getByText('Paid in Full')).toBeInTheDocument();
  expect(within(row).getAllByText('$0.00')).toHaveLength(2);
  state.form = 1;
});
