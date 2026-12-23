import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Camera, CheckCircle2, Search } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

/**
 * PublicComplaint - no-login citizen complaint portal.
 * Allows any resident to register a complaint and track its status via a
 * tracking ID. Mirrors the employee complaint form but uses /api/public/complaints.
 */
export const PublicComplaint = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('register'); // 'register' | 'track'
  const [wards, setWards] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', ward: '', location: '',
    citizen_name: '', citizen_phone: '', photo: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [successTicket, setSuccessTicket] = useState(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [trackResult, setTrackResult] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`).then(({ data }) => setWards(data || [])).catch(() => {});
  }, []);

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

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.citizen_name.trim() || !form.citizen_phone.trim()) {
      toast.error('Please fill title, name and phone');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/public/complaints`, form);
      setSuccessTicket(data.tracking_id);
      toast.success('Complaint registered');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const track = async (e) => {
    e.preventDefault();
    if (!trackingInput.trim()) return;
    try {
      const { data } = await axios.get(`${API_URL}/api/public/complaints/track`, {
        params: { tracking_id: trackingInput.trim() },
      });
      setTrackResult(data);
    } catch (err) {
      setTrackResult(null);
      toast.error(err.response?.data?.detail || 'Not found');
    }
  };

  if (successTicket) {
    return (
      <div className="min-h-screen bg-[#F7F7F4] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-8 max-w-md w-full text-center shadow-sm" data-testid="complaint-success">
          <CheckCircle2 className="w-16 h-16 text-[#2C5C46] mx-auto mb-4" />
          <h2 className="text-2xl font-black text-[#1E3F30] mb-2">Complaint Registered!</h2>
          <p className="text-[#5C665D] mb-4">Save your tracking ID to check status later.</p>
          <div className="bg-[#F7F7F4] rounded-xl p-4 mb-4">
            <p className="text-xs text-[#5C665D] uppercase tracking-wider">Tracking ID</p>
            <p className="text-2xl font-black text-[#1E3F30] tracking-wider" data-testid="tracking-id">{successTicket}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => { setSuccessTicket(null); setForm({ title: '', description: '', ward: '', location: '', citizen_name: '', citizen_phone: '', photo: null }); }}
              className="flex-1 bg-[#E2E4DE] rounded-full py-3 font-medium"
            >File Another</button>
            <button
              data-testid="go-track-btn"
              onClick={() => { setTab('track'); setTrackingInput(successTicket); setSuccessTicket(null); }}
              className="flex-1 bg-[#1E3F30] text-white rounded-full py-3 font-medium"
            >Track Status</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-12" data-testid="public-complaint-page">
      <header className="bg-[#1E3F30] text-white px-4 py-4 flex items-center gap-3 sticky top-0 z-20">
        <button data-testid="public-back-btn" onClick={() => navigate('/')} className="p-2 -ml-2 hover:bg-white/10 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-black">Citizen Portal</h1>
          <p className="text-xs text-[#88A08A]">Register & track complaints · No login required</p>
        </div>
      </header>

      <div className="max-w-xl mx-auto p-4">
        <div className="flex gap-2 mb-4 bg-white rounded-full p-1 border border-[#E2E4DE]">
          <button
            data-testid="tab-register"
            onClick={() => setTab('register')}
            className={`flex-1 py-2 rounded-full text-sm font-bold transition ${
              tab === 'register' ? 'bg-[#1E3F30] text-white' : 'text-[#5C665D]'
            }`}
          >Register</button>
          <button
            data-testid="tab-track"
            onClick={() => setTab('track')}
            className={`flex-1 py-2 rounded-full text-sm font-bold transition ${
              tab === 'track' ? 'bg-[#1E3F30] text-white' : 'text-[#5C665D]'
            }`}
          >Track Status</button>
        </div>

        {tab === 'register' && (
          <form onSubmit={submit} className="space-y-3">
            <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Complaint Title *</label>
                <input
                  data-testid="cp-title"
                  required
                  placeholder="e.g. Garbage not collected"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full mt-1 bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Description</label>
                <textarea
                  data-testid="cp-description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full mt-1 bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Ward</label>
                  <select
                    data-testid="cp-ward"
                    value={form.ward}
                    onChange={(e) => setForm({ ...form, ward: e.target.value })}
                    className="w-full mt-1 bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
                  >
                    <option value="">Select Ward</option>
                    {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Location / Area</label>
                  <input
                    data-testid="cp-location"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full mt-1 bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E2E4DE] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Your Name *</label>
                  <input
                    data-testid="cp-name"
                    required
                    value={form.citizen_name}
                    onChange={(e) => setForm({ ...form, citizen_name: e.target.value })}
                    className="w-full mt-1 bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Phone *</label>
                  <input
                    data-testid="cp-phone"
                    required
                    type="tel"
                    value={form.citizen_phone}
                    onChange={(e) => setForm({ ...form, citizen_phone: e.target.value })}
                    className="w-full mt-1 bg-[#F7F7F4] rounded-lg px-3 py-3 border-2 border-transparent focus:border-[#1E3F30] outline-none"
                  />
                </div>
              </div>
              <label className="w-full bg-[#88A08A] text-white rounded-full py-3 font-medium flex items-center justify-center gap-2 cursor-pointer">
                <Camera className="w-4 h-4" />
                {form.photo ? 'Photo attached · Change' : 'Attach Photo (optional)'}
                <input data-testid="cp-photo" type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </label>
              {form.photo && <img src={form.photo} alt="Complaint" className="w-full rounded-lg" />}
            </div>

            <button
              type="submit"
              data-testid="cp-submit"
              disabled={submitting}
              className="w-full bg-[#1E3F30] text-white rounded-full py-4 font-bold disabled:opacity-50"
            >
              {submitting ? 'Submitting…' : 'Register Complaint'}
            </button>
          </form>
        )}

        {tab === 'track' && (
          <div>
            <form onSubmit={track} className="flex gap-2 mb-4">
              <input
                data-testid="tp-input"
                placeholder="Enter tracking ID (e.g. KDK-AB12CD34)"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                className="flex-1 bg-white rounded-full px-5 py-3 border-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none"
              />
              <button
                data-testid="tp-search-btn"
                type="submit"
                className="bg-[#1E3F30] text-white rounded-full px-5 font-medium flex items-center gap-2"
              >
                <Search className="w-4 h-4" /> Track
              </button>
            </form>

            {trackResult && (
              <div className="bg-white rounded-2xl border border-[#E2E4DE] p-5 shadow-sm" data-testid="tp-result">
                <div className="flex items-start gap-3 mb-3">
                  <AlertCircle className="w-6 h-6 text-[#1E3F30] mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-black text-[#1A1D1A]">{trackResult.title}</h3>
                    <p className="text-xs text-[#5C665D]">{trackResult.tracking_id}</p>
                  </div>
                  <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                    trackResult.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' :
                    trackResult.status === 'in_progress' ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }`}>{trackResult.status}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-[#5C665D]">Ward</p>
                    <p className="font-medium">{trackResult.ward || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5C665D]">Registered</p>
                    <p className="font-medium">{new Date(trackResult.registered_at).toLocaleDateString()}</p>
                  </div>
                  {trackResult.resolved_at && (
                    <div className="col-span-2">
                      <p className="text-xs text-[#5C665D]">Resolved At</p>
                      <p className="font-medium text-emerald-700">{new Date(trackResult.resolved_at).toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
