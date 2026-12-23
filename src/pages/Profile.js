import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, User, Mail, Hash, Briefcase } from 'lucide-react';

export const Profile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#F7F7F4]">
      <header className="glass-morphic bg-[#F7F7F4]/80 sticky top-0 z-50 border-b border-[#E2E4DE]/50 backdrop-blur-xl">
        <div className="px-4 py-4 flex items-center gap-4">
          <button
            data-testid="back-btn"
            onClick={() => navigate('/')}
            className="text-[#1E3F30] hover:text-[#2C5C46] transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-black tracking-tight text-[#1E3F30]">Profile</h1>
        </div>
      </header>

      <main className="px-4 py-8">
        <div className="bg-white rounded-2xl border border-[#E2E4DE] p-6 shadow-sm">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 rounded-full bg-[#1E3F30] flex items-center justify-center">
              <User className="w-12 h-12 text-white" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-[#F7F7F4] rounded-xl">
              <User className="w-5 h-5 text-[#88A08A] mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Name</p>
                <p data-testid="profile-name" className="font-medium text-[#1A1D1A] mt-1">{user?.name}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-[#F7F7F4] rounded-xl">
              <Mail className="w-5 h-5 text-[#88A08A] mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Email</p>
                <p data-testid="profile-email" className="font-medium text-[#1A1D1A] mt-1">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-[#F7F7F4] rounded-xl">
              <Hash className="w-5 h-5 text-[#88A08A] mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Employee ID</p>
                <p data-testid="profile-employee-id" className="font-medium text-[#1A1D1A] mt-1">{user?.employee_id}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-[#F7F7F4] rounded-xl">
              <Briefcase className="w-5 h-5 text-[#88A08A] mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Department</p>
                <p data-testid="profile-department" className="font-medium text-[#1A1D1A] mt-1">{user?.department}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-[#F7F7F4] rounded-xl">
              <Briefcase className="w-5 h-5 text-[#88A08A] mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#88A08A] uppercase tracking-wider">Role</p>
                <p data-testid="profile-role" className="font-medium text-[#1A1D1A] mt-1 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};