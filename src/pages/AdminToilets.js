import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Search, Building2 } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const EMPTY = {
  toilet_id: '', name: '', ward: '', area: '',
  toilet_type: 'public', gender: 'both', seats: 0,
};

export const AdminToilets = () => {
  const [items, setItems] = useState([]);
  const [wards, setWards] = useState([]);
  const [wardFilter, setWardFilter] = useState('');
  const [q, setQ] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const fetchData = async () => {
    const params = new URLSearchParams();
    if (wardFilter) params.append('ward', wardFilter);
    if (q) params.append('q', q);
    const { data } = await axios.get(`${API_URL}/api/admin/toilets?${params}`, { withCredentials: true });
    setItems(data);
  };

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
    fetchData();
  }, [wardFilter]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.put(`${API_URL}/api/admin/toilets/${editing._id}`, form, { withCredentials: true });
        toast.success('Toilet updated');
      } else {
        await axios.post(`${API_URL}/api/admin/toilets`, form, { withCredentials: true });
        toast.success('Toilet registered');
      }
      setShowForm(false); setEditing(null); setForm(EMPTY);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this toilet?')) return;
    await axios.delete(`${API_URL}/api/admin/toilets/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchData();
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-toilets-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Public Toilets</h2>
            <p className="text-[#5C665D] mt-2">Registered toilets under Swachh Bharat. Each toilet gets a kiosk feedback URL.</p>
          </div>
          <button
            data-testid="new-toilet-btn"
            onClick={() => { setEditing(null); setForm(EMPTY); setShowForm(true); }}
            className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
          ><Plus className="w-4 h-4" /> Add Toilet</button>
        </div>

        <div className="bg-white border border-[#E2E4DE] rounded-xl p-4 mb-4 flex flex-wrap items-center gap-3">
          <Search className="w-5 h-5 text-[#88A08A]" />
          <input
            data-testid="toilets-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
            placeholder="Search by Toilet ID / Name / Area"
            className="flex-1 min-w-[200px] border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
          />
          <select
            data-testid="toilets-ward-filter"
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
          >
            <option value="">All Wards</option>
            {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
          </select>
          <button
            data-testid="toilets-search-btn"
            onClick={fetchData}
            className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium"
          >Search</button>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E4DE] overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-[#F7F7F4] text-[#5C665D]">
              <tr>
                <th className="px-3 py-3 text-left">Toilet ID</th>
                <th className="px-3 py-3 text-left">Name</th>
                <th className="px-3 py-3 text-left">Ward</th>
                <th className="px-3 py-3 text-left">Area</th>
                <th className="px-3 py-3 text-left">Type</th>
                <th className="px-3 py-3 text-left">Gender</th>
                <th className="px-3 py-3 text-right">Seats</th>
                <th className="px-3 py-3 text-left">Kiosk URL</th>
                <th className="px-3 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((t, i) => {
                const kiosk = `${window.location.origin}/kiosk/feedback/${t.toilet_id}`;
                return (
                  <tr key={t._id} data-testid={`toilet-row-${i}`} className="border-t border-[#E2E4DE]">
                    <td className="px-3 py-3 font-medium">{t.toilet_id}</td>
                    <td className="px-3 py-3">{t.name}</td>
                    <td className="px-3 py-3">{t.ward}</td>
                    <td className="px-3 py-3">{t.area}</td>
                    <td className="px-3 py-3 capitalize">{t.toilet_type}</td>
                    <td className="px-3 py-3 capitalize">{t.gender}</td>
                    <td className="px-3 py-3 text-right">{t.seats}</td>
                    <td className="px-3 py-3">
                      <button
                        data-testid={`kiosk-copy-${i}`}
                        onClick={() => { navigator.clipboard.writeText(kiosk); toast.success('Kiosk URL copied'); }}
                        className="text-[#2C5C46] text-xs hover:underline"
                        title={kiosk}
                      >Copy URL</button>
                    </td>
                    <td className="px-3 py-3 flex gap-1">
                      <button
                        data-testid={`toilet-edit-${i}`}
                        onClick={() => { setEditing(t); setForm({ ...EMPTY, ...t }); setShowForm(true); }}
                        className="text-[#2C5C46] p-1"
                      ><Edit className="w-4 h-4" /></button>
                      <button
                        data-testid={`toilet-delete-${i}`}
                        onClick={() => remove(t._id)}
                        className="text-[#B84A4A] p-1"
                      ><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr><td colSpan={9} className="text-center py-12 text-[#5C665D]">
                  <Building2 className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  No toilets yet. Click "Add Toilet" to register.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
            <div className="bg-white rounded-xl p-6 max-w-xl w-full" onClick={(ev) => ev.stopPropagation()} data-testid="toilet-form-modal">
              <h3 className="text-2xl font-black text-[#1E3F30] mb-4">{editing ? 'Edit Toilet' : 'Register Toilet'}</h3>
              <form onSubmit={submit} className="grid grid-cols-2 gap-3">
                <input data-testid="f-toilet-id" required placeholder="Toilet ID (e.g. T-001)" value={form.toilet_id} onChange={(e) => setForm({ ...form, toilet_id: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <input data-testid="f-name" required placeholder="Name / Landmark" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <select required value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="">Select Ward</option>
                  {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
                </select>
                <input placeholder="Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <select value={form.toilet_type} onChange={(e) => setForm({ ...form, toilet_type: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="public">Public</option>
                  <option value="community">Community</option>
                  <option value="school">School</option>
                </select>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="both">Both</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
                <input type="number" min="0" placeholder="Seats" value={form.seats} onChange={(e) => setForm({ ...form, seats: parseInt(e.target.value) || 0 })} className="col-span-2 border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <div className="col-span-2 flex gap-3 pt-2">
                  <button data-testid="f-submit" type="submit" className="flex-1 bg-[#1E3F30] text-white rounded-full py-3 font-medium">{editing ? 'Update' : 'Register'}</button>
                  <button type="button" onClick={() => setShowForm(false)} className="bg-[#E2E4DE] rounded-full px-6 py-3 font-medium">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
