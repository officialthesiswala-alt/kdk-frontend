import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Check, X, Download, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF, downloadExcel } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminLeaveRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async (status = '') => {
    setLoading(true);
    try {
      const url = status 
        ? `${API_URL}/api/admin/leave-requests?status=${status}`
        : `${API_URL}/api/admin/leave-requests`;
      const { data } = await axios.get(url, { withCredentials: true });
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (requestId, status) => {
    try {
      await axios.put(
        `${API_URL}/api/admin/leave-requests/${requestId}`,
        { status },
        { withCredentials: true }
      );
      toast.success(`Leave request ${status}`);
      fetchRequests(filterStatus);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update request');
    }
  };

  const handleFilter = (status) => {
    setFilterStatus(status);
    fetchRequests(status);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return 'bg-[#4A7856]/10 text-[#4A7856]';
      case 'rejected': return 'bg-[#B84A4A]/10 text-[#B84A4A]';
      default: return 'bg-[#D48C70]/10 text-[#D48C70]';
    }
  };

  const prepareExportData = () => {
    return requests.map(request => ({
      Employee: request.user_name,
      'Employee ID': request.employee_id,
      'Leave Type': request.leave_type,
      'Start Date': format(new Date(request.start_date), 'MMM dd, yyyy'),
      'End Date': format(new Date(request.end_date), 'MMM dd, yyyy'),
      Reason: request.reason,
      Status: request.status,
      'Applied On': format(new Date(request.created_at), 'MMM dd, yyyy')
    }));
  };

  const handleExportExcel = () => {
    const data = prepareExportData();
    downloadExcel('Leave Requests Report', data, 'leave_requests_report');
    setShowExportMenu(false);
  };

  const handleExportPDF = () => {
    downloadBackendPDF(
      `/api/admin/reports/leaves.pdf${filterStatus ? `?status=${filterStatus}` : ''}`,
      `leaves_${filterStatus || 'all'}.pdf`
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
          <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Leave Requests</h2>
          <div className="relative">
            <button
              data-testid="export-leave-menu-btn"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-3 font-medium transition-all shadow-sm flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export Report
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-[#E2E4DE] shadow-lg z-10">
                <button
                  data-testid="export-leave-excel-btn"
                  onClick={handleExportExcel}
                  className="w-full text-left px-4 py-3 hover:bg-[#F7F7F4] transition-colors flex items-center gap-3 text-[#1A1D1A]"
                >
                  <FileSpreadsheet className="w-5 h-5 text-[#4A7856]" />
                  Excel
                </button>
                <button
                  data-testid="export-leave-pdf-btn"
                  onClick={handleExportPDF}
                  className="w-full text-left px-4 py-3 hover:bg-[#F7F7F4] transition-colors flex items-center gap-3 text-[#1A1D1A]"
                >
                  <FileText className="w-5 h-5 text-[#B84A4A]" />
                  PDF
                </button>
                <button
                  data-testid="export-leave-word-btn"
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

        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <button
            data-testid="filter-all"
            onClick={() => handleFilter('')}
            className={`px-4 py-2 rounded-full font-medium transition-all ${
              filterStatus === '' ? 'bg-[#1E3F30] text-white' : 'bg-white text-[#1A1D1A] border border-[#E2E4DE]'
            }`}
          >
            All
          </button>
          <button
            data-testid="filter-pending"
            onClick={() => handleFilter('pending')}
            className={`px-4 py-2 rounded-full font-medium transition-all ${
              filterStatus === 'pending' ? 'bg-[#D48C70] text-white' : 'bg-white text-[#1A1D1A] border border-[#E2E4DE]'
            }`}
          >
            Pending
          </button>
          <button
            data-testid="filter-approved"
            onClick={() => handleFilter('approved')}
            className={`px-4 py-2 rounded-full font-medium transition-all ${
              filterStatus === 'approved' ? 'bg-[#4A7856] text-white' : 'bg-white text-[#1A1D1A] border border-[#E2E4DE]'
            }`}
          >
            Approved
          </button>
          <button
            data-testid="filter-rejected"
            onClick={() => handleFilter('rejected')}
            className={`px-4 py-2 rounded-full font-medium transition-all ${
              filterStatus === 'rejected' ? 'bg-[#B84A4A] text-white' : 'bg-white text-[#1A1D1A] border border-[#E2E4DE]'
            }`}
          >
            Rejected
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E3F30]"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-[#E2E4DE]">
                <FileText className="w-16 h-16 mx-auto text-[#88A08A] mb-4" />
                <p className="text-[#5C665D]">No leave requests found</p>
              </div>
            ) : (
              requests.map((request) => (
                <div
                  key={request._id}
                  data-testid={`leave-request-${request._id}`}
                  className="bg-white rounded-xl border border-[#E2E4DE] p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-lg text-[#1A1D1A]">{request.user_name}</h3>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#88A08A]">
                          {request.employee_id}
                        </span>
                      </div>
                      <p className="text-sm text-[#5C665D]">
                        {format(new Date(request.start_date), 'MMM dd')} - {format(new Date(request.end_date), 'MMM dd, yyyy')}
                      </p>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#88A08A] mt-2 inline-block">
                        {request.leave_type} Leave
                      </span>
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                  <p className="text-[#1A1D1A] mb-4">{request.reason}</p>
                  {request.status === 'pending' && (
                    <div className="flex gap-3">
                      <button
                        data-testid={`approve-${request._id}`}
                        onClick={() => handleStatusUpdate(request._id, 'approved')}
                        className="bg-[#4A7856] text-white hover:bg-[#3A6646] rounded-full px-4 py-2 font-medium transition-all flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        data-testid={`reject-${request._id}`}
                        onClick={() => handleStatusUpdate(request._id, 'rejected')}
                        className="bg-[#B84A4A] text-white hover:bg-[#A03A3A] rounded-full px-4 py-2 font-medium transition-all flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};