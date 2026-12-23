import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Flag } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const REASONS = [
  { value: 'locked', label: 'House Locked' },
  { value: 'refused', label: 'Refused Collection' },
  { value: 'not_available', label: 'Not Available' },
  { value: 'no_waste', label: 'No Waste to Give' },
  { value: 'other', label: 'Other' },
];

export const MissedHouseReport = () => {
  const navigate = useNavigate();
  const [wards, setWards] = useState([]);
  const [form, setForm] = useState({ ward: '', house_id: '', reason: 'not_available', notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.ward || !form.house_id.trim()) { toast.error('Ward & House ID required'); return; }
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/missed-house`, form, { withCredentials: true });
      toast.success('Missed house reported');
      setForm({ ward: form.ward, house_id: '', reason: 'not_available', notes: '' });
    } catch {
      toast.error('Failed');
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-20">
      <header className="sticky top-0 bg-white border-b border-[#E2E4DE] z-40">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(-1)} data-testid="back-btn"><ArrowLeft /></button>
          <div>
            <h1 className="text-xl font-black text-[#1E3F30]">Missed House Report</h1>
            <p className="text-xs text-[#5C665D]">Record houses you couldn't collect from</p>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="px-4 py-6 space-y-3">
        <select data-testid="missed-ward" required value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
          <option value="">Select Ward</option>
          {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
        </select>

        <input data-testid="missed-house-id" required placeholder="House / Door Number" value={form.house_id} onChange={(e) => setForm({ ...form, house_id: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />

        <div>
          <label className="block text-xs font-medium text-[#5C665D] mb-1">Reason</label>
          <div className="grid grid-cols-2 gap-2">
            {REASONS.map((r) => (
              <button
                key={r.value}
                type="button"
                data-testid={`reason-${r.value}`}
                onClick={() => setForm({ ...form, reason: r.value })}
                className={`border-2 rounded-lg py-2 px-3 text-sm font-medium ${
                  form.reason === r.value ? 'border-[#1E3F30] bg-[#1E3F30]/10' : 'border-[#E2E4DE] bg-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <textarea data-testid="missed-notes" placeholder="Additional notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />

        <button
          data-testid="submit-missed-btn"
          disabled={saving}
          className="w-full bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full py-3 font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Flag className="w-4 h-4" /> {saving ? 'Submitting…' : 'Submit Missed House'}
        </button>
      </form>
    </div>
  );
};
