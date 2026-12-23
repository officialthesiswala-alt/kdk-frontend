import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import { toast } from 'sonner';
import { Download, Truck, WifiOff, PauseCircle, Gauge, Users as UsersIcon, Play, Pause, SkipBack } from 'lucide-react';
import { AdminSidebar } from '../components/AdminSidebar';
import { MapViewPills, getLayer } from '../components/MapTileSwitcher';
import { downloadBackendPDF, downloadExcel } from '../utils/reportDownloads';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const API_URL = process.env.REACT_APP_BACKEND_URL;

// Build a status-coloured vehicle icon on the fly.
const buildVehicleIcon = (status) => {
  const COLORS = {
    running: '#1E3F30',
    idle: '#F59E0B',
    offline: '#9CA3AF',
    speeding: '#B84A4A',
  };
  const fill = COLORS[status] || '#1E3F30';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="46" height="46" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="22" fill="${fill}" opacity="0.2" />
      <circle cx="24" cy="24" r="16" fill="white" stroke="${fill}" stroke-width="2.5" />
      <g transform="translate(10,14)" fill="${fill}">
        <path d="M2 12V6h3l1-2h10l1 2h3v6h-2a2 2 0 1 1-4 0H8a2 2 0 1 1-4 0H2z"/>
      </g>
    </svg>`;
  return L.divIcon({ html: svg, className: 'vehicle-marker', iconSize: [46, 46], iconAnchor: [23, 23], popupAnchor: [0, -16] });
};

const STATUS_STYLE = {
  running: 'bg-emerald-100 text-emerald-700',
  idle: 'bg-amber-100 text-amber-700',
  offline: 'bg-gray-200 text-gray-600',
  speeding: 'bg-red-100 text-red-700',
};

// Auto-fit bounds helper
const FitBounds = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    const bounds = L.latLngBounds(points);
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
  }, [points, map]);
  return null;
};

export const AdminLiveTrackingEnhanced = () => {
  const [employees, setEmployees] = useState([]);
  const [counters, setCounters] = useState({});
  const [selected, setSelected] = useState(null);
  const [viewMode, setViewMode] = useState('all');
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [historyDate, setHistoryDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Playback state
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [liveMapView, setLiveMapView] = useState('osm');
  const [historyMapView, setHistoryMapView] = useState('satellite');
  const intervalRef = useRef(null);

  const fetchLive = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/admin/location/live-enhanced`, { withCredentials: true });
      setEmployees(data.employees || []);
      setCounters(data.counters || {});
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchLive();
    const id = setInterval(fetchLive, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!selected) { setHistory([]); setAnalytics(null); return; }
    axios
      .get(`${API_URL}/api/admin/location/history/${selected.user_id}?date=${historyDate}`, { withCredentials: true })
      .then(({ data }) => {
        setHistory(data.locations || []);
        setAnalytics(data.analytics || null);
        setPlaybackIndex(0);
        setIsPlaying(false);
      });
  }, [selected, historyDate]);

  // Playback timer
  useEffect(() => {
    if (isPlaying && history.length > 1) {
      intervalRef.current = setInterval(() => {
        setPlaybackIndex((prev) => {
          if (prev >= history.length - 1) { setIsPlaying(false); return prev; }
          return prev + 1;
        });
      }, 500 / playbackSpeed);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, playbackSpeed, history.length]);

  const activeEmployees = useMemo(
    () => employees.filter((e) => e.latitude && e.longitude),
    [employees]
  );
  const mapMarkers = useMemo(() => {
    if (viewMode === 'one' && selected) {
      const match = activeEmployees.find((e) => e.user_id === selected.user_id);
      return match ? [match] : [];
    }
    return activeEmployees;
  }, [activeEmployees, viewMode, selected]);

  const allPoints = useMemo(() => mapMarkers.map((e) => [e.latitude, e.longitude]), [mapMarkers]);
  const center = allPoints[0] || [28.6139, 77.209];

  const playbackPoints = useMemo(() => history.slice(0, playbackIndex + 1).map((l) => [l.latitude, l.longitude]), [history, playbackIndex]);
  const currentPlaybackPoint = history[playbackIndex];

  const exportPDF = () => {
    if (!selected) { toast.error('Select an employee first'); return; }
    downloadBackendPDF(
      `/api/admin/reports/tracking/${selected.user_id}.pdf?date=${historyDate}`,
      `tracking_${selected.employee_id}_${historyDate}.pdf`
    );
  };
  const exportExcel = () => {
    if (!selected || history.length === 0) { toast.error('No data'); return; }
    const rows = history.map((h, i) => ({
      Sr: i + 1,
      Time: format(new Date(h.timestamp), 'HH:mm:ss'),
      Latitude: h.latitude?.toFixed(6),
      Longitude: h.longitude?.toFixed(6),
      'Accuracy (m)': Math.round(h.accuracy || 0),
    }));
    downloadExcel(`Tracking - ${selected.name} (${historyDate})`, rows, `tracking_${selected.employee_id}_${historyDate}`);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-live-tracking-page">
        <div className="mb-6 flex items-end justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Live Tracking</h2>
            <p className="text-[#5C665D] mt-2">Real-time field team monitoring · history playback · downloadable reports.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              data-testid="select-all-btn"
              onClick={() => { setViewMode('all'); setSelected(null); }}
              className={`px-4 py-2 rounded-full font-medium text-sm ${viewMode === 'all' ? 'bg-[#1E3F30] text-white' : 'bg-white border-2 border-[#E2E4DE] text-[#1E3F30]'}`}
            >Select All</button>
            <button
              data-testid="select-one-btn"
              onClick={() => setViewMode('one')}
              className={`px-4 py-2 rounded-full font-medium text-sm ${viewMode === 'one' ? 'bg-[#1E3F30] text-white' : 'bg-white border-2 border-[#E2E4DE] text-[#1E3F30]'}`}
            >Select One</button>
          </div>
        </div>

        {/* Status counters */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm" data-testid="counter-total">
            <div className="flex items-center gap-2 text-[#5C665D] text-xs uppercase tracking-wide"><UsersIcon className="w-4 h-4" /> Total</div>
            <p className="text-3xl font-black text-[#1E3F30]">{employees.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm" data-testid="counter-online">
            <div className="flex items-center gap-2 text-emerald-700 text-xs uppercase tracking-wide"><Truck className="w-4 h-4" /> Online</div>
            <p className="text-3xl font-black text-emerald-600">{counters.online || 0}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm" data-testid="counter-idle">
            <div className="flex items-center gap-2 text-amber-700 text-xs uppercase tracking-wide"><PauseCircle className="w-4 h-4" /> Idle 15m+</div>
            <p className="text-3xl font-black text-amber-600">{counters.idle_15min || 0}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm" data-testid="counter-offline">
            <div className="flex items-center gap-2 text-gray-600 text-xs uppercase tracking-wide"><WifiOff className="w-4 h-4" /> Offline</div>
            <p className="text-3xl font-black text-gray-500">{counters.offline || 0}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm" data-testid="counter-speeding">
            <div className="flex items-center gap-2 text-red-700 text-xs uppercase tracking-wide"><Gauge className="w-4 h-4" /> Speeding</div>
            <p className="text-3xl font-black text-red-600">{counters.speeding || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm overflow-hidden relative" style={{ height: 520 }}>
              <MapViewPills value={liveMapView} onChange={setLiveMapView} />
              <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
                <TileLayer key={liveMapView} url={getLayer(liveMapView).url} attribution={getLayer(liveMapView).attribution} maxZoom={getLayer(liveMapView).maxZoom} />
                {mapMarkers.map((emp) => (
                  <Marker
                    key={emp.user_id}
                    position={[emp.latitude, emp.longitude]}
                    icon={buildVehicleIcon(emp.status)}
                    eventHandlers={{ click: () => setSelected(emp) }}
                  >
                    <Popup>
                      <div className="text-center">
                        <p className="font-bold text-[#1E3F30]">{emp.name}</p>
                        <p className="text-xs text-[#5C665D]">{emp.employee_id} · {emp.designation}</p>
                        <p className="text-xs mt-1 capitalize">{emp.status} · {emp.speed_kmh || 0} km/h</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
                <FitBounds points={allPoints} />
              </MapContainer>
            </div>
            {mapMarkers.length === 0 && (
              <div className="mt-3 text-center text-[#5C665D] bg-white rounded-xl border-2 border-dashed border-[#E2E4DE] py-6 px-4">
                <WifiOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
                {employees.length === 0
                  ? 'No employees registered yet. Add employees to start tracking.'
                  : 'No GPS data in the last 24 hours. Employees must check in from the mobile app to broadcast location.'}
              </div>
            )}
          </div>

          {/* Field team list */}
          <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm overflow-y-auto" style={{ height: 520 }}>
            <h3 className="font-bold text-lg text-[#1A1D1A] mb-1">Field Team ({employees.length})</h3>
            <p className="text-xs text-[#5C665D] mb-3">
              Mode: <span className="font-medium text-[#1E3F30]">{viewMode === 'all' ? 'All employees on map' : 'Pick one for detailed view'}</span>
            </p>
            <div className="space-y-2">
              {employees.map((emp) => (
                <button
                  key={emp.user_id}
                  data-testid={`employee-tracking-${emp.user_id}`}
                  onClick={() => { setSelected(emp); if (viewMode === 'all' && !emp.latitude) setViewMode('one'); }}
                  className={`w-full text-left p-3 rounded-lg transition-all border-2 ${
                    selected?.user_id === emp.user_id
                      ? 'border-[#1E3F30] bg-[#1E3F30]/5'
                      : 'border-transparent hover:bg-[#F7F7F4]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#1A1D1A]">{emp.name}</p>
                      <p className="text-xs text-[#5C665D]">{emp.employee_id} · {emp.designation}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full capitalize ${STATUS_STYLE[emp.status] || 'bg-gray-100'}`}>
                      {emp.status}
                    </span>
                  </div>
                </button>
              ))}
              {employees.length === 0 && (
                <p className="text-sm text-[#5C665D]">No employees registered.</p>
              )}
            </div>
          </div>
        </div>

        {/* History + Playback */}
        {selected && (
          <div className="mt-6 bg-white rounded-xl border border-[#E2E4DE] p-6 shadow-sm" data-testid="employee-history-panel">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <h3 className="font-bold text-xl text-[#1A1D1A]">{selected.name} — Playback</h3>
                <p className="text-sm text-[#5C665D]">{selected.employee_id} · {selected.designation}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  data-testid="history-date-picker"
                  type="date"
                  value={historyDate}
                  onChange={(e) => setHistoryDate(e.target.value)}
                  className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
                />
                <button data-testid="export-tracking-excel-btn" onClick={exportExcel} className="bg-[#2C5C46] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"><Download className="w-4 h-4" /> Excel</button>
                <button data-testid="export-tracking-pdf-btn" onClick={exportPDF} className="bg-[#B84A4A] text-white rounded-full px-4 py-2 font-medium flex items-center gap-2"><Download className="w-4 h-4" /> PDF</button>
              </div>
            </div>

            {analytics && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="bg-[#F7F7F4] rounded-lg p-4"><p className="text-xs text-[#5C665D] mb-1">Distance</p><p className="text-2xl font-black text-[#1E3F30]">{analytics.total_distance_km} km</p></div>
                <div className="bg-[#F7F7F4] rounded-lg p-4"><p className="text-xs text-[#5C665D] mb-1">GPS Points</p><p className="text-2xl font-black text-[#1E3F30]">{analytics.total_locations}</p></div>
                <div className="bg-[#F7F7F4] rounded-lg p-4"><p className="text-xs text-[#5C665D] mb-1">Stops 15m+</p><p className="text-2xl font-black text-[#1E3F30]">{analytics.total_stops}</p></div>
                <div className="bg-[#F7F7F4] rounded-lg p-4"><p className="text-xs text-[#5C665D] mb-1">Assigned Routes</p><p className="text-2xl font-black text-[#1E3F30]">{selected.assigned_routes?.length || 0}</p></div>
              </div>
            )}

            {history.length > 0 ? (
              <>
                <div style={{ height: 400 }}>
                  <MapContainer
                    center={[history[0].latitude, history[0].longitude]}
                    zoom={14}
                    style={{ height: '100%', width: '100%', borderRadius: 12 }}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                    {/* Faded full-day trail */}
                    <Polyline positions={history.map((l) => [l.latitude, l.longitude])} color="#88A08A" weight={2} opacity={0.4} />
                    {/* Highlight played-back portion */}
                    <Polyline positions={playbackPoints} color="#1E3F30" weight={4} />
                    {/* Current position pulse */}
                    {currentPlaybackPoint && (
                      <>
                        <CircleMarker
                          center={[currentPlaybackPoint.latitude, currentPlaybackPoint.longitude]}
                          radius={10}
                          pathOptions={{ color: '#B84A4A', fillColor: '#B84A4A', fillOpacity: 0.8 }}
                        />
                        <Marker
                          position={[currentPlaybackPoint.latitude, currentPlaybackPoint.longitude]}
                          icon={buildVehicleIcon('running')}
                        >
                          <Popup>
                            {format(new Date(currentPlaybackPoint.timestamp), 'dd MMM yyyy HH:mm:ss')}
                          </Popup>
                        </Marker>
                      </>
                    )}
                    <FitBounds points={history.map((l) => [l.latitude, l.longitude])} />
                  </MapContainer>
                </div>

                {/* Playback controls */}
                <div className="mt-4 bg-[#F7F7F4] rounded-xl p-4" data-testid="playback-controls">
                  <div className="flex items-center gap-3 mb-2">
                    <button
                      data-testid="playback-restart"
                      onClick={() => { setPlaybackIndex(0); setIsPlaying(false); }}
                      className="w-10 h-10 rounded-full bg-white border-2 border-[#E2E4DE] flex items-center justify-center hover:bg-[#E2E4DE]"
                    ><SkipBack className="w-4 h-4" /></button>
                    <button
                      data-testid="playback-toggle"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="w-12 h-12 rounded-full bg-[#1E3F30] text-white flex items-center justify-center hover:bg-[#2C5C46]"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                    <select
                      data-testid="playback-speed"
                      value={playbackSpeed}
                      onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                      className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
                    >
                      <option value="0.5">0.5x</option>
                      <option value="1">1x</option>
                      <option value="2">2x</option>
                      <option value="4">4x</option>
                      <option value="8">8x</option>
                    </select>
                    <div className="flex-1 text-sm text-[#5C665D]">
                      {currentPlaybackPoint && (
                        <span data-testid="playback-time">
                          {format(new Date(currentPlaybackPoint.timestamp), 'HH:mm:ss')}
                          {' · '}
                          Point {playbackIndex + 1} / {history.length}
                        </span>
                      )}
                    </div>
                  </div>
                  <input
                    data-testid="playback-slider"
                    type="range"
                    min={0}
                    max={Math.max(history.length - 1, 0)}
                    value={playbackIndex}
                    onChange={(e) => setPlaybackIndex(parseInt(e.target.value) || 0)}
                    className="w-full accent-[#1E3F30]"
                  />
                </div>
              </>
            ) : (
              <p className="text-center py-12 text-[#5C665D]">
                No location history for {selected.name} on {historyDate}.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
