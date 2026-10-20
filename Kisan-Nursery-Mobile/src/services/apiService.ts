import { API_BASE_URL, getApiBaseUrl } from '@/config/api';

export interface UserProfile {
  id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  role: string;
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
  user_id?: number;
  nursery_id?: string;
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

class ApiService {
  get baseUrl(): string {
    return getApiBaseUrl();
  }

  async request(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const currentBase = this.baseUrl.replace(/\/$/, '');
    const primaryUrl = `${currentBase}${endpoint}`;

    const fetchWithTimeout = async (url: string, opts: RequestInit, timeoutMs = 6000): Promise<Response> => {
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
    };

    try {
      return await fetchWithTimeout(primaryUrl, options);
    } catch (primaryErr) {
      const fallbackHosts = [
        'http://192.168.1.6:8000',
        'http://10.0.2.2:8000',
        'http://127.0.0.1:8000',
        'http://localhost:8000',
      ].filter((h) => !primaryUrl.startsWith(h));

      for (const host of fallbackHosts) {
        try {
          const res = await fetchWithTimeout(`${host}${endpoint}`, options, 3000);
          return res;
        } catch {
          // continue
        }
      }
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

  async updateProfile(userId: number, profileData: Partial<UserProfile>): Promise<any> {
    const res = await this.request(`/api/auth/profile/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Profile update failed');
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
    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (search) params.append('search', search);
      const endpoint = `/api/nurseries${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  async getNurseryDetails(id: number | string): Promise<any> {
    const res = await this.request(`/api/nurseries/${id}`);
    if (!res.ok) throw new Error('Nursery details not found');
    return await res.json();
  }

  async getCrops(category?: string, search?: string, district?: string): Promise<CropItem[]> {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.append('category', category);
      if (search) params.append('search', search);
      if (district && district !== 'All') params.append('district', district);
      const endpoint = `/api/crops${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await this.request(endpoint);
      if (!res.ok) return [];
      return await res.json();
    } catch {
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
  }): Promise<any> {
    const res = await this.request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Order booking failed');
    return json;
  }

  async getUserOrders(userId: number): Promise<OrderItem[]> {
    try {
      const res = await this.request(`/api/orders/user/${userId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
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

  async updateOrderStatus(orderId: number, status: string, trackingNumber?: string): Promise<any> {
    const res = await this.request(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, tracking_number: trackingNumber }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to update order status');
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
}

export const apiService = new ApiService();

export const resolveImageUrl = (url?: string | null): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  const baseUrl = API_BASE_URL.replace(/\/$/, '');
  if (url.startsWith('/')) return `${baseUrl}${url}`;
  return `${baseUrl}/${url}`;
};
