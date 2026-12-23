import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Search, Receipt, IndianRupee, Copy, ExternalLink } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

/**
 * PublicBillLookup - citizens lookup their UCC bills using house_id/phone
 * and view a UPI QR for self-payment. Bills are read-only here; actual
 * payment confirmation still happens through admin /pay flow after bank
 * reconciliation.
 */
export const PublicBillLookup = () => {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [bills, setBills] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [qrData, setQrData] = useState(null);

  const search = async (e) => {
    e.preventDefault();
    if (q.trim().length < 3) {
      toast.error('Enter House ID or 10-digit phone');
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_URL}/api/public/bills/lookup`, { params: { q: q.trim() } });
      setBills(data);
      setSearched(true);
    } catch (err) {
      setBills([]);
      setSearched(true);
      toast.error(err.response?.data?.detail || 'Lookup failed');
    } finally {
      setLoading(false);
    }
  };

  const payBill = async (bill) => {
    try {
      const { data } = await axios.get(`${API_URL}/api/public/bills/${bill._id}/upi`);
      setQrData(data);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'UPI not available');
    }
  };

  const copyVPA = () => {
    if (qrData) {
      navigator.clipboard.writeText(qrData.vpa).then(() => toast.success('UPI ID copied'));
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-12" data-testid="public-bills-page">
      <header className="bg-[#1E3F30] text-white px-4 py-4 flex items-center gap-3 sticky top-0 z-20">
        <button data-testid="public-back-btn" onClick={() => navigate('/')} className="p-2 -ml-2 hover:bg-white/10 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-black">Pay My Bill</h1>
          <p className="text-xs text-[#88A08A]">User Charge Collection · UPI</p>
        </div>
      </header>

      <div className="max-w-xl mx-auto p-4">
        <form onSubmit={search} className="flex gap-2 mb-4">
          <input
            data-testid="bill-lookup-input"
            placeholder="House ID (e.g. H-102) or phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="flex-1 bg-white rounded-full px-5 py-3 border-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none"
          />
          <button
            data-testid="bill-lookup-btn"
            type="submit"
            className="bg-[#1E3F30] text-white rounded-full px-5 font-medium flex items-center gap-2 disabled:opacity-50"
            disabled={loading}
          >
            <Search className="w-4 h-4" /> {loading ? '…' : 'Find'}
          </button>
        </form>

        {searched && bills.length === 0 && (
          <div className="text-center text-[#5C665D] py-12 bg-white rounded-2xl border border-[#E2E4DE]" data-testid="no-bills">
            <Receipt className="w-10 h-10 mx-auto mb-2 opacity-40" />
            No bills found. Contact your ward office if you think this is wrong.
          </div>
        )}

        {bills.length > 0 && (
          <div className="space-y-3">
            {bills.map((b) => {
              const due = parseFloat(b.amount) - parseFloat(b.paid_amount || 0);
              const paid = b.status === 'paid';
              return (
                <div key={b._id} data-testid={`bill-${b._id}`} className="bg-white rounded-2xl border border-[#E2E4DE] p-4 shadow-sm">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-black text-[#1A1D1A]">{b.house_id} · {b.owner_name}</p>
                      <p className="text-xs text-[#5C665D]">{b.ward} · {b.month}</p>
                    </div>
                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                      paid ? 'bg-emerald-100 text-emerald-700' :
                      b.status === 'partial' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>{b.status}</span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-[#5C665D]">Due</p>
                      <p className="text-2xl font-black text-[#1E3F30]">Rs. {due.toFixed(2)}</p>
                    </div>
                    {!paid && due > 0 && (
                      <button
                        data-testid={`pay-btn-${b._id}`}
                        onClick={() => payBill(b)}
                        className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"
                      >
                        <IndianRupee className="w-4 h-4" /> Pay via UPI
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* UPI QR Modal */}
      {qrData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setQrData(null)}>
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center" onClick={(e) => e.stopPropagation()} data-testid="qr-modal">
            <h3 className="text-xl font-black text-[#1E3F30] mb-1">Scan to Pay</h3>
            <p className="text-xs text-[#5C665D] mb-4">{qrData.house_id} · {qrData.month}</p>
            <img src={qrData.qr_image_url} alt="UPI QR" className="w-full rounded-xl border border-[#E2E4DE] mb-4" data-testid="upi-qr-img" />
            <div className="bg-[#F7F7F4] rounded-lg p-3 mb-3 text-left">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-[#5C665D]">Amount:</span>
                <span className="font-black text-[#1E3F30]">Rs. {qrData.due_amount}</span>
              </div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-[#5C665D]">Payee:</span>
                <span className="font-medium">{qrData.payee}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#5C665D]">UPI ID:</span>
                <button onClick={copyVPA} className="font-medium text-[#1E3F30] flex items-center gap-1">
                  {qrData.vpa} <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
            <a
              href={qrData.upi_url}
              data-testid="upi-link"
              className="w-full bg-[#1E3F30] text-white rounded-full py-3 font-medium flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" /> Open UPI App
            </a>
            <p className="text-[10px] text-[#5C665D] mt-3">
              After payment, allow 24 hours for status update.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
