import React, { useState } from 'react';
import { AdminSidebar } from '../components/AdminSidebar';
import { Truck, MapPin, Play, Download, Search, Filter, Clock, Navigation, AlertTriangle } from 'lucide-react';

const DEMO_VEHICLES = [
  { id: 'UP32EN0084', type: 'Tata Ace', category: 'Primary', fuel: 'Diesel', status: 'Live', speed: 24, ward: 'Ward 1 - Central', zone: 'Zone 1', stops: 33, duration: '4:21', distance: 26.35, lat: 28.9845, lng: 77.7064, startTime: '06:19 AM', endTime: '03:54 PM' },
  { id: 'UP32JN5045', type: 'Piaggio', category: 'Primary', fuel: 'Electric', status: 'Running', speed: 18, ward: 'Ward 2 - North', zone: 'Zone 1', stops: 22, duration: '3:15', distance: 19.80, lat: 28.9912, lng: 77.7120, startTime: '06:30 AM', endTime: '02:45 PM' },
  { id: 'E3003', type: 'Refuse Compactor', category: 'Secondary', fuel: 'Diesel', status: 'Stopped', speed: 0, ward: 'Ward 3 - South', zone: 'Zone 2', stops: 8, duration: '10:42', distance: 50.38, lat: 28.9750, lng: 77.6980, startTime: '04:02 AM', endTime: '03:02 PM' },
  { id: 'UP32LN8780', type: 'AL Dost', category: 'Primary', fuel: 'Diesel', status: 'Offline', speed: 0, ward: 'Ward 1 - Central', zone: 'Zone 1', stops: 14, duration: '2:10', distance: 12.40, lat: 28.9810, lng: 77.7200, startTime: '07:00 AM', endTime: '01:30 PM' },
  { id: 'E6006', type: 'Piaggio', category: 'Primary', fuel: 'Electric', status: 'Maintenance', speed: 0, ward: 'Ward 2 - North', zone: 'Zone 2', stops: 0, duration: '0:00', distance: 0, lat: 28.9880, lng: 77.7010, startTime: '-', endTime: '-' },
];

export function AdminVTS() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [fuel, setFuel] = useState('All');
  const [selected, setSelected] = useState(DEMO_VEHICLES[0]);
  const [tab, setTab] = useState('map');

  const filtered = DEMO_VEHICLES.filter((v) => {
    if (category !== 'All' && v.category !== category) return false;
    if (fuel !== 'All' && v.fuel !== fuel) return false;
    if (search && !v.id.toLowerCase().includes(search.toLowerCase()) && !v.ward.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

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
            <p className="text-sm text-[#6B7280]">Live vehicle monitoring, route playback, stop summary &amp; distance reports</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setTab('map')} className={`px-4 py-2 rounded-full text-sm font-semibold ${tab === 'map' ? 'bg-[#166534] text-white' : 'bg-white text-[#374151] border'}`}>Maptracker</button>
            <button onClick={() => setTab('reports')} className={`px-4 py-2 rounded-full text-sm font-semibold ${tab === 'reports' ? 'bg-[#166534] text-white' : 'bg-white text-[#374151] border'}`}>VTS Reports</button>
            <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border text-sm font-semibold text-[#111827] hover:bg-[#F9FAFB]">
              <Download className="w-4 h-4" /> Export Excel/CSV
            </button>
          </div>
        </div>

        {/* Status Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Total', val: DEMO_VEHICLES.length, color: 'border-l-[#2563EB]' },
            { label: 'VTS Installed', val: DEMO_VEHICLES.length, color: 'border-l-[#16A34A]' },
            { label: 'Live', val: DEMO_VEHICLES.filter((v) => v.status === 'Live').length, color: 'border-l-[#10B981]' },
            { label: 'Running', val: DEMO_VEHICLES.filter((v) => v.status === 'Running').length, color: 'border-l-[#22C55E]' },
            { label: 'Stopped', val: DEMO_VEHICLES.filter((v) => v.status === 'Stopped').length, color: 'border-l-[#F59E0B]' },
            { label: 'Offline', val: DEMO_VEHICLES.filter((v) => v.status === 'Offline').length, color: 'border-l-[#6B7280]' },
            { label: 'Maintenance', val: DEMO_VEHICLES.filter((v) => v.status === 'Maintenance').length, color: 'border-l-[#EF4444]' },
            { label: 'Total Km', val: DEMO_VEHICLES.reduce((s, v) => s + v.distance, 0).toFixed(1), color: 'border-l-[#8B5CF6]' },
          ].map((c) => (
            <div key={c.label} className={`bg-white rounded-2xl p-3.5 border border-[#E5E7EB] border-l-4 ${c.color} shadow-sm`}>
              <div className="text-xs text-[#6B7280] font-medium">{c.label}</div>
              <div className="text-xl font-bold text-[#111827] mt-0.5">{c.val}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB] flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search vehicle number or ward..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-[#D1D5DB] text-sm">
            <option value="All">All Categories</option>
            <option value="Primary">Primary</option>
            <option value="Secondary">Secondary</option>
          </select>
          <select value={fuel} onChange={(e) => setFuel(e.target.value)} className="px-3 py-2 rounded-xl border border-[#D1D5DB] text-sm">
            <option value="All">All Fuel Types</option>
            <option value="Diesel">Diesel</option>
            <option value="Electric">Electric</option>
          </select>
        </div>

        {tab === 'map' ? (
          <div className="grid lg:grid-cols-12 gap-5">
            {/* Vehicle Summary & Route Panel */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] flex items-center justify-center text-[#166534]">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[#111827]">{selected.id}</h2>
                    <p className="text-xs text-[#6B7280]">{selected.type} • {selected.category} • {selected.fuel}</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-bold">{selected.status}</span>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-[#F9FAFB] rounded-2xl p-3 text-center">
                <div><div className="text-xs text-[#6B7280]">Stops</div><div className="font-bold text-[#111827]">{selected.stops}</div></div>
                <div><div className="text-xs text-[#6B7280]">Stop Duration</div><div className="font-bold text-[#111827]">{selected.duration}</div></div>
                <div><div className="text-xs text-[#6B7280]">Distance</div><div className="font-bold text-[#166534]">{selected.distance} km</div></div>
              </div>

              <div className="text-xs space-y-1.5 text-[#374151]">
                <p><strong>Assigned Ward:</strong> {selected.ward} ({selected.zone})</p>
                <p><strong>Start Time:</strong> {selected.startTime} &nbsp;|&nbsp; <strong>End Time:</strong> {selected.endTime}</p>
                <p><strong>Current Speed:</strong> {selected.speed} km/h</p>
              </div>

              <div className="border-t pt-3 space-y-2 max-h-60 overflow-y-auto">
                {filtered.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelected(v)}
                    className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-colors ${selected.id === v.id ? 'border-[#166534] bg-[#F0FDF4]' : 'border-[#E5E7EB] hover:bg-[#F9FAFB]'}`}
                  >
                    <div>
                      <div className="font-bold text-sm text-[#111827]">{v.id} <span className="text-xs font-normal text-[#6B7280]">({v.type})</span></div>
                      <div className="text-xs text-[#6B7280]">{v.ward}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-[#166534]">{v.status}</div>
                      <div className="text-[11px] text-[#6B7280]">{v.speed} km/h</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Map & Route View */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E7EB] p-5 flex flex-col justify-between min-h-[420px]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                  <MapPin className="w-4 h-4 text-[#166534]" /> Live Route &amp; GPS Position ({selected.id})
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-semibold">
                  <Play className="w-3.5 h-3.5" /> Live Track Active
                </span>
              </div>
              <iframe
                title="VTS Map"
                className="w-full h-80 rounded-2xl border border-[#E5E7EB]"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.02},${selected.lat - 0.02},${selected.lng + 0.02},${selected.lat + 0.02}&layer=mapnik&marker=${selected.lat},${selected.lng}`}
              />
              <div className="flex flex-wrap gap-4 pt-3 text-xs text-[#4B5563]">
                <span>• Start / End Point</span>
                <span>• Stop &amp; Delayed Stop</span>
                <span>• Khatta / Dustbin / FCTS</span>
                <span>• Route (KML)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F9FAFB] text-xs uppercase text-[#6B7280] border-b">
                <tr>
                  <th className="px-4 py-3">Vehicle No</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Fuel</th>
                  <th className="px-4 py-3">Ward</th>
                  <th className="px-4 py-3">Start</th>
                  <th className="px-4 py-3">End</th>
                  <th className="px-4 py-3">Stops</th>
                  <th className="px-4 py-3">Distance (km)</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="border-b hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3 font-bold text-[#111827]">{v.id}</td>
                    <td className="px-4 py-3">{v.type}</td>
                    <td className="px-4 py-3">{v.category}</td>
                    <td className="px-4 py-3">{v.fuel}</td>
                    <td className="px-4 py-3">{v.ward}</td>
                    <td className="px-4 py-3">{v.startTime}</td>
                    <td className="px-4 py-3">{v.endTime}</td>
                    <td className="px-4 py-3">{v.stops}</td>
                    <td className="px-4 py-3 font-semibold text-[#166534]">{v.distance}</td>
                    <td className="px-4 py-3"><span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-semibold">{v.status}</span></td>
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
