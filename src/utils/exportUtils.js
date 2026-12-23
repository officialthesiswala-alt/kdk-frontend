import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType } from 'docx';
import { saveAs } from 'file-saver';
import { format } from 'date-fns';

export const exportToExcel = (data, filename) => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  XLSX.writeFile(wb, `${filename}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
};

export const exportToPDF = (data, columns, title, filename) => {
  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text(title, 14, 20);
  doc.setFontSize(10);
  doc.text(`Generated: ${format(new Date(), 'MMM dd, yyyy HH:mm')}`, 14, 28);
  
  const tableData = data.map(row => columns.map(col => row[col.key] || '-'));
  const headers = columns.map(col => col.label);
  
  doc.autoTable({
    head: [headers],
    body: tableData,
    startY: 35,
    theme: 'grid',
    styles: { fontSize: 8 },
    headStyles: { fillColor: [30, 63, 48] }
  });
  
  doc.save(`${filename}_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
};

export const exportToWord = async (data, columns, title, filename) => {
  const tableRows = [
    new TableRow({
      children: columns.map(col => 
        new TableCell({
          children: [new Paragraph({ text: col.label, bold: true })],
          width: { size: 100 / columns.length, type: WidthType.PERCENTAGE }
        })
      )
    }),
    ...data.map(row => 
      new TableRow({
        children: columns.map(col => 
          new TableCell({
            children: [new Paragraph(String(row[col.key] || '-'))],
            width: { size: 100 / columns.length, type: WidthType.PERCENTAGE }
          })
        )
      })
    )
  ];
  
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({ text: title, heading: 'Heading1' }),
        new Paragraph({ text: `Generated: ${format(new Date(), 'MMM dd, yyyy HH:mm')}` }),
        new Paragraph({ text: '' }),
        new Table({ rows: tableRows })
      ]
    }]
  });
  
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${filename}_${format(new Date(), 'yyyy-MM-dd')}.docx`);
};