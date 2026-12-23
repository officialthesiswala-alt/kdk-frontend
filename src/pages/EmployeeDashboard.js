import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Clock, LogOut, Calendar, FileText, User, MapPin, Home, Recycle, AlertCircle, Flag, Truck, Camera, Navigation, Plus, Droplets, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { LocationTracker } from '../components/LocationTracker';
import { SelfieCapture } from '../components/SelfieCapture';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const EmployeeDashboard = () => {
  const { user, logout, hasMobileModule, mobilePermissions } = useAuth();
  const navigate = useNavigate();
  const [todayStatus, setTodayStatus] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSelfie, setShowSelfie] = useState(false);

  useEffect(() => {
    fetchTodayStatus();
    fetchStats();
  }, []);

  // Kiosk-only mode: user has ONLY `mobile-feedback-kiosk` permission.
  const isKioskOnly = user?.role !== 'admin'
    && Array.isArray(mobilePermissions)
    && mobilePermissions.length === 1
    && mobilePermissions[0] === 'mobile-feedback-kiosk';

  const [kioskToilets, setKioskToilets] = useState([]);
  useEffect(() => {
    if (!isKioskOnly) return;
    axios.get(`${API_URL}/api/toilets/assigned`, { withCredentials: true })
      .then(({ data }) => setKioskToilets(data))
      .catch(() => {});
  }, [isKioskOnly]);

  const fetchTodayStatus = async () => {
    const { data } = await axios.get(`${API_URL}/api/attendance/today-status`, { withCredentials: true });
    setTodayStatus(data);
  };

  const fetchStats = async () => {
    const { data } = await axios.get(`${API_URL}/api/dashboard/employee-stats`, { withCredentials: true });
    setStats(data);
  };

  const doCheckIn = async (photoDataUrl) => {
    setLoading(true);
    const send = async (location) => {
      try {
        await axios.post(
          `${API_URL}/api/attendance/check-in`,
          { location, photo: photoDataUrl },
          { withCredentials: true }
        );
        toast.success('Checked in successfully!');
        fetchTodayStatus();
        fetchStats();
      } catch (err) {
        toast.error(err.response?.data?.detail || 'Check-in failed');
      } finally {
        setLoading(false);
      }
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => send({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => send(null),
        { timeout: 8000 }
      );
    } else {
      send(null);
    }
  };

  const handleCheckIn = () => {
    setShowSelfie(true);
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/attendance/check-out`, {}, { withCredentials: true });
      toast.success('Checked out successfully!');
      fetchTodayStatus();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
    setLoading(false);
  };

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const checkedIn = todayStatus?.check_in;
  const checkedOut = todayStatus?.check_out;
  const trackingEnabled = !!(checkedIn && !checkedOut);

  const ALL_QUICK = [
    { label: 'My Routes',       icon: Navigation,  path: '/my-routes',              test: 'nav-my-routes-btn',    mod: 'mobile-my-routes' },
    { label: 'Attendance',      icon: Calendar,    path: '/attendance',             test: 'nav-attendance-btn',   mod: 'mobile-attendance' },
    { label: 'Leave',           icon: FileText,    path: '/leave-request',          test: 'nav-leave-request-btn',mod: null },
    { label: 'Profile',         icon: User,        path: '/profile',                test: 'nav-profile-btn',      mod: null },
    { label: 'House Collection',icon: Home,        path: '/house-collection',       test: 'nav-collection-btn',   mod: 'mobile-house-collection' },
    { label: 'Add Property',    icon: Plus,        path: '/add-property',           test: 'nav-add-property-btn', mod: 'mobile-add-property' },
    { label: 'Missed House',    icon: Flag,        path: '/missed-house',           test: 'nav-missed-btn',       mod: 'mobile-missed-house' },
    { label: 'Field Photos',    icon: Camera,      path: '/field-photos',           test: 'nav-photos-btn',       mod: 'mobile-field-photos' },
    { label: 'MRF Entry',       icon: Recycle,     path: '/mrf-entry',              test: 'nav-mrf-btn',          mod: 'mobile-mrf-entry' },
    { label: 'Complaints',      icon: AlertCircle, path: '/complaints/register',    test: 'nav-complaints-btn',   mod: 'mobile-complaint-register' },
    { label: 'Toilet Cleaning', icon: Droplets,    path: '/toilet-cleaning',        test: 'nav-toilet-cleaning-btn', mod: 'mobile-toilet-cleaning' },
    { label: 'End Duty',        icon: Truck,       path: '/end-trip',               test: 'nav-end-trip-btn',     mod: 'mobile-end-trip' },
  ];
  // If user has no mobile permissions set at all, show all (back-compat).
  const hasAnyMobile = (mobilePermissions || []).length > 0 || user?.role === 'admin';
  const QUICK = hasAnyMobile ? ALL_QUICK.filter((q) => q.mod === null || hasMobileModule(q.mod)) : ALL_QUICK;

  return (
    <div className="min-h-screen bg-[#F7F7F4]">
      {isKioskOnly && (
        <div className="min-h-screen bg-gradient-to-br from-[#F7F7F4] to-[#E2E4DE] p-6 md:p-12" data-testid="kiosk-picker">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-[#88A08A]">KDK Enviro · Swachh Bharat</p>
                <h1 className="text-4xl md:text-5xl font-black text-[#1E3F30] mt-1">Select Your Toilet</h1>
                <p className="text-[#5C665D] mt-2">Pick the toilet you are at to give feedback.</p>
              </div>
              <button data-testid="kiosk-logout-btn" onClick={handleLogout} className="bg-[#E2E4DE] rounded-full px-4 py-2 text-sm font-medium flex items-center gap-2">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {kioskToilets.map((t) => (
                <button
                  key={t._id}
                  data-testid={`kiosk-pick-${t.toilet_id}`}
                  onClick={() => navigate(`/kiosk/feedback/${t.toilet_id}`)}
                  className="bg-white rounded-2xl border-2 border-[#E2E4DE] hover:border-[#1E3F30] p-6 text-left transition"
                >
                  <MessageSquare className="w-8 h-8 text-[#1E3F30] mb-2" />
                  <p className="text-xl font-black text-[#1A1D1A]">{t.toilet_id}</p>
                  <p className="text-[#5C665D]">{t.name}</p>
                  <p className="text-xs text-[#88A08A] mt-1">{t.ward}{t.area ? ` · ${t.area}` : ''}</p>
                </button>
              ))}
              {kioskToilets.length === 0 && (
                <div className="col-span-2 text-center text-[#5C665D] py-12 bg-white rounded-2xl">
                  No toilets registered. Ask admin to add toilets first.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {!isKioskOnly && (
      <>
      <LocationTracker enabled={trackingEnabled} />
      <SelfieCapture
        open={showSelfie}
        onClose={() => setShowSelfie(false)}
        onCapture={(dataUrl) => doCheckIn(dataUrl)}
      />

      <header className="bg-white/80 sticky top-0 z-50 border-b border-[#E2E4DE] backdrop-blur-xl">
        <div className="px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#1E3F30]">kdk enviro</h1>
            <p className="text-xs text-[#5C665D] mt-0.5">{user?.name}</p>
          </div>
          <button
            data-testid="logout-btn"
            onClick={handleLogout}
            className="bg-[#E2E4DE] hover:bg-[#D1D4CC] text-[#1A1D1A] rounded-full px-4 py-2 font-medium text-sm flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="px-4 py-8 pb-24 max-w-4xl mx-auto">
        {/* Check-in */}
        <div className="flex flex-col items-center justify-center mb-8">
          <button
            data-testid={checkedIn && !checkedOut ? 'check-out-btn' : 'check-in-btn'}
            onClick={checkedIn && !checkedOut ? handleCheckOut : handleCheckIn}
            disabled={loading || checkedOut}
            className="w-44 h-44 rounded-full flex flex-col items-center justify-center shadow-xl bg-[#1E3F30] text-white hover:bg-[#2C5C46] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
          >
            <Clock className="w-14 h-14 mb-2" />
            <span className="font-bold text-lg">
              {checkedOut ? 'Completed' : checkedIn ? 'Check Out' : 'Check In'}
            </span>
          </button>
          {todayStatus?.check_in && (
            <div className="mt-4 bg-white rounded-xl border border-[#E2E4DE] p-3 shadow-sm text-sm flex items-center gap-4">
              <span><MapPin className="w-4 h-4 inline text-[#88A08A]" /> In: {format(new Date(todayStatus.check_in), 'hh:mm a')}</span>
              {todayStatus.check_out && <span>Out: {format(new Date(todayStatus.check_out), 'hh:mm a')}</span>}
              {trackingEnabled && (
                <span className="flex items-center gap-1 text-emerald-600">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Live tracking
                </span>
              )}
            </div>
          )}
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
              <p className="text-xs text-[#5C665D]">Attendance (30d)</p>
              <p className="text-2xl font-black text-[#1E3F30]" data-testid="emp-stat-attendance">{stats.attendance_last_30_days}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
              <p className="text-xs text-[#5C665D]">Pending Leaves</p>
              <p className="text-2xl font-black text-amber-600" data-testid="emp-stat-leaves">{stats.pending_leaves}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
              <p className="text-xs text-[#5C665D]">Today Collections</p>
              <p className="text-2xl font-black text-[#2C5C46]" data-testid="emp-stat-collections">{stats.my_collections_today}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
              <p className="text-xs text-[#5C665D]">My Complaints</p>
              <p className="text-2xl font-black text-[#B84A4A]" data-testid="emp-stat-complaints">{stats.my_complaints}</p>
            </div>
          </div>
        )}

        {/* Attendance Chart */}
        {stats?.attendance_trend && (
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm mb-6">
            <h3 className="font-bold text-[#1A1D1A] mb-3">My 7-day Attendance</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stats.attendance_trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 1]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="present" fill="#1E3F30" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK.map(({ label, icon: Icon, path, test }) => (
            <button
              key={path}
              data-testid={test}
              onClick={() => navigate(path)}
              className="bg-white rounded-2xl border border-[#E2E4DE] p-5 shadow-sm hover:shadow-md transition-all text-left hover:-translate-y-0.5"
            >
              <Icon className="w-6 h-6 text-[#1E3F30] mb-2" />
              <h3 className="font-bold text-[#1A1D1A]">{label}</h3>
            </button>
          ))}
        </div>
      </main>
      </>
      )}
    </div>
  );
};
