import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ALERT_STYLE = {
  red: { bg: 'bg-red-100 border-red-400 text-red-800', label: 'Low performance', icon: AlertTriangle },
  amber: { bg: 'bg-amber-100 border-amber-400 text-amber-800', label: 'Watchlist', icon: Clock },
  green: { bg: 'bg-emerald-100 border-emerald-400 text-emerald-800', label: 'On track', icon: CheckCircle },
};

export const AdminWardMonitor = () => {
  const [data, setData] = useState(null);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    axios.get(`${API_URL}/api/admin/ward-monitor?date=${date}`, { withCredentials: true }).then(({ data }) => setData(data));
  }, [date]);

  const wards = data?.wards || [];

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-ward-monitor-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Ward Monitoring</h2>
            <p className="text-[#5C665D] mt-2">Ward-wise collection progress with red-alert for low performers.</p>
          </div>
          <input data-testid="monitor-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wards.map((w) => {
            const style = ALERT_STYLE[w.alert] || ALERT_STYLE.amber;
            const Icon = style.icon;
            return (
              <div
                key={w.ward}
                data-testid={`ward-card-${w.ward}`}
                className={`rounded-xl border-2 p-5 shadow-sm ${style.bg}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg">{w.ward}</h3>
                  <span className="text-xs px-2 py-1 rounded-full bg-white/70 font-medium flex items-center gap-1">
                    <Icon className="w-3 h-3" /> {style.label}
                  </span>
                </div>
                <p className="text-4xl font-black mt-1">{w.coverage_pct}%</p>
                <p className="text-xs opacity-80">Coverage</p>
                <div className="h-2 bg-white/60 rounded-full mt-2 overflow-hidden">
                  <div className="h-2 bg-[#1E3F30]" style={{ width: `${Math.min(w.coverage_pct, 100)}%` }} />
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                  <div><b>{w.total_properties}</b> properties</div>
                  <div><b>{w.collected}</b> collected</div>
                  <div><b>{w.missed}</b> missed</div>
                  <div><b>{w.open_complaints}</b> complaints</div>
                </div>
              </div>
            );
          })}
          {wards.length === 0 && (
            <p className="text-[#5C665D] col-span-full text-center py-12">No ward data for {date}.</p>
          )}
        </div>
      </main>
    </div>
  );
};
