import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Trash2, Tag } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminDesignations = () => {
  const [designations, setDesignations] = useState([]);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('user-check');
  const [color, setColor] = useState('#1E3F30');

  const fetchData = async () => {
    const { data } = await axios.get(`${API_URL}/api/admin/designations`, { withCredentials: true });
    setDesignations(data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await axios.post(`${API_URL}/api/admin/designations`, { name, icon, color }, { withCredentials: true });
      toast.success('Designation created');
      setName('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
  };

  const handleDelete = async (n) => {
    if (!window.confirm(`Delete "${n}"?`)) return;
    await axios.delete(`${API_URL}/api/admin/designations/${encodeURIComponent(n)}`, { withCredentials: true });
    toast.success('Deleted');
    fetchData();
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-designations-page">
        <div className="mb-8">
          <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Designations</h2>
          <p className="text-[#5C665D] mt-2">Manage job roles for staff (Driver, Helper, Supervisor, etc.)</p>
        </div>

        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-[#E2E4DE] p-6 mb-6 shadow-sm flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-[#5C665D] mb-1">Name</label>
            <input
              data-testid="new-designation-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. MRF Operator"
              className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C665D] mb-1">Icon</label>
            <input
              data-testid="new-designation-icon"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="truck / user / package"
              className="w-40 border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C665D] mb-1">Color</label>
            <input
              data-testid="new-designation-color"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-14 h-10 border-2 border-[#E2E4DE] rounded-lg"
            />
          </div>
          <button
            data-testid="create-designation-btn"
            type="submit"
            className="bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-6 py-2.5 font-medium flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {designations.map((d) => (
            <div
              key={d.name}
              data-testid={`designation-card-${d.name}`}
              className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: d.color + '20' }}>
                  <Tag className="w-5 h-5" style={{ color: d.color }} />
                </div>
                <div>
                  <p className="font-bold text-[#1A1D1A]">{d.name}</p>
                  <p className="text-xs text-[#5C665D]">{d.icon}</p>
                </div>
              </div>
              <button
                data-testid={`delete-designation-${d.name}`}
                onClick={() => handleDelete(d.name)}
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
