import { API_BASE_URL, getApiBaseUrl, getCandidateApiUrls, ACTIVE_MACHINE_LAN_IP, setCustomApiUrlOverride } from '@/config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  role: string;
  roles?: string;
  language: string;
  district: string;
  state: string;
  village_taluka?: string;
  pincode?: string;
  farm_size_acres?: number;
  primary_crops?: string;
  business_name?: string;
  license_no?: string;
  address?: string;
  product_categories?: string;
  banner_url?: string | null;
  document_url?: string | null;
  latitude?: number;
  longitude?: number;
  is_approved?: boolean;
  is_otp_verified?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: UserProfile;
  otp_dispatched?: boolean;
  requires_otp?: boolean;
  identifier?: string;
  masked_email?: string;
  role?: string;
}

export interface NurseryItem {
  id: number | string;
  name: string;
  name_mr?: string;
  name_hi?: string;
  owner_name: string;
  license_no?: string;
  phone: string;
  email?: string;
  address: string;
  district: string;
  state: string;
  pincode?: string;
  rating: number;
  review_count: number;
  is_verified: boolean;
  audit_badge: string;
  total_saplings_available: number;
  speciality: string;
  image_url?: string;
}

export interface CropItem {
  id: number;
  nursery_id: number | string;
  nursery_name: string;
  nursery_district: string;
  nursery_rating: number;
  nursery_phone: string;
  name: string;
  name_mr?: string;
  variety: string;
  category: string;
  price_per_plant: number;
  discount_price?: number;
  available_quantity: number;
  min_order_qty: number;
  root_health_grade: string;
  age_months: number;
  soil_compatibility: string;
  season: string;
  climate_fit: string;
  description: string;
  is_certified: boolean;
  image_url?: string;
}

export interface OrderItem {
  id: number;
  order_number: string;
  crop_name: string;
  variety: string;
  quantity: number;
  price_per_unit: number;
  total_amount: number;
  advance_escrow_paid: number;
  status: string;
  tracking_number: string;
  delivery_address: string;
  delivery_district: string;
  transit_temperature: string;
  expected_delivery: string;
  created_at: string;
  farmer_name?: string;
  farmer_phone?: string;
  contact_phone?: string;
  user_id?: number;
  nursery_id?: string;
  placed_at?: string;
  delivered_at?: string;
  payment_method?: string;
  payment_id?: string;
  razorpay_order_id?: string;
}

export interface CatalogProductItem {
  id: string;
  raw_id?: number | string;
  name: string;
  category: string;
  tag: string;
  tagBg: string;
  tagColor: string;
  brand: string;
  rating: string;
  subMarathi: string;
  price: number;
  originalPrice: number;
  discountLabel: string;
  stockStatus: string;
  packSize: string;
  shopName: string;
  shopDistance: string;
  district?: string;
  available_quantity: number;
  description: string;
  imageUrl: string;
}

export interface SavedLocationItem {
  id: number;
  title: string;
  address: string;
  taluka: string;
  district: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface ReviewItem {
  id: number;
  farmer_name: string;
  farmer_district: string;
  rating: number;
  comment: string;
  crop_bought: string;
  created_at: string;
}

export interface AICropRecommendationResult {
  crop: string;
  variety: string;
  suitability_score: number;
  reason: string;
  best_planting_month: string;
  expected_yield_per_acre: string;
  water_req: string;
  est_profit_acre: string;
  soil_matched: string;
  climate_status: string;
}

export interface CropDiseaseDiagnosis {
  crop: string;
  scientific_name: string;
  severity: string;
  condition: string;
  pathogen: string;
  confidence: number;
  prevention: string[];
  advisory: {
    rules_badge: string;
    treatment: string;
    schedule: string;
    disclaimer: string;
  };
  clarity_score: number;
}

export interface CropDiseaseDetectResponse {
  success: boolean;
  crop: string;
  confidence: number;
  diagnosis: CropDiseaseDiagnosis;
  file_name: string;
  variety_analyzed: string;
  district: string;
}

export type ConnectionStatus = 'connected' | 'connecting' | 'offline';

export interface ConnectionInfo {
  status: ConnectionStatus;
  activeHost: string;
  latencyMs: number;
}

class ApiService {
  private activeBaseUrl: string | null = null;
  private authToken: string | null = null;
  private connectionStatus: ConnectionStatus = 'connecting';
  private lastLatencyMs: number = -1;
  private listeners = new Set<(info: ConnectionInfo) => void>();
  private discoveryPromise: Promise<string> | null = null;
  public cache = new Map<string, { data: any; timestamp: number }>();

  get baseUrl(): string {
    return this.activeBaseUrl || getApiBaseUrl();
  }

  setBaseUrl(url: string) {
    this.activeBaseUrl = url.replace(/\/$/, '').trim();
    this.connectionStatus = 'connecting';
    this.notifyListeners();
  }

  setAuthToken(token: string | null) {
    this.authToken = token;
  }

  getAuthToken(): string | null {
    return this.authToken;
  }

  getConnectionInfo(): ConnectionInfo {
    return {
      status: this.connectionStatus,
      activeHost: this.baseUrl,
      latencyMs: this.lastLatencyMs,
    };
  }

  subscribeConnection(cb: (info: ConnectionInfo) => void): () => void {
    this.listeners.add(cb);
    cb(this.getConnectionInfo());
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notifyListeners() {
    const info = this.getConnectionInfo();
    this.listeners.forEach((cb) => {
      try {
        cb(info);
      } catch (e) {
        console.error('Connection listener error', e);
      }
    });
  }

  async testConnection(candidateUrl: string, timeoutMs = 1500): Promise<{ ok: boolean; latencyMs: number }> {
    const startTime = Date.now();
    try {
      const clean = candidateUrl.replace(/\/$/, '').trim();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(`${clean}/health`, { signal: controller.signal });
      clearTimeout(timer);
      const latencyMs = Date.now() - startTime;
      return { ok: res.ok, latencyMs };
    } catch {
      return { ok: false, latencyMs: -1 };
    }
  }

  /**
   * High-speed parallel auto-discovery.
   * Races all candidate backend hosts simultaneously, locking onto the fastest responding node.
   */
  async autoDiscoverWorkingHost(force = false): Promise<string> {
    if (!force && this.activeBaseUrl && this.connectionStatus === 'connected') {
      return this.activeBaseUrl;
    }
    if (this.discoveryPromise) {
      return this.discoveryPromise;
    }

    this.discoveryPromise = (async () => {
      this.connectionStatus = 'connecting';
      this.notifyListeners();

      const candidates = getCandidateApiUrls();

      // Step 1: Instant check on primary configured host (fast path: ~15-25ms)
      const primaryCandidate = this.activeBaseUrl || getApiBaseUrl();
      if (primaryCandidate) {
        const test = await this.testConnection(primaryCandidate, 1500);
        if (test.ok) {
          this.activeBaseUrl = primaryCandidate;
          this.lastLatencyMs = test.latencyMs;
          this.connectionStatus = 'connected';
          this.notifyListeners();
          AsyncStorage.setItem('@krushilink_active_host', primaryCandidate).catch(() => { });
          return primaryCandidate;
        }
      }

      // Step 2: Check previously verified host from storage
      try {
        const savedHost = await AsyncStorage.getItem('@krushilink_active_host');
        if (savedHost && savedHost !== primaryCandidate) {
          const test = await this.testConnection(savedHost, 1500);
          if (test.ok) {
            this.activeBaseUrl = savedHost;
            this.lastLatencyMs = test.latencyMs;
            this.connectionStatus = 'connected';
            this.notifyListeners();
            return savedHost;
          } else {
            // Prune dead host from storage
            AsyncStorage.removeItem('@krushilink_active_host').catch(() => { });
          }
        }
      } catch {
        // ignore storage read issues
      }

      // Step 3: Only if primary and saved hosts failed, race remaining candidates concurrently
      const otherCandidates = candidates.filter((h) => h !== primaryCandidate);
      const racePromises = otherCandidates.map(async (host) => {
        const test = await this.testConnection(host, 2500);
        if (test.ok) {
          return { host, latency: test.latencyMs };
        }
        throw new Error(`Host ${host} unresponsive`);
      });

      try {
        const winner = await Promise.any(racePromises);
        this.activeBaseUrl = winner.host;
        this.lastLatencyMs = winner.latency;
        this.connectionStatus = 'connected';
        this.notifyListeners();
        AsyncStorage.setItem('@krushilink_active_host', winner.host).catch(() => { });
        console.log(`[KrushiLink API] Auto-connected to fastest host: ${winner.host} (${winner.latency}ms)`);
        return winner.host;
      } catch {
        // If all candidates fail, fall back to current primary LAN candidate
        const fallback = primaryCandidate || candidates[0] || `http://${ACTIVE_MACHINE_LAN_IP}:8000`;
        this.activeBaseUrl = fallback;
        this.connectionStatus = 'offline';
        this.notifyListeners();
        console.warn(`[KrushiLink API] Candidates unreachable. Operating in offline/fallback mode.`);
        return fallback;
      } finally {
        this.discoveryPromise = null;
      }
    })();

    return this.discoveryPromise;
  }

  /**
   * Ensures that the backend connection is established before making API calls.
   */
  async ensureConnected(): Promise<string> {
    if (this.activeBaseUrl && this.connectionStatus === 'connected') {
      return this.activeBaseUrl;
    }
    return this.autoDiscoverWorkingHost();
  }

  /**
   * Diagnostic probe for testing connectivity to all known candidates.
   */
  async diagnoseAllCandidates(): Promise<Array<{ url: string; ok: boolean; latencyMs: number }>> {
    const candidates = getCandidateApiUrls();
    const results = await Promise.all(
      candidates.map(async (url) => {
        const test = await this.testConnection(url, 2000);
        return { url, ok: test.ok, latencyMs: test.latencyMs };
      })
    );
    return results;
  }

  /**
   * Manually switches the active backend URL with verification.
   */
  async switchHost(url: string): Promise<boolean> {
    const clean = url.replace(/\/$/, '').trim();
    const test = await this.testConnection(clean, 2000);
    if (test.ok) {
      setCustomApiUrlOverride(clean);
      this.activeBaseUrl = clean;
      this.lastLatencyMs = test.latencyMs;
      this.connectionStatus = 'connected';
      this.notifyListeners();
      await AsyncStorage.setItem('@krushilink_active_host', clean);
      return true;
    }
    return false;
  }

  invalidateCache(prefix?: string) {
    if (!prefix) {
      this.cache.clear();
      return;
    }
    for (const key of this.cache.keys()) {
      if (key.includes(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  private async fetchWithTimeout(url: string, opts: RequestInit, timeoutMs = 5000): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...opts, signal: controller.signal });
      clearTimeout(id);
      return response;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  }

  async request(endpoint: string, options: RequestInit = {}): Promise<Response> {
    // 1. Ensure connected first so requests never hit dead candidates
    await this.ensureConnected();

    // 2. Prepare headers with Bearer token & JSON defaults
    const customHeaders = (options.headers as Record<string, string>) || {};
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...customHeaders,
    };
    if (this.authToken && !headers['Authorization'] && !headers['authorization']) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const currentBase = this.baseUrl.replace(/\/$/, '');
    const primaryUrl = `${currentBase}${endpoint}`;

    try {
      const res = await this.fetchWithTimeout(primaryUrl, { ...options, headers }, 5000);
      if (this.connectionStatus !== 'connected') {
        this.connectionStatus = 'connected';
        this.notifyListeners();
      }
      return res;
    } catch (primaryErr) {
      console.warn(`[KrushiLink API] Request to ${primaryUrl} failed. Switching to failover candidates...`);
      this.connectionStatus = 'connecting';
      this.notifyListeners();

      const candidates = getCandidateApiUrls().filter((h) => !primaryUrl.startsWith(h));

      for (const host of candidates) {
        try {
          const res = await this.fetchWithTimeout(`${host}${endpoint}`, { ...options, headers }, 2500);
          this.activeBaseUrl = host;
          this.connectionStatus = 'connected';
          this.notifyListeners();
          AsyncStorage.setItem('@krushilink_active_host', host).catch(() => { });
          console.log(`[KrushiLink API] Resumed on failover host: ${host}`);
          return res;
        } catch {
          // continue checking other candidates
        }
      }
      this.connectionStatus = 'offline';
      this.notifyListeners();
      // Auto-schedule reconnection attempt so app recovers as soon as backend is back
      setTimeout(() => {
        this.autoDiscoverWorkingHost(true).catch(() => {});
      }, 3000);
      throw primaryErr;
    }
  }


  // Auth Methods
  async register(data: {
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
  }): Promise<AuthResponse> {
    const res = await this.request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Registration failed');
    return json;
  }

  async loginPassword(identifier: string, password: string, name?: string): Promise<AuthResponse> {
    const res = await this.request('/api/auth/login-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password, name }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Login failed');
    return json;
  }

  async googleLogin(data: { email: string; name?: string; avatar_url?: string }): Promise<AuthResponse> {
    const res = await this.request('/api/auth/google-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Google login failed');
    return json;
  }

  async sendOtp(identifier: string, type: 'phone' | 'email'): Promise<any> {
    const res = await this.request('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, type }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to send OTP');
    return json;
  }

  async verifyOtp(identifier: string, otp: string, name: string = '', language: string = 'mr'): Promise<AuthResponse> {
    const res = await this.request('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, otp, name, language }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'OTP verification failed');
    return json;
  }

  async getUserProfile(userId: number): Promise<UserProfile> {
    const res = await this.request(`/api/auth/user/${userId}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to fetch user');
    return json;
  }

  async updateProfile(userId: number, profileData: Partial<UserProfile>): Promise<any> {
    const res = await this.request(`/api/auth/profile/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
    });
    const text = await res.text();
    let json: any = {};
    try {
      json = JSON.parse(text);
    } catch {
      if (!res.ok) {
        throw new Error(`Server error (${res.status}): ${text || 'Profile update failed'}`);
      }
    }
    if (!res.ok) throw new Error(json.detail || json.message || 'Profile update failed');
    return json;
  }

  async uploadAvatar(
    userId: number,
    fileUri: string,
    base64Data?: string,
    mimeType: string = 'image/jpeg'
  ): Promise<{ success: boolean; avatar_url: string; user: UserProfile }> {
    if (base64Data) {
      const res = await this.request(`/api/auth/profile/${userId}/avatar-base64`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          image_base64: base64Data,
          content_type: mimeType
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || 'Failed to upload avatar');
      return json;
    }

    const formData = new FormData();
    const filename = fileUri.split('/').pop() || 'avatar.jpg';
    (formData as any).append('file', {
      uri: fileUri,
      name: filename,
      type: mimeType || 'image/jpeg',
    });

    const res = await this.request(`/api/auth/profile/${userId}/avatar-upload`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to upload avatar');
    return json;
  }

  async uploadGenericImage(
    fileUri: string,
    mimeType: string = 'image/jpeg',
    base64Data?: string,
    prefix: string = 'img'
  ): Promise<{ success: boolean; url: string }> {
    if (base64Data) {
      const res = await this.request('/api/auth/upload/image-base64', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_base64: base64Data,
          content_type: mimeType,
          prefix,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || 'Failed to upload image');
      return json;
    }

    const formData = new FormData();
    const filename = fileUri.split('/').pop() || 'image.jpg';
    (formData as any).append('file', {
      uri: fileUri,
      name: filename,
      type: mimeType || 'image/jpeg',
    });

    const res = await this.request('/api/auth/upload/image', {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to upload image');
    return json;
  }


  async forgotPassword(email: string): Promise<any> {
    const res = await this.request('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Password reset request failed');
    return json;
  }

  async verifyResetOtp(email: string, otp: string): Promise<any> {
    const res = await this.request('/api/auth/verify-reset-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'OTP verification failed');
    return json;
  }

  async resetPassword(data: { email: string; otp: string; new_password: string }): Promise<any> {
    const res = await this.request('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Password reset failed');
    return json;
  }

  // Nurseries & Crops
  async getNurseries(district?: string, search?: string): Promise<NurseryItem[]> {
    const cacheKey = `@cache_nurseries_${district || 'all'}_${search || ''}`;
    const memoryCached = this.cache.get(cacheKey);
    const now = Date.now();

    if (memoryCached && now - memoryCached.timestamp < 60000) {
      return memoryCached.data;
    }

    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (search) params.append('search', search);
      const endpoint = `/api/nurseries${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: NurseryItem[] = await res.json();
      this.cache.set(cacheKey, { data, timestamp: now });
      AsyncStorage.setItem(cacheKey, JSON.stringify({ data, timestamp: now })).catch(() => { });
      return data;
    } catch {
      if (memoryCached?.data) return memoryCached.data;
      try {
        const stored = await AsyncStorage.getItem(cacheKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.cache.set(cacheKey, parsed);
          return parsed.data;
        }
      } catch { }
      return [];
    }
  }

  async getNurseryDetails(id: number | string): Promise<any> {
    const res = await this.request(`/api/nurseries/${id}`);
    if (!res.ok) throw new Error('Nursery details not found');
    return await res.json();
  }

  async getCrops(category?: string, search?: string, district?: string): Promise<CropItem[]> {
    const cacheKey = `@cache_crops_${category || 'all'}_${search || ''}_${district || 'all'}`;
    const memoryCached = this.cache.get(cacheKey);
    const now = Date.now();

    if (memoryCached && now - memoryCached.timestamp < 60000) {
      return memoryCached.data;
    }

    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.append('category', category);
      if (search) params.append('search', search);
      if (district && district !== 'All') params.append('district', district);
      const endpoint = `/api/crops${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: CropItem[] = await res.json();
      this.cache.set(cacheKey, { data, timestamp: now });
      AsyncStorage.setItem(cacheKey, JSON.stringify({ data, timestamp: now })).catch(() => { });
      return data;
    } catch {
      if (memoryCached?.data) return memoryCached.data;
      try {
        const stored = await AsyncStorage.getItem(cacheKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.cache.set(cacheKey, parsed);
          return parsed.data;
        }
      } catch { }
      return [];
    }
  }

  async getCropDetails(id: number): Promise<CropItem | null> {
    try {
      const res = await this.request(`/api/crops/${id}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async getFertilizers(search?: string, district?: string, sort?: string): Promise<CatalogProductItem[]> {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (district && district !== 'All') params.append('district', district);
      if (sort) params.append('sort', sort);
      const res = await this.request(`/api/fertilizers${params.toString() ? `?${params.toString()}` : ''}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async getSeeds(search?: string, district?: string, sort?: string): Promise<CatalogProductItem[]> {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (district && district !== 'All') params.append('district', district);
      if (sort) params.append('sort', sort);
      const res = await this.request(`/api/seeds${params.toString() ? `?${params.toString()}` : ''}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  // AI & Soil Recommendations
  async getSoilRecommendations(district: string = 'Nashik'): Promise<any> {
    try {
      const res = await this.request(`/api/recommendations/soil?district=${encodeURIComponent(district)}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async evaluateAICrop(data: {
    district?: string;
    soil_type: string;
    water_source: string;
    land_size_acres: number;
    sunlight: string;
    budget_range: string;
    preferred_category?: string;
  }): Promise<{ success: boolean; recommendations: AICropRecommendationResult[] }> {
    const res = await this.request('/api/recommendations/ai-evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'AI evaluation failed');
    return json;
  }

  // AI Crop Disease Diagnostic Vision
  async detectCropDisease(payload: {
    crop: string;
    variety?: string;
    image_base64?: string;
    file_name?: string;
    district?: string;
  }): Promise<CropDiseaseDetectResponse> {
    const res = await this.request('/api/recommendations/disease-detect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Crop disease detection failed');
    return json;
  }

  // Orders & Bookings
  async createOrder(data: {
    user_id: number;
    nursery_id?: number | string;
    crop_name: string;
    variety: string;
    quantity: number;
    price_per_unit: number;
    total_amount: number;
    delivery_address: string;
    delivery_district?: string;
    contact_phone: string;
    status?: string;
    expected_delivery?: string;
    placed_at?: string;
    delivered_at?: string;
    payment_method?: string;
    payment_id?: string;
    razorpay_order_id?: string;
  }): Promise<any> {
    const res = await this.request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Order booking failed');
    this.invalidateCache('orders');
    return json;
  }

  async getUserOrders(userId: number): Promise<OrderItem[]> {
    const cacheKey = `@cache_user_orders_${userId}`;
    const memoryCached = this.cache.get(cacheKey);
    const now = Date.now();

    if (memoryCached && now - memoryCached.timestamp < 30000) {
      return memoryCached.data;
    }

    try {
      const res = await this.request(`/api/orders/user/${userId}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: OrderItem[] = await res.json();
      this.cache.set(cacheKey, { data, timestamp: now });
      AsyncStorage.setItem(cacheKey, JSON.stringify({ data, timestamp: now })).catch(() => { });
      return data;
    } catch {
      if (memoryCached?.data) return memoryCached.data;
      try {
        const stored = await AsyncStorage.getItem(cacheKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.cache.set(cacheKey, parsed);
          return parsed.data;
        }
      } catch { }
      return [];
    }
  }

  async getOrderTracking(orderId: number): Promise<any> {
    const res = await this.request(`/api/orders/${orderId}`);
    if (!res.ok) throw new Error('Order not found');
    return await res.json();
  }

  // Seller Dashboard Real-Time Endpoints
  async getAllOrders(district?: string, nurseryId?: string, status?: string): Promise<OrderItem[]> {
    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (nurseryId && nurseryId !== 'all') params.append('nursery_id', nurseryId);
      if (status && status !== 'all') params.append('status', status);
      const endpoint = `/api/orders${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async getOrdersSummary(district?: string, nurseryId?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (nurseryId && nurseryId !== 'all') params.append('nursery_id', nurseryId);
      const endpoint = `/api/orders/stats/summary${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async updateOrderStatus(orderId: number, status: string, trackingNumber?: string, deliveredAt?: string): Promise<any> {
    const res = await this.request(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, tracking_number: trackingNumber, delivered_at: deliveredAt }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update order status');
    this.invalidateCache('orders');
    return json;
  }

  async markOrderDelivered(orderId: number, deliveredAt?: string): Promise<any> {
    const res = await this.request(`/api/orders/${orderId}/delivered`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ delivered_at: deliveredAt }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to mark order delivered');
    this.invalidateCache('orders');
    return json;
  }

  // Razorpay Gateway Endpoints
  async getPaymentConfig(): Promise<{ razorpay_key_id: string; currency: string }> {
    try {
      const res = await this.request('/api/payment/config');
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // fallback
    }
    return { razorpay_key_id: 'rzp_test_U1yHpKgH9fX4ln', currency: 'INR' };
  }

  async createRazorpayOrder(data: {
    amount: number;
    currency?: string;
    receipt?: string;
    notes?: Record<string, string>;
  }): Promise<{ success: boolean; key_id: string; order_id: string; amount: number; currency: string }> {
    const res = await this.request('/api/payment/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to create Razorpay order');
    return json;
  }

  async verifyRazorpayPayment(data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature?: string;
  }): Promise<{ success: boolean; verified: boolean; payment_id: string }> {
    const res = await this.request('/api/payment/razorpay/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Payment verification failed');
    return json;
  }

  async createCropProduct(data: {
    name: string;
    name_mr?: string;
    variety: string;
    category?: string;
    price_per_plant: number;
    discount_price?: number;
    available_quantity?: number;
    min_order_qty?: number;
    root_health_grade?: string;
    age_months?: number;
    soil_compatibility?: string;
    season?: string;
    climate_fit?: string;
    description?: string;
    is_certified?: boolean;
    image_url?: string;
    nursery_id?: string;
  }): Promise<any> {
    const res = await this.request('/api/crops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to register product');
    return json;
  }

  async updateCropStock(
    cropId: number,
    quantity: number,
    adjustmentType: 'set' | 'add' | 'reduce' = 'set',
    reason: string = 'Stock adjustment',
    batchRef?: string
  ): Promise<any> {
    const res = await this.request(`/api/crops/${cropId}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quantity,
        adjustment_type: adjustmentType,
        reason,
        batch_ref: batchRef,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update stock');
    return json;
  }

  async toggleCropActive(cropId: number): Promise<any> {
    const res = await this.request(`/api/crops/${cropId}/toggle-active`, {
      method: 'PATCH',
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to toggle product status');
    return json;
  }

  async deleteCropProduct(cropId: number): Promise<any> {
    const res = await this.request(`/api/crops/${cropId}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to delete product');
    return json;
  }

  async updateSellerApprovalStatus(userId: number, isApproved: boolean): Promise<any> {
    const res = await this.request(`/api/auth/seller/${userId}/approval?is_approved=${isApproved}`, {
      method: 'PATCH',
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update verification status');
    return json;
  }


  // Saved Locations
  async getSavedLocations(userId: number): Promise<SavedLocationItem[]> {
    try {
      const res = await this.request(`/api/saved-locations/user/${userId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async addSavedLocation(data: {
    user_id: number;
    title: string;
    address: string;
    taluka?: string;
    district?: string;
    state?: string;
    pincode?: string;
    is_default?: boolean;
  }): Promise<any> {
    const res = await this.request('/api/saved-locations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to save location');
    return json;
  }

  async deleteSavedLocation(id: number): Promise<any> {
    const res = await this.request(`/api/saved-locations/${id}`, {
      method: 'DELETE',
    });
    return await res.json();
  }

  // Notifications
  async getNotifications(userId: number): Promise<NotificationItem[]> {
    try {
      const res = await this.request(`/api/notifications/user/${userId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async markNotificationRead(id: number): Promise<any> {
    const res = await this.request(`/api/notifications/mark-read/${id}`, {
      method: 'PUT',
    });
    return await res.json();
  }

  // Reviews
  async submitReview(data: {
    nursery_id: number | string;
    farmer_name: string;
    farmer_district?: string;
    rating: number;
    comment: string;
    crop_bought?: string;
  }): Promise<any> {
    const res = await this.request('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to submit review');
    return json;
  }

  async getNurseryReviews(nurseryId: number | string): Promise<ReviewItem[]> {
    try {
      const res = await this.request(`/api/reviews/nursery/${nurseryId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  // Admin Governance Real-time API
  async getAdminMetrics(): Promise<any> {
    try {
      const res = await this.request('/api/admin/metrics');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async getAdminSellers(tab: string = 'pending', search?: string, district?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (tab) params.append('tab', tab);
      if (search) params.append('search', search);
      if (district) params.append('district', district);
      const res = await this.request(`/api/admin/sellers?${params.toString()}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async verifyAdminSeller(
    sellerId: string,
    action: 'approve' | 'reject' | 'more_info' | 'request_endorsement',
    notes?: string,
    reason?: string
  ): Promise<any> {
    const res = await this.request(`/api/admin/sellers/${encodeURIComponent(sellerId)}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes, reason }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update seller verification status');
    return json;
  }

  async getAdminUsers(
    role: string = 'all',
    statusFilter: string = 'all',
    district?: string,
    search?: string
  ): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (role) params.append('role', role);
      if (statusFilter) params.append('status_filter', statusFilter);
      if (district) params.append('district', district);
      if (search) params.append('search', search);
      const res = await this.request(`/api/admin/users?${params.toString()}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async getAdminProducts(tab: string = 'pending', category?: string, search?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (tab) params.append('tab', tab);
      if (category) params.append('category', category);
      if (search) params.append('search', search);
      const res = await this.request(`/api/admin/products?${params.toString()}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async moderateAdminProduct(
    productId: string,
    action: 'approve' | 'reject' | 'suspend' | 'hide',
    reason?: string
  ): Promise<any> {
    const res = await this.request(`/api/admin/products/${encodeURIComponent(productId)}/moderate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, reason }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to moderate product listing');
    return json;
  }

  // --- 5 New Admin Governance Modules (Orders, Finance, Reports, Disputes, Settings) ---

  async getAdminOrders(filterStatus: string = 'all', search?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.append('filter_status', filterStatus);
      if (search) params.append('search', search);
      const res = await this.request(`/api/admin/orders?${params.toString()}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async takeAdminOrderAction(orderId: string, action: string, notes?: string): Promise<any> {
    const res = await this.request(`/api/admin/orders/${encodeURIComponent(orderId)}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to process order governance action');
    return json;
  }

  async getAdminFinance(filterStatus: string = 'all', search?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.append('filter_status', filterStatus);
      if (search) params.append('search', search);
      const res = await this.request(`/api/admin/finance?${params.toString()}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async takeAdminFinanceAction(txnId: string, action: string, notes?: string): Promise<any> {
    const res = await this.request(`/api/admin/finance/${encodeURIComponent(txnId)}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to process financial ledger action');
    return json;
  }

  async getAdminReports(): Promise<any> {
    try {
      const res = await this.request('/api/admin/reports');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async getAdminDisputes(filterStatus: string = 'all', search?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.append('filter_status', filterStatus);
      if (search) params.append('search', search);
      const res = await this.request(`/api/admin/disputes?${params.toString()}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async takeAdminDisputeAction(
    ticketId: string,
    action: string,
    ruling?: string,
    note?: string,
    splitRuling?: string
  ): Promise<any> {
    const res = await this.request(`/api/admin/disputes/${encodeURIComponent(ticketId)}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ruling, note, split_ruling: splitRuling }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to process dispute tribunal action');
    return json;
  }

  async getAdminSettings(): Promise<any> {
    try {
      const res = await this.request('/api/admin/settings');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async updateAdminSettings(settings: any): Promise<any> {
    const res = await this.request('/api/admin/settings/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update governance settings');
    return json;
  }

  async getAdminProfile(): Promise<any> {
    try {
      const res = await this.request('/api/admin/profile');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async updateAdminProfile(data: any): Promise<any> {
    const res = await this.request('/api/admin/profile/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update administrative profile');
    return json;
  }

  async terminateAdminSession(sessionId?: string): Promise<any> {
    const res = await this.request('/api/admin/profile/terminate-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId || 's2' }),
    });
    return await res.json();
  }

  async changeAdminPassword(newPassword: string): Promise<any> {
    const res = await this.request('/api/admin/profile/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ new_password: newPassword }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update master password');
    return json;
  }

  async triggerEmergencyLockout(): Promise<any> {
    const res = await this.request('/api/admin/profile/emergency-lockout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return await res.json();
  }
}

export const apiService = new ApiService();

// Trigger auto-discovery on module load to lock onto active backend
setTimeout(() => {
  apiService.autoDiscoverWorkingHost().catch(() => { });
}, 100);

export const resolveImageUrl = (url?: string | null): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  const baseUrl = apiService.baseUrl.replace(/\/$/, '');
  if (url.startsWith('/')) return `${baseUrl}${url}`;
  return `${baseUrl}/${url}`;
};

