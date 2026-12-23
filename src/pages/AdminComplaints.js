import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Download, CheckCircle, XCircle, AlertCircle, Plus, Edit, Trash2, Camera } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF, downloadExcel } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const STATUS_META = {
  open: { label: 'Open', color: 'bg-red-100 text-red-700', icon: AlertCircle },
  resolved: { label: 'Resolved', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  closed: { label: 'Closed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
};

const EMPTY_FORM = {
  title: '', description: '', ward: '', location: '',
  citizen_name: '', citizen_phone: '', photo: null,
};

export const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [wards, setWards] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchData = async () => {
    const url = `${API_URL}/api/admin/complaints${statusFilter ? `?status=${statusFilter}` : ''}`;
    const { data } = await axios.get(url, { withCredentials: true });
    setComplaints(data);
  };

  useEffect(() => {
    axios.get(`${API_URL}/api/admin/employees`, { withCredentials: true }).then(({ data }) => {
      setEmployees(data.filter((e) => e.role === 'employee'));
    });
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
  }, []);

  useEffect(() => { fetchData(); }, [statusFilter]);

  const updateStatus = async (id, status) => {
    await axios.put(`${API_URL}/api/admin/complaints/${id}`, { status }, { withCredentials: true });
    toast.success(`Complaint ${status}`);
    fetchData();
    if (selected?._id === id) setSelected({ ...selected, status });
  };

  const assignEmployees = async (id, ids) => {
    await axios.put(`${API_URL}/api/admin/complaints/${id}`, { assigned_employees: ids }, { withCredentials: true });
    toast.success('Assigned');
    fetchData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint permanently?')) return;
    try {
      await axios.delete(`${API_URL}/api/admin/complaints/${id}`, { withCredentials: true });
      toast.success('Deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (c) => {
    setEditingId(c._id);
    setForm({
      title: c.title || '',
      description: c.description || '',
      ward: c.ward || '',
      location: c.location || '',
      citizen_name: c.citizen_name || '',
      citizen_phone: c.citizen_phone || '',
      photo: c.photo || null,
    });
    setShowForm(true);
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm((f) => ({ ...f, photo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.ward) {
      toast.error('Title & Ward required');
      return;
    }
    try {
      if (editingId) {
        await axios.put(`${API_URL}/api/admin/complaints/${editingId}/edit`, form, { withCredentials: true });
        toast.success('Complaint updated');
      } else {
        await axios.post(`${API_URL}/api/admin/complaints`, form, { withCredentials: true });
        toast.success('Complaint registered');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
  };

  const turnaround = (reg, res) => {
    if (!reg || !res) return '-';
    const diff = (new Date(res) - new Date(reg)) / (1000 * 60 * 60);
    return `${diff.toFixed(1)} h`;
  };

  const exportExcel = () => {
    const rows = complaints.map((c, i) => ({
      Sr: i + 1,
      Ward: c.ward,
      Title: c.title,
      Citizen: c.citizen_name,
      Phone: c.citizen_phone,
      Registered: c.registered_at ? format(new Date(c.registered_at), 'dd MMM, HH:mm') : '-',
      Resolved: c.resolved_at ? format(new Date(c.resolved_at), 'dd MMM, HH:mm') : '-',
      Turnaround: turnaround(c.registered_at, c.resolved_at),
      Status: c.status,
    }));
    downloadExcel('Complaint Management Report', rows, 'complaints');
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-complaints-page">
        <div className="mb-8 flex items-end justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Complaints</h2>
            <p className="text-[#5C665D] mt-2">Citizen complaints with ward-wise assignment and turnaround tracking.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              data-testid="new-complaint-btn"
              onClick={() => { setEditingId(null); setForm(EMPTY_FORM); setShowForm(true); }}
              className="bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New Complaint
            </button>
            <select
              data-testid="complaints-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
            >
              <option value="">All</option>
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <button
              data-testid="complaints-export-excel"
              onClick={exportExcel}
              className="bg-[#2C5C46] hover:bg-[#1E3F30] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Excel
            </button>
            <button
              data-testid="complaints-export-pdf"
              onClick={() => downloadBackendPDF(`/api/admin/reports/complaints.pdf${statusFilter ? `?status=${statusFilter}` : ''}`, `complaints_${statusFilter || 'all'}.pdf`)}
              className="bg-[#B84A4A] hover:bg-[#A03A3A] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> PDF
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7F7F4] text-[#5C665D]">
              <tr>
                <th className="px-4 py-3 text-left">Ward</th>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">Citizen</th>
                <th className="px-4 py-3 text-left">Registered</th>
                <th className="px-4 py-3 text-left">Turnaround</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => {
                const meta = STATUS_META[c.status] || { label: c.status, color: 'bg-gray-100' };
                const Icon = meta.icon || AlertCircle;
                return (
                  <tr
                    key={c._id}
                    data-testid={`complaint-row-${c._id}`}
                    className="border-t border-[#E2E4DE] hover:bg-[#F7F7F4]/60"
                  >
                    <td className="px-4 py-3 font-medium">{c.ward}</td>
                    <td className="px-4 py-3">{c.title}</td>
                    <td className="px-4 py-3">
                      <div>{c.citizen_name}</div>
                      <div className="text-xs text-[#5C665D]">{c.citizen_phone}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {c.registered_at ? format(new Date(c.registered_at), 'dd MMM, HH:mm') : '-'}
                    </td>
                    <td className="px-4 py-3">{turnaround(c.registered_at, c.resolved_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${meta.color}`}>
                        <Icon className="w-3 h-3" />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <button
                        data-testid={`complaint-view-${c._id}`}
                        onClick={() => setSelected(c)}
                        className="text-[#1E3F30] hover:underline text-xs font-medium"
                      >
                        View
                      </button>
                      <button
                        data-testid={`complaint-edit-${c._id}`}
                        onClick={() => handleEdit(c)}
                        className="text-[#2C5C46] hover:bg-[#2C5C46]/10 p-1 rounded"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {c.status !== 'closed' && (
                        <button
                          data-testid={`complaint-close-${c._id}`}
                          onClick={() => updateStatus(c._id, 'closed')}
                          className="text-emerald-600 hover:bg-emerald-50 p-1 rounded"
                          title="Close"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        data-testid={`complaint-delete-${c._id}`}
                        onClick={() => handleDelete(c._id)}
                        className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {complaints.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-[#5C665D]">No complaints yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Create / Edit form modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
            <div
              className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
              data-testid="complaint-form-modal"
            >
              <h3 className="text-2xl font-black text-[#1E3F30] mb-4">
                {editingId ? 'Edit Complaint' : 'Register New Complaint'}
              </h3>
              <form onSubmit={submit} className="space-y-3">
                <input data-testid="form-title" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <textarea data-testid="form-description" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <select data-testid="form-ward" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="">Select ward</option>
                  {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
                </select>
                <input data-testid="form-location" placeholder="Location / landmark" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <div className="grid grid-cols-2 gap-3">
                  <input data-testid="form-citizen-name" placeholder="Citizen name" value={form.citizen_name} onChange={(e) => setForm({ ...form, citizen_name: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                  <input data-testid="form-citizen-phone" placeholder="Phone" value={form.citizen_phone} onChange={(e) => setForm({ ...form, citizen_phone: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                </div>
                <label className="flex items-center gap-2 border-2 border-dashed border-[#E2E4DE] bg-white rounded-lg px-3 py-3 cursor-pointer">
                  <Camera className="w-5 h-5 text-[#5C665D]" />
                  <span className="text-sm text-[#5C665D]">{form.photo ? 'Photo attached' : 'Attach photo (optional)'}</span>
                  <input data-testid="form-photo" type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
                </label>
                {form.photo && <img src={form.photo} alt="" className="rounded-lg max-h-48 border" />}
                <div className="flex gap-3 pt-2">
                  <button
                    data-testid="form-submit"
                    type="submit"
                    className="flex-1 bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-6 py-3 font-medium"
                  >
                    {editingId ? 'Update' : 'Register Complaint'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setEditingId(null); setForm(EMPTY_FORM); }}
                    className="bg-[#E2E4DE] text-[#1A1D1A] rounded-full px-6 py-3 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Detail view */}
        {selected && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
            <div
              className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
              data-testid="complaint-detail-modal"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-black text-[#1E3F30]">{selected.title}</h3>
                  <p className="text-sm text-[#5C665D]">{selected.ward}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-[#5C665D] hover:text-black"><XCircle /></button>
              </div>
              <p className="mb-3 text-[#1A1D1A]">{selected.description}</p>
              <div className="text-sm space-y-1 mb-4">
                <p><b>Citizen:</b> {selected.citizen_name} ({selected.citizen_phone})</p>
                <p><b>Location:</b> {selected.location}</p>
                <p><b>Registered:</b> {selected.registered_at && format(new Date(selected.registered_at), 'dd MMM yyyy, HH:mm')}</p>
                {selected.resolved_at && <p><b>Resolved:</b> {format(new Date(selected.resolved_at), 'dd MMM yyyy, HH:mm')} by {selected.resolved_by_name}</p>}
              </div>
              {selected.photo && (
                <img src={selected.photo} alt="complaint" className="rounded-lg max-h-60 mb-4 border" />
              )}
              {selected.resolution_photo && (
                <div className="mb-4">
                  <p className="text-xs font-medium text-[#5C665D] mb-1">Resolution Photo</p>
                  <img src={selected.resolution_photo} alt="resolution" className="rounded-lg max-h-60 border" />
                </div>
              )}
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Assign Employees</p>
                <div className="flex flex-wrap gap-2">
                  {employees.map((e) => {
                    const checked = (selected.assigned_employees || []).includes(e._id);
                    return (
                      <label key={e._id} className={`px-3 py-1.5 rounded-full text-xs border-2 cursor-pointer ${checked ? 'border-[#1E3F30] bg-[#1E3F30] text-white' : 'border-[#E2E4DE]'}`}>
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={checked}
                          onChange={() => {
                            const ids = checked
                              ? selected.assigned_employees.filter((x) => x !== e._id)
                              : [...(selected.assigned_employees || []), e._id];
                            setSelected({ ...selected, assigned_employees: ids });
                            assignEmployees(selected._id, ids);
                          }}
                        />
                        {e.name}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
