import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { paidFor, type HistoryPayment } from './studentPaymentHistory';
import { displayClassLabel } from './classNames';
export function generateStudentPaymentHistory(student: any, termName: string, rows: HistoryPayment[]) {
  const doc = new jsPDF();
  doc.setFillColor(0,51,102); doc.rect(0,0,210,28,'F');
  doc.setTextColor(255); doc.setFontSize(16); doc.text('PROGRESS CENTRE COLLEGE',14,12);
  doc.setFontSize(11); doc.text('Student payment history statement',14,21);
  doc.setTextColor(0,51,102); doc.setFontSize(12);
  const name = doc.splitTextToSize(`${student.first_name} ${student.last_name}`,180);
  doc.text(name,14,39);
  let y = 39+name.length*6;
  doc.setFontSize(10);
  doc.text(`Registration: ${student.registration_number}`,14,y); y+=6;
  doc.text(`Class: ${displayClassLabel(`Form ${student.form || '-'} ${student.stream || ''}`)}`,14,y); y+=6;
  doc.text(`Term: ${termName}`,14,y); y+=8;
  autoTable(doc,{startY:y,head:[['Payment summary (USD)','Amount']],body:[
    ['Fees assessed',`$${Number(student.total_fees || 0).toFixed(2)}`],
    ['School fees paid',`$${paidFor(rows,'School fees').toFixed(2)}`],
    ['Uniforms paid (separate from fees)',`$${paidFor(rows,'Uniforms').toFixed(2)}`],
    ['Fees outstanding',`$${Math.max(0,Number(student.total_fees || 0)-paidFor(rows,'School fees')).toFixed(2)}`],
  ],headStyles:{fillColor:[0,51,102]},styles:{fontSize:10}});
  y=(doc as any).lastAutoTable.finalY+8;
  autoTable(doc,{startY:y,head:[['Date','Paid for','Receipt / reference','Method','Status','Amount']],body:rows.map(r=>[
    new Date(r.created_at).toLocaleDateString('en-GB'),r.type,[r.receipt,r.reference].filter(Boolean).join('\n') || '-',r.method,r.status,`${r.currency} ${r.amount.toFixed(2)}`
  ]),headStyles:{fillColor:[0,51,102]},styles:{fontSize:8,cellPadding:3},columnStyles:{5:{halign:'right'}},margin:{bottom:22}});
  for(let i=1;i<=doc.getNumberOfPages();i++) {
    doc.setPage(i);doc.setFontSize(8);doc.setTextColor(90);
    doc.text('Uniforms and trip payments do not reduce school fees. Voided/deleted payments excluded.',14,283);
    doc.text(`Generated ${new Date().toLocaleDateString('en-GB')} | Page ${i} of ${doc.getNumberOfPages()}`,14,289);
  }
  doc.save(`payment-history-${student.registration_number}.pdf`);
}
