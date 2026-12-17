import { createContext, useState, useContext, useEffect } from 'react';
import { CAMPUS, CAMPUS_LOCATION_OPTIONS } from '../data/campusLocations';
import api from '../services/api';

const AuthContext = createContext(null);

const getApiErrorMessage = (error, fallback) => {
  const response = error.response?.data;
  const missing = response?.missing?.length ? ` Missing configuration: ${response.missing.join(', ')}.` : '';
  return `${response?.message || fallback}${missing}`;
};

const readStoredUser = () => {
  try {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!storedUser || !token || token === 'frontend-demo-session') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
    return {
      campus: CAMPUS.name,
      location: CAMPUS_LOCATION_OPTIONS[0],
      ...JSON.parse(storedUser),
    };
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [loading] = useState(false);

  useEffect(() => {
    const clearExpiredSession = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    };
    window.addEventListener('ecoshare:auth-expired', clearExpiredSession);
    return () => window.removeEventListener('ecoshare:auth-expired', clearExpiredSession);
  }, []);

  const login = async (email, password) => {
    if (!email?.trim() || !password) {
      return { success: false, message: 'Enter your email and password.' };
    }
    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), password });
      const userData = data.user;
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return { success: true, user: userData };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error, 'Could not sign in. Check that the backend is running.') };
    }
  };

  const register = async (name, email, password, location = CAMPUS_LOCATION_OPTIONS[0]) => {
    if (!name?.trim() || !email?.trim() || !password) {
      return { success: false, message: 'Complete all fields to continue.' };
    }
    try {
      const { data } = await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        location,
      });
      return { success: true, message: data.message };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error, 'Could not create account. Check that the backend is running.') };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateUser = async (updates) => {
    try {
      const { data } = await api.patch('/auth/profile', updates);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      return { success: true };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error, 'Could not update your profile.') };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
