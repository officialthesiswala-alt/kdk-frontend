import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Image as ImageIcon } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const CATEGORIES = [
  { value: 'iec', label: 'IEC' },
  { value: 'collection', label: 'Collection' },
  { value: 'campaign', label: 'Campaign' },
];

export const FieldPhotos = () => {
  const navigate = useNavigate();
  const [wards, setWards] = useState([]);
  const [form, setForm] = useState({ ward: '', caption: '', category: 'iec', photo: null });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
  }, []);

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm((f) => ({ ...f, photo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.photo) { toast.error('Attach a photo'); return; }
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/iec-photos`, form, { withCredentials: true });
      toast.success('Photo uploaded');
      setForm({ ward: form.ward, caption: '', category: form.category, photo: null });
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-20">
      <header className="sticky top-0 bg-white border-b border-[#E2E4DE] z-40">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(-1)} data-testid="back-btn"><ArrowLeft /></button>
          <div>
            <h1 className="text-xl font-black text-[#1E3F30]">Field Photos</h1>
            <p className="text-xs text-[#5C665D]">Upload IEC / Collection / Campaign photos</p>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="px-4 py-6 space-y-3">
        <select data-testid="photo-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>

        <select data-testid="photo-ward" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
          <option value="">Ward</option>
          {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
        </select>

        <input data-testid="photo-caption" placeholder="Caption" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />

        <label className="flex items-center gap-2 border-2 border-dashed border-[#E2E4DE] bg-white rounded-lg px-3 py-4 cursor-pointer">
          {form.photo ? <ImageIcon className="w-5 h-5 text-[#1E3F30]" /> : <Camera className="w-5 h-5 text-[#5C665D]" />}
          <span className="text-sm text-[#5C665D]">{form.photo ? 'Photo attached · tap to replace' : 'Tap to capture / upload'}</span>
          <input data-testid="photo-input" type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />
        </label>

        {form.photo && <img src={form.photo} alt="" className="rounded-lg max-h-60 border" />}

        <button
          data-testid="submit-photo-btn"
          disabled={saving}
          className="w-full bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full py-3 font-bold disabled:opacity-50"
        >
          {saving ? 'Uploading…' : 'Upload Photo'}
        </button>
      </form>
    </div>
  );
};
