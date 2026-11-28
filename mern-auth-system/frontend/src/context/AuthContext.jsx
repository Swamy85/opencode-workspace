import { createContext, useContext, useState, useEffect } from 'react';
import api, { setMemoryToken } from '../api/axiosInstance';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Perform silent refresh on app startup
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const res = await api.post('/auth/refresh');
        setMemoryToken(res.data.accessToken);
        setUser(res.data.user);
      } catch (err) {
        setUser(null);
        setMemoryToken('');
      } finally {
        setLoading(false);
      }
    };
    checkAuthStatus();
  }, []);

  // Update authentication state on login
  const loginState = (data) => {
    setMemoryToken(data.accessToken);
    setUser(data.user);
  };

  // Perform logout by clearing client state and invoking backend cookie wipe
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      setMemoryToken('');
      setUser(null);
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginState, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);