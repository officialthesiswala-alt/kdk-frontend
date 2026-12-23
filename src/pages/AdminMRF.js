import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Download, Recycle, Edit, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF, downloadExcel } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const PIE_COLORS = ['#1E3F30', '#4A7856', '#88A08A', '#B84A4A', '#D48C70'];

const FIELD_LABELS = {
  incoming_waste_kg: 'Incoming', wet_waste_kg: 'Wet', dry_waste_kg: 'Dry',
  mixed_waste_kg: 'Mixed', compost_kg: 'Compost', recyclable_kg: 'Recyclable',
  landfill_kg: 'Landfill',
};

export const AdminMRF = () => {
  const [entries, setEntries] = useState([]);
  const [date, setDate] = useState('');
  const [editing, setEditing] = useState(null);

  const fetchData = () => {
    const q = date ? `?date=${date}` : '';
    axios.get(`${API_URL}/api/admin/mrf${q}`, { withCredentials: true }).then(({ data }) => setEntries(data));
  };
  useEffect(() => { fetchData(); }, [date]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this MRF entry?')) return;
    try {
      await axios.delete(`${API_URL}/api/admin/mrf/${id}`, { withCredentials: true });
      toast.success('Deleted');
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const handleSaveEdit = async () => {
    try {
      const payload = Object.fromEntries(Object.keys(FIELD_LABELS).map((k) => [k, parseFloat(editing[k] || 0)]));
      await axios.put(`${API_URL}/api/admin/mrf/${editing._id}`, payload, { withCredentials: true });
      toast.success('Updated');
      setEditing(null);
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const totals = entries.reduce((acc, e) => {
    acc.incoming += (e.incoming_waste_kg || 0);
    acc.wet += (e.wet_waste_kg || 0);
    acc.dry += (e.dry_waste_kg || 0);
    acc.mixed += (e.mixed_waste_kg || 0);
    acc.compost += (e.compost_kg || 0);
    acc.recyclable += (e.recyclable_kg || 0);
    acc.landfill += (e.landfill_kg || 0);
    return acc;
  }, { incoming: 0, wet: 0, dry: 0, mixed: 0, compost: 0, recyclable: 0, landfill: 0 });

  const pieData = [
    { name: 'Compost', value: totals.compost },
    { name: 'Recyclable', value: totals.recyclable },
    { name: 'Landfill', value: totals.landfill },
  ].filter((x) => x.value > 0);

  const trend = entries.slice().reverse().slice(-14).map((e) => ({
    date: e.date,
    incoming: e.incoming_waste_kg || 0,
    compost: e.compost_kg || 0,
    landfill: e.landfill_kg || 0,
  }));

  const exportExcel = () => {
    downloadExcel('MRF Processing Report', entries, `mrf_${date || 'all'}`);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-mrf-page">
        <div className="mb-8 flex items-end justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">MRF Processing</h2>
            <p className="text-[#5C665D] mt-2">Material Recovery Facility inflow/outflow tracking.</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              data-testid="mrf-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
            />
            <button
              data-testid="mrf-export-excel"
              onClick={exportExcel}
              className="bg-[#2C5C46] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Excel
            </button>
            <button
              data-testid="mrf-export-pdf"
              onClick={() => downloadBackendPDF(`/api/admin/reports/mrf.pdf${date ? `?date=${date}` : ''}`, `mrf_${date || 'all'}.pdf`)}
              className="bg-[#B84A4A] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            ['Incoming', totals.incoming, '#1E3F30'],
            ['Compost', totals.compost, '#4A7856'],
            ['Recyclable', totals.recyclable, '#88A08A'],
            ['Landfill', totals.landfill, '#B84A4A'],
          ].map(([l, v, c]) => (
            <div key={l} className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
              <p className="text-xs text-[#5C665D] uppercase tracking-wide">{l}</p>
              <p className="text-2xl font-black" style={{ color: c }}>{v.toFixed(1)} kg</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1D1A] mb-4">Waste Distribution</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1D1A] mb-4">Recent Trend</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="incoming" fill="#1E3F30" />
                <Bar dataKey="compost" fill="#4A7856" />
                <Bar dataKey="landfill" fill="#B84A4A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7F7F4] text-[#5C665D]">
              <tr>
                <th className="px-3 py-3 text-left">Date</th>
                <th className="px-3 py-3 text-left">Operator</th>
                <th className="px-3 py-3 text-right">Incoming</th>
                <th className="px-3 py-3 text-right">Wet</th>
                <th className="px-3 py-3 text-right">Dry</th>
                <th className="px-3 py-3 text-right">Mixed</th>
                <th className="px-3 py-3 text-right">Compost</th>
                <th className="px-3 py-3 text-right">Recyclable</th>
                <th className="px-3 py-3 text-right">Landfill</th>
                <th className="px-3 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={e._id || i} className="border-t border-[#E2E4DE]" data-testid={`mrf-row-${i}`}>
                  <td className="px-3 py-3">{e.date}</td>
                  <td className="px-3 py-3">{e.user_name}</td>
                  <td className="px-3 py-3 text-right">{e.incoming_waste_kg || 0}</td>
                  <td className="px-3 py-3 text-right">{e.wet_waste_kg || 0}</td>
                  <td className="px-3 py-3 text-right">{e.dry_waste_kg || 0}</td>
                  <td className="px-3 py-3 text-right">{e.mixed_waste_kg || 0}</td>
                  <td className="px-3 py-3 text-right">{e.compost_kg || 0}</td>
                  <td className="px-3 py-3 text-right">{e.recyclable_kg || 0}</td>
                  <td className="px-3 py-3 text-right">{e.landfill_kg || 0}</td>
                  <td className="px-3 py-3 flex items-center gap-1">
                    <button
                      data-testid={`mrf-edit-${i}`}
                      onClick={() => setEditing({ ...e })}
                      className="text-[#2C5C46] hover:bg-[#2C5C46]/10 p-1 rounded"
                    ><Edit className="w-4 h-4" /></button>
                    <button
                      data-testid={`mrf-delete-${i}`}
                      onClick={() => handleDelete(e._id)}
                      className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"
                    ><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr><td colSpan={10} className="text-center py-12 text-[#5C665D]">
                  <Recycle className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  No MRF entries yet.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {editing && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setEditing(null)}>
            <div className="bg-white rounded-xl p-6 max-w-md w-full" onClick={(ev) => ev.stopPropagation()} data-testid="mrf-edit-modal">
              <h3 className="text-xl font-black text-[#1E3F30] mb-4">Edit MRF Entry ({editing.date})</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(FIELD_LABELS).map(([k, label]) => (
                  <div key={k}>
                    <label className="block text-xs font-medium text-[#5C665D] mb-1">{label} (kg)</label>
                    <input
                      type="number" step="0.1"
                      value={editing[k] ?? 0}
                      onChange={(ev) => setEditing({ ...editing, [k]: ev.target.value })}
                      className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <button data-testid="save-mrf-edit" onClick={handleSaveEdit} className="flex-1 bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-6 py-3 font-medium">Save</button>
                <button onClick={() => setEditing(null)} className="bg-[#E2E4DE] rounded-full px-6 py-3 font-medium">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
