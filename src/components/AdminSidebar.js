import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart3, Users, Calendar, FileText, MapPin, LogOut,
  Tag, Map, AlertCircle, Recycle, Home, Building2,
  Banknote, IndianRupee, Receipt, ClipboardList, Activity, PieChart,
  Droplets, MessageSquare
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const NAV_GROUPS = [
  {
    heading: 'Overview',
    items: [
      { key: 'dashboard', path: '/admin/dashboard', label: 'Dashboard', icon: BarChart3, test: 'admin-nav-dashboard' },
      { key: 'live-tracking', path: '/admin/live-tracking', label: 'Live Tracking', icon: MapPin, test: 'admin-nav-live-tracking' },
      { key: 'ward-monitor', path: '/admin/ward-monitor', label: 'Ward Monitor', icon: PieChart, test: 'admin-nav-ward-monitor' },
      { key: 'reports', path: '/admin/reports', label: 'Reports', icon: ClipboardList, test: 'admin-nav-reports' },
    ],
  },
  {
    heading: 'HRMS',
    items: [
      { key: 'employees', path: '/admin/employees', label: 'Employees', icon: Users, test: 'admin-nav-employees' },
      { key: 'designations', path: '/admin/designations', label: 'Designations', icon: Tag, test: 'admin-nav-designations' },
      { key: 'attendance', path: '/admin/attendance', label: 'Attendance', icon: Calendar, test: 'admin-nav-attendance' },
      { key: 'leave-requests', path: '/admin/leave-requests', label: 'Leave Requests', icon: FileText, test: 'admin-nav-leave-requests' },
    ],
  },
  {
    heading: 'SWM Operations',
    items: [
      { key: 'wards', path: '/admin/wards', label: 'Wards', icon: Building2, test: 'admin-nav-wards' },
      { key: 'routes', path: '/admin/routes', label: 'Routes (KML)', icon: Map, test: 'admin-nav-routes' },
      { key: 'complaints', path: '/admin/complaints', label: 'Complaints', icon: AlertCircle, test: 'admin-nav-complaints' },
      { key: 'collections', path: '/admin/collections', label: 'House Collection', icon: Home, test: 'admin-nav-collections' },
      { key: 'mrf', path: '/admin/mrf', label: 'MRF Processing', icon: Recycle, test: 'admin-nav-mrf' },
      { key: 'field-activity', path: '/admin/field-activity', label: 'Field Activity', icon: Activity, test: 'admin-nav-field-activity' },
    ],
  },
  {
    heading: 'User Charge',
    items: [
      { key: 'properties', path: '/admin/properties', label: 'Properties', icon: Home, test: 'admin-nav-properties' },
      { key: 'rates', path: '/admin/rates', label: 'Rate List', icon: IndianRupee, test: 'admin-nav-rates' },
      { key: 'bills', path: '/admin/bills', label: 'Bills & Payments', icon: Receipt, test: 'admin-nav-bills' },
    ],
  },
  {
    heading: 'Swachh Bharat',
    items: [
      { key: 'toilets', path: '/admin/toilets', label: 'Toilets', icon: Building2, test: 'admin-nav-toilets' },
      { key: 'toilet-cleaning', path: '/admin/toilet-cleaning', label: 'Cleaning Log', icon: Droplets, test: 'admin-nav-toilet-cleaning' },
      { key: 'toilet-feedback', path: '/admin/toilet-feedback', label: 'Customer Feedback', icon: MessageSquare, test: 'admin-nav-toilet-feedback' },
    ],
  },
];

export const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, hasModule, user } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-gradient-to-b from-[#14532D] to-[#166534] text-white h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 pb-4 border-b border-[#2C5C46]">
        <h1 className="text-2xl font-black tracking-tight"><img src="/assets/kdk-logo.jpg" alt="KDK Enviro" className="h-10 w-full object-contain bg-white rounded-xl px-3 py-1.5 shadow-sm" /></h1>
        <p className="text-[#88A08A] text-xs mt-1">
          {user?.role === 'admin' ? 'SWM Admin Panel' : `${user?.designation || 'Staff'} Panel`}
        </p>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {NAV_GROUPS.map((group) => {
          const visible = group.items.filter((item) => hasModule(item.key));
          if (visible.length === 0) return null;
          return (
            <div key={group.heading}>
              <p className="text-[10px] uppercase tracking-widest text-[#88A08A] px-3 mb-1">{group.heading}</p>
              <div className="space-y-0.5">
                {visible.map(({ path, label, icon: Icon, test }) => {
                  const active = location.pathname === path;
                  return (
                    <button
                      key={path}
                      data-testid={test}
                      onClick={() => navigate(path)}
                      className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 text-sm transition-all ${
                        active
                          ? 'bg-[#2C5C46] text-white shadow-inner'
                          : 'text-[#C7D3C9] hover:bg-[#2C5C46]/60 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
      <div className="p-3 border-t border-[#2C5C46]">
        <Link to="/profile" className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:text-white transition-colors">Profile Settings</Link>
        <button
          data-testid="admin-logout-btn"
          onClick={handleLogout}
          className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm text-[#C7D3C9] hover:bg-[#B84A4A]/80 hover:text-white transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  );
};
