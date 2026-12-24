import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Phone, Building, Shield, Camera, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL || '';

export function Profile() {
  const { user, checkAuth } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    profile_photo: user?.profile_photo || '',
  });

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, profile_photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`${API_URL}/api/auth/profile`, form, { withCredentials: true });
      if (checkAuth) await checkAuth();
      toast.success('Profile updated successfully');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          {!editing && (
            <button
              onClick={() => {
                setForm({
                  name: user?.name || '',
                  phone: user?.phone || '',
                  profile_photo: user?.profile_photo || '',
                });
                setEditing(true);
              }}
              className="px-4 py-2 rounded-full bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D]"
            >
              Edit Profile
            </button>
          )}
        </div>

        <div className="flex items-center gap-5 mb-8">
          <div className="relative">
            {(editing ? form.profile_photo : user?.profile_photo) ? (
              <img
                src={editing ? form.profile_photo : user?.profile_photo}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover border-2 border-[#166534]"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#DCFCE7] flex items-center justify-center text-[#166534] font-bold text-2xl">
                {(user?.name || 'A')[0].toUpperCase()}
              </div>
            )}
            {editing && (
              <label className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#166534] text-white flex items-center justify-center cursor-pointer shadow">
                <Camera className="w-3.5 h-3.5" />
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">{user?.name || 'User'}</h1>
            <p className="text-sm text-[#6B7280] capitalize">{user?.role} {user?.department ? `• ${user.department}` : ''}</p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#6B7280] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#6B7280] mb-1">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-5 py-2.5 rounded-full border border-[#D1D5DB] text-sm font-semibold text-[#374151]"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F9FAFB]">
              <User className="w-4 h-4 text-[#166534]" />
              <span className="text-[#6B7280] w-28">Name:</span>
              <span className="font-semibold text-[#111827]">{user?.name || '-'}</span>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F9FAFB]">
              <Mail className="w-4 h-4 text-[#166534]" />
              <span className="text-[#6B7280] w-28">Email:</span>
              <span className="font-semibold text-[#111827]">{user?.email || '-'}</span>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F9FAFB]">
              <Phone className="w-4 h-4 text-[#166534]" />
              <span className="text-[#6B7280] w-28">Phone:</span>
              <span className="font-semibold text-[#111827]">{user?.phone || 'Not set'}</span>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F9FAFB]">
              <Building className="w-4 h-4 text-[#166534]" />
              <span className="text-[#6B7280] w-28">Department:</span>
              <span className="font-semibold text-[#111827]">{user?.department || '-'}</span>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F9FAFB]">
              <Shield className="w-4 h-4 text-[#166534]" />
              <span className="text-[#6B7280] w-28">Role:</span>
              <span className="font-semibold text-[#111827] capitalize">{user?.role || '-'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
