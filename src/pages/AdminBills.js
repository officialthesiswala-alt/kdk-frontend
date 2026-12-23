import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Download, FileText, Trash2, Receipt, AlertCircle, Bluetooth } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';
import { downloadBackendPDF, downloadExcel, printViaBluetooth, formatBillReceipt } from '../utils/reportDownloads';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminBills = () => {
  const [bills, setBills] = useState([]);
  const [wards, setWards] = useState([]);
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [statusFilter, setStatusFilter] = useState('');
  const [wardFilter, setWardFilter] = useState('');
  const [payOpen, setPayOpen] = useState(null);
  const [payForm, setPayForm] = useState({ amount: 0, method: 'cash', reference: '' });

  const fetchData = async () => {
    const params = new URLSearchParams();
    if (month) params.append('month', month);
    if (statusFilter) params.append('status', statusFilter);
    if (wardFilter) params.append('ward', wardFilter);
    const { data } = await axios.get(`${API_URL}/api/admin/bills?${params}`, { withCredentials: true });
    setBills(data);
  };

  useEffect(() => {
    axios.get(`${API_URL}/api/wards`, { withCredentials: true }).then(({ data }) => setWards(data));
  }, []);
  useEffect(() => { fetchData(); }, [month, statusFilter, wardFilter]);

  const generate = async () => {
    if (!window.confirm(`Generate bills for ${month}${wardFilter ? ' — ' + wardFilter : ' — All Wards'}?`)) return;
    try {
      const { data } = await axios.post(`${API_URL}/api/admin/bills/generate`, { month, ward: wardFilter || undefined }, { withCredentials: true });
      toast.success(`Generated ${data.created}, skipped ${data.skipped_existing}`);
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const recordPay = async () => {
    try {
      const { data } = await axios.post(`${API_URL}/api/admin/bills/${payOpen._id}/pay`, payForm, { withCredentials: true });
      toast.success(`Paid · Receipt ${data.receipt_no}`);
      setPayOpen(null); setPayForm({ amount: 0, method: 'cash', reference: '' });
      fetchData();
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete bill?')) return;
    await axios.delete(`${API_URL}/api/admin/bills/${id}`, { withCredentials: true });
    toast.success('Deleted'); fetchData();
  };

  const downloadReceipt = (b) => downloadBackendPDF(`/api/admin/bills/${b._id}/receipt.pdf`, `receipt_${b.house_id}_${b.month}.pdf`);
  const bluetoothPrint = (b) => printViaBluetooth(formatBillReceipt(b));

  const totals = bills.reduce((acc, b) => {
    acc.billed += b.amount; acc.paid += b.paid_amount;
    return acc;
  }, { billed: 0, paid: 0 });

  const exportExcel = () => downloadExcel('User Charge Bills', bills.map((b) => ({
    HouseID: b.house_id, Owner: b.owner_name, Ward: b.ward, Month: b.month,
    Amount: b.amount, Paid: b.paid_amount, Status: b.status,
  })), `bills_${month}`);

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-bills-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">User Charge Bills</h2>
            <p className="text-[#5C665D] mt-2">Bill generation, payment entry, pending list and receipts.</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input data-testid="bills-month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white" />
            <select data-testid="bills-ward" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
              <option value="">All Wards</option>
              {wards.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
            </select>
            <select data-testid="bills-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
            </select>
            <button data-testid="generate-bills-btn" onClick={generate} className="bg-[#1E3F30] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"><FileText className="w-4 h-4" /> Generate</button>
            <button data-testid="bills-export-excel" onClick={exportExcel} className="bg-[#88A08A] text-white rounded-full px-5 py-2 font-medium flex items-center gap-2"><Download className="w-4 h-4" /> Excel</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4"><p className="text-xs text-[#5C665D]">Bills</p><p className="text-3xl font-black text-[#1E3F30]">{bills.length}</p></div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4"><p className="text-xs text-[#5C665D]">Total Billed</p><p className="text-3xl font-black text-[#1E3F30]">Rs. {totals.billed.toFixed(0)}</p></div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4"><p className="text-xs text-[#5C665D]">Collected</p><p className="text-3xl font-black text-emerald-600">Rs. {totals.paid.toFixed(0)}</p></div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4"><p className="text-xs text-[#5C665D]">Pending</p><p className="text-3xl font-black text-[#B84A4A]">Rs. {(totals.billed - totals.paid).toFixed(0)}</p></div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-[#F7F7F4] text-[#5C665D]">
              <tr>
                <th className="px-3 py-3 text-left">House</th>
                <th className="px-3 py-3 text-left">Owner</th>
                <th className="px-3 py-3 text-left">Ward</th>
                <th className="px-3 py-3 text-left">Month</th>
                <th className="px-3 py-3 text-right">Amount</th>
                <th className="px-3 py-3 text-right">Paid</th>
                <th className="px-3 py-3 text-left">Status</th>
                <th className="px-3 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b._id} data-testid={`bill-row-${b._id}`} className="border-t border-[#E2E4DE]">
                  <td className="px-3 py-3 font-medium">{b.house_id}</td>
                  <td className="px-3 py-3">{b.owner_name}</td>
                  <td className="px-3 py-3">{b.ward}</td>
                  <td className="px-3 py-3">{b.month}</td>
                  <td className="px-3 py-3 text-right">Rs. {b.amount}</td>
                  <td className="px-3 py-3 text-right">Rs. {b.paid_amount}</td>
                  <td className="px-3 py-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      b.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                      b.status === 'partial' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>{b.status}</span>
                  </td>
                  <td className="px-3 py-3 flex items-center gap-1">
                    {b.status !== 'paid' && (
                      <button data-testid={`bill-pay-${b._id}`} onClick={() => { setPayOpen(b); setPayForm({ amount: b.amount - b.paid_amount, method: 'cash', reference: '' }); }} className="text-emerald-700 hover:bg-emerald-100 p-1 rounded" title="Record Payment">
                        <Receipt className="w-4 h-4" />
                      </button>
                    )}
                    {b.payments?.length > 0 && (
                      <>
                        <button data-testid={`bill-receipt-${b._id}`} onClick={() => downloadReceipt(b)} className="text-[#1E3F30] hover:bg-[#1E3F30]/10 p-1 rounded" title="Download Receipt PDF">
                          <Download className="w-4 h-4" />
                        </button>
                        <button data-testid={`bill-bt-print-${b._id}`} onClick={() => bluetoothPrint(b)} className="text-[#2C5C46] hover:bg-[#2C5C46]/10 p-1 rounded" title="Print via Bluetooth Printer">
                          <Bluetooth className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button data-testid={`bill-delete-${b._id}`} onClick={() => del(b._id)} className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-1 rounded"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
              {bills.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-[#5C665D]">
                  <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  No bills. Click Generate to create bills for the selected month.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {payOpen && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setPayOpen(null)}>
            <div className="bg-white rounded-xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()} data-testid="payment-modal">
              <h3 className="text-2xl font-black text-[#1E3F30] mb-1">Record Payment</h3>
              <p className="text-sm text-[#5C665D] mb-4">{payOpen.owner_name} · {payOpen.house_id} · {payOpen.month}</p>
              <p className="text-xs text-[#5C665D]">Balance: Rs. {(payOpen.amount - payOpen.paid_amount).toFixed(2)}</p>
              <div className="space-y-3 mt-3">
                <input data-testid="pay-amount" type="number" step="0.01" placeholder="Amount" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: parseFloat(e.target.value) || 0 })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <select data-testid="pay-method" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white">
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
                <input data-testid="pay-reference" placeholder="Reference (UPI txn ID / Cheque #)" value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2" />
                <div className="flex gap-3 pt-2">
                  <button data-testid="submit-payment" onClick={recordPay} className="flex-1 bg-[#1E3F30] text-white rounded-full py-3 font-medium">Record Payment</button>
                  <button onClick={() => setPayOpen(null)} className="bg-[#E2E4DE] rounded-full px-6 py-3 font-medium">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
