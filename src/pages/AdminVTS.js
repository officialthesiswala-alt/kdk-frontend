import React, { useState } from 'react';
import { AdminSidebar } from '../components/AdminSidebar';
import { Truck, MapPin, Play, Square, Download, Search, Plus, Trash2, Camera, Radio, Shield, Layers } from 'lucide-react';

const INITIAL_VEHICLES = [
  { id: 'RJ07RJ2566', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', status: 'Live', speed: 24, driver: 'Ramesh Kumar', mobile: '9870108184', ward: 'Ward-01', zone: 'Sector-1(EAST)', stops: 33, duration: '4:21', distance: 26.35, lat: 28.0229, lng: 73.3119, startTime: '06:19 AM', endTime: '03:54 PM', camCount: 1 },
  { id: 'RJ07RJ2556', type: 'Piaggio', category: 'Primary', fuel: 'Electric', status: 'Running', speed: 18, driver: 'Suresh Singh', mobile: '9203871011', ward: 'Ward-02', zone: 'Sector-1(EAST)', stops: 22, duration: '3:15', distance: 19.80, lat: 28.0310, lng: 73.3200, startTime: '06:30 AM', endTime: '02:45 PM', camCount: 1 },
  { id: 'E3003', type: 'Refuse Compactor', category: 'Secondary', fuel: 'Diesel', status: 'Stopped', speed: 0, driver: 'Mahesh', mobile: '9870108184', ward: 'Ward-03', zone: 'Sector-2(WEST)', stops: 8, duration: '10:42', distance: 50.38, lat: 28.0150, lng: 73.3050, startTime: '04:02 AM', endTime: '03:02 PM', camCount: 2 },
];

const INITIAL_GPS = [
  { imei: '860710085959495', vehicle: 'RJ07RJ2566', sim: '9870108184', status: 'Active' },
  { imei: '351777090059015', vehicle: 'RJ07RJ2556', sim: '9203871011', status: 'Active' },
];

const INITIAL_CAMERAS = [
  { id: 'CAM-01', name: 'Front Dashcam', vehicle: 'RJ07RJ2566', url: 'rtsp://cam1.kdkenviro.in/live', status: 'Online' },
  { id: 'CAM-02', name: 'MRF Entry Gate', vehicle: 'MRF-Plant-1', url: 'rtsp://cam2.kdkenviro.in/live', status: 'Online' },
];

const INITIAL_GEOFENCES = [
  { id: 'GF-1', name: 'Ward-01 Boundary', type: 'Polygon', radius: 200, color: '#ef4444', thickness: '4px' },
  { id: 'GF-2', name: 'MRF Plant Zone', type: 'Circle', radius: 350, color: '#16a34a', thickness: '4px' },
];

const SECTORS = ['Sector-1(EAST)', 'Sector-1(WEST)', 'Sector-2(EAST)', 'Sector-2(WEST)', 'Sector-3(EAST)'];

export function AdminVTS() {
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [gpsList, setGpsList] = useState(INITIAL_GPS);
  const [cameras, setCameras] = useState(INITIAL_CAMERAS);
  const [geofences, setGeofences] = useState(INITIAL_GEOFENCES);

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(INITIAL_VEHICLES[0]);
  const [tab, setTab] = useState('monitoring');

  // Track state
  const [trackDevice, setTrackDevice] = useState(INITIAL_VEHICLES[0].id);
  const [trackColor, setTrackColor] = useState('#2563eb');
  const [trackThickness, setTrackThickness] = useState('4px');
  const [trackSpeed, setTrackSpeed] = useState(0.5);
  const [playing, setPlaying] = useState(false);

  // Geofence form
  const [gfForm, setGfForm] = useState({ name: '', desc: '', type: 'Polygon', radius: 200, lat: 0, lng: 0, thickness: '4px', color: '#ef4444' });

  // Vehicle / GPS / Camera forms
  const [newVehicle, setNewVehicle] = useState({ id: '', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', ward: 'Ward-01', zone: 'Sector-1(EAST)' });
  const [newGps, setNewGps] = useState({ imei: '', vehicle: '', sim: '', status: 'Active' });
  const [camMode, setCamMode] = useState('IP');
  const [newCam, setNewCam] = useState({ id: '', name: '', vehicle: '', ip: '', port: '554', channel: '1', username: 'admin', password: '', url: '', status: 'Online' });

  const filtered = vehicles.filter((v) =>
    !search || v.id.toLowerCase().includes(search.toLowerCase()) || v.ward.toLowerCase().includes(search.toLowerCase())
  );

  const addVehicle = (e) => {
    e.preventDefault();
    if (!newVehicle.id) return;
    setVehicles([{ ...newVehicle, status: 'Live', speed: 0, driver: 'Assigned', mobile: '-', stops: 0, duration: '0:00', distance: 0, lat: 28.0229, lng: 73.3119, startTime: '06:00 AM', endTime: '-', camCount: 1 }, ...vehicles]);
    setNewVehicle({ id: '', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', ward: 'Ward-01', zone: 'Sector-1(EAST)' });
  };

  const addGps = (e) => {
    e.preventDefault();
    if (!newGps.imei) return;
    setGpsList([newGps, ...gpsList]);
    setNewGps({ imei: '', vehicle: '', sim: '', status: 'Active' });
  };

  const addCamera = (e) => {
    e.preventDefault();
    if (!newCam.id) return;
    setCameras([{ ...newCam, mode: camMode }, ...cameras]);
    setNewCam({ id: '', name: '', vehicle: '', ip: '', port: '554', channel: '1', username: 'admin', password: '', url: '', status: 'Online' });
  };

  const saveGeofence = (e) => {
    e.preventDefault();
    if (!gfForm.name) return;
    setGeofences([{ id: `GF-${geofences.length + 1}`, ...gfForm }, ...geofences]);
    setGfForm({ name: '', desc: '', type: 'Polygon', radius: 200, lat: 0, lng: 0, thickness: '4px', color: '#ef4444' });
  };

  const exportCSV = () => {
    const header = 'Vehicle No,Type,Category,Fuel,Status,Ward,Stops,Duration,Distance(km)\n';
    const rows = filtered.map((v) => `${v.id},${v.type},${v.category},${v.fuel},${v.status},${v.ward},${v.stops},${v.duration},${v.distance}`).join('\n');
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
            <p className="text-sm text-[#6B7280]">Monitoring, Tracks, Geofences, Wards, Vehicles, GPS &amp; Cameras</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'monitoring', label: 'Monitoring' },
              { id: 'tracks', label: 'Tracks' },
              { id: 'geofences', label: 'Geofences' },
              { id: 'wards', label: 'Wards' },
              { id: 'vehicles', label: 'Vehicles' },
              { id: 'gps', label: 'GPS' },
              { id: 'cameras', label: 'Cameras' },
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
                    <button key={v.id} onClick={() => setSelected(v)} className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between ${selected.id === v.id ? 'border-[#166534] bg-[#F0FDF4]' : 'border-[#E5E7EB]'}`}>
                      <div>
                        <div className="font-bold text-sm">{v.id}</div>
                        <div className="text-xs text-[#6B7280]">{v.zone} • {v.ward}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-bold"><Camera className="w-3 h-3" /> {v.camCount}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">{v.status}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="border-t pt-3 text-xs space-y-1">
                  <div className="font-bold text-sm text-[#111827]">Vehicle Details</div>
                  <p><strong>Device Name:</strong> {selected.id} &nbsp;|&nbsp; <strong>Driver:</strong> {selected.driver}</p>
                  <p><strong>Zone:</strong> {selected.zone} &nbsp;|&nbsp; <strong>Ward:</strong> {selected.ward}</p>
                  <p><strong>Speed:</strong> {selected.speed} km/h &nbsp;|&nbsp; <strong>Total Km:</strong> {selected.distance} km</p>
                </div>
              </div>
              <div className="lg:col-span-8 bg-white rounded-2xl border p-4">
                <iframe title="VTS Map" className="w-full h-96 rounded-xl border" src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.03},${selected.lat - 0.03},${selected.lng + 0.03},${selected.lat + 0.03}&layer=mapnik&marker=${selected.lat},${selected.lng}`} />
              </div>
            </div>

            {/* Vehicle Performance Details */}
            <div className="bg-white rounded-2xl border p-4">
              <h3 className="font-bold text-sm text-[#111827] mb-3">Vehicle Performance Details</h3>
              <table className="w-full text-xs text-left">
                <thead className="bg-[#166534] text-white">
                  <tr>
                    <th className="px-3 py-2">DEVICE NAME</th><th className="px-3 py-2">WARD</th><th className="px-3 py-2">STOPS</th><th className="px-3 py-2">DURATION</th><th className="px-3 py-2">DISTANCE (KM)</th><th className="px-3 py-2">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((v) => (
                    <tr key={v.id} className="border-b">
                      <td className="px-3 py-2 font-bold">{v.id}</td><td className="px-3 py-2">{v.ward}</td><td className="px-3 py-2">{v.stops}</td><td className="px-3 py-2">{v.duration}</td><td className="px-3 py-2">{v.distance}</td><td className="px-3 py-2">{v.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tracks Tab */}
        {tab === 'tracks' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white rounded-2xl border p-5 space-y-4">
              <h2 className="font-bold text-lg">Track Playback</h2>
              <div>
                <label className="text-xs font-bold text-[#6B7280]">Device</label>
                <select value={trackDevice} onChange={(e) => setTrackDevice(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border text-sm">
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.id}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-bold text-[#6B7280]">Color</label><input type="color" value={trackColor} onChange={(e) => setTrackColor(e.target.value)} className="w-full h-9 mt-1 rounded border" /></div>
                <div><label className="text-xs font-bold text-[#6B7280]">Thickness</label><select value={trackThickness} onChange={(e) => setTrackThickness(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border text-sm"><option>2px</option><option>4px</option><option>6px</option></select></div>
              </div>
              <div>
                <label className="text-xs font-bold text-[#6B7280]">Playback Speed: {trackSpeed}x</label>
                <input type="range" min="0.1" max="2" step="0.1" value={trackSpeed} onChange={(e) => setTrackSpeed(e.target.value)} className="w-full mt-1" />
              </div>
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
                <div className="flex gap-2">
                  <input type="color" value={gfForm.color} onChange={(e) => setGfForm({ ...gfForm, color: e.target.value })} className="h-9 w-16 rounded border" />
                  <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">SAVE</button>
                </div>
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

        {/* Vehicles Tab */}
        {tab === 'vehicles' && (
          <div className="bg-white rounded-2xl border p-6 space-y-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><Truck className="w-5 h-5 text-[#166534]" /> Add / Manage Vehicles</h2>
            <form onSubmit={addVehicle} className="grid sm:grid-cols-6 gap-3">
              <input type="text" required placeholder="Vehicle No" value={newVehicle.id} onChange={(e) => setNewVehicle({ ...newVehicle, id: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Type" value={newVehicle.type} onChange={(e) => setNewVehicle({ ...newVehicle, type: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <select value={newVehicle.category} onChange={(e) => setNewVehicle({ ...newVehicle, category: e.target.value })} className="px-3 py-2 rounded-xl border text-sm"><option>Primary</option><option>Secondary</option></select>
              <select value={newVehicle.fuel} onChange={(e) => setNewVehicle({ ...newVehicle, fuel: e.target.value })} className="px-3 py-2 rounded-xl border text-sm"><option>Diesel</option><option>Electric</option><option>CNG</option></select>
              <input type="text" placeholder="Ward" value={newVehicle.ward} onChange={(e) => setNewVehicle({ ...newVehicle, ward: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold"><Plus className="w-4 h-4" /> Add</button>
            </form>
            <div className="grid sm:grid-cols-3 gap-3">
              {vehicles.map((v) => (
                <div key={v.id} className="p-4 rounded-2xl border flex items-center justify-between">
                  <div><div className="font-bold text-sm">{v.id}</div><div className="text-xs text-[#6B7280]">{v.type} • {v.category} • {v.fuel}</div></div>
                  <button onClick={() => setVehicles(vehicles.filter((x) => x.id !== v.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GPS Tab */}
        {tab === 'gps' && (
          <div className="bg-white rounded-2xl border p-6 space-y-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><Radio className="w-5 h-5 text-[#166534]" /> Add / Manage GPS Devices</h2>
            <form onSubmit={addGps} className="grid sm:grid-cols-4 gap-3">
              <input type="text" required placeholder="IMEI Number" value={newGps.imei} onChange={(e) => setNewGps({ ...newGps, imei: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Assigned Vehicle" value={newGps.vehicle} onChange={(e) => setNewGps({ ...newGps, vehicle: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" placeholder="SIM Number" value={newGps.sim} onChange={(e) => setNewGps({ ...newGps, sim: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold"><Plus className="w-4 h-4" /> Add GPS</button>
            </form>
            <div className="grid sm:grid-cols-3 gap-3">
              {gpsList.map((g) => (
                <div key={g.imei} className="p-4 rounded-2xl border flex items-center justify-between">
                  <div><div className="font-bold text-sm">IMEI: {g.imei}</div><div className="text-xs text-[#6B7280]">Vehicle: {g.vehicle} • SIM: {g.sim}</div></div>
                  <button onClick={() => setGpsList(gpsList.filter((x) => x.imei !== g.imei))} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cameras Tab */}
        {tab === 'cameras' && (
          <div className="bg-white rounded-2xl border p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold text-lg flex items-center gap-2"><Camera className="w-5 h-5 text-[#166534]" /> Add / Manage Cameras</h2>
              <div className="flex gap-2">
                <button type="button" onClick={() => setCamMode('IP')} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${camMode === 'IP' ? 'bg-[#166534] text-white' : 'bg-[#F3F4F6] text-[#374151]'}`}>IP Camera</button>
                <button type="button" onClick={() => setCamMode('DVR')} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${camMode === 'DVR' ? 'bg-[#166534] text-white' : 'bg-[#F3F4F6] text-[#374151]'}`}>DVR / NVR (DBR)</button>
              </div>
            </div>
            <form onSubmit={addCamera} className="grid sm:grid-cols-4 gap-3">
              <input type="text" required placeholder="Camera ID (CAM-03)" value={newCam.id} onChange={(e) => setNewCam({ ...newCam, id: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Camera Name" value={newCam.name} onChange={(e) => setNewCam({ ...newCam, name: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Vehicle / Location" value={newCam.vehicle} onChange={(e) => setNewCam({ ...newCam, vehicle: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder={camMode === 'IP' ? 'IP Address (192.168.1.50)' : 'DVR IP / Host'} value={newCam.ip} onChange={(e) => setNewCam({ ...newCam, ip: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" placeholder="Port (554 / 8000)" value={newCam.port} onChange={(e) => setNewCam({ ...newCam, port: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              {camMode === 'DVR' && (
                <input type="text" placeholder="Channel No (1, 2...)" value={newCam.channel} onChange={(e) => setNewCam({ ...newCam, channel: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              )}
              <input type="text" placeholder="Username (admin)" value={newCam.username} onChange={(e) => setNewCam({ ...newCam, username: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="password" placeholder="Password" value={newCam.password} onChange={(e) => setNewCam({ ...newCam, password: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" placeholder="RTSP / Stream URL (optional)" value={newCam.url} onChange={(e) => setNewCam({ ...newCam, url: e.target.value })} className="sm:col-span-3 px-3 py-2 rounded-xl border text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold"><Plus className="w-4 h-4" /> Add {camMode} Camera</button>
            </form>
            <div className="grid sm:grid-cols-3 gap-3">
              {cameras.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl border flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{c.id} — {c.name} <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] ml-1">{c.mode || 'IP'}</span></div>
                    <div className="text-xs text-[#6B7280]">{c.vehicle} • {c.ip ? `${c.ip}:${c.port}` : c.url}</div>
                  </div>
                  <button onClick={() => setCameras(cameras.filter((x) => x.id !== c.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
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
                <tr><th className="px-4 py-3">Vehicle No</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Fuel</th><th className="px-4 py-3">Ward</th><th className="px-4 py-3">Stops</th><th className="px-4 py-3">Distance (km)</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="border-b">
                    <td className="px-4 py-3 font-bold">{v.id}</td><td className="px-4 py-3">{v.type}</td><td className="px-4 py-3">{v.category}</td><td className="px-4 py-3">{v.fuel}</td><td className="px-4 py-3">{v.ward}</td><td className="px-4 py-3">{v.stops}</td><td className="px-4 py-3 font-semibold text-[#166534]">{v.distance}</td><td className="px-4 py-3">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminVTS;
