import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiService, getStoredAccessToken } from '../services/apiService';
import {
  setAppLanguage,
  getAppLanguage,
  translateText,
  translateStatus,
  translateRole,
  translateCategory,
  translateLocation,
  translateError,
  formatLocalizedDate,
  formatLocalizedNumber,
  LANGUAGE_STORAGE_KEY,
} from '../services/translator';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('krushilink_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [language, setLanguageState] = useState(() => getAppLanguage());
  const [selectedDistrict, setSelectedDistrict] = useState(() => {
    try {
      return localStorage.getItem('krushilink_district') || 'Nashik';
    } catch {
      return 'Nashik';
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [savedLocations, setSavedLocations] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    setAppLanguage(language);
  }, [language]);

  const changeLanguage = useCallback((lang) => {
    if (lang !== 'en' && lang !== 'mr' && lang !== 'hi') return;
    setLanguageState(lang);
    setAppLanguage(lang);
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, language: lang };
      try {
        localStorage.setItem('krushilink_user', JSON.stringify(updated));
      } catch {
        // ignore
      }
      if (prev.id) {
        apiService.updateProfile(prev.id, { language: lang }).catch(() => {});
      }
      return updated;
    });
  }, []);

  const changeDistrict = (dist) => {
    setSelectedDistrict(dist);
    try {
      localStorage.setItem('krushilink_district', dist);
    } catch {
      // ignore
    }
  };

  const syncUserData = async (userData, token = null) => {
    let activeToken = token || userData?.token || localStorage.getItem('krushilink_token') || getStoredAccessToken();
    if (!activeToken && (userData?.id || userData?.email || userData?.phone)) {
      try {
        activeToken = await apiService.ensureValidToken();
      } catch { }
    }
    const localSavedLang = (() => {
      try {
        return localStorage.getItem(LANGUAGE_STORAGE_KEY);
      } catch {
        return null;
      }
    })();
    const effectiveLang =
      localSavedLang === 'en' || localSavedLang === 'mr' || localSavedLang === 'hi'
        ? localSavedLang
        : (userData?.language === 'en' || userData?.language === 'mr' || userData?.language === 'hi'
            ? userData.language
            : 'en');

    const updatedUser = {
      ...userData,
      language: effectiveLang,
      ...(activeToken ? { token: activeToken } : {}),
    };
    setUser(updatedUser);
    try {
      localStorage.setItem('krushilink_user', JSON.stringify(updatedUser));
    } catch {
      // ignore
    }
    if (activeToken) {
      try {
        localStorage.setItem('krushilink_token', activeToken);
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined') {
        window.__KRUSHILINK_TOKEN__ = activeToken;
      }
    }
    if (userData?.district) {
      setSelectedDistrict(userData.district);
      try {
        localStorage.setItem('krushilink_district', userData.district);
      } catch {
        // ignore
      }
    }
    // Only adopt userData.language if no explicit local preference exists yet
    if (!localSavedLang && (userData?.language === 'en' || userData?.language === 'mr' || userData?.language === 'hi')) {
      setLanguageState(userData.language);
      setAppLanguage(userData.language);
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
    if (user?.id) {
      const currentToken = getStoredAccessToken();
      if (!currentToken) {
        apiService.ensureValidToken().then((tok) => {
          syncUserData(user, tok || null);
        }).catch(() => {
          syncUserData(user);
        });
      } else {
        syncUserData(user, currentToken);
      }
    }
  }, []);

  const loginPassword = async (identifier, password, name = '', role = '') => {
    setIsLoading(true);
    try {
      const res = await apiService.loginPassword(identifier, password, name, role);
      if (res.user) {
        await syncUserData(res.user, res.token);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (formData) => {
    setIsLoading(true);
    try {
      const res = await apiService.register({ ...formData, language: formData.language || language });
      if (res.user) {
        await syncUserData(res.user, res.token);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      window.__KRUSHILINK_TOKEN__ = null;
    }
    try {
      localStorage.removeItem('krushilink_user');
      localStorage.removeItem('krushilink_token');
      sessionStorage.removeItem('krushilink_user');
      sessionStorage.removeItem('krushilink_token');
    } catch { }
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
        await syncUserData(res.user, res.token);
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
        await syncUserData(res.user, res.token);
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

  const switchRole = async (targetRole) => {
    setIsLoading(true);
    try {
      const res = await apiService.switchRole(targetRole);
      if (res.user) {
        await syncUserData(res.user, res.token);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const addRole = async (data) => {
    setIsLoading(true);
    try {
      const res = await apiService.addRole(data);
      if (res.user) {
        await syncUserData(res.user, res.token);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    setIsLoading(true);
    try {
      const res = await apiService.changePassword(currentPassword, newPassword);
      if (res.user) {
        await syncUserData(res.user, res.token);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const t = useCallback((key, vars = null, fallback = null) => {
    return translateText(key, language, vars, fallback);
  }, [language]);

  const tStatus = useCallback((status) => translateStatus(status, language), [language]);
  const tRole = useCallback((role) => translateRole(role, language), [language]);
  const tCategory = useCallback((cat) => translateCategory(cat, language), [language]);
  const tLocation = useCallback((loc) => translateLocation(loc, language), [language]);
  const tError = useCallback((err) => translateError(err, language), [language]);
  const formatDate = useCallback((val, opts) => formatLocalizedDate(val, language, opts), [language]);
  const formatNumber = useCallback((val) => formatLocalizedNumber(val, language), [language]);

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
        switchRole,
        addRole,
        changePassword,
        register,
        logout,
        syncUserData,
        refreshOrders,
        refreshLocations,
        refreshNotifications,
        t,
        tStatus,
        tRole,
        tCategory,
        tLocation,
        tError,
        formatDate,
        formatNumber,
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
