import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Upload, Trash2, Users, Map as MapIcon, Edit } from 'lucide-react';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import { MapViewPills, getLayer } from '../components/MapTileSwitcher';
import { AdminSidebar } from '../components/AdminSidebar';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [routeName, setRouteName] = useState('');
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [assignSelection, setAssignSelection] = useState([]);
  const [mapView, setMapView] = useState('osm');
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchRoutes();
    fetchEmployees();
  }, []);

  const fetchRoutes = async () => {
    const { data } = await axios.get(`${API_URL}/api/admin/routes`, { withCredentials: true });
    setRoutes(data);
  };

  const fetchEmployees = async () => {
    const { data } = await axios.get(`${API_URL}/api/admin/employees`, { withCredentials: true });
    setEmployees(data.filter((e) => e.role === 'employee'));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) { toast.error('Choose a KML/KMZ file'); return; }
    if (!routeName.trim()) { toast.error('Enter route name'); return; }

    const fd = new FormData();
    fd.append('file', file);
    fd.append('name', routeName);
    setUploading(true);
    try {
      await axios.post(`${API_URL}/api/admin/routes/upload`, fd, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Route uploaded & parsed');
      setRouteName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchRoutes();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed');
    }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this route?')) return;
    await axios.delete(`${API_URL}/api/admin/routes/${id}`, { withCredentials: true });
    toast.success('Deleted');
    fetchRoutes();
    if (selectedRoute?._id === id) setSelectedRoute(null);
  };

  const handleRename = async (id, currentName) => {
    const newName = window.prompt('New route name:', currentName);
    if (!newName || newName.trim() === currentName) return;
    try {
      await axios.put(`${API_URL}/api/admin/routes/${id}`, { name: newName.trim() }, { withCredentials: true });
      toast.success('Renamed');
      fetchRoutes();
    } catch {
      toast.error('Failed to rename');
    }
  };

  const handleSelect = async (route) => {
    setSelectedRoute(route);
    setAssignSelection(route.assigned_employees || []);
    // Fetch full route with coordinates
    try {
      const { data } = await axios.get(`${API_URL}/api/admin/routes`, { withCredentials: true });
      const full = data.find((r) => r._id === route._id);
      // Backend list excludes file_data but keeps coordinates
      setSelectedRoute(full || route);
    } catch (e) {
      // ignore
    }
  };

  const handleAssign = async () => {
    if (!selectedRoute) return;
    try {
      await axios.put(
        `${API_URL}/api/admin/routes/${selectedRoute._id}/assign`,
        { employee_ids: assignSelection },
        { withCredentials: true }
      );
      toast.success('Route assigned');
      fetchRoutes();
    } catch (err) {
      toast.error('Failed to assign');
    }
  };

  const coords = selectedRoute?.coordinates || [];
  const center = coords.length > 0 ? coords[0] : [28.6139, 77.209];

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8" data-testid="admin-routes-page">
        <div className="mb-8">
          <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Routes (KML / KMZ)</h2>
          <p className="text-[#5C665D] mt-2">Upload GPS route files, preview on map and assign to field employees.</p>
        </div>

        <form onSubmit={handleUpload} className="bg-white rounded-xl border border-[#E2E4DE] p-6 mb-6 shadow-sm flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-[#5C665D] mb-1">Route Name</label>
            <input
              data-testid="route-name-input"
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              placeholder="e.g. Ward 4 Morning Route"
              className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-[#5C665D] mb-1">KML / KMZ File</label>
            <input
              data-testid="route-file-input"
              type="file"
              accept=".kml,.kmz"
              ref={fileInputRef}
              className="w-full border-2 border-[#E2E4DE] rounded-lg px-3 py-2"
            />
          </div>
          <button
            data-testid="upload-route-btn"
            disabled={uploading}
            type="submit"
            className="bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-6 py-2.5 font-medium flex items-center gap-2 disabled:opacity-50"
          >
            <Upload className="w-4 h-4" /> {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Routes List */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="font-bold text-lg text-[#1A1D1A]">All Routes ({routes.length})</h3>
            {routes.length === 0 && (
              <p className="text-[#5C665D] text-sm">No routes uploaded yet.</p>
            )}
            {routes.map((r) => (
              <div
                key={r._id}
                data-testid={`route-card-${r._id}`}
                className={`bg-white rounded-xl border p-4 shadow-sm transition-all cursor-pointer ${
                  selectedRoute?._id === r._id ? 'border-[#1E3F30] ring-2 ring-[#1E3F30]/20' : 'border-[#E2E4DE]'
                }`}
                onClick={() => handleSelect(r)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#1A1D1A]">{r.name}</p>
                    <p className="text-xs text-[#5C665D]">{r.total_points} GPS points</p>
                    <p className="text-xs text-[#88A08A]">
                      {(r.assigned_employees || []).length} employee(s) assigned
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      data-testid={`rename-route-${r._id}`}
                      onClick={(e) => { e.stopPropagation(); handleRename(r._id, r.name); }}
                      className="text-[#2C5C46] hover:bg-[#2C5C46]/10 p-2 rounded-lg"
                      title="Rename"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      data-testid={`delete-route-${r._id}`}
                      onClick={(e) => { e.stopPropagation(); handleDelete(r._id); }}
                      className="text-[#B84A4A] hover:bg-[#B84A4A]/10 p-2 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Route details / Map / Assignment */}
          <div className="lg:col-span-2">
            {selectedRoute ? (
              <div className="space-y-4">
                <div className="bg-white rounded-xl border border-[#E2E4DE] overflow-hidden shadow-sm relative" style={{ height: 400 }}>
                  <MapViewPills value={mapView} onChange={setMapView} />
                  <MapContainer center={center} zoom={13} style={{ height: '100%' }}>
                    <TileLayer
                      key={mapView}
                      url={getLayer(mapView).url}
                      attribution={getLayer(mapView).attribution}
                      maxZoom={getLayer(mapView).maxZoom}
                    />
                    {coords.length > 1 && <Polyline positions={coords} color="#1E3F30" weight={4} />}
                    {coords.length > 0 && (
                      <Marker position={coords[0]}>
                        <Popup>Start: {selectedRoute.name}</Popup>
                      </Marker>
                    )}
                  </MapContainer>
                </div>

                <div className="bg-white rounded-xl border border-[#E2E4DE] p-5 shadow-sm">
                  <h3 className="font-bold text-lg text-[#1A1D1A] mb-3 flex items-center gap-2">
                    <Users className="w-5 h-5" /> Assign Employees
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                    {employees.map((emp) => {
                      const checked = assignSelection.includes(emp._id);
                      return (
                        <label
                          key={emp._id}
                          data-testid={`assign-emp-${emp._id}`}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-pointer ${
                            checked ? 'border-[#1E3F30] bg-[#1E3F30]/5' : 'border-[#E2E4DE]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setAssignSelection((prev) =>
                                prev.includes(emp._id)
                                  ? prev.filter((x) => x !== emp._id)
                                  : [...prev, emp._id]
                              )
                            }
                          />
                          <div className="text-sm">
                            <p className="font-medium text-[#1A1D1A]">{emp.name}</p>
                            <p className="text-xs text-[#5C665D]">{emp.employee_id}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  <button
                    data-testid="save-assignment-btn"
                    onClick={handleAssign}
                    className="mt-4 bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-6 py-2.5 font-medium"
                  >
                    Save Assignment
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-[#E2E4DE] p-12 text-center text-[#5C665D]">
                <MapIcon className="w-12 h-12 mx-auto mb-2 opacity-40" />
                <p>Select a route to preview and assign employees.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
