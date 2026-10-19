import { Platform } from 'react-native';
import Constants from 'expo-constants';

export const getApiBaseUrl = (): string => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location && window.location.hostname) {
      const hostname = window.location.hostname;
      // If accessed via localhost, 127.0.0.1 or LAN IP, use that exact hostname with port 8000
      if (hostname) {
        return `http://${hostname}:8000`;
      }
    }
    return 'http://127.0.0.1:8000';
  }

  // Automatically extract the host IP where Metro is running on the local network
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoClient?.hostUri;

  if (hostUri) {
    const metroIp = hostUri.split(':')[0];
    if (metroIp && metroIp !== 'localhost' && metroIp !== '127.0.0.1') {
      return `http://${metroIp}:8000`;
    }
  }

  // Check env variable
  if (process.env.EXPO_PUBLIC_API_URL) {
    const envUrl = process.env.EXPO_PUBLIC_API_URL;
    if (
      !envUrl.includes('127.0.0.1') &&
      !envUrl.includes('localhost') &&
      !envUrl.includes('192.168.1.8')
    ) {
      return envUrl;
    }
  }

  // Fallback to active LAN IP for physical device / emulator
  return 'http://192.168.1.6:8000';
};

export const API_BASE_URL = getApiBaseUrl();

