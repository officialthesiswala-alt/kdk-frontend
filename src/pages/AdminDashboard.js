import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { format, subDays, subMonths, subYears, startOfYear, endOfYear, startOfMonth, endOfMonth } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { Users, Calendar, FileText, AlertCircle, Home, Truck, Recycle, Wallet } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const TODAY = new Date();

const PRESETS = [
  { label: '7d', fn: () => ({ start: format(subDays(TODAY, 6), 'yyyy-MM-dd'), end: format(TODAY, 'yyyy-MM-dd') }) },
  { label: '30d', fn: () => ({ start: format(subDays(TODAY, 29), 'yyyy-MM-dd'), end: format(TODAY, 'yyyy-MM-dd') }) },
  { label: 'This Month', fn: () => ({ start: format(startOfMonth(TODAY), 'yyyy-MM-dd'), end: format(endOfMonth(TODAY), 'yyyy-MM-dd') }) },
  { label: 'Last 3 Months', fn: () => ({ start: format(subMonths(TODAY, 3), 'yyyy-MM-dd'), end: format(TODAY, 'yyyy-MM-dd') }) },
  { label: 'This Year', fn: () => ({ start: format(startOfYear(TODAY), 'yyyy-MM-dd'), end: format(endOfYear(TODAY), 'yyyy-MM-dd') }) },
  { label: 'Last 1 Year', fn: () => ({ start: format(subYears(TODAY, 1), 'yyyy-MM-dd'), end: format(TODAY, 'yyyy-MM-dd') }) },
];

const STAT_CARDS = [
  { key: 'attendance', label: 'Attendance', color: '#1E3F30', Icon: Calendar },
  { key: 'collections', label: 'Collections', color: '#2C5C46', Icon: Home },
  { key: 'missed', label: 'Missed Houses', color: '#B84A4A', Icon: AlertCircle },
  { key: 'complaints', label: 'Complaints', color: '#D48C70', Icon: FileText },
];

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [liveCounters, setLiveCounters] = useState({});

  const [start, setStart] = useState(format(subDays(TODAY, 29), 'yyyy-MM-dd'));
  const [end, setEnd] = useState(format(TODAY, 'yyyy-MM-dd'));
  const [range, setRange] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/api/admin/dashboard-stats`, { withCredentials: true }).then(({ data }) => setStats(data)).catch(() => {});
    const fetchLive = () => axios.get(`${API_URL}/api/admin/location/live-enhanced`, { withCredentials: true })
      .then(({ data }) => setLiveCounters(data.counters || {})).catch(() => {});
    fetchLive();
    const id = setInterval(fetchLive, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    axios.get(`${API_URL}/api/admin/dashboard/range?start=${start}&end=${end}`, { withCredentials: true })
      .then(({ data }) => setRange(data))
      .catch(() => setRange(null));
  }, [start, end]);

  const mrf = stats?.mrf_stats || {};
  const mrfPie = [
    { name: 'Compost', value: mrf.total_compost || 0 },
    { name: 'Recyclable', value: mrf.total_recyclable || 0 },
    { name: 'Landfill', value: mrf.total_landfill || 0 },
  ].filter((x) => x.value > 0);

  const dailyData = range?.daily || [];
  const monthlyData = range?.monthly || [];
  const totals = range?.totals || {};

  const revenueData = useMemo(() => monthlyData.filter((m) => m.billed || m.paid), [monthlyData]);

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-dashboard-page">
        <div className="mb-6">
          <div className="flex items-center justify-between gap-4"><h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Dashboard</h2><a href="/admin/vts" className="px-5 py-2.5 rounded-full bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold shadow-sm transition-colors">VTS System</a></div>
          <p className="text-[#5C665D] mt-2">{(new Date().getHours() < 12 ? "Good Morning" : new Date().getHours() < 17 ? "Good Afternoon" : "Good Evening")}, {user?.name || "Admin"}</p>
        </div>

        {/* Date range picker */}
        <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm mb-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                data-testid={`preset-${p.label.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => { const r = p.fn(); setStart(r.start); setEnd(r.end); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#F7F7F4] hover:bg-[#E2E4DE] text-[#1E3F30]"
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <label className="text-xs text-[#5C665D]">From</label>
            <input data-testid="range-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white text-sm" />
            <label className="text-xs text-[#5C665D]">To</label>
            <input data-testid="range-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white text-sm" />
          </div>
        </div>

        {/* Live summary */}
        <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm mb-6">
          <h3 className="font-bold text-[#1A1D1A] mb-3 flex items-center gap-2"><Truck className="w-4 h-4" /> Field Team - Live</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-[#F7F7F4] rounded-lg p-3 text-center"><p className="text-xs text-[#5C665D]">Online</p><p className="text-2xl font-black text-emerald-600">{liveCounters.online || 0}</p></div>
            <div className="bg-[#F7F7F4] rounded-lg p-3 text-center"><p className="text-xs text-[#5C665D]">Idle 15m+</p><p className="text-2xl font-black text-amber-600">{liveCounters.idle_15min || 0}</p></div>
            <div className="bg-[#F7F7F4] rounded-lg p-3 text-center"><p className="text-xs text-[#5C665D]">Offline</p><p className="text-2xl font-black text-gray-500">{liveCounters.offline || 0}</p></div>
            <div className="bg-[#F7F7F4] rounded-lg p-3 text-center"><p className="text-xs text-[#5C665D]">Speeding</p><p className="text-2xl font-black text-red-600">{liveCounters.speeding || 0}</p></div>
          </div>
        </div>

        {/* Range Totals */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
          {STAT_CARDS.map(({ key, label, color, Icon }) => (
            <div key={key} className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2"><Icon className="w-5 h-5" style={{ color }} /></div>
              <p className="text-xs text-[#5C665D]">{label}</p>
              <p className="text-3xl font-black" style={{ color }} data-testid={`range-total-${key}`}>{totals[key] || 0}</p>
            </div>
          ))}
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2"><Wallet className="w-5 h-5 text-[#B84A4A]" /></div>
            <p className="text-xs text-[#5C665D]">Revenue</p>
            <p className="text-2xl font-black text-[#B84A4A]" data-testid="range-total-revenue">Rs. {(totals.revenue || 0).toFixed(0)}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2"><Users className="w-5 h-5 text-[#2C5C46]" /></div>
            <p className="text-xs text-[#5C665D]">Employees</p>
            <p className="text-3xl font-black text-[#2C5C46]">{stats?.total_employees || 0}</p>
          </div>
        </div>

        {/* Charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1D1A] mb-3">Attendance & Collections ({start} â†’ {end})</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="attendance" stroke="#1E3F30" fill="#1E3F30" fillOpacity={0.4} />
                <Area type="monotone" dataKey="collections" stroke="#2C5C46" fill="#2C5C46" fillOpacity={0.4} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1D1A] mb-3">Complaints vs Missed Houses</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="complaints" fill="#B84A4A" />
                <Bar dataKey="missed" fill="#D48C70" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1D1A] mb-3">Monthly Revenue Trend</h3>
            {revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="billed" stroke="#1E3F30" strokeWidth={2} />
                  <Line type="monotone" dataKey="paid" stroke="#B84A4A" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[260px] flex items-center justify-center text-[#5C665D] text-sm">
                <Wallet className="w-8 h-8 mr-2 opacity-40" /> No bill data in selected range
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1D1A] mb-3">MRF Output in Range</h3>
            {range?.mrf && (range.mrf.compost || range.mrf.recycled || range.mrf.landfill) ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Compost', value: range.mrf.compost },
                      { name: 'Recyclable', value: range.mrf.recycled },
                      { name: 'Landfill', value: range.mrf.landfill },
                    ].filter((x) => x.value > 0)}
                    dataKey="value" nameKey="name" outerRadius={90} label
                  >
                    <Cell fill="#1E3F30" /><Cell fill="#4A7856" /><Cell fill="#B84A4A" />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[260px] flex items-center justify-center text-[#5C665D] text-sm">
                <Recycle className="w-8 h-8 mr-2 opacity-40" /> No MRF data
              </div>
            )}
          </div>
        </div>

        {/* MRF today pie retained */}
        {mrfPie.length > 0 && (
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1D1A] mb-3">MRF â€” Today's Output</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={mrfPie} dataKey="value" nameKey="name" outerRadius={80} label>
                  <Cell fill="#1E3F30" /><Cell fill="#4A7856" /><Cell fill="#B84A4A" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </main>
    </div>
  );
};
