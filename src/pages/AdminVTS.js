import React, { useState } from 'react';
import { AdminSidebar } from '../components/AdminSidebar';
import { Truck, Play, Square, Download, Search, Plus, Trash2, Camera, Shield, Layers, X } from 'lucide-react';

const INITIAL_VEHICLES = [
  {
    id: 'RJ07RJ2566', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', status: 'Live', speed: 24,
    driver: 'Ramesh Kumar', mobile: '9870108184', ward: 'Ward-01', zone: 'Sector-1(EAST)',
    stops: 33, duration: '4:21', distance: 26.35, lat: 28.0229, lng: 73.3119, startTime: '06:19 AM', endTime: '03:54 PM',
    imei: '860710085959495', sim: '9870108184',
    camMode: 'IP', camIp: '192.168.1.50', camPort: '554', camChannel: '1', camUrl: 'rtsp://cam1.kdkenviro.in/live', camCount: 1,
  },
  {
    id: 'RJ07RJ2556', type: 'Piaggio', category: 'Primary', fuel: 'Electric', status: 'Running', speed: 18,
    driver: 'Suresh Singh', mobile: '9203871011', ward: 'Ward-02', zone: 'Sector-1(EAST)',
    stops: 22, duration: '3:15', distance: 19.80, lat: 28.0310, lng: 73.3200, startTime: '06:30 AM', endTime: '02:45 PM',
    imei: '351777090059015', sim: '9203871011',
    camMode: 'DVR', camIp: '192.168.1.60', camPort: '8000', camChannel: '2', camUrl: 'rtsp://dvr1.kdkenviro.in/ch2', camCount: 1,
  },
];

const INITIAL_GEOFENCES = [
  { id: 'GF-1', name: 'Ward-01 Boundary', type: 'Polygon', radius: 200, color: '#ef4444' },
  { id: 'GF-2', name: 'MRF Plant Zone', type: 'Circle', radius: 350, color: '#16a34a' },
];

const SECTORS = ['Sector-1(EAST)', 'Sector-1(WEST)', 'Sector-2(EAST)', 'Sector-2(WEST)', 'Sector-3(EAST)'];

export function AdminVTS() {
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [geofences, setGeofences] = useState(INITIAL_GEOFENCES);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(INITIAL_VEHICLES[0]);
  const [tab, setTab] = useState('monitoring');
  const [liveCamVehicle, setLiveCamVehicle] = useState(null);

  // Track state
  const [trackDevice, setTrackDevice] = useState(INITIAL_VEHICLES[0].id);
  const [trackColor, setTrackColor] = useState('#2563eb');
  const [trackThickness, setTrackThickness] = useState('4px');
  const [trackSpeed, setTrackSpeed] = useState(0.5);
  const [playing, setPlaying] = useState(false);

  // Geofence form
  const [gfForm, setGfForm] = useState({ name: '', type: 'Polygon', radius: 200, color: '#ef4444' });

  // Unified Vehicle + GPS + Camera form
  const [form, setForm] = useState({
    id: '', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', ward: 'Ward-01', zone: 'Sector-1(EAST)',
    imei: '', sim: '',
    camMode: 'IP', camSn: '', camIp: '', camPort: '554', camChannel: '1', camUser: 'admin', camPass: '', camUrl: '',
  });

  const filtered = vehicles.filter((v) =>
    !search || v.id.toLowerCase().includes(search.toLowerCase()) || v.ward.toLowerCase().includes(search.toLowerCase())
  );

  const addVehicleAllInOne = (e) => {
    e.preventDefault();
    if (!form.id) return;
    setVehicles([
      {
        ...form,
        status: 'Live', speed: 0, driver: 'Assigned', mobile: form.sim || '-',
        stops: 0, duration: '0:00', distance: 0, lat: 28.0229, lng: 73.3119, startTime: '06:00 AM', endTime: '-',
        camCount: (form.camIp || form.camUrl) ? 1 : 0,
      },
      ...vehicles,
    ]);
    setForm({
      id: '', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', ward: 'Ward-01', zone: 'Sector-1(EAST)',
      imei: '', sim: '', camMode: 'IP', camSn: '', camIp: '', camPort: '554', camChannel: '1', camUser: 'admin', camPass: '', camUrl: '',
    });
  };

  const saveGeofence = (e) => {
    e.preventDefault();
    if (!gfForm.name) return;
    setGeofences([{ id: `GF-${geofences.length + 1}`, ...gfForm }, ...geofences]);
    setGfForm({ name: '', type: 'Polygon', radius: 200, color: '#ef4444' });
  };

  const exportCSV = () => {
    const header = 'Vehicle No,Type,Category,Fuel,IMEI,Camera Mode,Camera IP,Ward,Stops,Distance(km)\n';
    const rows = filtered.map((v) => `${v.id},${v.type},${v.category},${v.fuel},${v.imei || ''},${v.camMode || ''},${v.camIp || ''},${v.ward},${v.stops},${v.distance}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vts_vehicle_report.csv';
    a.click();
  };

  return (
    <div className="flex min-h-screen bg-[#F4F6F8]">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">VTS — Vehicle Tracking System</h1>
            <p className="text-sm text-[#6B7280]">Monitoring, Tracks, Geofences, Wards &amp; Unified Vehicle + GPS + Camera Setup</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'monitoring', label: 'Monitoring' },
              { id: 'tracks', label: 'Tracks' },
              { id: 'geofences', label: 'Geofences' },
              { id: 'wards', label: 'Wards' },
              { id: 'setup', label: 'Add Vehicle (GPS + Cam)' },
              { id: 'reports', label: 'Reports' },
            ].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${tab === t.id ? 'bg-[#166534] text-white' : 'bg-white text-[#374151] border'}`}>
                {t.label}
              </button>
            ))}
            <button onClick={exportCSV} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border text-xs font-semibold text-[#111827]">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
          </div>
        </div>

        {/* Monitoring Tab */}
        {tab === 'monitoring' && (
          <div className="space-y-5">
            <div className="grid lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 bg-white rounded-2xl border p-4 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
                  <input type="text" placeholder="Search vehicle or ward..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-1.5 rounded-xl border text-sm" />
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {filtered.map((v) => (
                    <div key={v.id} onClick={() => setSelected(v)} className={`cursor-pointer p-2.5 rounded-xl border flex items-center justify-between ${selected.id === v.id ? 'border-[#166534] bg-[#F0FDF4]' : 'border-[#E5E7EB]'}`}>
                      <div>
                        <div className="font-bold text-sm">{v.id}</div>
                        <div className="text-xs text-[#6B7280]">{v.zone} • {v.ward}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setLiveCamVehicle(v); }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#166534] text-white text-[11px] font-bold hover:bg-[#14532D]"
                          title="Play Live Camera"
                        >
                          <Play className="w-3 h-3" /> Cam
                        </button>
                        <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">{v.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#111827]">Vehicle Details</span>
                    <button onClick={() => setLiveCamVehicle(selected)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold">
                      <Play className="w-3 h-3" /> Play Live Camera
                    </button>
                  </div>
                  <p><strong>Device:</strong> {selected.id} &nbsp;|&nbsp; <strong>IMEI:</strong> {selected.imei || '-'}</p>
                  <p><strong>Zone:</strong> {selected.zone} &nbsp;|&nbsp; <strong>Ward:</strong> {selected.ward}</p>
                  <p><strong>Camera:</strong> {selected.camMode || 'IP'} ({selected.camIp || '-'})</p>
                  <p><strong>Speed:</strong> {selected.speed} km/h &nbsp;|&nbsp; <strong>Distance:</strong> {selected.distance} km</p>
                </div>
              </div>
              <div className="lg:col-span-8 bg-white rounded-2xl border p-4">
                <iframe title="VTS Map" className="w-full h-96 rounded-xl border" src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.03},${selected.lat - 0.03},${selected.lng + 0.03},${selected.lat + 0.03}&layer=mapnik&marker=${selected.lat},${selected.lng}`} />
              </div>
            </div>
          </div>
        )}

        {/* Tracks Tab */}
        {tab === 'tracks' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white rounded-2xl border p-5 space-y-4">
              <h2 className="font-bold text-lg">Track Playback</h2>
              <select value={trackDevice} onChange={(e) => setTrackDevice(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm">
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.id}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="color" value={trackColor} onChange={(e) => setTrackColor(e.target.value)} className="w-full h-9 rounded border" />
                <select value={trackThickness} onChange={(e) => setTrackThickness(e.target.value)} className="px-3 py-2 rounded-xl border text-sm"><option>2px</option><option>4px</option><option>6px</option></select>
              </div>
              <input type="range" min="0.1" max="2" step="0.1" value={trackSpeed} onChange={(e) => setTrackSpeed(e.target.value)} className="w-full" />
              <div className="flex gap-2">
                <button onClick={() => setPlaying(true)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"><Play className="w-4 h-4" /> Play</button>
                <button onClick={() => setPlaying(false)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#EF4444] text-white text-sm font-semibold"><Square className="w-4 h-4" /> Stop</button>
              </div>
              {playing && <div className="p-3 rounded-xl bg-[#DCFCE7] text-[#166534] text-xs font-semibold">Playing route for {trackDevice} at {trackSpeed}x...</div>}
            </div>
            <div className="lg:col-span-8 bg-white rounded-2xl border p-4">
              <iframe title="Track Map" className="w-full h-96 rounded-xl border" src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.03},${selected.lat - 0.03},${selected.lng + 0.03},${selected.lat + 0.03}&layer=mapnik&marker=${selected.lat},${selected.lng}`} />
            </div>
          </div>
        )}

        {/* Geofences Tab */}
        {tab === 'geofences' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white rounded-2xl border p-5 space-y-3">
              <h2 className="font-bold text-lg flex items-center gap-2"><Shield className="w-5 h-5 text-[#166534]" /> Geofence Edit</h2>
              <form onSubmit={saveGeofence} className="space-y-3">
                <input type="text" required placeholder="Geofence Name" value={gfForm.name} onChange={(e) => setGfForm({ ...gfForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
                <select value={gfForm.type} onChange={(e) => setGfForm({ ...gfForm, type: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm"><option>Polygon</option><option>Circle</option></select>
                <input type="number" placeholder="Radius (M)" value={gfForm.radius} onChange={(e) => setGfForm({ ...gfForm, radius: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
                <button type="submit" className="w-full px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">SAVE</button>
              </form>
              <div className="border-t pt-3 space-y-2">
                {geofences.map((g) => (
                  <div key={g.id} className="p-2.5 rounded-xl border flex items-center justify-between text-xs">
                    <span><strong>{g.name}</strong> ({g.type}, {g.radius}m)</span>
                    <button onClick={() => setGeofences(geofences.filter((x) => x.id !== g.id))} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-8 bg-white rounded-2xl border p-4">
              <iframe title="Geofence Map" className="w-full h-96 rounded-xl border" src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.03},${selected.lat - 0.03},${selected.lng + 0.03},${selected.lat + 0.03}&layer=mapnik`} />
            </div>
          </div>
        )}

        {/* Wards Tab */}
        {tab === 'wards' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white rounded-2xl border p-5 space-y-2">
              <h2 className="font-bold text-lg flex items-center gap-2"><Layers className="w-5 h-5 text-[#166534]" /> Wards List</h2>
              {SECTORS.map((sec) => (
                <label key={sec} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#EFF6FF] text-sm font-semibold text-[#1E3A8A]">
                  <input type="checkbox" defaultChecked /> {sec}
                </label>
              ))}
            </div>
            <div className="lg:col-span-8 bg-white rounded-2xl border p-4">
              <iframe title="Wards Map" className="w-full h-96 rounded-xl border" src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.03},${selected.lat - 0.03},${selected.lng + 0.03},${selected.lat + 0.03}&layer=mapnik`} />
            </div>
          </div>
        )}

        {/* Unified Vehicle + GPS + Camera Setup Tab */}
        {tab === 'setup' && (
          <div className="bg-white rounded-2xl border p-6 space-y-6">
            <h2 className="font-bold text-lg flex items-center gap-2"><Truck className="w-5 h-5 text-[#166534]" /> Add Vehicle with GPS &amp; Camera</h2>
            <form onSubmit={addVehicleAllInOne} className="space-y-4">
              <div className="grid sm:grid-cols-5 gap-3">
                <input type="text" required placeholder="Vehicle No (RJ07...)" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                <input type="text" required placeholder="Type (Tata Ace)" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-xl border text-sm"><option>Primary</option><option>Secondary</option></select>
                <select value={form.fuel} onChange={(e) => setForm({ ...form, fuel: e.target.value })} className="px-3 py-2 rounded-xl border text-sm"><option>Diesel</option><option>Electric</option><option>CNG</option></select>
                <input type="text" placeholder="Ward" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t">
                <input type="text" required placeholder="GPS IMEI Number" value={form.imei} onChange={(e) => setForm({ ...form, imei: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                <input type="text" placeholder="GPS SIM Number" value={form.sim} onChange={(e) => setForm({ ...form, sim: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              </div>

              <div className="pt-2 border-t space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-[#6B7280]">Camera Mode:</span>
                  <button type="button" onClick={() => setForm({ ...form, camMode: 'IP' })} className={`px-3 py-1 rounded-full text-xs font-semibold ${form.camMode === 'IP' ? 'bg-[#166534] text-white' : 'bg-[#F3F4F6]'}`}>IP Camera</button>
                  <button type="button" onClick={() => setForm({ ...form, camMode: 'DVR' })} className={`px-3 py-1 rounded-full text-xs font-semibold ${form.camMode === 'DVR' ? 'bg-[#166534] text-white' : 'bg-[#F3F4F6]'}`}>DVR / NVR (gCMOB / SN)</button>
                </div>
                <div className="grid sm:grid-cols-4 gap-3">
                  {form.camMode === 'DVR' ? (
                    <>
                      <input type="text" placeholder="Device SN Number (gCMOB)" value={form.camSn} onChange={(e) => setForm({ ...form, camSn: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                      <input type="text" placeholder="Channel No (1, 2...)" value={form.camChannel} onChange={(e) => setForm({ ...form, camChannel: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                    </>
                  ) : (
                    <>
                      <input type="text" placeholder="Camera Serial No (SN)" value={form.camSn} onChange={(e) => setForm({ ...form, camSn: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                      <input type="text" placeholder="Camera IP Address" value={form.camIp} onChange={(e) => setForm({ ...form, camIp: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                      <input type="text" placeholder="Port (554)" value={form.camPort} onChange={(e) => setForm({ ...form, camPort: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                    </>
                  )}
                  <input type="text" placeholder="Username (admin)" value={form.camUser} onChange={(e) => setForm({ ...form, camUser: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                  <input type="password" placeholder="Password" value={form.camPass} onChange={(e) => setForm({ ...form, camPass: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
                </div>
              </div>

              <button type="submit" className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#166534] text-white text-sm font-semibold">
                <Plus className="w-4 h-4" /> Save Vehicle + GPS + Camera
              </button>
            </form>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t">
              {vehicles.map((v) => (
                <div key={v.id} className="p-4 rounded-2xl border flex items-center justify-between">
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-sm text-[#111827]">{v.id} ({v.type})</div>
                    <div className="text-[#6B7280]">IMEI: {v.imei || '-'}</div>
                    <div className="text-[#6B7280]">Cam: {v.camMode || 'IP'} • {v.camIp || v.camUrl || '-'}</div>
                  </div>
                  <button onClick={() => setVehicles(vehicles.filter((x) => x.id !== v.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {tab === 'reports' && (
          <div className="bg-white rounded-2xl border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F9FAFB] text-xs uppercase text-[#6B7280] border-b">
                <tr><th className="px-4 py-3">Vehicle No</th><th className="px-4 py-3">IMEI</th><th className="px-4 py-3">Camera</th><th className="px-4 py-3">Ward</th><th className="px-4 py-3">Stops</th><th className="px-4 py-3">Distance (km)</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="border-b">
                    <td className="px-4 py-3 font-bold">{v.id}</td><td className="px-4 py-3">{v.imei || '-'}</td><td className="px-4 py-3">{v.camMode || 'IP'} ({v.camIp || '-'})</td><td className="px-4 py-3">{v.ward}</td><td className="px-4 py-3">{v.stops}</td><td className="px-4 py-3 font-semibold text-[#166534]">{v.distance}</td><td className="px-4 py-3">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Live Camera Modal */}
        {liveCamVehicle && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2"><Camera className="w-5 h-5 text-[#166534]" /> Live Camera — {liveCamVehicle.id}</h3>
                <button onClick={() => setLiveCamVehicle(null)} className="p-1 rounded-full hover:bg-[#F3F4F6]"><X className="w-5 h-5" /></button>
              </div>
              {liveCamVehicle.camUrl && liveCamVehicle.camUrl.startsWith('http') ? (
                <iframe title="Live Camera" src={liveCamVehicle.camUrl} className="w-full h-64 rounded-2xl border bg-black" allowFullScreen />
              ) : (
                <div className="bg-[#111827] text-white rounded-2xl h-64 flex flex-col items-center justify-center p-4 text-center space-y-2">
                  <Play className="w-10 h-10 text-[#22C55E]" />
                  <div className="text-sm font-semibold">{liveCamVehicle.camMode || 'IP'} Camera Configured</div>
                  <div className="text-xs text-white/70">SN: {liveCamVehicle.camSn || '-'} • {liveCamVehicle.camUrl || `${liveCamVehicle.camIp}:${liveCamVehicle.camPort}`}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminVTS;
