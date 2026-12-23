import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Key, Power, Lock, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { AdminSidebar } from '../components/AdminSidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminEmployees = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    employee_id: '',
    department: ''
  });
  const [passwordData, setPasswordData] = useState({
    new_password: '',
    confirm_password: ''
  });
  const [changePasswordData, setChangePasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPermsModal, setShowPermsModal] = useState(false);
  const [permsTab, setPermsTab] = useState('web'); // 'web' | 'mobile'
  const [webPermsSelection, setWebPermsSelection] = useState([]);
  const [mobilePermsSelection, setMobilePermsSelection] = useState([]);
  const [allModules, setAllModules] = useState([]);
  const [allMobileModules, setAllMobileModules] = useState([]);

  useEffect(() => {
    fetchEmployees();
    axios.get(`${API_URL}/api/admin/modules`, { withCredentials: true })
      .then(({ data }) => {
        setAllModules(data.web_modules || data.modules || []);
        setAllMobileModules(data.mobile_modules || []);
      })
      .catch(() => {});
  }, []);

  const savePermissions = async () => {
    try {
      await axios.put(`${API_URL}/api/admin/employees/${selectedEmployee._id}/permissions`, {
        web_permissions: webPermsSelection,
        mobile_permissions: mobilePermsSelection,
      }, { withCredentials: true });
      toast.success('Permissions updated');
      setShowPermsModal(false);
      fetchEmployees();
    } catch (err) {
      toast.error('Failed to update permissions');
    }
  };

  // Presets apply to either web or mobile depending on active tab.
  const WEB_PRESETS = {
    'Driver / Field Staff': [],
    'Supervisor': ['live-tracking', 'ward-monitor', 'complaints', 'collections', 'field-activity'],
    'Survey Team': ['properties', 'wards'],
    'User Charge Collection': ['properties', 'rates', 'bills'],
    'Full Admin': null,
  };
  const MOBILE_PRESETS = {
    'Driver': ['mobile-attendance', 'mobile-my-routes', 'mobile-end-trip', 'mobile-house-collection', 'mobile-missed-house', 'mobile-field-photos', 'mobile-live-location'],
    'Supervisor': ['mobile-attendance', 'mobile-my-routes', 'mobile-field-photos', 'mobile-complaint-register', 'mobile-my-complaints', 'mobile-live-location'],
    'Survey Team': ['mobile-attendance', 'mobile-add-property', 'mobile-field-photos', 'mobile-live-location'],
    'MRF Worker': ['mobile-attendance', 'mobile-mrf-entry', 'mobile-field-photos'],
    'Full Mobile': null,
  };

  const fetchEmployees = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/admin/employees`, {
        withCredentials: true
      });
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await axios.put(`${API_URL}/api/admin/employees/${editingId}`, {
          name: formData.name,
          employee_id: formData.employee_id,
          department: formData.department
        }, { withCredentials: true });
        toast.success('Employee updated successfully');
      } else {
        await axios.post(`${API_URL}/api/admin/employees`, formData, {
          withCredentials: true
        });
        toast.success('Employee created successfully');
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({ name: '', email: '', password: '', employee_id: '', department: '' });
      fetchEmployees();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    }
    setLoading(false);
  };

  const handleEdit = (employee) => {
    setEditingId(employee._id);
    setFormData({
      name: employee.name,
      email: employee.email,
      password: '',
      employee_id: employee.employee_id,
      department: employee.department
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await axios.delete(`${API_URL}/api/admin/employees/${id}`, {
          withCredentials: true
        });
        toast.success('Employee deleted successfully');
        fetchEmployees();
      } catch (error) {
        toast.error(error.response?.data?.detail || 'Failed to delete employee');
      }
    }
  };

  const handleToggleStatus = async (employee) => {
    const action = employee.is_active !== false ? 'deactivate' : 'activate';
    if (window.confirm(`Are you sure you want to ${action} ${employee.name}?`)) {
      try {
        await axios.put(`${API_URL}/api/admin/employees/${employee._id}/toggle-status`, {}, {
          withCredentials: true
        });
        toast.success(`Employee ${action}d successfully`);
        fetchEmployees();
      } catch (error) {
        toast.error(error.response?.data?.detail || `Failed to ${action} employee`);
      }
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (passwordData.new_password !== passwordData.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      await axios.put(`${API_URL}/api/admin/employees/${selectedEmployee._id}/reset-password`, {
        new_password: passwordData.new_password
      }, { withCredentials: true });
      
      toast.success('Password reset successfully');
      setShowPasswordReset(false);
      setPasswordData({ new_password: '', confirm_password: '' });
      setSelectedEmployee(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to reset password');
    }
    setLoading(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (changePasswordData.new_password !== changePasswordData.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      await axios.put(`${API_URL}/api/admin/change-password`, {
        old_password: changePasswordData.old_password,
        new_password: changePasswordData.new_password
      }, { withCredentials: true });
      
      toast.success('Password changed successfully');
      setShowChangePassword(false);
      setChangePasswordData({ old_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to change password');
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F4]">
      <AdminSidebar />

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl font-black tracking-tight text-[#1E3F30]">Employees</h2>
          <div className="flex gap-3">
            <button
              data-testid="change-admin-password-btn"
              onClick={() => setShowChangePassword(true)}
              className="bg-[#D48C70] text-white hover:bg-[#C47A5E] rounded-full px-6 py-3 font-medium transition-all shadow-sm flex items-center gap-2"
            >
              <Lock className="w-5 h-5" />
              Change My Password
            </button>
            <button
              data-testid="add-employee-btn"
              onClick={() => {
                setShowForm(true);
                setEditingId(null);
                setFormData({ name: '', email: '', password: '', employee_id: '', department: '' });
              }}
              className="bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-3 font-medium transition-all shadow-sm flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Employee
            </button>
          </div>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl border border-[#E2E4DE] shadow-sm p-6 mb-6">
            <h3 className="text-xl font-bold text-[#1A1D1A] mb-4">
              {editingId ? 'Edit Employee' : 'Add New Employee'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Name</label>
                  <input
                    data-testid="employee-name-input"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Email</label>
                  <input
                    data-testid="employee-email-input"
                    type="email"
                    required
                    disabled={!!editingId}
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors disabled:opacity-50"
                  />
                </div>
                {!editingId && (
                  <div>
                    <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Password</label>
                    <input
                      data-testid="employee-password-input"
                      type="password"
                      required={!editingId}
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Employee ID</label>
                  <input
                    data-testid="employee-id-input"
                    type="text"
                    required
                    value={formData.employee_id}
                    onChange={(e) => setFormData({...formData, employee_id: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">Department</label>
                  <select
                    data-testid="employee-department-input"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  >
                    <option value="">Select Department</option>
                    <option value="Operations">Operations</option>
                    <option value="HR">HR</option>
                    <option value="Management">Management</option>
                    <option value="Field">Field</option>
                    <option value="MRF">MRF</option>
                    <option value="Sanitation">Sanitation</option>
                    <option value="Accounts">Accounts</option>
                    <option value="IT">IT</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  data-testid="save-employee-btn"
                  type="submit"
                  disabled={loading}
                  className="bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-3 font-medium transition-all shadow-sm disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save'}
                </button>
                <button
                  data-testid="cancel-employee-btn"
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="bg-[#E2E4DE] text-[#1A1D1A] hover:bg-[#D1D4CC] rounded-full px-6 py-3 font-medium transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="w-full overflow-hidden rounded-xl border border-[#E2E4DE] bg-white">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F7F7F4] text-[#5C665D] text-xs uppercase tracking-wider font-bold text-left">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id} data-testid={`employee-row-${emp._id}`} className={`border-t border-[#E2E4DE] hover:bg-[#FDFDFB] transition-colors ${emp.is_active === false ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3 text-sm text-[#1A1D1A]">{emp.name}</td>
                  <td className="px-4 py-3 text-sm text-[#1A1D1A]">{emp.email}</td>
                  <td className="px-4 py-3 text-sm text-[#1A1D1A]">{emp.employee_id}</td>
                  <td className="px-4 py-3 text-sm text-[#1A1D1A]">{emp.department}</td>
                  <td className="px-4 py-3 text-sm text-[#1A1D1A] capitalize">{emp.role}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${
                      emp.is_active !== false 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {emp.is_active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {emp.role !== 'admin' && (
                      <div className="flex gap-2">
                        <button
                          data-testid={`edit-employee-${emp._id}`}
                          onClick={() => handleEdit(emp)}
                          className="text-[#1E3F30] hover:text-[#2C5C46] transition-colors p-1"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          data-testid={`reset-password-${emp._id}`}
                          onClick={() => {
                            setSelectedEmployee(emp);
                            setShowPasswordReset(true);
                          }}
                          className="text-[#D48C70] hover:text-[#C47A5E] transition-colors p-1"
                          title="Reset Password"
                        >
                          <Key className="w-4 h-4" />
                        </button>
                        <button
                          data-testid={`permissions-${emp._id}`}
                          onClick={() => {
                            setSelectedEmployee(emp);
                            setWebPermsSelection(emp.web_permissions || emp.permissions || []);
                            setMobilePermsSelection(emp.mobile_permissions || []);
                            setPermsTab('web');
                            setShowPermsModal(true);
                          }}
                          className="text-[#1E3F30] hover:text-[#2C5C46] transition-colors p-1"
                          title="Module Access"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        <button
                          data-testid={`toggle-status-${emp._id}`}
                          onClick={() => handleToggleStatus(emp)}
                          className={`transition-colors p-1 ${
                            emp.is_active !== false 
                              ? 'text-orange-600 hover:text-orange-700' 
                              : 'text-green-600 hover:text-green-700'
                          }`}
                          title={emp.is_active !== false ? 'Deactivate' : 'Activate'}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          data-testid={`delete-employee-${emp._id}`}
                          onClick={() => handleDelete(emp._id)}
                          className="text-[#B84A4A] hover:text-[#A03A3A] transition-colors p-1"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Password Reset Modal */}
        {showPasswordReset && selectedEmployee && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-[#1A1D1A] mb-4">
                Reset Password - {selectedEmployee.name}
              </h3>
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    New Password
                  </label>
                  <input
                    data-testid="reset-password-input"
                    type="password"
                    required
                    minLength={6}
                    value={passwordData.new_password}
                    onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    Confirm Password
                  </label>
                  <input
                    data-testid="reset-password-confirm-input"
                    type="password"
                    required
                    minLength={6}
                    value={passwordData.confirm_password}
                    onChange={(e) => setPasswordData({...passwordData, confirm_password: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    data-testid="submit-password-reset-btn"
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#D48C70] text-white hover:bg-[#C47A5E] rounded-full px-6 py-3 font-medium transition-all disabled:opacity-50"
                  >
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordReset(false);
                      setPasswordData({ new_password: '', confirm_password: '' });
                      setSelectedEmployee(null);
                    }}
                    className="bg-[#E2E4DE] text-[#1A1D1A] hover:bg-[#D1D4CC] rounded-full px-6 py-3 font-medium transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Change Admin Password Modal */}
        {showChangePassword && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-[#1A1D1A] mb-4">
                Change My Password
              </h3>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    Current Password
                  </label>
                  <input
                    data-testid="old-password-input"
                    type="password"
                    required
                    value={changePasswordData.old_password}
                    onChange={(e) => setChangePasswordData({...changePasswordData, old_password: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    New Password
                  </label>
                  <input
                    data-testid="new-password-input"
                    type="password"
                    required
                    minLength={6}
                    value={changePasswordData.new_password}
                    onChange={(e) => setChangePasswordData({...changePasswordData, new_password: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#88A08A] uppercase tracking-wider mb-1 block">
                    Confirm New Password
                  </label>
                  <input
                    data-testid="confirm-new-password-input"
                    type="password"
                    required
                    minLength={6}
                    value={changePasswordData.confirm_password}
                    onChange={(e) => setChangePasswordData({...changePasswordData, confirm_password: e.target.value})}
                    className="bg-transparent border-b-2 border-[#E2E4DE] focus:border-[#1E3F30] outline-none py-2 w-full text-[#1A1D1A] transition-colors"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    data-testid="submit-change-password-btn"
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#1E3F30] text-white hover:bg-[#2C5C46] rounded-full px-6 py-3 font-medium transition-all disabled:opacity-50"
                  >
                    {loading ? 'Changing...' : 'Change Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword(false);
                      setChangePasswordData({ old_password: '', new_password: '', confirm_password: '' });
                    }}
                    className="bg-[#E2E4DE] text-[#1A1D1A] hover:bg-[#D1D4CC] rounded-full px-6 py-3 font-medium transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Permissions / Module Access Modal */}
        {showPermsModal && selectedEmployee && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowPermsModal(false)}>
            <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(ev) => ev.stopPropagation()} data-testid="perms-modal">
              <h3 className="text-2xl font-black text-[#1E3F30] mb-1">Module Access</h3>
              <p className="text-sm text-[#5C665D] mb-4">{selectedEmployee.name} · {selectedEmployee.employee_id}</p>

              {/* Tabs: Web vs Mobile */}
              <div className="flex gap-2 mb-4 border-b border-[#E2E4DE]">
                <button
                  data-testid="perms-tab-web"
                  onClick={() => setPermsTab('web')}
                  className={`px-4 py-2 text-sm font-bold border-b-2 -mb-px transition ${
                    permsTab === 'web' ? 'border-[#1E3F30] text-[#1E3F30]' : 'border-transparent text-[#5C665D]'
                  }`}
                >Web Panel Modules ({webPermsSelection.length})</button>
                <button
                  data-testid="perms-tab-mobile"
                  onClick={() => setPermsTab('mobile')}
                  className={`px-4 py-2 text-sm font-bold border-b-2 -mb-px transition ${
                    permsTab === 'mobile' ? 'border-[#1E3F30] text-[#1E3F30]' : 'border-transparent text-[#5C665D]'
                  }`}
                >Mobile App Modules ({mobilePermsSelection.length})</button>
              </div>

              {permsTab === 'web' && (
                <>
                  <div className="mb-4">
                    <p className="text-xs font-medium text-[#5C665D] mb-2">Quick Presets (Web)</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(WEB_PRESETS).map(([label, mods]) => (
                        <button
                          key={label}
                          data-testid={`web-preset-${label.replace(/\s+/g, '-').toLowerCase()}`}
                          onClick={() => setWebPermsSelection(mods === null ? [...allModules] : mods)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#F7F7F4] hover:bg-[#E2E4DE] text-[#1E3F30]"
                        >{label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
                    {allModules.map((m) => {
                      const checked = webPermsSelection.includes(m);
                      return (
                        <label
                          key={m}
                          data-testid={`web-perm-${m}`}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-pointer ${
                            checked ? 'border-[#1E3F30] bg-[#1E3F30]/5' : 'border-[#E2E4DE]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setWebPermsSelection((prev) =>
                              prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
                            )}
                          />
                          <span className="text-sm capitalize">{m.replace(/-/g, ' ')}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#5C665D] mt-3">
                    Controls the admin web panel sidebar. Reports stays admin-only.
                  </p>
                </>
              )}

              {permsTab === 'mobile' && (
                <>
                  <div className="mb-4">
                    <p className="text-xs font-medium text-[#5C665D] mb-2">Quick Presets (Mobile)</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(MOBILE_PRESETS).map(([label, mods]) => (
                        <button
                          key={label}
                          data-testid={`mobile-preset-${label.replace(/\s+/g, '-').toLowerCase()}`}
                          onClick={() => setMobilePermsSelection(mods === null ? [...allMobileModules] : mods)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#F7F7F4] hover:bg-[#E2E4DE] text-[#1E3F30]"
                        >{label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
                    {allMobileModules.map((m) => {
                      const checked = mobilePermsSelection.includes(m);
                      return (
                        <label
                          key={m}
                          data-testid={`mobile-perm-${m}`}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-pointer ${
                            checked ? 'border-[#2C5C46] bg-[#2C5C46]/5' : 'border-[#E2E4DE]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setMobilePermsSelection((prev) =>
                              prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
                            )}
                          />
                          <span className="text-sm capitalize">{m.replace(/^mobile-/, '').replace(/-/g, ' ')}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#5C665D] mt-3">
                    Controls the mobile app quick-actions for field staff (drivers, surveyors, MRF workers).
                  </p>
                </>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  data-testid="save-perms-btn"
                  onClick={savePermissions}
                  className="flex-1 bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full py-3 font-medium"
                >Save Access</button>
                <button
                  onClick={() => setShowPermsModal(false)}
                  className="bg-[#E2E4DE] hover:bg-[#D1D4CC] rounded-full px-6 py-3 font-medium"
                >Cancel</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};