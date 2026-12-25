import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { AttendanceHistory } from './pages/AttendanceHistory';
import { LeaveRequest } from './pages/LeaveRequest';
import { Profile } from './pages/Profile';
import { HouseCollection } from './pages/HouseCollection';
import { MRFEntry } from './pages/MRFEntry';
import { ComplaintRegister } from './pages/ComplaintRegister';
import { MissedHouseReport } from './pages/MissedHouseReport';
import { EndTrip } from './pages/EndTrip';
import { FieldPhotos } from './pages/FieldPhotos';
import { MyRoutes } from './pages/MyRoutes';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminVTS } from './pages/AdminVTS';
import { CameraPush } from './pages/CameraPush';
import { AdminEmployees } from './pages/AdminEmployees';
import { AdminAttendance } from './pages/AdminAttendance';
import { AdminLeaveRequests } from './pages/AdminLeaveRequests';
import { AdminLiveTrackingEnhanced } from './pages/AdminLiveTrackingEnhanced';
import { AdminDesignations } from './pages/AdminDesignations';
import { AdminWards } from './pages/AdminWards';
import { AdminRoutes as AdminRoutesPage } from './pages/AdminRoutes';
import { AdminComplaints } from './pages/AdminComplaints';
import { AdminCollections } from './pages/AdminCollections';
import { AdminMRF } from './pages/AdminMRF';
import { AdminProperties } from './pages/AdminProperties';
import { AdminRates } from './pages/AdminRates';
import { AdminBills } from './pages/AdminBills';
import { AdminWardMonitor } from './pages/AdminWardMonitor';
import { AdminReports } from './pages/AdminReports';
import { AdminFieldActivity } from './pages/AdminFieldActivity';
import { AdminToilets } from './pages/AdminToilets';
import { AdminToiletCleaning } from './pages/AdminToiletCleaning';
import { AdminToiletFeedback } from './pages/AdminToiletFeedback';
import { AddPropertyMobile } from './pages/AddPropertyMobile';
import { ToiletCleaningMobile } from './pages/ToiletCleaningMobile';
import { PublicComplaint } from './pages/PublicComplaint';
import { PublicBillLookup } from './pages/PublicBillLookup';
import { KioskFeedback } from './pages/KioskFeedback';
import { InstallAppButton } from './components/InstallAppButton';
import { Toaster } from './components/ui/sonner';
import './App.css';

const AppRoutes = () => {
  const { user, loading } = useAuth();

  // Public citizen routes should render instantly, without waiting for auth check.
  const path = typeof window !== 'undefined' ? window.location.pathname : '';
  const isPublicRoute = path.startsWith('/citizen/') || path.startsWith('/kiosk/');

  if (loading && !isPublicRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7F4]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E3F30]"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace /> : <LandingPage />} />
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace /> : <Login />} />

      {/* Employee routes */}
      <Route path="/dashboard" element={<ProtectedRoute><EmployeeDashboard /></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute><AttendanceHistory /></ProtectedRoute>} />
      <Route path="/leave-request" element={<ProtectedRoute><LeaveRequest /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/house-collection" element={<ProtectedRoute><HouseCollection /></ProtectedRoute>} />
      <Route path="/mrf-entry" element={<ProtectedRoute><MRFEntry /></ProtectedRoute>} />
      <Route path="/complaints/register" element={<ProtectedRoute><ComplaintRegister /></ProtectedRoute>} />
      <Route path="/missed-house" element={<ProtectedRoute><MissedHouseReport /></ProtectedRoute>} />
      <Route path="/end-trip" element={<ProtectedRoute><EndTrip /></ProtectedRoute>} />
      <Route path="/field-photos" element={<ProtectedRoute><FieldPhotos /></ProtectedRoute>} />
      <Route path="/my-routes" element={<ProtectedRoute><MyRoutes /></ProtectedRoute>} />
      <Route path="/add-property" element={<ProtectedRoute><AddPropertyMobile /></ProtectedRoute>} />
      <Route path="/toilet-cleaning" element={<ProtectedRoute><ToiletCleaningMobile /></ProtectedRoute>} />

      {/* Public citizen routes (no auth) */}
      <Route path="/citizen/complaint" element={<PublicComplaint />} />
      <Route path="/citizen/bills" element={<PublicBillLookup />} />
      <Route path="/kiosk/feedback/:toilet_id" element={<KioskFeedback />} />

      {/* Admin routes */}
      <Route path="/camera-push" element={<CameraPush />} />
          <Route path="/admin/vts" element={<AdminVTS />} />
          <Route path="/admin/dashboard" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/employees" element={<ProtectedRoute adminOnly><AdminEmployees /></ProtectedRoute>} />
      <Route path="/admin/designations" element={<ProtectedRoute adminOnly><AdminDesignations /></ProtectedRoute>} />
      <Route path="/admin/wards" element={<ProtectedRoute adminOnly><AdminWards /></ProtectedRoute>} />
      <Route path="/admin/routes" element={<ProtectedRoute adminOnly><AdminRoutesPage /></ProtectedRoute>} />
      <Route path="/admin/attendance" element={<ProtectedRoute adminOnly><AdminAttendance /></ProtectedRoute>} />
      <Route path="/admin/leave-requests" element={<ProtectedRoute adminOnly><AdminLeaveRequests /></ProtectedRoute>} />
      <Route path="/admin/live-tracking" element={<ProtectedRoute adminOnly><AdminLiveTrackingEnhanced /></ProtectedRoute>} />
      <Route path="/admin/complaints" element={<ProtectedRoute adminOnly><AdminComplaints /></ProtectedRoute>} />
      <Route path="/admin/collections" element={<ProtectedRoute adminOnly><AdminCollections /></ProtectedRoute>} />
      <Route path="/admin/mrf" element={<ProtectedRoute adminOnly><AdminMRF /></ProtectedRoute>} />
      <Route path="/admin/properties" element={<ProtectedRoute adminOnly><AdminProperties /></ProtectedRoute>} />
      <Route path="/admin/rates" element={<ProtectedRoute adminOnly><AdminRates /></ProtectedRoute>} />
      <Route path="/admin/bills" element={<ProtectedRoute adminOnly><AdminBills /></ProtectedRoute>} />
      <Route path="/admin/ward-monitor" element={<ProtectedRoute adminOnly><AdminWardMonitor /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute adminOnly><AdminReports /></ProtectedRoute>} />
      <Route path="/admin/field-activity" element={<ProtectedRoute adminOnly><AdminFieldActivity /></ProtectedRoute>} />
      <Route path="/admin/toilets" element={<ProtectedRoute adminOnly><AdminToilets /></ProtectedRoute>} />
      <Route path="/admin/toilet-cleaning" element={<ProtectedRoute adminOnly><AdminToiletCleaning /></ProtectedRoute>} />
      <Route path="/admin/toilet-feedback" element={<ProtectedRoute adminOnly><AdminToiletFeedback /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <InstallAppButton />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
