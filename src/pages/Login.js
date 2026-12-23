import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, UserPlus, Smartphone, X } from 'lucide-react';

export const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    employee_id: '',
    department: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = isRegister 
      ? await register(formData)
      : await login(formData.email, formData.password);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] flex items-center justify-center px-4 py-8">
      <div className="absolute inset-0 z-0">
        <div 
          className="w-full h-full bg-cover bg-center opacity-10"
          style={{backgroundImage: 'url(https://images.unsplash.com/photo-1762890515866-3b1b34e13133?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODF8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBvZmZpY2UlMjBidWlsZGluZyUyMG5hdHVyZXxlbnwwfHx8fDE3NzU2NzQ4Mzl8MA&ixlib=rb-4.1.0&q=85)'}}
        />
      </div>

      {/* Install Guide Banner */}
      {!showInstallGuide && (
        <button
          onClick={() => setShowInstallGuide(true)}
          className="fixed top-4 right-4 z-50 bg-[#1E3F30] text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 hover:bg-[#2C5C46] transition-all"
        >
          <Smartphone className="w-4 h-4" />
          <span className="text-sm font-medium">Mobile App Install करें</span>
        </button>
      )}

      {/* Installation Guide Modal */}
      {showInstallGuide && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setShowInstallGuide(false)}
              className="absolute top-4 right-4 text-[#5C665D] hover:text-[#1A1D1A]"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h2 className="text-2xl font-black text-[#1E3F30] mb-4">
              📱 Mobile App Install करें
            </h2>
            
            <div className="space-y-4 text-[#1A1D1A]">
              <div className="bg-[#F7F7F4] p-4 rounded-xl">
                <h3 className="font-bold mb-2">Chrome Browser में:</h3>
                <ol className="text-sm space-y-2 list-decimal list-inside">
                  <li>Browser menu <strong>(⋮)</strong> tap करें</li>
                  <li><strong>"Add to Home screen"</strong> select करें</li>
                  <li><strong>"Add"</strong> या <strong>"Install"</strong> tap करें</li>
                  <li>Home screen पर icon दिखेगा!</li>
                </ol>
              </div>

              <div className="bg-[#F7F7F4] p-4 rounded-xl">
                <h3 className="font-bold mb-2">Samsung Internet में:</h3>
                <ol className="text-sm space-y-2 list-decimal list-inside">
                  <li>Menu <strong>(≡)</strong> tap करें</li>
                  <li><strong>"Add page to"</strong> select करें</li>
                  <li><strong>"Home screen"</strong> choose करें</li>
                  <li>Done!</li>
                </ol>
              </div>

              <div className="bg-[#4A7856]/10 border border-[#4A7856] p-3 rounded-lg">
                <p className="text-sm text-[#4A7856]">
                  <strong>✓</strong> Native app जैसा experience
                  <br />
                  <strong>✓</strong> Offline support
                  <br />
                  <strong>✓</strong> Fast loading
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowInstallGuide(false)}
              className="w-full mt-6 bg-[#1E3F30] text-white rounded-full px-6 py-3 font-medium hover:bg-[#2C5C46] transition-all"
            >
              समझ गया, बंद करें
            </button>
          </div>
        </div>
      )}

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white rounded-2xl border border-[#E2E4DE] shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black tracking-tight text-[#1E3F30] mb-2">
              kdkenviro
            </h1>
            <p className="text-[#5C665D] text-sm">
              Attendance & HRMS Portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isRegister && (
              <>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    Full Name
                  </label>
                  <input
                    data-testid="register-name-input"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    Employee ID
                  </label>
                  <input
                    data-testid="register-employee-id-input"
                    type="text"
                    required
                    value={formData.employee_id}
                    onChange={(e) => setFormData({...formData, employee_id: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    Department
                  </label>
                  <input
                    data-testid="register-department-input"
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                Email
              </label>
              <input
                data-testid="login-email-input"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                Password
              </label>
              <input
                data-testid="login-password-input"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
              />
            </div>

            {error && (
              <div data-testid="auth-error" className="bg-[#B84A4A]/10 border border-[#B84A4A] text-[#B84A4A] px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              data-testid={isRegister ? "register-submit-btn" : "login-submit-btn"}
              type="submit"
              disabled={loading}
              className="w-full bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-3 font-medium transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  {isRegister ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                  {isRegister ? 'Register' : 'Login'}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              data-testid="toggle-auth-mode-btn"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="text-[#1E3F30] hover:text-[#2C5C46] text-sm font-medium underline"
            >
              {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};