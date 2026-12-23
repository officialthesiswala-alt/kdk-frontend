import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Camera, Home, ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const WASTE_TYPES = [
  { value: 'wet', label: 'Wet (Gili)', color: 'bg-emerald-100 border-emerald-400' },
  { value: 'dry', label: 'Dry (Sukha)', color: 'bg-amber-100 border-amber-400' },
  { value: 'mixed', label: 'Mixed', color: 'bg-gray-200 border-gray-400' },
];

export const HouseCollection = () => {
  const navigate = useNavigate();
  const [wards, setWards] = useState([]);
  const [ward, setWard] = useState('');
  const [houseId, setHouseId] = useState('');
  const [wasteType, setWasteType] = useState('wet');
  const [status, setStatus] = useState('collected');
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [today, setToday] = useState([]);

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
    fetchToday();
  }, []);

  const fetchToday = async () => {
    const { data } = await axios.get(`${API_URL}/api/collection/my-collections`, { withCredentials: true });
    setToday(data);
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhoto(ev.target.result);
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!ward || !houseId.trim()) { toast.error('Ward & House ID required'); return; }
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/collection/mark`, {
        ward, house_id: houseId, waste_type: wasteType, status, photo
      }, { withCredentials: true });
      toast.success('Marked!');
      setHouseId('');
      setPhoto(null);
      fetchToday();
    } catch (err) {
      toast.error('Failed');
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-24">
      <header className="sticky top-0 bg-white border-b border-[#E2E4DE] z-40">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(-1)} data-testid="back-btn"><ArrowLeft /></button>
          <div>
            <h1 className="text-xl font-black text-[#1E3F30]">House Collection</h1>
            <p className="text-xs text-[#5C665D]">Mark household waste collected / not collected</p>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="px-4 py-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#5C665D] mb-1">Ward</label>
          <select
            data-testid="collection-ward"
            value={ward}
            onChange={(e) => setWard(e.target.value)}
            className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
          >
            <option value="">Choose ward</option>
            {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C665D] mb-1">House / Door Number</label>
          <input
            data-testid="collection-house-id"
            value={houseId}
            onChange={(e) => setHouseId(e.target.value)}
            placeholder="e.g. H-23"
            className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C665D] mb-1">Waste Type</label>
          <div className="grid grid-cols-3 gap-2">
            {WASTE_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                data-testid={`waste-type-${t.value}`}
                onClick={() => setWasteType(t.value)}
                className={`border-2 rounded-lg py-2 font-medium text-sm ${
                  wasteType === t.value ? t.color + ' ring-2 ring-[#1E3F30]/20' : 'border-[#E2E4DE] bg-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C665D] mb-1">Collection Status</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="status-collected"
              onClick={() => setStatus('collected')}
              className={`border-2 rounded-lg py-3 font-medium flex items-center justify-center gap-2 ${
                status === 'collected' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-[#E2E4DE]'
              }`}
            >
              <CheckCircle className="w-4 h-4" /> Collected
            </button>
            <button
              type="button"
              data-testid="status-not-collected"
              onClick={() => setStatus('not_collected')}
              className={`border-2 rounded-lg py-3 font-medium flex items-center justify-center gap-2 ${
                status === 'not_collected' ? 'border-red-500 bg-red-50 text-red-700' : 'border-[#E2E4DE]'
              }`}
            >
              <XCircle className="w-4 h-4" /> Not Collected
            </button>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 border-2 border-dashed border-[#E2E4DE] bg-white rounded-lg px-3 py-4 cursor-pointer">
            <Camera className="w-5 h-5 text-[#5C665D]" />
            <span className="text-sm text-[#5C665D]">{photo ? 'Photo attached' : 'Attach photo (optional)'}</span>
            <input
              data-testid="collection-photo"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhoto}
              className="hidden"
            />
          </label>
          {photo && <img src={photo} alt="" className="mt-2 rounded-lg max-h-60 border" />}
        </div>

        <button
          data-testid="submit-collection-btn"
          disabled={saving}
          className="w-full bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full py-3 font-bold disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Mark Collection'}
        </button>
      </form>

      <div className="px-4">
        <h3 className="font-bold text-[#1A1D1A] mb-2">Today ({today.length})</h3>
        <div className="space-y-2">
          {today.map((c, i) => (
            <div
              key={i}
              data-testid={`today-collection-${i}`}
              className="bg-white border border-[#E2E4DE] rounded-lg p-3 flex items-center justify-between"
            >
              <div>
                <p className="font-medium"><Home className="w-4 h-4 inline text-[#2C5C46]" /> {c.house_id} · {c.ward}</p>
                <p className="text-xs text-[#5C665D] capitalize">{c.waste_type} · {c.status}</p>
              </div>
              <p className="text-xs text-[#88A08A]">{new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          ))}
          {today.length === 0 && <p className="text-sm text-[#5C665D]">No collections yet today.</p>}
        </div>
      </div>
    </div>
  );
};
