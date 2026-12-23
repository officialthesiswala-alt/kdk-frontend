import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Camera, MapPin, Droplets, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const ToiletCleaningMobile = () => {
  const navigate = useNavigate();
  const { hasMobileModule, user } = useAuth();
  const [toilets, setToilets] = useState([]);
  const [form, setForm] = useState({
    toilet_id: '', before_photo: null, after_photo: null,
    notes: '', products_used: '', issues_reported: '',
    latitude: null, longitude: null,
  });
  const [saving, setSaving] = useState(false);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    if (!hasMobileModule('mobile-toilet-cleaning') && user?.role !== 'admin') {
      toast.error('Cleaning staff access required');
      navigate('/dashboard');
      return;
    }
    axios.get(`${API_URL}/api/toilets/assigned`, { withCredentials: true })
      .then(({ data }) => setToilets(data)).catch(() => {});
    fetchRecent();
    captureLocation(true);
  }, []);

  const fetchRecent = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/mobile/toilet-cleanings/mine`, { withCredentials: true });
      setRecent(data);
    } catch { /* silent */ }
  };

  const captureLocation = (silent = false) => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setForm((prev) => ({ ...prev, latitude: p.coords.latitude, longitude: p.coords.longitude })),
      () => { if (!silent) toast.error('Location denied'); },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhoto = (key) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Photo too large (max 2 MB)'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setForm((prev) => ({ ...prev, [key]: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.toilet_id) { toast.error('Select a toilet'); return; }
    if (!form.before_photo || !form.after_photo) {
      toast.error('Before AND After photos are required');
      return;
    }
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/mobile/toilet-cleanings`, form, { withCredentials: true });
      toast.success('Cleaning logged successfully!');
      setForm({ toilet_id: '', before_photo: null, after_photo: null, notes: '', products_used: '', issues_reported: '', latitude: form.latitude, longitude: form.longitude });
      fetchRecent();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-24" data-testid="toilet-cleaning-mobile-page">
      <header className="bg-[#1E3F30] text-white px-4 py-4 flex items-center gap-3 sticky top-0 z-20">
        <button data-testid="back-btn" onClick={() => navigate('/dashboard')} className="p-2 -ml-2 hover:bg-white/10 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-black">Toilet Cleaning Log</h1>
          <p className="text-xs text-[#88A08A]">Before & After photo verification</p>
        </div>
      </header>

      <form onSubmit={submit} className="p-4 space-y-3 max-w-xl mx-auto">
        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4">
          <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Select Toilet *</label>
          <select
            data-testid="tc-select"
            required
            value={form.toilet_id}
            onChange={(e) => setForm({ ...form, toilet_id: e.target.value })}
            className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
          >
            <option value="">Choose toilet</option>
            {toilets.map((t) => (
              <option key={t._id} value={t.toilet_id}>{t.toilet_id} · {t.name} · {t.ward}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4 grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-[#B84A4A] uppercase tracking-wider mb-1 block">Before Photo *</label>
            {form.before_photo ? (
              <div className="relative">
                <img src={form.before_photo} alt="Before" className="w-full h-40 object-cover rounded-lg border-2 border-[#B84A4A]" />
                <button type="button" onClick={() => setForm({ ...form, before_photo: null })} className="absolute top-1 right-1 bg-white rounded-full p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="block w-full h-40 bg-[#F7F7F4] rounded-lg border-2 border-dashed border-[#B84A4A] flex flex-col items-center justify-center cursor-pointer">
                <Camera className="w-8 h-8 text-[#B84A4A] mb-2" />
                <span className="text-xs text-[#B84A4A] font-bold">Take Before</span>
                <input data-testid="tc-before" type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto('before_photo')} />
              </label>
            )}
          </div>
          <div>
            <label className="text-xs font-bold text-[#2C5C46] uppercase tracking-wider mb-1 block">After Photo *</label>
            {form.after_photo ? (
              <div className="relative">
                <img src={form.after_photo} alt="After" className="w-full h-40 object-cover rounded-lg border-2 border-[#2C5C46]" />
                <button type="button" onClick={() => setForm({ ...form, after_photo: null })} className="absolute top-1 right-1 bg-white rounded-full p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="block w-full h-40 bg-[#F7F7F4] rounded-lg border-2 border-dashed border-[#2C5C46] flex flex-col items-center justify-center cursor-pointer">
                <Camera className="w-8 h-8 text-[#2C5C46] mb-2" />
                <span className="text-xs text-[#2C5C46] font-bold">Take After</span>
                <input data-testid="tc-after" type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto('after_photo')} />
              </label>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4 space-y-3">
          <input
            data-testid="tc-products"
            placeholder="Products used (optional)"
            value={form.products_used}
            onChange={(e) => setForm({ ...form, products_used: e.target.value })}
            className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
          />
          <textarea
            data-testid="tc-notes"
            placeholder="Notes (optional)"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
          />
          <textarea
            data-testid="tc-issues"
            placeholder="Issues reported (broken tap, no water, etc.)"
            rows={2}
            value={form.issues_reported}
            onChange={(e) => setForm({ ...form, issues_reported: e.target.value })}
            className="w-full bg-[#FFF5F5] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#B84A4A] outline-none"
          />
          <button
            type="button"
            data-testid="tc-gps-btn"
            onClick={() => captureLocation(false)}
            className="w-full bg-[#2C5C46] text-white rounded-full py-2 font-medium flex items-center justify-center gap-2 text-sm"
          >
            <MapPin className="w-4 h-4" />
            {form.latitude ? `GPS: ${form.latitude.toFixed(5)}` : 'Capture GPS'}
          </button>
        </div>

        <button
          type="submit"
          data-testid="tc-submit"
          disabled={saving}
          className="w-full bg-[#1E3F30] text-white rounded-full py-4 font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {saving ? 'Saving…' : 'Submit Cleaning'}
        </button>
      </form>

      {recent.length > 0 && (
        <div className="px-4 max-w-xl mx-auto mt-4">
          <h3 className="text-sm font-bold text-[#5C665D] uppercase tracking-wider mb-2">My Recent Cleanings</h3>
          <div className="space-y-2">
            {recent.slice(0, 10).map((r) => (
              <div key={r._id} data-testid={`tc-recent-${r._id}`} className="bg-white rounded-xl border border-[#E2E4DE] p-3 flex items-center gap-3">
                <Droplets className="w-5 h-5 text-[#2C5C46]" />
                <div className="flex-1">
                  <p className="font-bold text-[#1A1D1A] text-sm">{r.toilet_id} · {r.toilet_name}</p>
                  <p className="text-xs text-[#5C665D]">{r.ward} · {new Date(r.cleaned_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
