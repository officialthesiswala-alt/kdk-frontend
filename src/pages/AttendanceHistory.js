import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AttendanceHistory = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/attendance/my-records`, {
        withCredentials: true
      });
      setRecords(data);
    } catch (error) {
      console.error('Error fetching records:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4]">
      <header className="glass-morphic bg-[#F7F7F4]/80 sticky top-0 z-50 border-b border-[#E2E4DE]/50 backdrop-blur-xl">
        <div className="px-4 py-4 flex items-center gap-4">
          <button
            data-testid="back-btn"
            onClick={() => navigate('/')}
            className="text-[#1E3F30] hover:text-[#2C5C46] transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-black tracking-tight text-[#1E3F30]">Attendance History</h1>
        </div>
      </header>

      <main className="px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E3F30]"></div>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="w-16 h-16 mx-auto text-[#88A08A] mb-4" />
            <p className="text-[#5C665D]">No attendance records found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record, index) => (
              <div
                key={index}
                data-testid={`attendance-record-${index}`}
                className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-lg text-[#1A1D1A]">
                    {format(new Date(record.date), 'MMM dd, yyyy')}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#4A7856]/10 text-[#4A7856]">
                    {record.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-[#5C665D] block">Check-in</span>
                    <span className="font-medium text-[#1A1D1A]">
                      {record.check_in ? new Date(record.check_in).toLocaleTimeString() : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5C665D] block">Check-out</span>
                    <span className="font-medium text-[#1A1D1A]">
                      {record.check_out ? new Date(record.check_out).toLocaleTimeString() : '-'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};