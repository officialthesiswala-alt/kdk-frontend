import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Recycle } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const MRFEntry = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    incoming_waste_kg: '',
    wet_waste_kg: '',
    dry_waste_kg: '',
    mixed_waste_kg: '',
    compost_kg: '',
    recyclable_kg: '',
    landfill_kg: '',
  });
  const [saving, setSaving] = useState(false);
  const [recent, setRecent] = useState([]);

  const fetchRecent = async () => {
    const { data } = await axios.get(`${API_URL}/api/mrf/my-entries`, { withCredentials: true });
    setRecent(data);
  };
  useEffect(() => { fetchRecent(); }, []);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, parseFloat(v) || 0])
      );
      await axios.post(`${API_URL}/api/mrf/entry`, payload, { withCredentials: true });
      toast.success('Entry saved');
      setForm({
        incoming_waste_kg: '', wet_waste_kg: '', dry_waste_kg: '', mixed_waste_kg: '',
        compost_kg: '', recyclable_kg: '', landfill_kg: '',
      });
      fetchRecent();
    } catch {
      toast.error('Failed');
    }
    setSaving(false);
  };

  const FIELDS = [
    ['incoming_waste_kg', 'Incoming Waste'],
    ['wet_waste_kg', 'Wet Waste'],
    ['dry_waste_kg', 'Dry Waste'],
    ['mixed_waste_kg', 'Mixed Waste'],
    ['compost_kg', 'Compost Output'],
    ['recyclable_kg', 'Recyclable Output'],
    ['landfill_kg', 'Landfill Reject'],
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-20">
      <header className="sticky top-0 bg-white border-b border-[#E2E4DE] z-40">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(-1)} data-testid="back-btn"><ArrowLeft /></button>
          <div>
            <h1 className="text-xl font-black text-[#1E3F30]">MRF Entry</h1>
            <p className="text-xs text-[#5C665D]">Material Recovery Facility daily logs (in kg)</p>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="px-4 py-6 space-y-3">
        {FIELDS.map(([k, label]) => (
          <div key={k}>
            <label className="block text-xs font-medium text-[#5C665D] mb-1">{label} (kg)</label>
            <input
              data-testid={`mrf-${k}`}
              type="number"
              step="0.1"
              value={form[k]}
              onChange={update(k)}
              className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
            />
          </div>
        ))}
        <button
          data-testid="mrf-submit-btn"
          disabled={saving}
          className="w-full bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full py-3 font-bold disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Entry'}
        </button>
      </form>

      <div className="px-4">
        <h3 className="font-bold text-[#1A1D1A] mb-2">Recent Entries</h3>
        <div className="space-y-2">
          {recent.map((r, i) => (
            <div key={i} data-testid={`mrf-history-${i}`} className="bg-white border border-[#E2E4DE] rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Recycle className="w-4 h-4 text-[#2C5C46]" />
                  <p className="font-medium">{r.date}</p>
                </div>
                <p className="text-xs text-[#5C665D]">In: {r.incoming_waste_kg} kg</p>
              </div>
              <p className="text-xs text-[#5C665D] mt-1">
                Compost {r.compost_kg || 0} · Recyclable {r.recyclable_kg || 0} · Landfill {r.landfill_kg || 0}
              </p>
            </div>
          ))}
          {recent.length === 0 && <p className="text-sm text-[#5C665D]">No entries yet.</p>}
        </div>
      </div>
    </div>
  );
};
