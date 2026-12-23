import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Navigation, Users, Calendar, FileText, Download, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { getDistance } from 'geolib';
import { toast } from 'sonner';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminLiveTracking = () => {
  const navigate = useNavigate();
  const [liveLocations, setLiveLocations] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLiveLocations();
    const interval = setInterval(fetchLiveLocations, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      fetchEmployeeHistory();
    }
  }, [selectedEmployee, selectedDate]);

  const fetchLiveLocations = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/admin/location/live`, {
        withCredentials: true
      });
      setLiveLocations(data);
    } catch (error) {
      console.error('Error fetching live locations:', error);
    }
  };

  const fetchEmployeeHistory = async () => {
    if (!selectedEmployee) return;
    setLoading(true);
    try {
      const { data } = await axios.get(
        `${API_URL}/api/admin/location/history/${selectedEmployee.user_id}?date=${selectedDate}`,
        { withCredentials: true }
      );
      setLocationHistory(data.locations || []);
      setAnalytics(data.analytics || null);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
    setLoading(false);
  };

  const handleExportHistory = () => {
    if (locationHistory.length === 0) {
      toast.error('No data to export');
      return;
    }

    const exportData = locationHistory.map((loc, index) => ({
      'Sr No': index + 1,
      'Employee': selectedEmployee.name,
      'Employee ID': selectedEmployee.employee_id,
      'Time': format(new Date(loc.timestamp), 'hh:mm:ss a'),
      'Latitude': loc.latitude.toFixed(6),
      'Longitude': loc.longitude.toFixed(6),
      'Accuracy (m)': Math.round(loc.accuracy)
    }));

    // Add summary
    exportData.push({});
    exportData.push({
      'Sr No': 'Summary',
      'Employee': `Total Distance: ${analytics?.total_distance_km} km`,
      'Employee ID': `Total Locations: ${analytics?.total_locations}`,
      'Time': `Total Stops: ${analytics?.total_stops}`,
    });

    exportToExcel(exportData, `${selectedEmployee.employee_id}_tracking_${selectedDate}`);
    toast.success('Exported to Excel');
  };

  const handleExportPDF = () => {
    if (locationHistory.length === 0) {
      toast.error('No data to export');
      return;
    }

    const exportData = locationHistory.map((loc, index) => ({
      'Sr No': index + 1,
      'Time': format(new Date(loc.timestamp), 'hh:mm a'),
      'Lat': loc.latitude.toFixed(4),
      'Lng': loc.longitude.toFixed(4)
    }));

    const columns = [
      { label: 'Sr', key: 'Sr No' },
      { label: 'Time', key: 'Time' },
      { label: 'Latitude', key: 'Lat' },
      { label: 'Longitude', key: 'Lng' }
    ];

    exportToPDF(
      exportData,
      columns,
      `Location Tracking - ${selectedEmployee.name} (${selectedDate})\nDistance: ${analytics?.total_distance_km} km | Stops: ${analytics?.total_stops}`,
      `${selectedEmployee.employee_id}_tracking_${selectedDate}`
    );
    toast.success('Exported to PDF');
  };

  const activeEmployees = liveLocations.filter(emp => emp.is_active);
  const centerPosition = activeEmployees.length > 0 
    ? [activeEmployees[0].latitude, activeEmployees[0].longitude]
    : [28.6139, 77.2090]; // Default: New Delhi

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1E3F30] text-white h-screen fixed left-0 top-0 p-6 flex flex-col">
        <div className="mb-8">
          <h1 className="text-2xl font-black tracking-tight">kdkenviro</h1>
          <p className="text-[#88A08A] text-sm mt-1">Admin Panel</p>
        </div>
        <nav className="flex-1 space-y-2">
          <button onClick={() => navigate('/admin/dashboard')} className="w-full text-left px-4 py-3 rounded-lg hover:bg-[#2C5C46] transition-colors">
            Dashboard
          </button>
          <button onClick={() => navigate('/admin/employees')} className="w-full text-left px-4 py-3 rounded-lg hover:bg-[#2C5C46] transition-colors flex items-center gap-3">
            <Users className="w-5 h-5" />
            Employees
          </button>
          <button onClick={() => navigate('/admin/attendance')} className="w-full text-left px-4 py-3 rounded-lg hover:bg-[#2C5C46] transition-colors flex items-center gap-3">
            <Calendar className="w-5 h-5" />
            Attendance
          </button>
          <button onClick={() => navigate('/admin/leave-requests')} className="w-full text-left px-4 py-3 rounded-lg hover:bg-[#2C5C46] transition-colors flex items-center gap-3">
            <FileText className="w-5 h-5" />
            Leave Requests
          </button>
          <button onClick={() => navigate('/admin/live-tracking')} className="w-full text-left px-4 py-3 rounded-lg bg-[#2C5C46] hover:bg-[#3A7058] transition-colors flex items-center gap-3">
            <MapPin className="w-5 h-5" />
            Live Tracking
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">
        <div className="mb-6">
          <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Employee Live Tracking</h2>
          <p className="text-[#5C665D] mt-2">{activeEmployees.length} employee(s) active now</p>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Live Map */}
          <div className="col-span-2">
            <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-hidden" style={{height: '500px'}}>
              <MapContainer center={centerPosition} zoom={12} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                {activeEmployees.map((emp) => (
                  <Marker 
                    key={emp.user_id} 
                    position={[emp.latitude, emp.longitude]}
                    eventHandlers={{
                      click: () => setSelectedEmployee(emp)
                    }}
                  >
                    <Popup>
                      <div className="text-center">
                        <p className="font-bold text-[#1E3F30]">{emp.name}</p>
                        <p className="text-xs text-[#5C665D]">{emp.employee_id}</p>
                        <p className="text-xs text-[#88A08A] mt-1">
                          {format(new Date(emp.timestamp), 'hh:mm a')}
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>

          {/* Active Employees List */}
          <div className="col-span-1">
            <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm p-4" style={{height: '500px', overflowY: 'auto'}}>
              <h3 className="font-bold text-lg text-[#1A1D1A] mb-4">Active Employees</h3>
              <div className="space-y-2">
                {liveLocations.map((emp) => (
                  <button
                    key={emp.user_id}
                    data-testid={`employee-tracking-${emp.user_id}`}
                    onClick={() => setSelectedEmployee(emp)}
                    className={`w-full text-left p-3 rounded-lg transition-all ${
                      selectedEmployee?.user_id === emp.user_id
                        ? 'bg-[#1E3F30] text-white'
                        : emp.is_active
                        ? 'bg-[#F7F7F4] hover:bg-[#E2E4DE]'
                        : 'bg-gray-100 opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{emp.name}</p>
                        <p className="text-xs opacity-75">{emp.employee_id}</p>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${
                        emp.is_active ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                      }`} />
                    </div>
                    {emp.is_active && emp.timestamp && (
                      <p className="text-xs mt-1 opacity-75">
                        {format(new Date(emp.timestamp), 'hh:mm a')}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Employee Location History */}
        {selectedEmployee && (
          <div className="mt-6">
            <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-xl text-[#1A1D1A]">
                    {selectedEmployee.name} - Location History
                  </h3>
                  <p className="text-sm text-[#5C665D]">{selectedEmployee.employee_id}</p>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    data-testid="history-date-picker"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 text-[#1A1D1A]"
                  />
                  <button
                    data-testid="export-tracking-excel-btn"
                    onClick={handleExportHistory}
                    className="bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-4 py-2 font-medium transition-all flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Excel
                  </button>
                  <button
                    data-testid="export-tracking-pdf-btn"
                    onClick={handleExportPDF}
                    className="bg-[#B84A4A] text-white hover:bg-[#A03A3A] rounded-full px-4 py-2 font-medium transition-all flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    PDF
                  </button>
                </div>
              </div>

              {/* Analytics Summary */}
              {analytics && (
                <div className="grid grid-cols-4 gap-4 mb-6">
                  <div className="bg-[#F7F7F4] rounded-lg p-4">
                    <p className="text-xs text-[#5C665D] mb-1">Total Distance</p>
                    <p className="text-2xl font-black text-[#1E3F30]">{analytics.total_distance_km} km</p>
                  </div>
                  <div className="bg-[#F7F7F4] rounded-lg p-4">
                    <p className="text-xs text-[#5C665D] mb-1">Locations Tracked</p>
                    <p className="text-2xl font-black text-[#1E3F30]">{analytics.total_locations}</p>
                  </div>
                  <div className="bg-[#F7F7F4] rounded-lg p-4">
                    <p className="text-xs text-[#5C665D] mb-1">Total Stops</p>
                    <p className="text-2xl font-black text-[#1E3F30]">{analytics.total_stops}</p>
                  </div>
                  <div className="bg-[#F7F7F4] rounded-lg p-4">
                    <p className="text-xs text-[#5C665D] mb-1">Duration</p>
                    <p className="text-2xl font-black text-[#1E3F30]">
                      {locationHistory.length > 0 ? (
                        (() => {
                          const start = new Date(locationHistory[0].timestamp);
                          const end = new Date(locationHistory[locationHistory.length - 1].timestamp);
                          const hours = Math.floor((end - start) / (1000 * 60 * 60));
                          return `${hours}h`;
                        })()
                      ) : '0h'}
                    </p>
                  </div>
                </div>
              )}

              {/* Route Map */}
              {locationHistory.length > 0 && (
                <div className="mb-6" style={{height: '400px'}}>
                  <MapContainer 
                    center={[locationHistory[0].latitude, locationHistory[0].longitude]} 
                    zoom={13} 
                    style={{ height: '100%', width: '100%', borderRadius: '12px' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; OpenStreetMap'
                    />
                    <Polyline 
                      positions={locationHistory.map(loc => [loc.latitude, loc.longitude])}
                      color="#1E3F30"
                      weight={3}
                    />
                    {/* Start Marker */}
                    <Marker position={[locationHistory[0].latitude, locationHistory[0].longitude]}>
                      <Popup>
                        <div className="text-center">
                          <p className="font-bold text-green-600">Start</p>
                          <p className="text-xs">{format(new Date(locationHistory[0].timestamp), 'hh:mm a')}</p>
                        </div>
                      </Popup>
                    </Marker>
                    {/* End Marker */}
                    {locationHistory.length > 1 && (
                      <Marker position={[locationHistory[locationHistory.length - 1].latitude, locationHistory[locationHistory.length - 1].longitude]}>
                        <Popup>
                          <div className="text-center">
                            <p className="font-bold text-red-600">Latest</p>
                            <p className="text-xs">{format(new Date(locationHistory[locationHistory.length - 1].timestamp), 'hh:mm a')}</p>
                          </div>
                        </Popup>
                      </Marker>
                    )}
                  </MapContainer>
                </div>
              )}

              {/* Stops List */}
              {analytics?.stops && analytics.stops.length > 0 && (
                <div>
                  <h4 className="font-bold text-lg text-[#1A1D1A] mb-3">Significant Stops (15+ minutes)</h4>
                  <div className="space-y-2">
                    {analytics.stops.map((stop, index) => (
                      <div key={index} className="bg-[#F7F7F4] rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-[#1A1D1A]">Stop #{index + 1}</p>
                            <p className="text-sm text-[#5C665D]">
                              {format(new Date(stop.start), 'hh:mm a')} - {stop.end && format(new Date(stop.end), 'hh:mm a')}
                            </p>
                            <p className="text-xs text-[#88A08A] mt-1">
                              Lat: {stop.location.latitude.toFixed(4)}, Lng: {stop.location.longitude.toFixed(4)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black text-[#1E3F30]">{Math.round(stop.duration)} min</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1E3F30]"></div>
                </div>
              )}

              {!loading && locationHistory.length === 0 && (
                <div className="text-center py-8 text-[#5C665D]">
                  <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No location data for selected date</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};