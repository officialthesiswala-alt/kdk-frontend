import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Trash2, Building2 } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminWards = () => {
  const [wards, setWards] = useState([]);
  const [name, setName] = useState('');

  const fetchData = async () => {
    const { data } = await axios.get(`${API_URL}/api/wards`, { withCredentials: true });
    setWards(data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await axios.post(`${API_URL}/api/admin/wards`, { name }, { withCredentials: true });
      toast.success('Ward added');
      setName('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
  };

  const handleDelete = async (n) => {
    if (!window.confirm(`Delete "${n}"?`)) return;
    await axios.delete(`${API_URL}/api/admin/wards/${encodeURIComponent(n)}`, { withCredentials: true });
    toast.success('Deleted');
    fetchData();
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-wards-page">
        <div className="mb-8">
          <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Wards</h2>
          <p className="text-[#5C665D] mt-2">Area segregation for route assignment and collection tracking.</p>
        </div>

        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-[#E2E4DE] p-6 mb-6 shadow-sm flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#5C665D] mb-1">Ward Name</label>
            <input
              data-testid="new-ward-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ward 11 / Sector 21"
              className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
            />
          </div>
          <button
            data-testid="create-ward-btn"
            type="submit"
            className="bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-6 py-2.5 font-medium flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Ward
          </button>
        </form>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wards.map((w) => (
            <div
              key={w.name}
              data-testid={`ward-card-${w.name}`}
              className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-[#2C5C46]" />
                <p className="font-bold text-[#1A1D1A]">{w.name}</p>
              </div>
              <button
                data-testid={`delete-ward-${w.name}`}
                onClick={() => handleDelete(w.name)}
                className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-2 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
