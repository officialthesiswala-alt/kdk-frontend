import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const EndTrip = () => {
  const navigate = useNavigate();
  const [wards, setWards] = useState([]);
  const [form, setForm] = useState({ ward: '', vehicle: '', houses_covered: 0, waste_kg: 0, notes: '' });
  const [saving, setSaving] = useState(false);
  const [todayCollections, setTodayCollections] = useState(0);

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
    axios.get(`${API_URL}/api/collection/my-collections`, { withCredentials: true }).then(({ data }) => {
      setTodayCollections(data.length);
      setForm((f) => ({ ...f, houses_covered: data.length }));
    });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!window.confirm('End duty and submit trip report?')) return;
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/trips/end`, form, { withCredentials: true });
      toast.success('Duty ended — thank you!');
      navigate('/dashboard');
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
            <h1 className="text-xl font-black text-[#1E3F30]">End Duty / Submit Trip</h1>
            <p className="text-xs text-[#5C665D]">Complete your day with a trip summary</p>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="px-4 py-6 space-y-3">
        <div className="bg-[#1E3F30] text-white rounded-xl p-4">
          <p className="text-xs opacity-80">Auto-detected today</p>
          <p className="text-2xl font-black">{todayCollections} houses</p>
          <p className="text-xs opacity-80">from your Collection submissions</p>
        </div>

        <select data-testid="trip-ward" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
          <option value="">Ward covered</option>
          {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
        </select>
        <input data-testid="trip-vehicle" placeholder="Vehicle Number / ID" value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#5C665D] mb-1">Houses Covered</label>
            <input data-testid="trip-houses" type="number" min="0" value={form.houses_covered} onChange={(e) => setForm({ ...form, houses_covered: parseInt(e.target.value) || 0 })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C665D] mb-1">Waste (kg, approx)</label>
            <input data-testid="trip-waste" type="number" min="0" step="0.1" value={form.waste_kg} onChange={(e) => setForm({ ...form, waste_kg: parseFloat(e.target.value) || 0 })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
          </div>
        </div>

        <textarea data-testid="trip-notes" placeholder="Notes / remarks (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />

        <button
          data-testid="submit-trip-btn"
          disabled={saving}
          className="w-full bg-[#B84A4A] hover:bg-[#A03A3A] text-white rounded-full py-3 font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Truck className="w-4 h-4" /> {saving ? 'Submitting…' : 'End Duty & Submit'}
        </button>
      </form>
    </div>
  );
};
