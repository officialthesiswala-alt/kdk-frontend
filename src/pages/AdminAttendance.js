import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Filter, Download, FileSpreadsheet, FileText, Camera, X } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF, downloadExcel } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminAttendance = () => {
  const [records, setRecords] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [photoView, setPhotoView] = useState(null);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async (date = '') => {
    setLoading(true);
    try {
      const url = date 
        ? `${API_URL}/api/admin/attendance?date=${date}`
        : `${API_URL}/api/admin/attendance`;
      const { data } = await axios.get(url, { withCredentials: true });
      setRecords(data);
    } catch (error) {
      console.error('Error fetching records:', error);
    }
    setLoading(false);
  };

  const handleFilter = () => {
    fetchRecords(filterDate);
  };

  const handleClearFilter = () => {
    setFilterDate('');
    fetchRecords();
  };

  const prepareExportData = () => {
    return records.map(record => ({
      Date: format(new Date(record.date), 'MMM dd, yyyy'),
      Employee: record.user_name,
      'Employee ID': record.employee_id,
      'Check In': record.check_in ? new Date(record.check_in).toLocaleTimeString() : '-',
      'Check Out': record.check_out ? new Date(record.check_out).toLocaleTimeString() : '-',
      Status: record.status
    }));
  };

  const handleExportExcel = () => {
    const data = prepareExportData();
    downloadExcel('Attendance Report', data, 'attendance_report');
    setShowExportMenu(false);
  };

  const handleExportPDF = () => {
    downloadBackendPDF(
      `/api/admin/reports/attendance.pdf${filterDate ? `?date=${filterDate}` : ''}`,
      `attendance_${filterDate || 'all'}.pdf`
    );
    setShowExportMenu(false);
  };

  const handleExportWord = async () => {
    toast.info('Use PDF export for branded documents.');
    setShowExportMenu(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Attendance Reports</h2>
          <div className="relative">
            <button
              data-testid="export-menu-btn"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-3 font-medium transition-all shadow-sm flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export Report
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-[#E2E4DE] shadow-lg z-10">
                <button
                  data-testid="export-excel-btn"
                  onClick={handleExportExcel}
                  className="w-full text-left px-4 py-3 hover:bg-[#F7F7F4] transition-colors flex items-center gap-3 text-[#1A1D1A]"
                >
                  <FileSpreadsheet className="w-5 h-5 text-[#4A7856]" />
                  Excel
                </button>
                <button
                  data-testid="export-pdf-btn"
                  onClick={handleExportPDF}
                  className="w-full text-left px-4 py-3 hover:bg-[#F7F7F4] transition-colors flex items-center gap-3 text-[#1A1D1A]"
                >
                  <FileText className="w-5 h-5 text-[#B84A4A]" />
                  PDF
                </button>
                <button
                  data-testid="export-word-btn"
                  onClick={handleExportWord}
                  className="w-full text-left px-4 py-3 hover:bg-[#F7F7F4] transition-colors flex items-center gap-3 text-[#1A1D1A] rounded-b-xl"
                >
                  <FileText className="w-5 h-5 text-[#1E3F30]" />
                  Word
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm p-6 mb-6">
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Filter by Date</label>
              <input
                data-testid="attendance-date-filter"
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
              />
            </div>
            <button
              data-testid="apply-filter-btn"
              onClick={handleFilter}
              className="bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-2 font-medium transition-all shadow-sm flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Apply
            </button>
            {filterDate && (
              <button
                data-testid="clear-filter-btn"
                onClick={handleClearFilter}
                className="bg-[#E2E4DE] text-[#1A1D1A] hover:bg-[#D1D4CC] rounded-full px-6 py-2 font-medium transition-all"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E3F30]"></div>
          </div>
        ) : (
          <div className="w-full overflow-hidden rounded-xl border border-[#E2E4DE] bg-white">
            <table className="w-full">
              <thead>
                <tr className="bg-[#F7F7F4] text-[#5C665D] text-xs uppercase tracking-wider font-bold text-left">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Selfie</th>
                  <th className="px-4 py-3">Check-in</th>
                  <th className="px-4 py-3">Check-out</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[#5C665D]">
                      No attendance records found
                    </td>
                  </tr>
                ) : (
                  records.map((record, index) => (
                    <tr key={index} data-testid={`attendance-record-${index}`} className="border-t border-[#E2E4DE] hover:bg-[#FDFDFB] transition-colors">
                      <td className="px-4 py-3 text-sm text-[#1A1D1A]">
                        {format(new Date(record.date), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#1A1D1A]">{record.user_name}</td>
                      <td className="px-4 py-3 text-sm text-[#1A1D1A]">{record.employee_id}</td>
                      <td className="px-4 py-3 text-sm">
                        {record.check_in_photo ? (
                          <button
                            data-testid={`selfie-thumb-${index}`}
                            onClick={() => setPhotoView({ src: record.check_in_photo, title: `${record.user_name} · ${record.date}` })}
                            className="block"
                          >
                            <img
                              src={record.check_in_photo}
                              alt="Selfie"
                              className="w-12 h-12 object-cover rounded-lg border-2 border-[#E2E4DE] hover:border-[#1E3F30] transition"
                            />
                          </button>
                        ) : (
                          <span className="text-[#88A08A] text-xs flex items-center gap-1"><Camera className="w-3 h-3 opacity-50" />—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#1A1D1A]">
                        {record.check_in ? new Date(record.check_in).toLocaleTimeString() : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#1A1D1A]">
                        {record.check_out ? new Date(record.check_out).toLocaleTimeString() : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#4A7856]/10 text-[#4A7856]">
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {photoView && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setPhotoView(null)} data-testid="selfie-viewer">
            <div className="relative max-w-xl w-full" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setPhotoView(null)} className="absolute top-2 right-2 bg-white rounded-full p-2 z-10"><X className="w-5 h-5" /></button>
              <img src={photoView.src} alt={photoView.title} className="w-full rounded-xl" />
              <p className="text-white text-center mt-2 font-bold">{photoView.title}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};