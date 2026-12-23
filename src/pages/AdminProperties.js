import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Search, Upload, Home, Download } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadExcel } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const EMPTY = { house_id: '', owner_name: '', phone: '', ward: '', area: '', property_type: 'residential', monthly_rate: 0 };

export const AdminProperties = () => {
  const [items, setItems] = useState([]);
  const [wards, setWards] = useState([]);
  const [rates, setRates] = useState([]);
  const [wardFilter, setWardFilter] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const fileRef = useRef(null);

  const fetchData = async () => {
    const params = new URLSearchParams();
    if (wardFilter) params.append('ward', wardFilter);
    if (q) params.append('q', q);
    const { data } = await axios.get(`${API_URL}/api/admin/properties?${params}`, { withCredentials: true });
    setItems(data);
  };
  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
    axios.get(`${API_URL}/api/admin/rates`, { withCredentials: true }).then(({ data }) => setRates(data));
  }, []);
  useEffect(() => { fetchData(); }, [wardFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.put(`${API_URL}/api/admin/properties/${editing._id}`, form, { withCredentials: true });
        toast.success('Property updated');
      } else {
        await axios.post(`${API_URL}/api/admin/properties`, form, { withCredentials: true });
        toast.success('Property added');
      }
      setShowForm(false); setEditing(null); setForm(EMPTY);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property?')) return;
    await axios.delete(`${API_URL}/api/admin/properties/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchData();
  };

  const handleBulk = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const { data } = await axios.post(`${API_URL}/api/admin/properties/bulk`, fd, { withCredentials: true });
      toast.success(`Imported ${data.inserted}, errors: ${data.errors.length}`);
      fetchData();
    } catch (err) {
      toast.error('Bulk upload failed');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleTypeChange = (type) => {
    const rate = rates.find((r) => r.property_type === type);
    setForm({ ...form, property_type: type, monthly_rate: rate ? rate.monthly_rate : form.monthly_rate });
  };

  const exportExcel = () => {
    downloadExcel('Properties', items.map((p, i) => ({
      Sr: i + 1, 'House ID': p.house_id, Owner: p.owner_name, Phone: p.phone,
      Ward: p.ward, Area: p.area, Type: p.property_type, 'Rate (Rs.)': p.monthly_rate,
    })), 'properties');
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-properties-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Property Management</h2>
            <p className="text-[#5C665D] mt-2">Household registry for user charge billing.</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              data-testid="new-property-btn"
              onClick={() => { setEditing(null); setForm(EMPTY); setShowForm(true); }}
              className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
            ><Plus className="w-4 h-4" /> Add Property</button>
            <label className="bg-[#2C5C46] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" /> Bulk Upload (Excel)
              <input data-testid="bulk-upload-input" type="file" ref={fileRef} onChange={handleBulk} accept=".xlsx,.xls" className="hidden" />
            </label>
            <button
              data-testid="properties-export-excel"
              onClick={exportExcel}
              className="bg-[#88A08A] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
            ><Download className="w-4 h-4" /> Excel</button>
          </div>
        </div>

        <div className="bg-white border border-[#E2E4DE] rounded-xl p-4 mb-4 flex flex-wrap items-center gap-3">
          <Search className="w-5 h-5 text-[#88A08A]" />
          <input
            data-testid="properties-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
            placeholder="Search by House ID / Owner / Area / Phone"
            className="flex-1 min-w-[200px] border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
          />
          <select
            data-testid="properties-ward-filter"
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
          >
            <option value="">All Wards</option>
            {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
          </select>
          <button
            data-testid="properties-search-btn"
            onClick={fetchData}
            className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium"
          >Search</button>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead className="bg-[#F7F7F4] text-[#5C665D]">
              <tr>
                <th className="px-3 py-3 text-left">House ID</th>
                <th className="px-3 py-3 text-left">Owner</th>
                <th className="px-3 py-3 text-left">Phone</th>
                <th className="px-3 py-3 text-left">Ward</th>
                <th className="px-3 py-3 text-left">Area</th>
                <th className="px-3 py-3 text-left">Type</th>
                <th className="px-3 py-3 text-right">Rate</th>
                <th className="px-3 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p, i) => (
                <tr key={p._id} data-testid={`property-row-${i}`} className="border-t border-[#E2E4DE] hover:bg-[#F7F7F4]/60">
                  <td className="px-3 py-3 font-medium">{p.house_id}</td>
                  <td className="px-3 py-3">{p.owner_name}</td>
                  <td className="px-3 py-3">{p.phone}</td>
                  <td className="px-3 py-3">{p.ward}</td>
                  <td className="px-3 py-3">{p.area}</td>
                  <td className="px-3 py-3 capitalize">{p.property_type}</td>
                  <td className="px-3 py-3 text-right">Rs. {p.monthly_rate}</td>
                  <td className="px-3 py-3 flex gap-1">
                    <button
                      data-testid={`property-edit-${i}`}
                      onClick={() => { setEditing(p); setForm({ ...EMPTY, ...p }); setShowForm(true); }}
                      className="text-[#2C5C46] hover:bg-[#2C5C46]/10 p-1 rounded"
                    ><Edit className="w-4 h-4" /></button>
                    <button
                      data-testid={`property-delete-${i}`}
                      onClick={() => handleDelete(p._id)}
                      className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"
                    ><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-[#5C665D]">
                  <Home className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  No properties yet. Add one or bulk upload.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
            <div className="bg-white rounded-xl p-6 max-w-xl w-full" onClick={(ev) => ev.stopPropagation()} data-testid="property-form-modal">
              <h3 className="text-2xl font-black text-[#1E3F30] mb-4">{editing ? 'Edit Property' : 'Add Property'}</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
                <input data-testid="form-house-id" required placeholder="House ID" value={form.house_id} onChange={(e) => setForm({ ...form, house_id: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <input data-testid="form-owner-name" placeholder="Owner Name" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <input data-testid="form-phone" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <select required value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="">Select Ward</option>
                  {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
                </select>
                <input placeholder="Area / Sector" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <select value={form.property_type} onChange={(e) => handleTypeChange(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="shop">Shop</option>
                  <option value="office">Office</option>
                  <option value="industrial">Industrial</option>
                  {rates.map((r) => <option key={r._id} value={r.property_type}>{r.property_type}</option>)}
                </select>
                <input type="number" step="0.01" placeholder="Monthly Rate (Rs.)" value={form.monthly_rate} onChange={(e) => setForm({ ...form, monthly_rate: parseFloat(e.target.value) || 0 })} className="col-span-2 border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <div className="col-span-2 flex gap-3 pt-2">
                  <button data-testid="form-submit" type="submit" className="flex-1 bg-[#1E3F30] text-white rounded-full py-3 font-medium">{editing ? 'Update' : 'Add'}</button>
                  <button type="button" onClick={() => setShowForm(false)} className="bg-[#E2E4DE] rounded-full px-6 py-3 font-medium">Cancel</button>
                </div>
              </form>
              <p className="text-xs text-[#5C665D] mt-3">
                Excel template columns: <code>house_id, owner_name, phone, ward, area, property_type, monthly_rate</code>
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
