import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { setAppLanguage, getAppLanguage, translateText } from '../services/translator';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('krushilink_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [language, setLanguageState] = useState(() => getAppLanguage());
  const [selectedDistrict, setSelectedDistrict] = useState(() => {
    return localStorage.getItem('krushilink_district') || 'Nashik';
  });
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [savedLocations, setSavedLocations] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    setAppLanguage(language);
  }, [language]);

  const changeLanguage = (lang) => {
    setLanguageState(lang);
    setAppLanguage(lang);
    if (user?.id) {
      apiService.updateProfile(user.id, { language: lang }).catch(() => {});
    }
  };

  const changeDistrict = (dist) => {
    setSelectedDistrict(dist);
    localStorage.setItem('krushilink_district', dist);
  };

  const syncUserData = async (userData) => {
    setUser(userData);
    localStorage.setItem('krushilink_user', JSON.stringify(userData));
    if (userData.district) {
      setSelectedDistrict(userData.district);
      localStorage.setItem('krushilink_district', userData.district);
    }
    if (userData.language) {
      changeLanguage(userData.language);
    }
    try {
      const [userOrders, userLocs, userNotifs] = await Promise.all([
        apiService.getUserOrders(userData.id),
        apiService.getSavedLocations(userData.id),
        apiService.getNotifications(userData.id),
      ]);
      setOrders(userOrders);
      setSavedLocations(userLocs);
      setNotifications(userNotifs);
    } catch (e) {
      console.warn('Sync user data error:', e);
    }
  };

  useEffect(() => {
    apiService.autoDiscoverWorkingHost().catch(() => {});
    if (user?.id) {
      syncUserData(user);
    }
  }, []);

  const loginPassword = async (identifier, password, name = '') => {
    setIsLoading(true);
    try {
      const res = await apiService.loginPassword(identifier, password, name);
      if (res.user) {
        await syncUserData(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (formData) => {
    setIsLoading(true);
    try {
      const res = await apiService.register(formData);
      if (res.user) {
        await syncUserData(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('krushilink_user');
    setOrders([]);
    setSavedLocations([]);
    setNotifications([]);
  };

  const refreshOrders = async () => {
    if (user?.id) {
      const ords = await apiService.getUserOrders(user.id);
      setOrders(ords);
    }
  };

  const refreshLocations = async () => {
    if (user?.id) {
      const locs = await apiService.getSavedLocations(user.id);
      setSavedLocations(locs);
    }
  };

  const refreshNotifications = async () => {
    if (user?.id) {
      const notifs = await apiService.getNotifications(user.id);
      setNotifications(notifs);
    }
  };

  const googleLogin = async (email, name = '', avatar = '') => {
    setIsLoading(true);
    try {
      const res = await apiService.googleLogin({ email, name, avatar });
      if (res.user) {
        await syncUserData(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const sendOtp = async (identifier, type = 'email') => {
    return await apiService.sendOtp(identifier, type);
  };

  const verifyOtp = async (identifier, otp, name = '', lang = language) => {
    setIsLoading(true);
    try {
      const res = await apiService.verifyOtp(identifier, otp, name, lang);
      if (res.user) {
        await syncUserData(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email) => {
    return await apiService.forgotPassword(email);
  };

  const verifyResetOtp = async (email, otp) => {
    return await apiService.verifyResetOtp(email, otp);
  };

  const resetPassword = async (email, otp, newPassword) => {
    return await apiService.resetPassword(email, otp, newPassword);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        language,
        setLanguage: changeLanguage,
        selectedDistrict,
        setSelectedDistrict: changeDistrict,
        isLoading,
        orders,
        savedLocations,
        notifications,
        loginPassword,
        googleLogin,
        sendOtp,
        verifyOtp,
        forgotPassword,
        verifyResetOtp,
        resetPassword,
        register,
        logout,
        syncUserData,
        refreshOrders,
        refreshLocations,
        refreshNotifications,
        t: (k) => translateText(k, language),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
