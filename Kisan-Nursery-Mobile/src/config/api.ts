import { Platform, NativeModules } from 'react-native';
import Constants from 'expo-constants';

/**
 * The current active computer LAN IP discovered on the network.
 * Primary: Windows Mobile Hotspot IP (192.168.137.1) and Ethernet (192.168.30.247)
 */
export const ACTIVE_MACHINE_LAN_IP = '192.168.137.1';
export const KNOWN_LAN_IPS = [
  '192.168.137.1',
  '192.168.30.247',
  '192.168.1.5',
  '192.168.25.21',
  '10.11.78.182'
];

let customApiUrlOverride: string | null = null;

export const setCustomApiUrlOverride = (url: string | null) => {
  customApiUrlOverride = url ? url.replace(/\/$/, '').trim() : null;
};

export const getCustomApiUrlOverride = (): string | null => customApiUrlOverride;

/**
 * Extracts a clean hostname or IP from any URL or host string.
 */
export function extractHost(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const withoutProto = raw.replace(/^(exp|http|https|ws|wss):\/\//i, '');
    const hostWithPort = withoutProto.split('/')[0].trim();
    const host = hostWithPort.split(':')[0].trim();
    if (
      host &&
      host !== 'localhost' &&
      host !== '127.0.0.1' &&
      !host.includes('[') &&
      host.length >= 7
    ) {
      return host;
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Automatically discovers the computer/server IP from Metro bundler,
 * Expo Constants, or NativeModules without manual IP configuration.
 */
export const getDetectedHost = (): string | null => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      return window.location.hostname;
    }
    return '127.0.0.1';
  }

  // 1. In React Native development, Metro serves the JS bundle from the computer's actual IP
  const scriptURL = (NativeModules as any)?.SourceCode?.scriptURL;
  if (scriptURL) {
    const host = extractHost(scriptURL);
    if (host) return host;
  }

  // 2. Check Expo hostUri and manifest properties
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoClient?.hostUri ||
    (Constants as any).linkingUri ||
    (Constants as any).experienceUrl;

  if (hostUri) {
    const host = extractHost(hostUri);
    if (host) return host;
  }

  // 3. Check environment variable if valid non-localhost IP
  if (process.env.EXPO_PUBLIC_API_URL) {
    const host = extractHost(process.env.EXPO_PUBLIC_API_URL);
    if (host) return host;
  }

  return null;
};

/**
 * Returns prioritized list of candidate backend URLs for auto-discovery and failover.
 */
export const getCandidateApiUrls = (): string[] => {
  const candidates: string[] = [];

  const addCandidate = (url?: string | null) => {
    if (!url) return;
    const clean = url.replace(/\/$/, '').trim();
    if (clean && !candidates.includes(clean)) {
      candidates.push(clean);
    }
  };

  // 0. Manual runtime override if set by developer / user
  if (customApiUrlOverride) {
    addCandidate(customApiUrlOverride);
  }

  // 1. Web environment
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      addCandidate(`http://${window.location.hostname}:8000`);
    }
    addCandidate('http://127.0.0.1:8000');
    addCandidate('http://localhost:8000');
    addCandidate(`http://${ACTIVE_MACHINE_LAN_IP}:8000`);
    return candidates;
  }

  // 2. Active Machine LAN IPs (Direct Hotspot 192.168.137.1 & Ethernet 192.168.30.247)
  addCandidate(`http://${ACTIVE_MACHINE_LAN_IP}:8000`);
  KNOWN_LAN_IPS.forEach((ip) => addCandidate(`http://${ip}:8000`));

  // 3. Metro/Expo auto-detected host IP (Physical Device & Simulator)
  const detected = getDetectedHost();
  if (detected && detected !== '10.11.78.182') {
    addCandidate(`http://${detected}:8000`);
  }

  // 4. Environment variable if provided
  if (process.env.EXPO_PUBLIC_API_URL) {
    addCandidate(process.env.EXPO_PUBLIC_API_URL);
  }

  // 5. Common Android Emulator Loopback
  addCandidate('http://10.0.2.2:8000');

  // 6. Genymotion Emulator Loopback
  addCandidate('http://10.0.3.2:8000');

  // 7. Localhost Loopbacks
  addCandidate('http://127.0.0.1:8000');
  addCandidate('http://localhost:8000');

  return candidates;
};

export const getApiBaseUrl = (): string => {
  const candidates = getCandidateApiUrls();
  return candidates[0] || `http://${ACTIVE_MACHINE_LAN_IP}:8000`;
};

export const API_BASE_URL = getApiBaseUrl();

