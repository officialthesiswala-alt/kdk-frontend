import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const formatApiErrorDetail = (detail) => {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [mobilePermissions, setMobilePermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_URL = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    checkAuth();
  }, []);

  const fetchPermissions = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/auth/my-permissions`, { withCredentials: true });
      setPermissions(data.web_permissions || data.permissions || []);
      setMobilePermissions(data.mobile_permissions || []);
    } catch {
      setPermissions([]);
      setMobilePermissions([]);
    }
  };

  const checkAuth = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/auth/me`, {
        withCredentials: true
      });
      setUser(data);
      await fetchPermissions();
    } catch (error) {
      setUser(false);
      setPermissions([]);
      setMobilePermissions([]);
    } finally {
      setLoading(false);
    }
  };

  const hasModule = (m) => user && (user.role === 'admin' || permissions.includes(m));
  const hasMobileModule = (m) => user && (user.role === 'admin' || mobilePermissions.includes(m));

  const login = async (email, password) => {
    try {
      const { data } = await axios.post(
        `${API_URL}/api/auth/login`,
        { email, password },
        { withCredentials: true }
      );
      setUser(data);
      await fetchPermissions();
      return { success: true };
    } catch (error) {
      return { success: false, error: formatApiErrorDetail(error.response?.data?.detail) || error.message };
    }
  };

  const register = async (formData) => {
    try {
      const { data } = await axios.post(
        `${API_URL}/api/auth/register`,
        formData,
        { withCredentials: true }
      );
      setUser(data);
      await fetchPermissions();
      return { success: true };
    } catch (error) {
      return { success: false, error: formatApiErrorDetail(error.response?.data?.detail) || error.message };
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API_URL}/api/auth/logout`, {}, { withCredentials: true });
      setUser(false);
      setPermissions([]);
      setMobilePermissions([]);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, permissions, mobilePermissions, hasModule, hasMobileModule, loading, login, register, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};