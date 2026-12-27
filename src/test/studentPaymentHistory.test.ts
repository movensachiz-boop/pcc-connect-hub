import { describe, it, expect, vi } from 'vitest';
vi.mock('@/integrations/supabase/client',()=>({supabase:{}}));
import {buildPaymentHistory,paidFor} from '@/lib/studentPaymentHistory';
const fee = (status='paid') => ({id:status,amount:100,currency:'USD',status,method:'Cash',created_at:'2027-01-01',receipt_number:'R1'});
const sale = (status='paid',notes='NBS UNIFORMS — bank reference ABC') => ({id:status,total_amount:45,currency:'USD',status,method:'Bank',notes,created_at:'2027-01-02',receipt_number:'U1'});
describe('student payment statement',()=>{
  it('keeps uniform payments separate from fees',()=>{
    const rows=buildPaymentHistory([fee()],[sale()]);
    expect(paidFor(rows,'School fees')).toBe(100);
    expect(paidFor(rows,'Uniforms')).toBe(45);
  });
  it('excludes deleted, voided and reversed payments from history',()=>{
    expect(buildPaymentHistory([fee('deleted'),fee('voided'),fee('reversed')],[sale('deleted'),sale('voided')])).toEqual([]);
  });
  it('does not count pending or another currency as USD paid',()=>{
    const rows=buildPaymentHistory([fee('pending'),{...fee(),currency:'ZWG'}],[sale('pending')]);
    expect(paidFor(rows,'School fees')).toBe(0);
    expect(paidFor(rows,'Uniforms')).toBe(0);
  });
  it('does not label trip payments as uniforms',()=>{
    const rows=buildPaymentHistory([],[sale('paid','NBS TRIP — bank reference T1')]);
    expect(paidFor(rows,'Uniforms')).toBe(0);
    expect(paidFor(rows,'Trip')).toBe(45);
  });
});
