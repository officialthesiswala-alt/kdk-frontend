import axios from 'axios';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const triggerDownload = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  window.URL.revokeObjectURL(url);
};

/** Branded PDF download from backend path. */
export const downloadBackendPDF = async (path, filename) => {
  try {
    const resp = await axios.get(`${API_URL}${path}`, { withCredentials: true, responseType: 'blob' });
    triggerDownload(new Blob([resp.data], { type: 'application/pdf' }), filename || 'report.pdf');
    toast.success('PDF downloaded');
  } catch (err) {
    console.error(err);
    toast.error('Failed to download PDF');
  }
};

/** Backend-generated DOCX. */
export const downloadDOCX = async ({ title, columns, rows, summary, subtitle, filename }) => {
  try {
    const resp = await axios.post(
      `${API_URL}/api/reports/generic.docx`,
      { title, columns, rows, summary, subtitle, filename },
      { withCredentials: true, responseType: 'blob' }
    );
    triggerDownload(
      new Blob([resp.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
      (filename || 'report') + '.docx'
    );
    toast.success('Word downloaded');
  } catch { toast.error('Failed to download Word'); }
};

/** Backend-generated CSV. */
export const downloadCSV = async ({ title, columns, rows, summary, filename }) => {
  try {
    const resp = await axios.post(
      `${API_URL}/api/reports/generic.csv`,
      { title, columns, rows, summary, filename },
      { withCredentials: true, responseType: 'blob' }
    );
    triggerDownload(new Blob([resp.data], { type: 'text/csv;charset=utf-8' }), (filename || 'report') + '.csv');
    toast.success('CSV downloaded');
  } catch { toast.error('Failed to download CSV'); }
};

/** Generate generic PDF via backend. */
export const downloadGenericPDF = async ({ title, columns, rows, summary, filename, orientation, subtitle }) => {
  try {
    const resp = await axios.post(
      `${API_URL}/api/reports/generic.pdf`,
      { title, columns, rows, summary, filename, orientation, subtitle },
      { withCredentials: true, responseType: 'blob' }
    );
    triggerDownload(new Blob([resp.data], { type: 'application/pdf' }), (filename || 'report') + '.pdf');
    toast.success('PDF downloaded');
  } catch { toast.error('Failed to download PDF'); }
};

/** Branded Excel (local) download. */
export const downloadExcel = (title, rows, filename) => {
  if (!rows || rows.length === 0) { toast.error('No data to export'); return; }
  const ts = format(new Date(), 'dd MMM yyyy, hh:mm:ss a');
  const ws = XLSX.utils.json_to_sheet([]);
  XLSX.utils.sheet_add_aoa(ws, [
    ['kdk enviro'], [title], [`Downloaded: ${ts}`], [],
  ], { origin: 'A1' });
  XLSX.utils.sheet_add_json(ws, rows, { origin: 'A5' });
  XLSX.utils.sheet_add_aoa(ws, [[], ['software generated report']], { origin: -1 });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  XLSX.writeFile(wb, `${filename || 'report'}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  toast.success('Excel downloaded');
};

/**
 * Print a bill/receipt to a Bluetooth thermal printer (58mm / 80mm).
 * Uses Web Bluetooth — works on Chrome Android + Chrome desktop with a supported printer.
 *
 * The printer is expected to support the common "ESC/POS" protocol over the
 * standard Nordic UART Service (0000ffe0 / 18f0 / 49535343 variants).
 *
 * `lines` is an array of strings (already formatted for 32-char width).
 */
export const printViaBluetooth = async (lines, opts = {}) => {
  const width = opts.width || 32;
  const cut = opts.cut !== false;
  if (!navigator.bluetooth) {
    toast.error('Web Bluetooth not supported on this browser/device');
    return false;
  }
  try {
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '000018f0-0000-1000-8000-00805f9b34fb',
        '49535343-fe7d-4ae5-8fa9-9fafd205e455',
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
      ],
    });
    const server = await device.gatt.connect();
    const services = await server.getPrimaryServices();
    let writeChar = null;
    for (const svc of services) {
      try {
        const chars = await svc.getCharacteristics();
        for (const c of chars) {
          if (c.properties.write || c.properties.writeWithoutResponse) { writeChar = c; break; }
        }
      } catch { /* continue */ }
      if (writeChar) break;
    }
    if (!writeChar) { toast.error('No writable characteristic on this printer'); return false; }

    // ESC/POS: init + align left + text + feed + cut
    const ESC = 0x1B, GS = 0x1D, LF = 0x0A;
    const bytes = [];
    bytes.push(ESC, 0x40); // @init
    bytes.push(ESC, 0x61, 0x00); // left align
    for (const line of lines) {
      const s = String(line).slice(0, width);
      for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
      bytes.push(LF);
    }
    bytes.push(LF, LF, LF);
    if (cut) bytes.push(GS, 0x56, 0x00); // full cut

    // Send in chunks of 100 bytes for BLE MTU safety
    const data = new Uint8Array(bytes);
    const CHUNK = 100;
    for (let i = 0; i < data.length; i += CHUNK) {
      const slice = data.slice(i, i + CHUNK);
      if (writeChar.properties.writeWithoutResponse) {
        await writeChar.writeValueWithoutResponse(slice);
      } else {
        await writeChar.writeValue(slice);
      }
    }
    toast.success('Print sent to Bluetooth printer');
    try { device.gatt.disconnect(); } catch { /* ignore */ }
    return true;
  } catch (err) {
    console.error('Bluetooth print error:', err);
    toast.error('Bluetooth print failed: ' + (err.message || 'unknown'));
    return false;
  }
};

/** Format a bill/receipt for 58 mm (32 char) thermal printer. */
export const formatBillReceipt = (bill) => {
  const W = 32;
  const pad = (label, val, w = W) => {
    const l = String(label);
    const r = String(val);
    const spaces = Math.max(1, w - l.length - r.length);
    return l + ' '.repeat(spaces) + r;
  };
  const hr = '-'.repeat(W);
  const lines = [
    'kdk enviro'.padStart(20, ' ').padEnd(W, ' '),
    'User Charge Receipt'.padStart(25, ' ').padEnd(W, ' '),
    hr,
    pad('House:', bill.house_id || '-'),
    pad('Owner:', (bill.owner_name || '-').slice(0, 20)),
    pad('Ward:', bill.ward || '-'),
    pad('Month:', bill.month || '-'),
    hr,
    pad('Amount:', 'Rs. ' + (bill.amount || 0).toFixed(2)),
    pad('Paid:', 'Rs. ' + (bill.paid_amount || 0).toFixed(2)),
    pad('Balance:', 'Rs. ' + ((bill.amount || 0) - (bill.paid_amount || 0)).toFixed(2)),
    pad('Status:', (bill.status || '-').toUpperCase()),
    hr,
  ];
  if (bill.payments && bill.payments.length > 0) {
    lines.push('Latest Payment:');
    const p = bill.payments[bill.payments.length - 1];
    lines.push(pad('Receipt', p.receipt_no || '-'));
    lines.push(pad('Amount', 'Rs. ' + (p.amount || 0).toFixed(2)));
    lines.push(pad('Method', (p.method || '-').toUpperCase()));
    if (p.reference) lines.push(pad('Ref', p.reference.slice(0, 15)));
    lines.push(pad('Date', p.received_at ? format(new Date(p.received_at), 'dd/MM/yy HH:mm') : '-'));
    lines.push(hr);
  }
  lines.push(format(new Date(), 'dd MMM yyyy, HH:mm').padStart(W, ' '));
  lines.push('software generated'.padStart(24, ' ').padEnd(W, ' '));
  lines.push('Thank you!'.padStart(20, ' ').padEnd(W, ' '));
  return lines;
};
