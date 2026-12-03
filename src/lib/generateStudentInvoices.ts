import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { StudentInvoice } from './studentInvoices';

export async function buildStudentInvoices(invoices: StudentInvoice[], sourceTerm: string): Promise<Blob> {
  if (!invoices.length) throw new Error('No students found in the selected 2026 register');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const logo = (await import('@/assets/pcc-logo.png')).default;
  const image = new Image();
  image.src = logo;
  await image.decode();
  for (let index = 0; index < invoices.length; index++) {
    if (index) doc.addPage();
    const invoice = invoices[index];
    doc.addImage(image, 'PNG', 15, 13, 24, 24);
    doc.setTextColor(0, 51, 102);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
    doc.text('PROGRESS CENTRE COLLEGE', 45, 22);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    doc.text('11729 Mkoba 14, Gweru', 45, 29);
    doc.text('+263 77 400 0143', 45, 35);
    doc.setDrawColor(0, 51, 102); doc.line(15, 44, 195, 44);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(21); doc.text('FEES INVOICE', 15, 58);
    doc.setFontSize(10); doc.text(invoice.number, 195, 57, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice date: ${new Date().toLocaleDateString('en-GB')}`, 195, 64, { align: 'right' });
    doc.text(`Billing period: Term ${invoice.term} ${invoice.year}`, 15, 73);
    doc.text(`Student register: ${sourceTerm}`, 15, 80);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text(doc.splitTextToSize(`${invoice.student.first_name} ${invoice.student.last_name}`, 175), 15, 94);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
    doc.text(`Registration number: ${invoice.student.registration_number}`, 15, 110);
    doc.text(`Form ${invoice.form}`, 15, 119);
    const alternatives = invoice.options.length > 1;
    autoTable(doc, {
      startY: 133, margin: { left: 15, right: 15 },
      head: [[alternatives ? 'Fee option (choose one)' : 'Description', 'Amount (USD)']],
      body: invoice.options.map(o => [o.name, `$${o.amount.toFixed(2)}`]),
      theme: 'grid', headStyles: { fillColor: [0, 51, 102] },
      styles: { fontSize: 11, cellPadding: 5 }, columnStyles: { 1: { halign: 'right', cellWidth: 50 } },
    });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    if (alternatives) {
      doc.text('Amount payable: Sciences $285.00 OR Other $270.00', 15, 183);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
      doc.text('Only one fee option applies. These amounts are not added together.', 15, 191);
    } else doc.text(`Total fees payable: $${invoice.options[0]?.amount.toFixed(2)}`, 195, 177, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    doc.text('Payment reference: use the student registration number above.', 15, 215);
    doc.text('Fees collection account: 3251011999451', 15, 223);
    doc.text('Account name: Progress Centre College', 15, 230);
    doc.setFontSize(9); doc.text('This invoice is not a payment receipt.', 15, 264);
    doc.text(`${index + 1} / ${invoices.length}`, 195, 281, { align: 'right' });
    if (index % 40 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  return doc.output('blob');
}