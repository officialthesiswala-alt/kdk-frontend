import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Navigation, CheckCircle, MapPin, AlertTriangle } from 'lucide-react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, CircleMarker } from 'react-leaflet';
import { MapViewPills, getLayer } from '../components/MapTileSwitcher';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { format } from 'date-fns';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const MyRoutes = () => {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [coverage, setCoverage] = useState(null);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/routes/my-routes`, { withCredentials: true })
      .then(({ data }) => {
        setRoutes(data);
        if (data.length > 0) setSelected(data[0]);
      })
      .catch(() => toast.error('Failed to fetch routes'));
  }, []);

  useEffect(() => {
    if (!selected) { setCoverage(null); return; }
    setLoading(true);
    axios.get(`${API_URL}/api/routes/${selected._id}/coverage?date=${date}`, { withCredentials: true })
      .then(({ data }) => setCoverage(data))
      .catch(() => setCoverage(null))
      .finally(() => setLoading(false));
  }, [selected, date]);

  const coords = coverage?.coordinates || selected?.coordinates || [];
  const center = coords[0] || [28.6139, 77.209];

  const openNavigation = (lat, lng) => {
    // Universal Google Maps deep link — opens in native app on mobile, web on desktop.
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const myLocationNavigation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const first = coverage?.missed_segments?.[0]?.start || coords[0];
        if (!first) { toast.error('No missed segment'); return; }
        const url = `https://www.google.com/maps/dir/${pos.coords.latitude},${pos.coords.longitude}/${first[0]},${first[1]}`;
        window.open(url, '_blank');
      },
      () => toast.error('Unable to get your location'),
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] pb-20">
      <header className="sticky top-0 bg-white border-b border-[#E2E4DE] z-40">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(-1)} data-testid="back-btn"><ArrowLeft /></button>
          <div>
            <h1 className="text-xl font-black text-[#1E3F30]">My Routes</h1>
            <p className="text-xs text-[#5C665D]">Assigned routes · coverage · navigation to missed streets</p>
          </div>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {routes.length === 0 && (
          <div className="bg-white rounded-xl border-2 border-dashed border-[#E2E4DE] p-8 text-center">
            <MapPin className="w-10 h-10 mx-auto opacity-40 mb-2" />
            <p className="text-[#5C665D]">No routes assigned yet. Contact your admin.</p>
          </div>
        )}

        {routes.length > 0 && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <select
                data-testid="route-selector"
                value={selected?._id || ''}
                onChange={(e) => setSelected(routes.find((r) => r._id === e.target.value))}
                className="flex-1 border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
              >
                {routes.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
              </select>
              <input
                data-testid="coverage-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="border-2 border-[#E2E4DE] rounded-lg px-3 py-2 bg-white"
              />
            </div>

            {coverage && (
              <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs text-[#5C665D]">Coverage on {coverage.date}</p>
                    <p className="text-3xl font-black text-[#1E3F30]" data-testid="coverage-pct">{coverage.coverage_pct}%</p>
                  </div>
                  <div className="text-right text-xs text-[#5C665D]">
                    <p>{coverage.covered_points}/{coverage.total_points} points covered</p>
                    <p className="text-[#B84A4A] font-medium mt-1">{coverage.missed_segments?.length || 0} missed segment(s)</p>
                  </div>
                </div>
                <div className="h-2 bg-[#E2E4DE] rounded-full overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-emerald-500 to-[#1E3F30]" style={{ width: `${coverage.coverage_pct}%` }} />
                </div>
              </div>
            )}

            {/* Map */}
            <div className="bg-white rounded-xl border border-[#E2E4DE] overflow-hidden relative" style={{ height: 400 }}>
              <MapViewPills value={mapView} onChange={setMapView} />
              <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%' }}>
                <TileLayer key={mapView} url={getLayer(mapView).url} attribution={getLayer(mapView).attribution} maxZoom={getLayer(mapView).maxZoom} />

                {coords.length > 1 && (
                  <Polyline positions={coords} color="#88A08A" weight={3} opacity={0.5} />
                )}

                {coverage?.missed_segments?.map((seg, i) => (
                  <Polyline key={i} positions={seg.points} color="#B84A4A" weight={5} />
                ))}

                {coverage?.gps_trail?.length > 1 && (
                  <Polyline positions={coverage.gps_trail} color="#1E3F30" weight={3} />
                )}

                {coverage?.segments?.filter((s) => !s.covered).slice(0, 30).map((s, i) => (
                  <CircleMarker
                    key={i}
                    center={[s.lat, s.lng]}
                    radius={6}
                    pathOptions={{ color: '#B84A4A', fillColor: '#B84A4A', fillOpacity: 0.8 }}
                  >
                    <Popup>
                      <div>
                        <p className="text-xs font-bold text-[#B84A4A]">Missed point #{s.index + 1}</p>
                        <button
                          data-testid={`navigate-point-${i}`}
                          onClick={() => openNavigation(s.lat, s.lng)}
                          className="mt-2 bg-[#1E3F30] text-white px-3 py-1 rounded-full text-xs flex items-center gap-1"
                        >
                          <Navigation className="w-3 h-3" /> Navigate
                        </button>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

                {coords[0] && (
                  <Marker position={coords[0]}>
                    <Popup>Start: {coverage?.name || selected?.name}</Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>

            {/* Missed segments list */}
            {coverage?.missed_segments?.length > 0 && (
              <div className="bg-white rounded-xl border border-[#E2E4DE] p-4 shadow-sm">
                <h3 className="font-bold text-[#1A1D1A] mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#B84A4A]" />
                  Missed Segments ({coverage.missed_segments.length})
                </h3>
                <button
                  data-testid="navigate-nearest-missed"
                  onClick={myLocationNavigation}
                  className="w-full bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full py-3 font-bold flex items-center justify-center gap-2 mb-3"
                >
                  <Navigation className="w-4 h-4" /> Navigate to First Missed Segment
                </button>
                <div className="space-y-2">
                  {coverage.missed_segments.slice(0, 10).map((seg, i) => (
                    <div
                      key={i}
                      data-testid={`missed-segment-${i}`}
                      className="flex items-center justify-between bg-[#F7F7F4] rounded-lg p-3"
                    >
                      <div>
                        <p className="text-sm font-medium">Segment #{i + 1}</p>
                        <p className="text-xs text-[#5C665D]">
                          {seg.points.length} point(s) · {seg.start?.[0]?.toFixed(5)}, {seg.start?.[1]?.toFixed(5)}
                        </p>
                      </div>
                      <button
                        data-testid={`segment-navigate-${i}`}
                        onClick={() => openNavigation(seg.start[0], seg.start[1])}
                        className="bg-[#2C5C46] text-white rounded-full px-3 py-1.5 text-xs flex items-center gap-1"
                      >
                        <Navigation className="w-3 h-3" /> Go
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {coverage?.missed_segments?.length === 0 && coverage && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
                <div>
                  <p className="font-bold text-emerald-800">Route fully covered!</p>
                  <p className="text-xs text-emerald-700">Great work covering every point.</p>
                </div>
              </div>
            )}

            {loading && <p className="text-center text-sm text-[#5C665D]">Calculating coverage…</p>}
          </>
        )}
      </div>
    </div>
  );
};
