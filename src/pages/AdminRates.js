import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const EMPTY = { property_type: '', monthly_rate: 0, description: '' };

export const AdminRates = () => {
  const [rates, setRates] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const fetchData = async () => {
    const { data } = await axios.get(`${API_URL}/api/admin/rates`, { withCredentials: true });
    setRates(data);
  };
  useEffect(() => { fetchData(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await axios.put(`${API_URL}/api/admin/rates/${editing._id}`, form, { withCredentials: true });
      else await axios.post(`${API_URL}/api/admin/rates`, form, { withCredentials: true });
      toast.success(editing ? 'Updated' : 'Added');
      setShowForm(false); setEditing(null); setForm(EMPTY); fetchData();
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete rate?')) return;
    await axios.delete(`${API_URL}/api/admin/rates/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchData();
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-rates-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Rate List</h2>
            <p className="text-[#5C665D] mt-2">User charge rates by property type.</p>
          </div>
          <button
            data-testid="new-rate-btn"
            onClick={() => { setEditing(null); setForm(EMPTY); setShowForm(true); }}
            className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
          ><Plus className="w-4 h-4" /> New Rate</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rates.map((r) => (
            <div key={r._id} data-testid={`rate-card-${r._id}`} className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-[#1A1D1A] capitalize">{r.property_type}</p>
                  <p className="text-3xl font-black text-[#1E3F30] mt-1">Rs. {r.monthly_rate}</p>
                  <p className="text-xs text-[#5C665D] mt-1">{r.description || '—'}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(r); setForm(r); setShowForm(true); }} className="text-[#2C5C46] hover:bg-[#2C5C46]/10 p-1 rounded"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => del(r._id)} className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
          {rates.length === 0 && (
            <p className="text-[#5C665D] col-span-full">No rates defined yet.</p>
          )}
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
            <div className="bg-white rounded-xl p-6 max-w-md w-full" onClick={(ev) => ev.stopPropagation()} data-testid="rate-form-modal">
              <h3 className="text-2xl font-black text-[#1E3F30] mb-4">{editing ? 'Edit Rate' : 'New Rate'}</h3>
              <form onSubmit={submit} className="space-y-3">
                <input data-testid="rate-type" required placeholder="Property type (residential / commercial / …)" value={form.property_type} onChange={(e) => setForm({ ...form, property_type: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <input data-testid="rate-amount" type="number" step="0.01" required placeholder="Monthly rate" value={form.monthly_rate} onChange={(e) => setForm({ ...form, monthly_rate: parseFloat(e.target.value) || 0 })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <div className="flex gap-3 pt-2">
                  <button data-testid="rate-submit" type="submit" className="flex-1 bg-[#1E3F30] text-white rounded-full py-3 font-medium">{editing ? 'Update' : 'Save'}</button>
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
