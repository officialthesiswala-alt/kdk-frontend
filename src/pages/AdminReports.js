import React, { useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { FileText, FileSpreadsheet, FileType, FileCode, Calendar, Building2, Truck, Wallet, Award } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF, downloadDOCX, downloadCSV, downloadExcel } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

/**
 * Each report row provides:
 *   `pdfPath`      — direct streaming PDF endpoint (backend does filters)
 *   `fetchData()`  — returns { title, columns, rows, summary } for client-side export formats
 */
const buildReports = (date, month) => [
  {
    key: 'daily', label: 'Daily Operations Report', Icon: Calendar, color: '#1E3F30',
    desc: 'Attendance, trips, collections, complaints for a date',
    pdfPath: `/api/admin/reports/daily.pdf?date=${date}`,
    filename: `daily_${date}`,
    fetchData: async () => {
      const { data: trips } = await axios.get(`${API_URL}/api/admin/trips?date=${date}`, { withCredentials: true });
      return {
        title: 'Daily Operations Report',
        columns: ['Employee', 'Vehicle', 'Ward', 'Houses Covered', 'Waste (kg)'],
        rows: trips.map((t) => [t.user_name, t.vehicle || '-', t.ward || '-', t.houses_covered, t.waste_kg]),
        summary: { Date: date, 'Total Trips': trips.length },
      };
    },
  },
  {
    key: 'ward', label: 'Ward Performance Report', Icon: Building2, color: '#2C5C46',
    desc: 'Ward-wise coverage, missed houses, complaints',
    pdfPath: `/api/admin/reports/ward.pdf?date=${date}`,
    filename: `ward_${date}`,
    fetchData: async () => {
      const { data } = await axios.get(`${API_URL}/api/admin/ward-monitor?date=${date}`, { withCredentials: true });
      return {
        title: 'Ward Performance Report',
        columns: ['Ward', 'Properties', 'Collected', 'Not Collected', 'Missed', 'Complaints', 'Coverage %', 'Alert'],
        rows: data.wards.map((w) => [w.ward, w.total_properties, w.collected, w.not_collected, w.missed, w.open_complaints, `${w.coverage_pct}%`, w.alert.toUpperCase()]),
        summary: { Date: data.date, 'Total Wards': data.wards.length },
      };
    },
  },
  {
    key: 'vehicle', label: 'Vehicle Utilisation Report', Icon: Truck, color: '#4A7856',
    desc: 'Trip-wise vehicle, driver and tonnage',
    pdfPath: `/api/admin/reports/vehicle.pdf?date=${date}`,
    filename: `vehicle_${date}`,
    fetchData: async () => {
      const { data: trips } = await axios.get(`${API_URL}/api/admin/trips?date=${date}`, { withCredentials: true });
      const by = {};
      trips.forEach((t) => {
        const v = t.vehicle || 'Unassigned';
        if (!by[v]) by[v] = { houses: 0, waste: 0, drivers: new Set(), wards: new Set() };
        by[v].houses += t.houses_covered || 0;
        by[v].waste += parseFloat(t.waste_kg || 0);
        by[v].drivers.add(t.user_name);
        by[v].wards.add(t.ward);
      });
      return {
        title: 'Vehicle Utilisation Report',
        columns: ['Vehicle', 'Drivers', 'Wards', 'Houses', 'Waste (kg)'],
        rows: Object.entries(by).map(([v, d]) => [v, [...d.drivers].filter(Boolean).join(', '), [...d.wards].filter(Boolean).join(', '), d.houses, d.waste.toFixed(1)]),
        summary: { Date: date, Vehicles: Object.keys(by).length },
      };
    },
  },
  {
    key: 'revenue', label: 'Revenue Report', Icon: Wallet, color: '#B84A4A',
    desc: 'User charge bills, collections, pending by ward',
    pdfPath: `/api/admin/reports/revenue.pdf?month=${month}`,
    filename: `revenue_${month}`,
    fetchData: async () => {
      const { data: bills } = await axios.get(`${API_URL}/api/admin/bills?month=${month}`, { withCredentials: true });
      const by = {};
      bills.forEach((b) => {
        const w = b.ward || '—';
        if (!by[w]) by[w] = { count: 0, billed: 0, paid: 0 };
        by[w].count += 1;
        by[w].billed += b.amount;
        by[w].paid += b.paid_amount;
      });
      return {
        title: 'Revenue Report',
        columns: ['Ward', 'Bills', 'Billed (Rs.)', 'Collected (Rs.)', 'Pending (Rs.)'],
        rows: Object.entries(by).map(([w, d]) => [w, d.count, d.billed.toFixed(2), d.paid.toFixed(2), (d.billed - d.paid).toFixed(2)]),
        summary: { Month: month, 'Total Bills': bills.length },
      };
    },
  },
  {
    key: 'ss', label: 'Swachh Survekshan Report', Icon: Award, color: '#D48C70',
    desc: 'SBM-aligned monthly KPIs for submission',
    pdfPath: `/api/admin/reports/swachh-survekshan.pdf`,
    filename: `swachh_survekshan`,
    fetchData: async () => ({
      title: 'Swachh Survekshan Report',
      columns: ['Info'], rows: [['Use PDF download for full KPI table']],
      summary: { Month: month },
    }),
  },
  {
    key: 'attendance', label: 'Attendance Report', Icon: Calendar, color: '#88A08A',
    desc: 'Employee attendance log',
    pdfPath: `/api/admin/reports/attendance.pdf?date=${date}`,
    filename: `attendance_${date}`,
    fetchData: async () => {
      const { data } = await axios.get(`${API_URL}/api/admin/attendance?date=${date}`, { withCredentials: true });
      return {
        title: 'Attendance Report',
        columns: ['Employee', 'Employee ID', 'Date', 'Check-in', 'Check-out', 'Status'],
        rows: data.map((r) => [r.user_name, r.employee_id, r.date, r.check_in || '-', r.check_out || '-', r.status]),
        summary: { Date: date, 'Total Records': data.length },
      };
    },
  },
  {
    key: 'complaints', label: 'Complaints Report', Icon: Building2, color: '#B84A4A',
    desc: 'Complaint register with turnaround times',
    pdfPath: `/api/admin/reports/complaints.pdf`,
    filename: `complaints`,
    fetchData: async () => {
      const { data } = await axios.get(`${API_URL}/api/admin/complaints`, { withCredentials: true });
      return {
        title: 'Complaints Report',
        columns: ['Ward', 'Title', 'Citizen', 'Registered', 'Resolved', 'Status'],
        rows: data.map((c) => [c.ward, c.title, c.citizen_name, c.registered_at || '-', c.resolved_at || '-', c.status]),
        summary: { 'Total': data.length },
      };
    },
  },
  {
    key: 'collections', label: 'House Collections Report', Icon: Truck, color: '#1E3F30',
    desc: 'Door-to-door collection log',
    pdfPath: `/api/admin/reports/collections.pdf?date=${date}`,
    filename: `collections_${date}`,
    fetchData: async () => {
      const { data } = await axios.get(`${API_URL}/api/admin/collections?date=${date}`, { withCredentials: true });
      return {
        title: 'House Collections Report',
        columns: ['Ward', 'House', 'Collected By', 'Waste Type', 'Status', 'Time'],
        rows: data.map((r) => [r.ward, r.house_id, r.user_name, r.waste_type, r.status, r.timestamp || '-']),
        summary: { Date: date, Total: data.length },
      };
    },
  },
];

export const AdminReports = () => {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'));

  const REPORTS = buildReports(date, month);

  const handleExport = async (report, fmt) => {
    toast.loading('Preparing ' + fmt.toUpperCase() + '…', { id: report.key });
    try {
      if (fmt === 'pdf') {
        await downloadBackendPDF(report.pdfPath, report.filename + '.pdf');
      } else {
        const data = await report.fetchData();
        const payload = { ...data, filename: report.filename };
        if (fmt === 'excel') downloadExcel(data.title, data.rows.map((r) => Object.fromEntries(data.columns.map((c, i) => [c, r[i]]))), report.filename);
        else if (fmt === 'docx') await downloadDOCX(payload);
        else if (fmt === 'csv') await downloadCSV(payload);
      }
      toast.dismiss(report.key);
    } catch (err) {
      toast.dismiss(report.key);
      toast.error('Export failed: ' + (err.message || ''));
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-reports-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Reports</h2>
            <p className="text-[#5C665D] mt-2">Download in <b>PDF · Excel · Word · CSV</b> — all branded with kdk enviro header + timestamp + "software generated report" footer.</p>
          </div>
          <div className="flex items-center gap-3">
            <input data-testid="report-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white" />
            <input data-testid="report-month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {REPORTS.map((rep) => (
            <div key={rep.key} data-testid={`report-card-${rep.key}`} className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: rep.color + '20' }}>
                  <rep.Icon className="w-5 h-5" style={{ color: rep.color }} />
                </div>
                <div>
                  <h3 className="font-bold text-[#1A1D1A]">{rep.label}</h3>
                  <p className="text-xs text-[#5C665D]">{rep.desc}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1">
                <button data-testid={`download-${rep.key}-pdf`} onClick={() => handleExport(rep, 'pdf')} className="bg-[#B84A4A] hover:bg-[#A03A3A] text-white rounded-lg py-2 text-xs font-medium flex items-center justify-center gap-1">
                  <FileText className="w-3 h-3" /> PDF
                </button>
                <button data-testid={`download-${rep.key}-excel`} onClick={() => handleExport(rep, 'excel')} className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg py-2 text-xs font-medium flex items-center justify-center gap-1">
                  <FileSpreadsheet className="w-3 h-3" /> Excel
                </button>
                <button data-testid={`download-${rep.key}-docx`} onClick={() => handleExport(rep, 'docx')} className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg py-2 text-xs font-medium flex items-center justify-center gap-1">
                  <FileType className="w-3 h-3" /> Word
                </button>
                <button data-testid={`download-${rep.key}-csv`} onClick={() => handleExport(rep, 'csv')} className="bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-lg py-2 text-xs font-medium flex items-center justify-center gap-1">
                  <FileCode className="w-3 h-3" /> CSV
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
