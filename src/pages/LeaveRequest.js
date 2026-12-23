import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const LeaveRequest = () => {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [requests, setRequests] = useState([]);
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: '',
    leave_type: 'sick'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/leave-requests/my-requests`, {
        withCredentials: true
      });
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/leave-requests`, formData, {
        withCredentials: true
      });
      toast.success('Leave request submitted!');
      setShowForm(false);
      setFormData({ start_date: '', end_date: '', reason: '', leave_type: 'sick' });
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit request');
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return 'bg-[#4A7856]/10 text-[#4A7856]';
      case 'rejected': return 'bg-[#B84A4A]/10 text-[#B84A4A]';
      default: return 'bg-[#D48C70]/10 text-[#D48C70]';
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4]">
      <header className="glass-morphic bg-[#F7F7F4]/80 sticky top-0 z-50 border-b border-[#E2E4DE]/50 backdrop-blur-xl">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              data-testid="back-btn"
              onClick={() => navigate('/')}
              className="text-[#1E3F30] hover:text-[#2C5C46] transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-black tracking-tight text-[#1E3F30]">Leave Requests</h1>
          </div>
          <button
            data-testid="new-leave-request-btn"
            onClick={() => setShowForm(!showForm)}
            className="bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-4 py-2 font-medium transition-all shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New
          </button>
        </div>
      </header>

      <main className="px-4 py-8">
        {showForm && (
          <div className="bg-white rounded-2xl border border-[#E2E4DE] p-6 shadow-sm mb-6">
            <h2 className="text-xl font-bold text-[#1A1D1A] mb-4">New Leave Request</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                  Leave Type
                </label>
                <select
                  data-testid="leave-type-select"
                  value={formData.leave_type}
                  onChange={(e) => setFormData({...formData, leave_type: e.target.value})}
                  className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                >
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="annual">Annual Leave</option>
                  <option value="emergency">Emergency Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    Start Date
                  </label>
                  <input
                    data-testid="leave-start-date-input"
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    End Date
                  </label>
                  <input
                    data-testid="leave-end-date-input"
                    type="date"
                    required
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                  Reason
                </label>
                <textarea
                  data-testid="leave-reason-textarea"
                  required
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  className="bg-transparent border-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none p-2 w-full text-[#1A1D1A] transition-colors rounded-lg"
                />
              </div>
              <div className="flex gap-3">
                <button
                  data-testid="submit-leave-request-btn"
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-3 font-medium transition-all shadow-sm disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Request'}
                </button>
                <button
                  data-testid="cancel-leave-request-btn"
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-[#E2E4DE] text-[#1A1D1A] hover:bg-[#D1D4CC] rounded-full px-6 py-3 font-medium transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 mx-auto text-[#88A08A] mb-4" />
              <p className="text-[#5C665D]">No leave requests yet</p>
            </div>
          ) : (
            requests.map((request) => (
              <div
                key={request._id}
                data-testid={`leave-request-${request._id}`}
                className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#88A08A]">
                      {request.leave_type} Leave
                    </span>
                    <p className="font-bold text-lg text-[#1A1D1A] mt-1">
                      {format(new Date(request.start_date), 'MMM dd')} - {format(new Date(request.end_date), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${getStatusColor(request.status)}`}>
                    {request.status}
                  </span>
                </div>
                <p className="text-sm text-[#5C665D]">{request.reason}</p>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};