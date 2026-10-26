// KrushiLink Unified API Client for Web App
// Directly interfaces with the live FastAPI backend & SQLite database

export const getApiBaseUrl = () => {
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
  const baseUrl = API_BASE_URL.replace(/\/$/, '');
  if (url.startsWith('/')) return `${baseUrl}${url}`;
  return `${baseUrl}/${url}`;
};

class ApiService {
  get baseUrl() {
    return getApiBaseUrl();
  }

  async request(endpoint, options = {}) {
    const primaryUrl = `${this.baseUrl.replace(/\/$/, '')}${endpoint}`;
    const timeoutMs = 8000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(primaryUrl, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timer);
      return response;
    } catch (err) {
      clearTimeout(timer);
      // Fallback try localhost if running locally
      if (!primaryUrl.includes('127.0.0.1:8000')) {
        try {
          return await fetch(`http://127.0.0.1:8000${endpoint}`, options);
        } catch {
          // ignore
        }
      }
      throw err;
    }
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

  async loginPassword(identifier, password, name = '') {
    const res = await this.request('/api/auth/login-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password, name }),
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
  async getNurseries(district = '', search = '') {
    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (search) params.append('search', search);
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
  async getCrops(category = '', search = '', district = '') {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.append('category', category);
      if (search) params.append('search', search);
      if (district && district !== 'All') params.append('district', district);
      const endpoint = `/api/crops${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) return [];
      return await res.json();
    } catch (err) {
      console.warn('Failed to fetch crops:', err);
      return [];
    }
  }

  async getCropDetails(id) {
    try {
      const res = await this.request(`/api/crops/${id}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async createCropProduct(data) {
    const res = await this.request('/api/crops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to create product');
    return json;
  }

  async updateCropStock(cropId, quantity, adjustmentType = 'set', reason = 'Stock adjustment') {
    const res = await this.request(`/api/crops/${cropId}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity, adjustment_type: adjustmentType, reason }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update stock');
    return json;
  }

  async deleteCropProduct(cropId) {
    const res = await this.request(`/api/crops/${cropId}`, { method: 'DELETE' });
    return await res.json();
  }

  // --- AI Agronomic Advisory ---
  async getSoilRecommendations(district = 'Nashik') {
    try {
      const res = await this.request(`/api/recommendations/soil?district=${encodeURIComponent(district)}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async evaluateAICrop(data) {
    const res = await this.request('/api/recommendations/ai-evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'AI evaluation failed');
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
    if (!res.ok) throw new Error(json.detail || 'Order booking failed');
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

  async updateOrderStatus(orderId, status, trackingNumber = '') {
    const res = await this.request(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, tracking_number: trackingNumber }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update order status');
    return json;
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
