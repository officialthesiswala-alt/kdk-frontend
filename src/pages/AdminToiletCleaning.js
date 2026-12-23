import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Download, Filter, Trash2, Droplets, X } from 'lucide-react';
import { format } from 'date-fns';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminToiletCleaning = () => {
  const [items, setItems] = useState([]);
  const [wards, setWards] = useState([]);
  const [date, setDate] = useState('');
  const [ward, setWard] = useState('');
  const [photoView, setPhotoView] = useState(null);

  const fetchData = async () => {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (ward) params.append('ward', ward);
    const { data } = await axios.get(`${API_URL}/api/admin/toilet-cleanings?${params}`, { withCredentials: true });
    setItems(data);
  };

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
    fetchData();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this cleaning record?')) return;
    await axios.delete(`${API_URL}/api/admin/toilet-cleanings/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchData();
  };

  const exportPDF = () => {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (ward) params.append('ward', ward);
    downloadBackendPDF(`/api/admin/reports/toilet-cleanings.pdf?${params}`, `toilet_cleanings_${date || 'all'}.pdf`);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-toilet-cleaning-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Toilet Cleaning Log</h2>
            <p className="text-[#5C665D] mt-2">Before/After photos by cleaning staff.</p>
          </div>
          <button
            data-testid="cleaning-export-pdf"
            onClick={exportPDF}
            className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
          ><Download className="w-4 h-4" /> PDF Report</button>
        </div>

        <div className="bg-white border border-[#E2E4DE] rounded-xl p-4 mb-4 flex flex-wrap gap-3">
          <input data-testid="cleaning-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
          <select data-testid="cleaning-ward" value={ward} onChange={(e) => setWard(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
            <option value="">All Wards</option>
            {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
          </select>
          <button data-testid="cleaning-filter-btn" onClick={fetchData} className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2">
            <Filter className="w-4 h-4" /> Apply
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((c, i) => (
            <div key={c._id} data-testid={`cleaning-${i}`} className="bg-white rounded-2xl border border-[#E2E4DE] p-4 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-black text-[#1A1D1A]">{c.toilet_id} · {c.toilet_name}</p>
                  <p className="text-xs text-[#5C665D]">{c.ward} · by {c.cleaner_name}</p>
                  <p className="text-xs text-[#88A08A]">{format(new Date(c.cleaned_at), 'dd MMM yyyy, hh:mm a')}</p>
                </div>
                <button data-testid={`cleaning-delete-${i}`} onClick={() => remove(c._id)} className="text-[#B84A4A] p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <p className="text-[10px] text-[#5C665D] uppercase mb-1">Before</p>
                  {c.before_photo ? (
                    <img src={c.before_photo} alt="Before" className="w-full h-32 object-cover rounded-lg border cursor-pointer" onClick={() => setPhotoView({ src: c.before_photo, title: `${c.toilet_id} - Before` })} />
                  ) : <div className="h-32 bg-[#F7F7F4] rounded-lg flex items-center justify-center text-xs text-[#88A08A]">No photo</div>}
                </div>
                <div>
                  <p className="text-[10px] text-[#5C665D] uppercase mb-1">After</p>
                  {c.after_photo ? (
                    <img src={c.after_photo} alt="After" className="w-full h-32 object-cover rounded-lg border cursor-pointer" onClick={() => setPhotoView({ src: c.after_photo, title: `${c.toilet_id} - After` })} />
                  ) : <div className="h-32 bg-[#F7F7F4] rounded-lg flex items-center justify-center text-xs text-[#88A08A]">No photo</div>}
                </div>
              </div>
              {c.notes && <p className="text-sm text-[#1A1D1A] bg-[#F7F7F4] rounded p-2">{c.notes}</p>}
              {c.issues_reported && <p className="text-xs text-[#B84A4A] mt-2">⚠ Issue: {c.issues_reported}</p>}
            </div>
          ))}
          {items.length === 0 && (
            <div className="col-span-2 text-center py-12 text-[#5C665D] bg-white rounded-xl border border-[#E2E4DE]">
              <Droplets className="w-10 h-10 mx-auto mb-2 opacity-40" />
              No cleaning records match these filters.
            </div>
          )}
        </div>

        {photoView && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setPhotoView(null)}>
            <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setPhotoView(null)} className="absolute top-2 right-2 bg-white rounded-full p-2 z-10"><X className="w-5 h-5" /></button>
              <img src={photoView.src} alt={photoView.title} className="w-full rounded-xl" />
              <p className="text-white text-center mt-2 font-bold">{photoView.title}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
