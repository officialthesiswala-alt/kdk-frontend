import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Trash2, Image as ImageIcon } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminFieldActivity = () => {
  const [photos, setPhotos] = useState([]);
  const [missedHouses, setMissedHouses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [category, setCategory] = useState('');

  const fetchAll = async () => {
    const p1 = axios.get(`${API_URL}/api/admin/iec-photos?date=${date}${category ? '&category=' + category : ''}`, { withCredentials: true });
    const p2 = axios.get(`${API_URL}/api/admin/missed-houses?date=${date}`, { withCredentials: true });
    const p3 = axios.get(`${API_URL}/api/admin/trips?date=${date}`, { withCredentials: true });
    const [a, b, c] = await Promise.all([p1, p2, p3]);
    setPhotos(a.data); setMissedHouses(b.data); setTrips(c.data);
  };
  useEffect(() => { fetchAll(); }, [date, category]);

  const delPhoto = async (id) => {
    if (!window.confirm('Delete photo?')) return;
    await axios.delete(`${API_URL}/api/admin/iec-photos/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchAll();
  };
  const delMissed = async (id) => {
    if (!window.confirm('Delete entry?')) return;
    await axios.delete(`${API_URL}/api/admin/missed-houses/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchAll();
  };
  const delTrip = async (id) => {
    if (!window.confirm('Delete trip?')) return;
    await axios.delete(`${API_URL}/api/admin/trips/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchAll();
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-field-activity-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Field Activity Monitoring</h2>
            <p className="text-[#5C665D] mt-2">IEC photos, collection photos, missed-house reports, end-of-day trips.</p>
          </div>
          <div className="flex items-center gap-2">
            <input data-testid="field-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white" />
            <select data-testid="field-category" value={category} onChange={(e) => setCategory(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
              <option value="">All Photos</option>
              <option value="iec">IEC</option>
              <option value="collection">Collection</option>
              <option value="campaign">Campaign</option>
            </select>
          </div>
        </div>

        {/* Photos grid */}
        <section className="mb-8">
          <h3 className="font-bold text-xl text-[#1A1D1A] mb-3">Photos ({photos.length})</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {photos.map((p) => (
              <div key={p._id} data-testid={`photo-card-${p._id}`} className="bg-white rounded-xl border border-[#E2E4DE] overflow-hidden shadow-sm">
                {p.photo ? (
                  <img src={p.photo} alt={p.caption || ''} className="w-full h-40 object-cover" />
                ) : (
                  <div className="h-40 flex items-center justify-center bg-[#F7F7F4]"><ImageIcon className="w-8 h-8 text-[#88A08A]" /></div>
                )}
                <div className="p-3">
                  <p className="text-xs font-medium text-[#1A1D1A]">{p.caption || '—'}</p>
                  <p className="text-[11px] text-[#5C665D]">{p.user_name} · {p.ward}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-[#88A08A] capitalize">{p.category}</span>
                    <button onClick={() => delPhoto(p._id)} className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
              </div>
            ))}
            {photos.length === 0 && <p className="text-sm text-[#5C665D] col-span-full">No photos for {date}.</p>}
          </div>
        </section>

        {/* Missed Houses */}
        <section className="mb-8">
          <h3 className="font-bold text-xl text-[#1A1D1A] mb-3">Missed Houses ({missedHouses.length})</h3>
          <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F7F7F4] text-[#5C665D]">
                <tr>
                  <th className="px-3 py-2 text-left">Employee</th>
                  <th className="px-3 py-2 text-left">Ward</th>
                  <th className="px-3 py-2 text-left">House</th>
                  <th className="px-3 py-2 text-left">Reason</th>
                  <th className="px-3 py-2 text-left">Time</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {missedHouses.map((m) => (
                  <tr key={m._id} data-testid={`missed-row-${m._id}`} className="border-t border-[#E2E4DE]">
                    <td className="px-3 py-2">{m.user_name}</td>
                    <td className="px-3 py-2">{m.ward}</td>
                    <td className="px-3 py-2">{m.house_id}</td>
                    <td className="px-3 py-2 capitalize">{m.reason.replace(/_/g, ' ')}</td>
                    <td className="px-3 py-2 text-xs">{m.timestamp && format(new Date(m.timestamp), 'HH:mm')}</td>
                    <td className="px-3 py-2"><button onClick={() => delMissed(m._id)} className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
                {missedHouses.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-[#5C665D]">No missed houses reported.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        {/* Trips */}
        <section>
          <h3 className="font-bold text-xl text-[#1A1D1A] mb-3">End-of-Day Trips ({trips.length})</h3>
          <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F7F7F4] text-[#5C665D]">
                <tr>
                  <th className="px-3 py-2 text-left">Employee</th>
                  <th className="px-3 py-2 text-left">Vehicle</th>
                  <th className="px-3 py-2 text-left">Ward</th>
                  <th className="px-3 py-2 text-right">Houses</th>
                  <th className="px-3 py-2 text-right">Waste (kg)</th>
                  <th className="px-3 py-2 text-left">Notes</th>
                  <th className="px-3 py-2 text-left">Time</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {trips.map((t) => (
                  <tr key={t._id} data-testid={`trip-row-${t._id}`} className="border-t border-[#E2E4DE]">
                    <td className="px-3 py-2">{t.user_name}</td>
                    <td className="px-3 py-2">{t.vehicle || '—'}</td>
                    <td className="px-3 py-2">{t.ward || '—'}</td>
                    <td className="px-3 py-2 text-right">{t.houses_covered}</td>
                    <td className="px-3 py-2 text-right">{t.waste_kg}</td>
                    <td className="px-3 py-2 text-xs">{(t.notes || '').substring(0, 60)}</td>
                    <td className="px-3 py-2 text-xs">{t.timestamp && format(new Date(t.timestamp), 'HH:mm')}</td>
                    <td className="px-3 py-2"><button onClick={() => delTrip(t._id)} className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
                {trips.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-[#5C665D]">No trips submitted yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
