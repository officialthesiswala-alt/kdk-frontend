import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Camera, MapPin, Home, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const EMPTY = {
  house_id: '', owner_name: '', phone: '', ward: '', area: '',
  property_type: 'residential', monthly_rate: 0,
  latitude: null, longitude: null, photo: null,
};

/**
 * AddPropertyMobile - Survey-team mobile screen for on-street property registration.
 * Auto-fills GPS coordinates, supports an optional photo of the house, and
 * calls the mobile-only /api/mobile/properties endpoint.
 */
export const AddPropertyMobile = () => {
  const navigate = useNavigate();
  const { hasMobileModule, user } = useAuth();
  const [wards, setWards] = useState([]);
  const [rates, setRates] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    if (!hasMobileModule('mobile-add-property') && user?.role !== 'admin') {
      toast.error('Survey Team access required');
      navigate('/dashboard');
      return;
    }
    axios.get(`${API_URL}/api/wards`, { withCredentials: true })
      .then(({ data }) => setWards(data)).catch(() => {});
    axios.get(`${API_URL}/api/admin/rates`, { withCredentials: true })
      .then(({ data }) => setRates(data)).catch(() => {});
    fetchRecent();
    captureLocation(true);
  }, []);

  const fetchRecent = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/mobile/properties/mine`, { withCredentials: true });
      setRecent(data);
    } catch { /* silent */ }
  };

  const captureLocation = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) toast.error('Geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setForm((prev) => ({ ...prev, latitude: p.coords.latitude, longitude: p.coords.longitude }));
        if (!silent) toast.success('Location captured');
      },
      () => { if (!silent) toast.error('Location permission denied'); },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Photo too large (max 2 MB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => setForm((prev) => ({ ...prev, photo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleTypeChange = (type) => {
    const rate = rates.find((r) => r.property_type === type);
    setForm({ ...form, property_type: type, monthly_rate: rate ? rate.monthly_rate : form.monthly_rate });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.house_id.trim() || !form.ward) {
      toast.error('House ID and Ward are required');
      return;
    }
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/mobile/properties`, form, { withCredentials: true });
      toast.success('Property registered!');
      setForm({ ...EMPTY });
      captureLocation(true);
      fetchRecent();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-24" data-testid="mobile-add-property-page">
      <header className="bg-[#1E3F30] text-white px-4 py-4 flex items-center gap-3 sticky top-0 z-20">
        <button data-testid="back-btn" onClick={() => navigate('/dashboard')} className="p-2 -ml-2 hover:bg-white/10 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-black">Add Property</h1>
          <p className="text-xs text-[#88A08A]">Survey · UCC Registration</p>
        </div>
      </header>

      <form onSubmit={submit} className="p-4 space-y-3 max-w-xl mx-auto">
        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4 shadow-sm">
          <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">House ID *</label>
          <input
            data-testid="mobile-house-id"
            required
            value={form.house_id}
            onChange={(e) => setForm({ ...form, house_id: e.target.value })}
            className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
            placeholder="e.g. H-102"
          />
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4 shadow-sm grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Owner Name</label>
            <input
              data-testid="mobile-owner-name"
              value={form.owner_name}
              onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Phone</label>
            <input
              data-testid="mobile-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
              placeholder="10-digit"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Ward *</label>
            <select
              data-testid="mobile-ward"
              required
              value={form.ward}
              onChange={(e) => setForm({ ...form, ward: e.target.value })}
              className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
            >
              <option value="">Select</option>
              {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Area / Sector</label>
            <input
              data-testid="mobile-area"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
              placeholder="Street / landmark"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Type</label>
            <select
              data-testid="mobile-type"
              value={form.property_type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
            >
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="shop">Shop</option>
              <option value="office">Office</option>
              <option value="industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Monthly Rate</label>
            <input
              data-testid="mobile-rate"
              type="number"
              value={form.monthly_rate}
              onChange={(e) => setForm({ ...form, monthly_rate: parseFloat(e.target.value) || 0 })}
              className="w-full bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
            />
          </div>
        </div>

        {/* GPS + Photo */}
        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4 shadow-sm space-y-3">
          <button
            type="button"
            data-testid="mobile-capture-gps-btn"
            onClick={() => captureLocation(false)}
            className="w-full bg-[#2C5C46] text-white rounded-full py-3 font-medium flex items-center justify-center gap-2"
          >
            <MapPin className="w-4 h-4" />
            {form.latitude ? `GPS: ${form.latitude.toFixed(5)}, ${form.longitude.toFixed(5)}` : 'Capture GPS'}
          </button>
          <label className="w-full bg-[#88A08A] text-white rounded-full py-3 font-medium flex items-center justify-center gap-2 cursor-pointer">
            <Camera className="w-4 h-4" />
            {form.photo ? 'Photo captured · Change' : 'Capture Photo'}
            <input
              data-testid="mobile-photo-input"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handlePhoto}
            />
          </label>
          {form.photo && (
            <img src={form.photo} alt="Property" className="w-full rounded-lg border border-[#E2E4DE]" />
          )}
        </div>

        <button
          type="submit"
          data-testid="mobile-save-property-btn"
          disabled={saving}
          className="w-full bg-[#1E3F30] text-white rounded-full py-4 font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {saving ? 'Saving…' : 'Register Property'}
        </button>
      </form>

      {recent.length > 0 && (
        <div className="px-4 max-w-xl mx-auto mt-4">
          <h3 className="text-sm font-bold text-[#5C665D] uppercase tracking-wider mb-2">My Recent Registrations</h3>
          <div className="space-y-2">
            {recent.slice(0, 10).map((p) => (
              <div key={p._id} data-testid={`mobile-recent-${p._id}`} className="bg-white rounded-xl border border-[#E2E4DE] p-3 flex items-center gap-3">
                <Home className="w-5 h-5 text-[#1E3F30]" />
                <div className="flex-1">
                  <p className="font-bold text-[#1A1D1A] text-sm">{p.house_id} · {p.owner_name || 'Unknown'}</p>
                  <p className="text-xs text-[#5C665D]">{p.ward} · {p.area} · Rs. {p.monthly_rate}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
