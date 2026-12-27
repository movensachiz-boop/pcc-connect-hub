import { describe, it, expect, vi } from 'vitest';
const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from}}));
import {buildPaymentHistory,paidFor,loadStudentPaymentHistory} from '@/lib/studentPaymentHistory';
const fee = (status='paid') => ({id:status,amount:100,currency:'USD',status,method:'Cash',created_at:'2027-01-01',receipt_number:'R1'});
const sale = (status='paid',notes='NBS UNIFORMS — bank reference ABC') => ({id:status,total_amount:45,currency:'USD',status,method:'Bank',notes,created_at:'2027-01-02',receipt_number:'U1'});
describe('student payment statement',()=>{
  it('loads every term and page for the student without date or term filters',async()=>{
    const filters: unknown[][] = [];
    from.mockImplementation((table:string)=>{
      let offset=0;
      const q:any = {
        select:()=>q, order:()=>q,
        eq:(...args:unknown[])=>{filters.push(args);return q;},
        range:(start:number)=>{offset=start;return q;},
        then:(resolve:any)=>Promise.resolve({error:null,data: offset===0
          ? table==='payments' ? [{...fee(),id:'old',created_at:'2026-05-01'}, {...fee(),id:'deleted',status:'deleted'}] : [{...sale(),id:'uniform-old',created_at:'2026-09-01'}]
          : offset===2 && table==='payments' ? [{...fee(),id:'new',created_at:'2027-01-01'}] : []}).then(resolve),
      };
      return q;
    });
    const rows=await loadStudentPaymentHistory('student-1');
    expect(rows.map(r=>r.id)).toEqual(['new','uniform-old','old']);
    expect(paidFor(rows,'School fees')).toBe(200);
    expect(paidFor(rows,'Uniforms')).toBe(45);
    expect(filters.every(args=>args[0]==='student_profile_id' && args[1]==='student-1')).toBe(true);
    expect(from.mock.calls.map(args=>args[0])).not.toContain('academic_terms');
  });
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

it('allocates cumulative Form 1 USD payments above 345 to uniforms without doubling receipt amounts',()=>{
  const rows=buildPaymentHistory([
    {...fee(),id:'a',amount:200,term_id:'current'},
    {...fee(),id:'b',amount:200,term_id:'current',created_at:'2027-01-02'},
    {...fee('deleted'),amount:500,term_id:'current'},
    {...fee(),id:'old',amount:400,term_id:'old'},
  ],[sale()],{form:'1',termId:'current'});
  expect(paidFor(rows.filter(r=>r.id!=='old'),'School fees')).toBe(345);
  expect(paidFor(rows,'Uniforms')).toBe(100);
  expect(rows.filter(r=>r.id==='b').reduce((n,r)=>n+r.amount,0)).toBe(200);
  expect(rows.find(r=>r.id==='old')?.amount).toBe(400);
});
it('leaves other forms and pending/non-USD payments unallocated',()=>{
  for (const form of ['2','3','4','5','6']) expect(paidFor(buildPaymentHistory([{...fee(),amount:400,term_id:'current'}],[],{form,termId:'current'}),'Uniforms')).toBe(0);
  expect(paidFor(buildPaymentHistory([{...fee('pending'),amount:400,term_id:'current'},{...fee(),amount:400,currency:'ZWG',term_id:'current'}],[],{form:'1',termId:'current'}),'Uniforms')).toBe(0);
});
