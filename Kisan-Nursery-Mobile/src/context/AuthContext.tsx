import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  apiService,
  UserProfile,
  AuthResponse,
  OrderItem,
  SavedLocationItem,
  NotificationItem
} from '@/services/apiService';
import { TRANSLATIONS, LanguageKey, Translations } from '@/constants/translations';
import { setAppLanguage, getAppLanguage, translateText } from '@/services/translator';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  language: LanguageKey;
  setLanguage: (lang: LanguageKey) => void;
  translate: (text: string) => string;
  t: Translations;
  isLoading: boolean;
  register: (data: {
    name: string;
    phone?: string;
    email?: string;
    password: string;
    role?: string;
    state?: string;
    district?: string;
    village_taluka?: string;
    pincode?: string;
    farm_size_acres?: number;
    primary_crops?: string;
    business_name?: string;
    license_no?: string;
    address?: string;
    product_categories?: string;
    language?: string;
    banner_url?: string;
    document_url?: string;
  }) => Promise<AuthResponse>;
  loginPassword: (identifier: string, password: string, name?: string) => Promise<AuthResponse>;
  googleLogin: (email: string, name?: string, avatar_url?: string) => Promise<AuthResponse>;
  sendOtp: (identifier: string, type: 'phone' | 'email') => Promise<any>;
  verifyOtp: (identifier: string, otp: string, name?: string) => Promise<AuthResponse>;
  updateProfile: (profileData: Partial<UserProfile>) => Promise<any>;
  uploadAvatar: (fileUri: string, base64Data?: string, mimeType?: string) => Promise<any>;
  forgotPassword: (email: string) => Promise<any>;
  verifyResetOtp: (email: string, otp: string) => Promise<any>;
  resetPassword: (data: { email: string; otp: string; new_password: string }) => Promise<any>;
  logout: () => void;
  orders: OrderItem[];
  refreshOrders: () => Promise<void>;
  savedLocations: SavedLocationItem[];
  refreshLocations: () => Promise<void>;
  notifications: NotificationItem[];
  refreshNotifications: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [language, setLanguageState] = useState<LanguageKey>(() => (getAppLanguage() as LanguageKey) || 'mr');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [savedLocations, setSavedLocations] = useState<SavedLocationItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // 1. Restore stored user session and token on app launch
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [savedUserStr, savedToken] = await Promise.all([
          AsyncStorage.getItem('@krushilink_user'),
          AsyncStorage.getItem('@krushilink_token'),
        ]);
        if (savedUserStr) {
          const parsedUser: UserProfile = JSON.parse(savedUserStr);
          // Strictly prevent login without OTP verification
          if (parsedUser.is_otp_verified) {
            setUser(parsedUser);
            if (savedToken) {
              setToken(savedToken);
              apiService.setAuthToken(savedToken);
            }
            syncUserData(parsedUser, false);
          } else {
            AsyncStorage.removeItem('@krushilink_user').catch(() => {});
            AsyncStorage.removeItem('@krushilink_token').catch(() => {});
            setUser(null);
          }
        }
      } catch (err) {
        console.warn('Failed restoring stored session', err);
      }
    };
    restoreSession();
  }, []);

  useEffect(() => {
    setAppLanguage(language);
  }, [language]);

  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;
  const translate = (text: string) => translateText(text, language);

  const setLanguage = (lang: LanguageKey) => {
    setLanguageState(lang);
    setAppLanguage(lang);
    if (user) {
      apiService.updateProfile(user.id, { language: lang }).catch(() => {});
    }
  };

  const syncUserData = async (u: UserProfile, saveToStorage: boolean = true) => {
    setUser(u);
    if (saveToStorage) {
      AsyncStorage.setItem('@krushilink_user', JSON.stringify(u)).catch(() => {});
    }
    // Determine language: prioritize current session selection if user changed it, otherwise user account language
    const currentLang = language || (u.language as LanguageKey) || 'mr';
    const targetLang: LanguageKey = (['mr', 'hi', 'en'].includes(currentLang) ? currentLang : 'mr') as LanguageKey;
    setLanguageState(targetLang);
    setAppLanguage(targetLang);
    if (u.id && u.language !== targetLang) {
      apiService.updateProfile(u.id, { language: targetLang }).catch(() => {});
    }
    // Fetch user's orders, locations and notifications in real time
    try {
      const [ordList, locList, notifList] = await Promise.all([
        apiService.getUserOrders(u.id),
        apiService.getSavedLocations(u.id),
        apiService.getNotifications(u.id)
      ]);
      setOrders(ordList);
      setSavedLocations(locList);
      setNotifications(notifList);
    } catch (e) {
      console.log('Sync user data error', e);
    }
  };

  const register = async (data: {
    name: string;
    phone?: string;
    email?: string;
    password: string;
    role?: string;
    state?: string;
    district?: string;
    village_taluka?: string;
    pincode?: string;
    farm_size_acres?: number;
    primary_crops?: string;
    business_name?: string;
    license_no?: string;
    address?: string;
    product_categories?: string;
    language?: string;
    banner_url?: string;
    document_url?: string;
  }): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const res = await apiService.register(data);
      if (res.user && res.user.is_otp_verified) {
        setUser(res.user as UserProfile);
        AsyncStorage.setItem('@krushilink_user', JSON.stringify(res.user)).catch(() => {});
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const loginPassword = async (identifier: string, password: string, name?: string): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const res = await apiService.loginPassword(identifier, password, name);
      // Strictly prevent login without OTP verification
      if (res.success && res.user && res.token && !res.requires_otp) {
        setToken(res.token || null);
        apiService.setAuthToken(res.token || null);
        AsyncStorage.setItem('@krushilink_token', res.token).catch(() => {});
        await syncUserData(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const googleLogin = async (email: string, name: string = '', avatar_url: string = ''): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const res = await apiService.googleLogin({ email, name, avatar_url });
      // Strictly prevent login without OTP verification
      if (res.success && res.user && res.token && !res.requires_otp) {
        setToken(res.token || null);
        apiService.setAuthToken(res.token || null);
        AsyncStorage.setItem('@krushilink_token', res.token).catch(() => {});
        await syncUserData(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const sendOtp = async (identifier: string, type: 'phone' | 'email'): Promise<any> => {
    setIsLoading(true);
    try {
      return await apiService.sendOtp(identifier, type);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (identifier: string, otp: string, name: string = ''): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const res = await apiService.verifyOtp(identifier, otp, name, language);
      if (res.success && res.user) {
        setToken(res.token || null);
        apiService.setAuthToken(res.token || null);
        if (res.token) {
          AsyncStorage.setItem('@krushilink_token', res.token).catch(() => {});
        }
        await syncUserData(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData: Partial<UserProfile>): Promise<any> => {
    if (!user) throw new Error('Not logged in');
    setIsLoading(true);
    try {
      const res = await apiService.updateProfile(user.id, profileData);
      if (res.user) {
        setUser(res.user);
        AsyncStorage.setItem('@krushilink_user', JSON.stringify(res.user)).catch(() => {});
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const uploadAvatar = async (fileUri: string, base64Data?: string, mimeType?: string): Promise<any> => {
    if (!user) throw new Error('Not logged in');
    setIsLoading(true);
    try {
      const res = await apiService.uploadAvatar(user.id, fileUri, base64Data, mimeType);
      if (res.user) {
        setUser(res.user);
        AsyncStorage.setItem('@krushilink_user', JSON.stringify(res.user)).catch(() => {});
      } else if (res.avatar_url) {
        setUser(prev => {
          const updated = prev ? { ...prev, avatar_url: res.avatar_url } : null;
          if (updated) {
            AsyncStorage.setItem('@krushilink_user', JSON.stringify(updated)).catch(() => {});
          }
          return updated;
        });
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string): Promise<any> => {
    setIsLoading(true);
    try {
      return await apiService.forgotPassword(email);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyResetOtp = async (email: string, otp: string): Promise<any> => {
    setIsLoading(true);
    try {
      return await apiService.verifyResetOtp(email, otp);
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (data: { email: string; otp: string; new_password: string }): Promise<any> => {
    setIsLoading(true);
    try {
      return await apiService.resetPassword(data);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    apiService.setAuthToken(null);
    AsyncStorage.multiRemove(['@krushilink_user', '@krushilink_token']).catch(() => {});
    setOrders([]);
    setSavedLocations([]);
    setNotifications([]);
  };

  const refreshOrders = async () => {
    if (user?.id) {
      const list = await apiService.getUserOrders(user.id);
      setOrders(list);
    }
  };

  const refreshLocations = async () => {
    if (user?.id) {
      const list = await apiService.getSavedLocations(user.id);
      setSavedLocations(list);
    }
  };

  const refreshNotifications = async () => {
    if (user?.id) {
      const list = await apiService.getNotifications(user.id);
      setNotifications(list);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        language,
        setLanguage,
        translate,
        t,
        isLoading,
        register,
        loginPassword,
        googleLogin,
        sendOtp,
        verifyOtp,
        updateProfile,
        uploadAvatar,
        forgotPassword,
        verifyResetOtp,
        resetPassword,
        logout,
        orders,
        refreshOrders,
        savedLocations,
        refreshLocations,
        notifications,
        refreshNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
