import {expect,it} from 'vitest';
import {form1PaymentAllocation} from '@/lib/form1PaymentAllocation';
it.each([[0,0,0],[100,100,0],[345,345,0],[400,345,55],[500,345,155]])('allocates %s as %s fees and %s uniforms',(amount,feesPaid,uniformsPaid)=>{
 expect(form1PaymentAllocation(amount)).toEqual({feesPaid,uniformsPaid});
});
