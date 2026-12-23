import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Download, Home, Edit, Trash2 } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF, downloadExcel } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminCollections = () => {
  const [records, setRecords] = useState([]);
  const [wards, setWards] = useState([]);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [ward, setWard] = useState('');
  const [editing, setEditing] = useState(null);

  const fetchData = () => {
    const q = new URLSearchParams();
    if (date) q.append('date', date);
    if (ward) q.append('ward', ward);
    axios.get(`${API_URL}/api/admin/collections?${q}`, { withCredentials: true }).then(({ data }) => setRecords(data));
  };

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
  }, []);

  useEffect(() => { fetchData(); }, [date, ward]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this collection record?')) return;
    try {
      await axios.delete(`${API_URL}/api/admin/collections/${id}`, { withCredentials: true });
      toast.success('Deleted');
      fetchData();
    } catch {
      toast.error('Failed');
    }
  };

  const handleSaveEdit = async () => {
    try {
      await axios.put(`${API_URL}/api/admin/collections/${editing._id}`, {
        house_id: editing.house_id,
        ward: editing.ward,
        status: editing.status,
        waste_type: editing.waste_type,
      }, { withCredentials: true });
      toast.success('Updated');
      setEditing(null);
      fetchData();
    } catch {
      toast.error('Failed');
    }
  };

  const collected = records.filter((r) => r.status === 'collected').length;
  const notCollected = records.length - collected;

  const wardSummary = {};
  records.forEach((r) => {
    if (!wardSummary[r.ward]) wardSummary[r.ward] = { collected: 0, not_collected: 0 };
    wardSummary[r.ward][r.status === 'collected' ? 'collected' : 'not_collected']++;
  });

  const exportExcel = () => {
    const rows = records.map((r, i) => ({
      Sr: i + 1,
      Ward: r.ward,
      House: r.house_id,
      Employee: r.user_name,
      'Waste Type': r.waste_type,
      Status: r.status,
      Time: r.timestamp ? format(new Date(r.timestamp), 'HH:mm:ss') : '-',
    }));
    downloadExcel('House Collection Report', rows, `collections_${date}`);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-collections-page">
        <div className="mb-8 flex items-end justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">House Collection</h2>
            <p className="text-[#5C665D] mt-2">Ward-wise household waste collection tracking.</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              data-testid="collections-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
            />
            <select
              data-testid="collections-ward"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
            >
              <option value="">All Wards</option>
              {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
            </select>
            <button
              data-testid="collections-export-excel"
              onClick={exportExcel}
              className="bg-[#2C5C46] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Excel
            </button>
            <button
              data-testid="collections-export-pdf"
              onClick={() => {
                const q = new URLSearchParams();
                if (date) q.append('date', date);
                if (ward) q.append('ward', ward);
                downloadBackendPDF(`/api/admin/reports/collections.pdf?${q}`, `collections_${date}.pdf`);
              }}
              className="bg-[#B84A4A] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <p className="text-xs text-[#5C665D] uppercase tracking-wide">Total Entries</p>
            <p className="text-3xl font-black text-[#1E3F30]" data-testid="total-collections">{records.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <p className="text-xs text-[#5C665D] uppercase tracking-wide">Collected</p>
            <p className="text-3xl font-black text-emerald-600">{collected}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
            <p className="text-xs text-[#5C665D] uppercase tracking-wide">Not Collected</p>
            <p className="text-3xl font-black text-[#B84A4A]">{notCollected}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {Object.entries(wardSummary).map(([w, s]) => {
            const total = s.collected + s.not_collected;
            const pct = total ? Math.round((s.collected / total) * 100) : 0;
            return (
              <div key={w} className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
                <p className="font-bold text-[#1A1D1A]">{w}</p>
                <div className="w-full h-2 bg-[#E2E4DE] rounded-full overflow-hidden mt-2">
                  <div className="h-2 bg-[#1E3F30]" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-[#5C665D] mt-1">{s.collected}/{total} collected ({pct}%)</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7F7F4] text-[#5C665D]">
              <tr>
                <th className="px-4 py-3 text-left">Ward</th>
                <th className="px-4 py-3 text-left">House</th>
                <th className="px-4 py-3 text-left">Collected By</th>
                <th className="px-4 py-3 text-left">Waste Type</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Time</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r._id || i} className="border-t border-[#E2E4DE]" data-testid={`collection-row-${i}`}>
                  <td className="px-4 py-3 font-medium">{r.ward}</td>
                  <td className="px-4 py-3">{r.house_id}</td>
                  <td className="px-4 py-3">{r.user_name}</td>
                  <td className="px-4 py-3 capitalize">{r.waste_type}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${r.status === 'collected' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">{r.timestamp ? format(new Date(r.timestamp), 'HH:mm:ss') : '-'}</td>
                  <td className="px-4 py-3 flex items-center gap-1">
                    <button
                      data-testid={`collection-edit-${i}`}
                      onClick={() => setEditing({ ...r })}
                      className="text-[#2C5C46] hover:bg-[#2C5C46]/10 p-1 rounded"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      data-testid={`collection-delete-${i}`}
                      onClick={() => handleDelete(r._id)}
                      className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-[#5C665D]">
                  <Home className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  No collections for selected date.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {editing && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setEditing(null)}>
            <div className="bg-white rounded-xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()} data-testid="collection-edit-modal">
              <h3 className="text-xl font-black text-[#1E3F30] mb-4">Edit Collection</h3>
              <div className="space-y-3">
                <select value={editing.ward} onChange={(e) => setEditing({ ...editing, ward: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
                </select>
                <input value={editing.house_id} onChange={(e) => setEditing({ ...editing, house_id: e.target.value })} placeholder="House ID" className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <select value={editing.waste_type} onChange={(e) => setEditing({ ...editing, waste_type: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="wet">Wet</option><option value="dry">Dry</option><option value="mixed">Mixed</option>
                </select>
                <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="collected">Collected</option><option value="not_collected">Not Collected</option>
                </select>
                <div className="flex gap-3 pt-2">
                  <button data-testid="save-collection-edit" onClick={handleSaveEdit} className="flex-1 bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-6 py-3 font-medium">Save</button>
                  <button onClick={() => setEditing(null)} className="bg-[#E2E4DE] rounded-full px-6 py-3 font-medium">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
