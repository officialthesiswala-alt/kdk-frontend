import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Camera, CheckCircle2, X } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const RATINGS = [
  { value: 5, emoji: '😄', label: 'Excellent', bg: 'bg-emerald-100 hover:bg-emerald-200 border-emerald-500', active: 'bg-emerald-500 border-emerald-600 text-white' },
  { value: 4, emoji: '🙂', label: 'Good',      bg: 'bg-lime-100 hover:bg-lime-200 border-lime-500',         active: 'bg-lime-500 border-lime-600 text-white' },
  { value: 3, emoji: '😐', label: 'Okay',      bg: 'bg-amber-100 hover:bg-amber-200 border-amber-500',      active: 'bg-amber-500 border-amber-600 text-white' },
  { value: 2, emoji: '😞', label: 'Poor',      bg: 'bg-orange-100 hover:bg-orange-200 border-orange-500',   active: 'bg-orange-500 border-orange-600 text-white' },
  { value: 1, emoji: '😡', label: 'Very Bad',  bg: 'bg-red-100 hover:bg-red-200 border-red-500',            active: 'bg-red-500 border-red-600 text-white' },
];

/**
 * KioskFeedback — fullscreen kiosk/tab screen shown at toilet entrance.
 * URL: /kiosk/feedback/:toilet_id   (public, no login).
 * After submit, auto-resets to fresh state in 4s so the next customer can tap.
 */
export const KioskFeedback = () => {
  const { toilet_id } = useParams();
  const navigate = useNavigate();
  const [toilet, setToilet] = useState(null);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(null);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [photo, setPhoto] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/public/toilets/${toilet_id}`)
      .then(({ data }) => setToilet(data))
      .catch(() => setError('Toilet not registered. Please contact admin.'));
  }, [toilet_id]);

  const reset = () => {
    setRating(null); setComment(''); setName(''); setPhone(''); setPhoto(null); setSubmitted(false);
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhoto(ev.target.result);
    reader.readAsDataURL(file);
  };

  const submit = async () => {
    if (!rating) return;
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/api/public/toilet-feedback`, {
        toilet_id, rating, comment, customer_name: name, customer_phone: phone, photo,
      });
      setSubmitted(true);
      setTimeout(reset, 4000);
    } catch {
      setError('Submission failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#1E3F30] text-white flex items-center justify-center p-6" data-testid="kiosk-error">
        <div className="text-center max-w-md">
          <X className="w-20 h-20 mx-auto mb-4 text-red-300" />
          <h1 className="text-3xl font-black mb-2">Oops!</h1>
          <p className="text-lg">{error}</p>
        </div>
      </div>
    );
  }

  if (!toilet) {
    return (
      <div className="min-h-screen bg-[#1E3F30] flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white"></div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-500 to-[#1E3F30] text-white flex items-center justify-center p-6" data-testid="kiosk-thanks">
        <div className="text-center">
          <CheckCircle2 className="w-32 h-32 mx-auto mb-6" />
          <h1 className="text-6xl font-black mb-3">Thank You!</h1>
          <p className="text-2xl opacity-90">धन्यवाद! आपका feedback दर्ज हो गया।</p>
          <button
            data-testid="kiosk-reset-btn"
            onClick={reset}
            className="mt-8 bg-white text-[#1E3F30] rounded-full px-8 py-4 text-lg font-bold"
          >New Feedback</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F7F4] to-[#E2E4DE] p-6 md:p-12" data-testid="kiosk-feedback-page">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-[#88A08A] mb-2">KDK Enviro · Swachh Bharat</p>
          <h1 className="text-4xl md:text-5xl font-black text-[#1E3F30]">How was your experience?</h1>
          <p className="text-lg text-[#5C665D] mt-2">{toilet.name} · {toilet.ward}{toilet.area ? ` · ${toilet.area}` : ''}</p>
        </div>

        {/* Big rating buttons */}
        <div className="grid grid-cols-5 gap-3 mb-6" data-testid="kiosk-rating-row">
          {RATINGS.map((r) => {
            const active = rating === r.value;
            return (
              <button
                key={r.value}
                data-testid={`kiosk-rating-${r.value}`}
                onClick={() => setRating(r.value)}
                className={`border-4 rounded-2xl p-4 md:p-6 flex flex-col items-center justify-center transition-all ${
                  active ? `${r.active} scale-105 shadow-xl` : `${r.bg} border-transparent`
                }`}
              >
                <span className="text-5xl md:text-6xl mb-2">{r.emoji}</span>
                <span className="text-xs md:text-sm font-bold">{r.label}</span>
                <span className="text-[10px] opacity-70">{r.value}/5</span>
              </button>
            );
          })}
        </div>

        {rating !== null && (
          <div className="bg-white rounded-2xl border border-[#E2E4DE] p-5 space-y-3 shadow-sm" data-testid="kiosk-form">
            <textarea
              data-testid="kiosk-comment"
              placeholder="Any comment? (optional)"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-[#F7F7F4] rounded-xl px-4 py-3 text-lg border-2 border-transparent focus:border-[#1E3F30] outline-none"
              maxLength={500}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                data-testid="kiosk-name"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#F7F7F4] rounded-xl px-4 py-3 text-lg border-2 border-transparent focus:border-[#1E3F30] outline-none"
              />
              <input
                data-testid="kiosk-phone"
                type="tel"
                placeholder="Phone (optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-[#F7F7F4] rounded-xl px-4 py-3 text-lg border-2 border-transparent focus:border-[#1E3F30] outline-none"
              />
            </div>
            <label className="w-full bg-[#88A08A] text-white rounded-xl py-3 font-bold flex items-center justify-center gap-2 cursor-pointer">
              <Camera className="w-5 h-5" />
              {photo ? 'Photo attached · Change' : 'Attach Photo (optional)'}
              <input data-testid="kiosk-photo" type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} />
            </label>
            {photo && <img src={photo} alt="Feedback" className="w-full rounded-xl max-h-60 object-cover" />}
            <button
              data-testid="kiosk-submit"
              onClick={submit}
              disabled={submitting}
              className="w-full bg-[#1E3F30] text-white rounded-xl py-5 text-2xl font-black disabled:opacity-50"
            >
              {submitting ? 'Submitting…' : 'SUBMIT FEEDBACK'}
            </button>
          </div>
        )}

        <p className="text-center text-xs text-[#88A08A] mt-8">
          Powered by kdk enviro · Report kiosk issues: 9870108184
        </p>
      </div>
    </div>
  );
};
