// KrushiLink Unified API Client for Web App
// Directly interfaces with the live FastAPI backend & SQLite database
import { resolveProductImage, handleImageFallback } from '../constants/productImageRegistry';

export { resolveProductImage, handleImageFallback };

export const getApiBaseUrl = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    const hostname = window.location.hostname;
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `http://${hostname}:8000`;
    }
  }
  return 'http://127.0.0.1:8000';
};

export const API_BASE_URL = getApiBaseUrl();

export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  if (url.startsWith('/assets/')) return url; // Vite serves public/assets directly
  const baseUrl = API_BASE_URL.replace(/\/$/, '');
  if (url.startsWith('/')) return `${baseUrl}${url}`;
  return `${baseUrl}/${url}`;
};

export const getStoredAccessToken = () => {
  // 1. In-memory global token
  if (typeof window !== 'undefined' && window.__KRUSHILINK_TOKEN__) {
    const t = String(window.__KRUSHILINK_TOKEN__).trim();
    if (t && t !== 'null' && t !== 'undefined') return t;
  }

  // 2. Primary krushilink_token in localStorage
  if (typeof localStorage !== 'undefined') {
    const direct = localStorage.getItem('krushilink_token');
    if (direct && direct !== 'null' && direct !== 'undefined' && direct.trim()) {
      return direct.trim();
    }
  }

  // 3. sessionStorage krushilink_token
  if (typeof sessionStorage !== 'undefined') {
    const sess = sessionStorage.getItem('krushilink_token');
    if (sess && sess !== 'null' && sess !== 'undefined' && sess.trim()) {
      return sess.trim();
    }
  }

  // 4. Token nested in krushilink_user (localStorage or sessionStorage)
  try {
    const userStr = (typeof localStorage !== 'undefined' && localStorage.getItem('krushilink_user')) ||
                    (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('krushilink_user'));
    if (userStr) {
      const u = JSON.parse(userStr);
      if (u?.token && String(u.token).trim() && u.token !== 'null' && u.token !== 'undefined') {
        const t = String(u.token).trim();
        if (typeof localStorage !== 'undefined') localStorage.setItem('krushilink_token', t);
        return t;
      }
      if (u?.access_token && String(u.access_token).trim() && u.access_token !== 'null' && u.access_token !== 'undefined') {
        const t = String(u.access_token).trim();
        if (typeof localStorage !== 'undefined') localStorage.setItem('krushilink_token', t);
        return t;
      }
    }
  } catch {}

  // 5. Supabase Auth session token in localStorage
  if (typeof localStorage !== 'undefined') {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('sb-') || key.includes('supabase')) && key.includes('auth-token')) {
        try {
          const val = localStorage.getItem(key);
          if (val) {
            const parsed = JSON.parse(val);
            const sbToken = parsed?.access_token || parsed?.currentSession?.access_token;
            if (sbToken && String(sbToken).trim()) return String(sbToken).trim();
          }
        } catch {}
      }
    }
  }

  // 6. Standard fallback keys
  if (typeof localStorage !== 'undefined') {
    const fallback = localStorage.getItem('supabase_token') ||
                     localStorage.getItem('supabase_access_token') ||
                     localStorage.getItem('access_token');
    if (fallback && fallback !== 'null' && fallback !== 'undefined' && fallback.trim()) {
      return fallback.trim();
    }
  }

  return '';
};

class ApiService {
  get baseUrl() {
    return getApiBaseUrl();
  }

  /**
   * Ensures a valid Bearer access token is available for the current authenticated user session.
   * If token is missing from storage but an active user is logged in, requests a signed session token.
   */
  async ensureValidToken() {
    let token = getStoredAccessToken();
    if (token) return token;

    try {
      let user = null;
      const userStr = (typeof localStorage !== 'undefined' && localStorage.getItem('krushilink_user')) ||
                      (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('krushilink_user'));
      if (userStr) {
        user = JSON.parse(userStr);
      }
      if (user && (user.id || user.email || user.phone)) {
        const res = await fetch(`${this.baseUrl.replace(/\/$/, '')}/api/auth/session-token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user.id || null,
            email: user.email || null,
            phone: user.phone || null,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.token) {
            token = data.token.trim();
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem('krushilink_token', token);
              try {
                const updated = { ...user, token };
                localStorage.setItem('krushilink_user', JSON.stringify(updated));
              } catch {}
            }
            if (typeof window !== 'undefined') {
              window.__KRUSHILINK_TOKEN__ = token;
            }
            return token;
          }
        }
      }
    } catch (e) {
      console.warn('Auto session token restoration warning:', e);
    }
    return '';
  }

  async parseJsonResponse(res, defaultErrMsg = 'Request failed') {
    let data = null;
    let rawText = '';
    try {
      rawText = await res.text();
      if (rawText && rawText.trim()) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      }
    } catch {
      data = null;
    }

    if (!res.ok) {
      if (res.status === 500 && (!data || typeof data !== 'object')) {
        throw new Error('Internal Server Error (500). Please check if Kisan-Nursery-Backend is running on port 8000.');
      }
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        throw new Error(`Server unavailable (${res.status}). Please check backend connection.`);
      }
      const errDetail = data?.detail || data?.message || rawText || defaultErrMsg;
      throw new Error(typeof errDetail === 'string' ? errDetail : JSON.stringify(errDetail));
    }

    return data || {};
  }

  async request(endpoint, options = {}) {
    const timeoutMs = options.timeoutMs || 25000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const headers = { ...(options.headers || {}) };
    let token = getStoredAccessToken();
    if (!token && options.method && options.method !== 'GET') {
      token = await this.ensureValidToken();
    }
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const finalOptions = { ...options, headers, signal: controller.signal };

    const primaryUrl = `${this.baseUrl.replace(/\/$/, '')}${endpoint}`;
    const candidates = [
      primaryUrl,
      `http://127.0.0.1:8000${endpoint}`,
      `http://localhost:8000${endpoint}`,
      endpoint
    ];
    const urlsToTry = [...new Set(candidates)];

    let lastError = null;
    for (const url of urlsToTry) {
      try {
        const response = await fetch(url, finalOptions);
        // If a proxy returned 500/502/504 because the upstream port 8000 was unreachable, don't stop: try the direct URLs!
        if (!response.ok && (response.status === 500 || response.status === 502 || response.status === 504) && url === endpoint) {
          lastError = new Error(`Proxy error ${response.status}`);
          continue;
        }
        clearTimeout(timer);
        return response;
      } catch (err) {
        lastError = err;
      }
    }

    clearTimeout(timer);
    throw lastError || new Error('Network request failed');
  }

  // --- Auth APIs ---
  async register(data) {
    const res = await this.request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Registration failed');
    return json;
  }

  async loginPassword(identifier, password, name = '', role = '') {
    const res = await this.request('/api/auth/login-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password, name, role }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Login failed');
    return json;
  }

  async googleLogin(data) {
    const res = await this.request('/api/auth/google-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Google login failed');
    return json;
  }

  async sendOtp(identifier, type = 'email') {
    const res = await this.request('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, type }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to send OTP');
    return json;
  }

  async verifyOtp(identifier, otp, name = '', language = 'mr') {
    const res = await this.request('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, otp, name, language }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'OTP verification failed');
    return json;
  }

  async forgotPassword(email) {
    const res = await this.request('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Password reset request failed');
    return json;
  }

  async verifyResetOtp(email, otp) {
    const res = await this.request('/api/auth/verify-reset-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'OTP verification failed');
    return json;
  }

  async resetPassword(email, otp, newPassword) {
    const res = await this.request('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, new_password: newPassword }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Password reset failed');
    return json;
  }

  async switchRole(role) {
    const res = await this.request('/api/auth/switch-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    return await this.parseJsonResponse(res, 'Role switch failed');
  }

  async addRole(data) {
    const res = await this.request('/api/auth/add-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await this.parseJsonResponse(res, 'Add role failed');
  }

  async changePassword(current_password, new_password) {
    const res = await this.request('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_password, new_password }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Password change failed');
    return json;
  }

  async updateProfile(userId, profileData) {
    const res = await this.request(`/api/auth/profile/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Profile update failed');
    return json;
  }

  async uploadAvatarBase64(userId, imageBase64, contentType = 'image/jpeg') {
    const res = await this.request(`/api/auth/profile/${userId}/avatar-base64`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        image_base64: imageBase64,
        content_type: contentType,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Avatar upload failed');
    return json;
  }

  // --- Nurseries & Agro Centers ---
  async getNurseries(district = '', search = '', supplier_type = '') {
    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (search) params.append('search', search);
      if (supplier_type && supplier_type !== 'all') params.append('supplier_type', supplier_type);
      const endpoint = `/api/nurseries${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) return [];
      return await res.json();
    } catch (err) {
      console.warn('Failed to fetch nurseries:', err);
      return [];
    }
  }

  async getNurseryDetails(id) {
    const res = await this.request(`/api/nurseries/${id}`);
    if (!res.ok) throw new Error('Nursery details not found');
    return await res.json();
  }

  // --- Crops & Products ---
  async getCrops(categoryOrOptions = '', search = '', district = '', nursery_id = '', variety = '', minPrice = null, maxPrice = null, inStock = false, sortBy = '') {
    try {
      let cat = categoryOrOptions;
      let qSearch = search;
      let qDistrict = district;
      let qNurseryId = nursery_id;
      let qVariety = variety;
      let qMinPrice = minPrice;
      let qMaxPrice = maxPrice;
      let qInStock = inStock;
      let qSortBy = sortBy;

      if (typeof categoryOrOptions === 'object' && categoryOrOptions !== null) {
        cat = categoryOrOptions.category || '';
        qSearch = categoryOrOptions.search || '';
        qDistrict = categoryOrOptions.district || '';
        qNurseryId = categoryOrOptions.nursery_id || '';
        qVariety = categoryOrOptions.variety || '';
        qMinPrice = categoryOrOptions.minPrice ?? categoryOrOptions.min_price ?? null;
        qMaxPrice = categoryOrOptions.maxPrice ?? categoryOrOptions.max_price ?? null;
        qInStock = categoryOrOptions.inStock ?? categoryOrOptions.in_stock ?? false;
        qSortBy = categoryOrOptions.sortBy ?? categoryOrOptions.sort_by ?? '';
      }

      const params = new URLSearchParams();
      if (cat && cat !== 'All') params.append('category', cat);
      if (qSearch) params.append('search', qSearch);
      if (qDistrict && qDistrict !== 'All') params.append('district', qDistrict);
      if (qNurseryId && qNurseryId !== 'all') params.append('nursery_id', qNurseryId);
      if (qVariety && qVariety !== 'All') params.append('variety', qVariety);
      if (qMinPrice !== null && qMinPrice !== undefined && qMinPrice !== '') params.append('min_price', qMinPrice);
      if (qMaxPrice !== null && qMaxPrice !== undefined && qMaxPrice !== '') params.append('max_price', qMaxPrice);
      if (qInStock) params.append('in_stock', 'true');
      if (qSortBy) params.append('sort_by', qSortBy);

      const endpoint = `/api/crops${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) return [];
      const items = await res.json();
      return Array.isArray(items) ? items.map((p) => ({
        ...p,
        image_url: resolveProductImage(p),
      })) : [];
    } catch (err) {
      console.warn('Failed to fetch crops:', err);
      return [];
    }
  }

  async getCropDetails(id) {
    try {
      const res = await this.request(`/api/crops/${id}`);
      if (!res.ok) return null;
      const data = await res.json();
      return data ? { ...data, image_url: resolveProductImage(data) } : null;
    } catch {
      return null;
    }
  }

  async getAvailableCropsList() {
    try {
      const res = await this.request('/api/crops/crops-list');
      if (!res.ok) return [];
      return await res.json();
    } catch (err) {
      console.warn('Failed to fetch crops list:', err);
      return [];
    }
  }

  async getVarietiesForCrop(cropName) {
    try {
      const params = new URLSearchParams({ crop_name: cropName });
      const res = await this.request(`/api/crops/varieties-for-crop?${params.toString()}`);
      if (!res.ok) return [];
      const items = await res.json();
      return Array.isArray(items) ? items.map((v) => ({
        ...v,
        image_url: resolveProductImage(v),
      })) : [];
    } catch (err) {
      console.warn('Failed to fetch varieties for crop:', err);
      return [];
    }
  }

  async compareVarieties(varietyIds, cropName = '') {
    const res = await this.request('/api/crops/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variety_ids: varietyIds, crop_name: cropName || undefined }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to compare varieties');
    return json;
  }

  async createCropProduct(data, explicitToken = null) {
    let token = explicitToken || getStoredAccessToken();
    if (!token) {
      token = await this.ensureValidToken();
    }
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await this.request('/api/crops', {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to create product');
    return json;
  }

  async updateCropProduct(cropId, data, explicitToken = null) {
    let token = explicitToken || getStoredAccessToken();
    if (!token) {
      token = await this.ensureValidToken();
    }
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await this.request(`/api/crops/${cropId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update product');
    return json;
  }

  async updateCropStock(cropId, quantity, adjustmentType = 'set', reason = 'Stock adjustment', explicitToken = null) {
    let token = explicitToken || getStoredAccessToken();
    if (!token) {
      token = await this.ensureValidToken();
    }
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await this.request(`/api/crops/${cropId}/stock`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ quantity, adjustment_type: adjustmentType, reason }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update stock');
    return json;
  }

  async deleteCropProduct(cropId, explicitToken = null) {
    let token = explicitToken || getStoredAccessToken();
    if (!token) {
      token = await this.ensureValidToken();
    }
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await this.request(`/api/crops/${cropId}`, {
      method: 'DELETE',
      headers,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to remove product from inventory');
    return json;
  }

  // --- Orders & Escrow Bookings ---
  async createOrder(data) {
    const res = await this.request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || json.message || 'Failed to create order');
    return json;
  }

  async getUserOrders(userId) {
    try {
      const res = await this.request(`/api/orders/user/${userId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async getOrderDetails(orderId) {
    const res = await this.request(`/api/orders/${orderId}`);
    if (!res.ok) throw new Error('Order not found');
    return await res.json();
  }

  async getAllOrders(district = '', nurseryId = '', status = '') {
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

  async getOrdersSummary(district = '', nurseryId = '') {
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

  async updateOrderStatus(orderId, status, trackingNumber = '', paymentStatus = null) {
    const payload = {};
    if (status) payload.status = status;
    if (trackingNumber) payload.tracking_number = trackingNumber;
    if (paymentStatus) payload.payment_status = paymentStatus;
    const res = await this.request(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update order status');
    return json;
  }

  async getSellerFulfilmentSettings(sellerOrNurseryId) {
    try {
      const res = await this.request(`/api/nurseries/${sellerOrNurseryId}/fulfilment-settings`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  // --- Saved Locations & GPS ---
  async getSavedLocations(userId) {
    try {
      const res = await this.request(`/api/saved-locations/user/${userId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async addSavedLocation(data) {
    const res = await this.request('/api/saved-locations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to save location');
    return json;
  }

  async deleteSavedLocation(id) {
    const res = await this.request(`/api/saved-locations/${id}`, { method: 'DELETE' });
    return await res.json();
  }

  // --- Notifications ---
  async getNotifications(userId) {
    try {
      const res = await this.request(`/api/notifications/user/${userId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async markNotificationRead(id) {
    const res = await this.request(`/api/notifications/mark-read/${id}`, { method: 'PUT' });
    return await res.json();
  }

  // --- Reviews ---
  async submitReview(data) {
    const res = await this.request('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to submit review');
    return json;
  }

  async getNurseryReviews(nurseryId) {
    try {
      const res = await this.request(`/api/reviews/nursery/${nurseryId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  // --- Admin Endpoints ---
  async getAdminMetrics() {
    try {
      const res = await this.request('/api/admin/metrics');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async getAdminSellers(tab = 'pending', search = '', district = '') {
    try {
      const params = new URLSearchParams();
      if (tab) params.append('tab', tab);
      if (search) params.append('search', search);
      if (district) params.append('district', district);
      const res = await this.request(`/api/admin/sellers?${params.toString()}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async verifyAdminSeller(sellerId, action, notes = '') {
    const res = await this.request(`/api/admin/sellers/${encodeURIComponent(sellerId)}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update seller verification');
    return json;
  }
}

export const apiService = new ApiService();
