import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, Camera, AlertCircle } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const ComplaintRegister = () => {
  const navigate = useNavigate();
  const [wards, setWards] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', ward: '', location: '',
    citizen_name: '', citizen_phone: '', photo: null,
  });
  const [saving, setSaving] = useState(false);
  const [my, setMy] = useState([]);

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
    fetchMy();
  }, []);

  const fetchMy = async () => {
    const { data } = await axios.get(`${API_URL}/api/complaints/my-complaints`, { withCredentials: true });
    setMy(data);
  };

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm({ ...form, photo: ev.target.result });
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.ward) {
      toast.error('Title & Ward required');
      return;
    }
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/complaints`, form, { withCredentials: true });
      toast.success('Complaint registered');
      setForm({ title: '', description: '', ward: '', location: '', citizen_name: '', citizen_phone: '', photo: null });
      fetchMy();
    } catch {
      toast.error('Failed');
    }
    setSaving(false);
  };

  const resolve = async (id) => {
    const note = window.prompt('Resolution note?') || '';
    await axios.put(`${API_URL}/api/complaints/${id}/resolve`, { note }, { withCredentials: true });
    toast.success('Resolved');
    fetchMy();
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-20">
      <header className="sticky top-0 bg-white border-b border-[#E2E4DE] z-40">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(-1)} data-testid="back-btn"><ArrowLeft /></button>
          <div>
            <h1 className="text-xl font-black text-[#1E3F30]">Complaints</h1>
            <p className="text-xs text-[#5C665D]">Register & track citizen complaints</p>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="px-4 py-6 space-y-3">
        <h3 className="font-bold text-[#1A1D1A]">Register New</h3>

        <input data-testid="complaint-title" placeholder="Title" value={form.title} onChange={update('title')} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
        <textarea data-testid="complaint-description" placeholder="Description" value={form.description} onChange={update('description')} rows={3} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />

        <select data-testid="complaint-ward" value={form.ward} onChange={update('ward')} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
          <option value="">Select ward</option>
          {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
        </select>

        <input data-testid="complaint-location" placeholder="Exact Location / Landmark" value={form.location} onChange={update('location')} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
        <input data-testid="complaint-citizen-name" placeholder="Citizen Name" value={form.citizen_name} onChange={update('citizen_name')} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
        <input data-testid="complaint-citizen-phone" placeholder="Citizen Phone" value={form.citizen_phone} onChange={update('citizen_phone')} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />

        <label className="flex items-center gap-2 border-2 border-dashed border-[#E2E4DE] bg-white rounded-lg px-3 py-4 cursor-pointer">
          <Camera className="w-5 h-5 text-[#5C665D]" />
          <span className="text-sm text-[#5C665D]">{form.photo ? 'Photo attached' : 'Attach photo'}</span>
          <input data-testid="complaint-photo" type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />
        </label>
        {form.photo && <img src={form.photo} alt="" className="rounded-lg max-h-52 border" />}

        <button
          data-testid="submit-complaint-btn"
          disabled={saving}
          className="w-full bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full py-3 font-bold disabled:opacity-50"
        >
          {saving ? 'Submitting…' : 'Register Complaint'}
        </button>
      </form>

      <div className="px-4">
        <h3 className="font-bold text-[#1A1D1A] mb-2">My Complaints</h3>
        <div className="space-y-2">
          {my.map((c) => (
            <div key={c._id} data-testid={`my-complaint-${c._id}`} className="bg-white border border-[#E2E4DE] rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <p className="font-medium"><AlertCircle className="w-4 h-4 inline text-[#B84A4A]" /> {c.title}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  c.status === 'open' ? 'bg-red-100 text-red-700' :
                  c.status === 'resolved' ? 'bg-blue-100 text-blue-700' :
                  'bg-emerald-100 text-emerald-700'
                }`}>{c.status}</span>
              </div>
              <p className="text-xs text-[#5C665D]">{c.ward} · {c.citizen_name}</p>
              <p className="text-xs text-[#88A08A] mt-1">{c.registered_at && format(new Date(c.registered_at), 'dd MMM, HH:mm')}</p>
              {c.status === 'open' && (
                <button
                  data-testid={`resolve-complaint-${c._id}`}
                  onClick={() => resolve(c._id)}
                  className="mt-2 text-xs text-[#2C5C46] font-medium underline"
                >
                  Mark Resolved
                </button>
              )}
            </div>
          ))}
          {my.length === 0 && <p className="text-sm text-[#5C665D]">None yet.</p>}
        </div>
      </div>
    </div>
  );
};
