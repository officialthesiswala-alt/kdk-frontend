import React, { useState } from 'react';
import { AdminSidebar } from '../components/AdminSidebar';
import { Truck, MapPin, Play, Download, Search, Plus, Trash2, Camera, Radio } from 'lucide-react';

const INITIAL_VEHICLES = [
  { id: 'UP32EN0084', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', status: 'Live', speed: 24, ward: 'Ward 1 - Central', zone: 'Zone 1', stops: 33, duration: '4:21', distance: 26.35, lat: 28.9845, lng: 77.7064, startTime: '06:19 AM', endTime: '03:54 PM' },
  { id: 'UP32JN5045', type: 'Piaggio', category: 'Primary', fuel: 'Electric', status: 'Running', speed: 18, ward: 'Ward 2 - North', zone: 'Zone 1', stops: 22, duration: '3:15', distance: 19.80, lat: 28.9912, lng: 77.7120, startTime: '06:30 AM', endTime: '02:45 PM' },
  { id: 'E3003', type: 'Refuse Compactor', category: 'Secondary', fuel: 'Diesel', status: 'Stopped', speed: 0, ward: 'Ward 3 - South', zone: 'Zone 2', stops: 8, duration: '10:42', distance: 50.38, lat: 28.9750, lng: 77.6980, startTime: '04:02 AM', endTime: '03:02 PM' },
];

const INITIAL_GPS = [
  { imei: '351777090043389', vehicle: 'UP32EN0084', sim: '9870108184', status: 'Active' },
  { imei: '351777090059015', vehicle: 'UP32JN5045', sim: '9203871011', status: 'Active' },
];

const INITIAL_CAMERAS = [
  { id: 'CAM-01', name: 'Front Dashcam', vehicle: 'UP32EN0084', url: 'rtsp://cam1.kdkenviro.in/live', status: 'Online' },
  { id: 'CAM-02', name: 'MRF Entry Gate', vehicle: 'MRF-Plant-1', url: 'rtsp://cam2.kdkenviro.in/live', status: 'Online' },
];

export function AdminVTS() {
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [gpsList, setGpsList] = useState(INITIAL_GPS);
  const [cameras, setCameras] = useState(INITIAL_CAMERAS);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [fuel, setFuel] = useState('All');
  const [selected, setSelected] = useState(INITIAL_VEHICLES[0]);
  const [tab, setTab] = useState('map');

  const [newVehicle, setNewVehicle] = useState({ id: '', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', ward: 'Ward 1 - Central', zone: 'Zone 1' });
  const [newGps, setNewGps] = useState({ imei: '', vehicle: '', sim: '', status: 'Active' });
  const [newCam, setNewCam] = useState({ id: '', name: '', vehicle: '', url: '', status: 'Online' });

  const filtered = vehicles.filter((v) => {
    if (category !== 'All' && v.category !== category) return false;
    if (fuel !== 'All' && v.fuel !== fuel) return false;
    if (search && !v.id.toLowerCase().includes(search.toLowerCase()) && !v.ward.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const addVehicle = (e) => {
    e.preventDefault();
    if (!newVehicle.id) return;
    setVehicles([{ ...newVehicle, status: 'Live', speed: 0, stops: 0, duration: '0:00', distance: 0, lat: 28.9845, lng: 77.7064, startTime: '06:00 AM', endTime: '-' }, ...vehicles]);
    setNewVehicle({ id: '', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', ward: 'Ward 1 - Central', zone: 'Zone 1' });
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
    setCameras([newCam, ...cameras]);
    setNewCam({ id: '', name: '', vehicle: '', url: '', status: 'Online' });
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">VTS — Vehicle Tracking System</h1>
            <p className="text-sm text-[#6B7280]">Maptracker, Vehicles, GPS Devices, Cameras &amp; VTS Reports</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'map', label: 'Maptracker' },
              { id: 'vehicles', label: 'Vehicles' },
              { id: 'gps', label: 'GPS Devices' },
              { id: 'cameras', label: 'Cameras' },
              { id: 'reports', label: 'VTS Reports' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold ${tab === t.id ? 'bg-[#166534] text-white' : 'bg-white text-[#374151] border'}`}
              >
                {t.label}
              </button>
            ))}
            <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border text-sm font-semibold text-[#111827] hover:bg-[#F9FAFB]">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* Status Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Vehicles', val: vehicles.length, color: 'border-l-[#2563EB]' },
            { label: 'GPS Installed', val: gpsList.length, color: 'border-l-[#16A34A]' },
            { label: 'Cameras Online', val: cameras.length, color: 'border-l-[#8B5CF6]' },
            { label: 'Live / Running', val: vehicles.filter((v) => v.status === 'Live' || v.status === 'Running').length, color: 'border-l-[#10B981]' },
            { label: 'Stopped', val: vehicles.filter((v) => v.status === 'Stopped').length, color: 'border-l-[#F59E0B]' },
            { label: 'Total Km', val: vehicles.reduce((s, v) => s + v.distance, 0).toFixed(1), color: 'border-l-[#EF4444]' },
          ].map((c) => (
            <div key={c.label} className={`bg-white rounded-2xl p-3.5 border border-[#E5E7EB] border-l-4 ${c.color} shadow-sm`}>
              <div className="text-xs text-[#6B7280] font-medium">{c.label}</div>
              <div className="text-xl font-bold text-[#111827] mt-0.5">{c.val}</div>
            </div>
          ))}
        </div>

        {tab === 'map' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-3" />
                <input type="text" placeholder="Search vehicle or ward..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]" />
              </div>
              <div className="grid grid-cols-3 gap-3 bg-[#F9FAFB] rounded-2xl p-3 text-center">
                <div><div className="text-xs text-[#6B7280]">Stops</div><div className="font-bold text-[#111827]">{selected.stops}</div></div>
                <div><div className="text-xs text-[#6B7280]">Duration</div><div className="font-bold text-[#111827]">{selected.duration}</div></div>
                <div><div className="text-xs text-[#6B7280]">Distance</div><div className="font-bold text-[#166534]">{selected.distance} km</div></div>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {filtered.map((v) => (
                  <button key={v.id} onClick={() => setSelected(v)} className={`w-full text-left p-3 rounded-xl border flex items-center justify-between ${selected.id === v.id ? 'border-[#166534] bg-[#F0FDF4]' : 'border-[#E5E7EB]'}`}>
                    <div><div className="font-bold text-sm">{v.id}</div><div className="text-xs text-[#6B7280]">{v.ward}</div></div>
                    <span className="text-xs font-bold text-[#166534]">{v.status}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E7EB] p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-bold"><MapPin className="w-4 h-4 text-[#166534]" /> Live GPS ({selected.id})</div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-semibold"><Play className="w-3.5 h-3.5" /> Live Track</span>
              </div>
              <iframe title="VTS Map" className="w-full h-80 rounded-2xl border" src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.02},${selected.lat - 0.02},${selected.lng + 0.02},${selected.lat + 0.02}&layer=mapnik&marker=${selected.lat},${selected.lng}`} />
            </div>
          </div>
        )}

        {tab === 'vehicles' && (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-5">
            <h2 className="font-bold text-lg text-[#111827] flex items-center gap-2"><Truck className="w-5 h-5 text-[#166534]" /> Add / Manage Vehicles</h2>
            <form onSubmit={addVehicle} className="grid sm:grid-cols-6 gap-3">
              <input type="text" required placeholder="Vehicle No (e.g. UP32...)" value={newVehicle.id} onChange={(e) => setNewVehicle({ ...newVehicle, id: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Type (Tata Ace)" value={newVehicle.type} onChange={(e) => setNewVehicle({ ...newVehicle, type: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <select value={newVehicle.category} onChange={(e) => setNewVehicle({ ...newVehicle, category: e.target.value })} className="px-3 py-2 rounded-xl border text-sm"><option>Primary</option><option>Secondary</option></select>
              <select value={newVehicle.fuel} onChange={(e) => setNewVehicle({ ...newVehicle, fuel: e.target.value })} className="px-3 py-2 rounded-xl border text-sm"><option>Diesel</option><option>Electric</option><option>CNG</option></select>
              <input type="text" placeholder="Ward" value={newVehicle.ward} onChange={(e) => setNewVehicle({ ...newVehicle, ward: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold"><Plus className="w-4 h-4" /> Add</button>
            </form>
            <div className="grid sm:grid-cols-3 gap-3">
              {vehicles.map((v) => (
                <div key={v.id} className="p-4 rounded-2xl border flex items-center justify-between">
                  <div><div className="font-bold text-sm">{v.id}</div><div className="text-xs text-[#6B7280]">{v.type} • {v.category} • {v.fuel}</div></div>
                  <button onClick={() => setVehicles(vehicles.filter((x) => x.id !== v.id))} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'gps' && (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-5">
            <h2 className="font-bold text-lg text-[#111827] flex items-center gap-2"><Radio className="w-5 h-5 text-[#166534]" /> Add / Manage GPS Devices</h2>
            <form onSubmit={addGps} className="grid sm:grid-cols-4 gap-3">
              <input type="text" required placeholder="IMEI Number" value={newGps.imei} onChange={(e) => setNewGps({ ...newGps, imei: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Assigned Vehicle No" value={newGps.vehicle} onChange={(e) => setNewGps({ ...newGps, vehicle: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" placeholder="SIM Number" value={newGps.sim} onChange={(e) => setNewGps({ ...newGps, sim: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold"><Plus className="w-4 h-4" /> Add GPS</button>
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

        {tab === 'cameras' && (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-5">
            <h2 className="font-bold text-lg text-[#111827] flex items-center gap-2"><Camera className="w-5 h-5 text-[#166534]" /> Add / Manage Cameras</h2>
            <form onSubmit={addCamera} className="grid sm:grid-cols-5 gap-3">
              <input type="text" required placeholder="Camera ID (CAM-03)" value={newCam.id} onChange={(e) => setNewCam({ ...newCam, id: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Camera Name" value={newCam.name} onChange={(e) => setNewCam({ ...newCam, name: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" required placeholder="Vehicle / Location" value={newCam.vehicle} onChange={(e) => setNewCam({ ...newCam, vehicle: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <input type="text" placeholder="Stream / RTSP URL" value={newCam.url} onChange={(e) => setNewCam({ ...newCam, url: e.target.value })} className="px-3 py-2 rounded-xl border text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold"><Plus className="w-4 h-4" /> Add Camera</button>
            </form>
            <div className="grid sm:grid-cols-3 gap-3">
              {cameras.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl border flex items-center justify-between">
                  <div><div className="font-bold text-sm">{c.id} — {c.name}</div><div className="text-xs text-[#6B7280]">{c.vehicle} • {c.status}</div></div>
                  <button onClick={() => setCameras(cameras.filter((x) => x.id !== c.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'reports' && (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F9FAFB] text-xs uppercase text-[#6B7280] border-b">
                <tr>
                  <th className="px-4 py-3">Vehicle No</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Fuel</th><th className="px-4 py-3">Ward</th><th className="px-4 py-3">Stops</th><th className="px-4 py-3">Distance (km)</th><th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="border-b hover:bg-[#F9FAFB]">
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
