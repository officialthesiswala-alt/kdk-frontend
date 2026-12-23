import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Download, Filter, Trash2, Star, MessageSquare, X } from 'lucide-react';
import { format } from 'date-fns';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const RATING_EMOJI = { 1: '😡', 2: '😞', 3: '😐', 4: '🙂', 5: '😄' };

export const AdminToiletFeedback = () => {
  const [data, setData] = useState({ items: [], avg_rating: 0, total: 0 });
  const [wards, setWards] = useState([]);
  const [date, setDate] = useState('');
  const [ward, setWard] = useState('');
  const [minRating, setMinRating] = useState('');
  const [photoView, setPhotoView] = useState(null);

  const fetchData = async () => {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (ward) params.append('ward', ward);
    if (minRating) params.append('min_rating', minRating);
    const { data: res } = await axios.get(`${API_URL}/api/admin/toilet-feedback?${params}`, { withCredentials: true });
    setData(res);
  };

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
    fetchData();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this feedback?')) return;
    await axios.delete(`${API_URL}/api/admin/toilet-feedback/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchData();
  };

  const exportPDF = () => {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (ward) params.append('ward', ward);
    downloadBackendPDF(`/api/admin/reports/toilet-feedback.pdf?${params}`, `toilet_feedback_${date || 'all'}.pdf`);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-toilet-feedback-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Customer Feedback</h2>
            <p className="text-[#5C665D] mt-2">Direct feedback captured via the kiosk tablets at each toilet.</p>
          </div>
          <button
            data-testid="feedback-export-pdf"
            onClick={exportPDF}
            className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
          ><Download className="w-4 h-4" /> PDF Report</button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-white rounded-2xl border border-[#E2E4DE] p-5">
            <p className="text-xs text-[#5C665D] uppercase tracking-wider">Average Rating</p>
            <p className="text-3xl font-black text-[#1E3F30] flex items-center gap-2">
              {data.avg_rating} <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E4DE] p-5">
            <p className="text-xs text-[#5C665D] uppercase tracking-wider">Total Responses</p>
            <p className="text-3xl font-black text-[#2C5C46]">{data.total}</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E4DE] p-5">
            <p className="text-xs text-[#5C665D] uppercase tracking-wider">Low Ratings (≤ 2)</p>
            <p className="text-3xl font-black text-[#B84A4A]">{data.items.filter((f) => f.rating <= 2).length}</p>
          </div>
        </div>

        <div className="bg-white border border-[#E2E4DE] rounded-xl p-4 mb-4 flex flex-wrap gap-3">
          <input data-testid="fb-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
          <select data-testid="fb-ward" value={ward} onChange={(e) => setWard(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
            <option value="">All Wards</option>
            {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
          </select>
          <select data-testid="fb-min-rating" value={minRating} onChange={(e) => setMinRating(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
            <option value="">All Ratings</option>
            <option value="5">5 Stars only</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
            <option value="1">Show all (1+)</option>
          </select>
          <button data-testid="fb-filter-btn" onClick={fetchData} className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2">
            <Filter className="w-4 h-4" /> Apply
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.items.map((f, i) => (
            <div key={f._id} data-testid={`fb-${i}`} className="bg-white rounded-2xl border border-[#E2E4DE] p-4 shadow-sm">
              <div className="flex items-start gap-3 mb-3">
                <div className="text-4xl leading-none">{RATING_EMOJI[f.rating] || '⭐'}</div>
                <div className="flex-1">
                  <p className="font-black text-[#1A1D1A]">{f.toilet_id} · {f.toilet_name}</p>
                  <p className="text-xs text-[#5C665D]">{f.ward} · {format(new Date(f.submitted_at), 'dd MMM, hh:mm a')}</p>
                  <p className="text-xs text-[#88A08A]">{f.customer_name || 'Anonymous'}{f.customer_phone ? ` · ${f.customer_phone}` : ''}</p>
                </div>
                <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${
                  f.rating >= 4 ? 'bg-emerald-100 text-emerald-700' :
                  f.rating === 3 ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>{f.rating}/5</span>
                <button data-testid={`fb-delete-${i}`} onClick={() => remove(f._id)} className="text-[#B84A4A] p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {f.comment && (
                <div className="bg-[#F7F7F4] rounded-lg p-3 mb-2">
                  <MessageSquare className="w-4 h-4 text-[#88A08A] inline mr-1" />
                  <span className="text-sm">{f.comment}</span>
                </div>
              )}
              {f.photo && (
                <img src={f.photo} alt="Feedback" className="w-full h-40 object-cover rounded-lg border cursor-pointer" onClick={() => setPhotoView({ src: f.photo, title: f.toilet_id })} />
              )}
            </div>
          ))}
          {data.items.length === 0 && (
            <div className="col-span-2 text-center py-12 text-[#5C665D] bg-white rounded-xl border border-[#E2E4DE]">
              <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-40" />
              No feedback yet. Share the kiosk URL with each toilet.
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
