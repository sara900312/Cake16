import { supabase } from './supabaseClient';

/**
 * Store Admin API Service
 * Handles all admin operations for cake store management
 */

const API_BASE = 'https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/store-admin-api';

/**
 * Get authorization token from Supabase
 */
async function getAuthToken() {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error || !session?.access_token) {
      throw new Error('Not authenticated');
    }

    return session.access_token;
  } catch (error) {
    console.error('Failed to get auth token:', error);
    throw error;
  }
}

/**
 * Make API call with authentication
 */
async function apiCall(endpoint, options = {}) {
  try {
    const token = await getAuthToken();

    const config = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `API error: ${response.status}`);
    }

    return data.data || data;
  } catch (error) {
    console.error(`API call failed: ${endpoint}`, error);
    throw error;
  }
}

// ==================== STORE CONFIG API ====================

export const storeConfigAPI = {
  /**
   * Get store configuration
   */
  async getConfig() {
    return apiCall('/store-config', { method: 'GET' });
  },

  /**
   * Update store configuration
   */
  async updateConfig(config) {
    return apiCall('/store-config', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  },

  /**
   * Toggle store open/closed status
   */
  async toggleStoreStatus(isOpen) {
    return apiCall('/store-config', {
      method: 'PUT',
      body: JSON.stringify({ store_open: isOpen }),
    });
  },

  /**
   * Update store hours
   */
  async updateStoreHours(openTime, closeTime) {
    return apiCall('/store-config', {
      method: 'PUT',
      body: JSON.stringify({ open_time: openTime, close_time: closeTime }),
    });
  },

  /**
   * Update open days
   */
  async updateOpenDays(days) {
    return apiCall('/store-config', {
      method: 'PUT',
      body: JSON.stringify({ open_days: days }),
    });
  },

  /**
   * Update max per cake
   */
  async updateMaxPerCake(max) {
    return apiCall('/store-config', {
      method: 'PUT',
      body: JSON.stringify({ max_per_cake: max }),
    });
  },
};

// ==================== CAKES API ====================

export const cakesAPI = {
  /**
   * Get all cakes
   */
  async getCakes() {
    return apiCall('/cakes', { method: 'GET' });
  },

  /**
   * Get single cake by ID
   */
  async getCakeById(cakeId) {
    return apiCall(`/cakes?id=${cakeId}`, { method: 'GET' });
  },

  /**
   * Create new cake
   */
  async createCake(cakeData) {
    return apiCall('/cakes', {
      method: 'POST',
      body: JSON.stringify(cakeData),
    });
  },

  /**
   * Update cake
   */
  async updateCake(cakeId, cakeData) {
    return apiCall(`/cakes?id=${cakeId}`, {
      method: 'PUT',
      body: JSON.stringify(cakeData),
    });
  },

  /**
   * Delete cake
   */
  async deleteCake(cakeId) {
    return apiCall(`/cakes?id=${cakeId}`, { method: 'DELETE' });
  },

  /**
   * Toggle cake availability
   */
  async toggleAvailability(cakeId, available) {
    return apiCall(`/cakes?id=${cakeId}`, {
      method: 'PUT',
      body: JSON.stringify({ available }),
    });
  },

  /**
   * Update cake max quantity
   */
  async updateMaxQuantity(cakeId, maxQuantity) {
    return apiCall(`/cakes?id=${cakeId}`, {
      method: 'PUT',
      body: JSON.stringify({ max_quantity: maxQuantity }),
    });
  },
};

// ==================== BOOKINGS API ====================

export const bookingsAPI = {
  /**
   * Get all bookings
   */
  async getAllBookings() {
    return apiCall('/bookings', { method: 'GET' });
  },

  /**
   * Get bookings for specific cake with availability
   */
  async getBookingsByCake(cakeId) {
    return apiCall(`/bookings?cake_id=${cakeId}`, { method: 'GET' });
  },

  /**
   * Update booking status
   */
  async updateBookingStatus(bookingId, status) {
    return apiCall(`/bookings?id=${bookingId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  /**
   * Confirm booking
   */
  async confirmBooking(bookingId) {
    return apiCall(`/bookings?id=${bookingId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Confirmed' }),
    });
  },

  /**
   * Cancel booking
   */
  async cancelBooking(bookingId) {
    return apiCall(`/bookings?id=${bookingId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Cancelled' }),
    });
  },
};

// ==================== ADMIN MANAGEMENT API ====================

export const adminsAPI = {
  /**
   * Get all admins
   */
  async getAdmins() {
    return apiCall('/admins', { method: 'GET' });
  },

  /**
   * Get single admin by ID
   */
  async getAdminById(adminId) {
    return apiCall(`/admins?id=${adminId}`, { method: 'GET' });
  },

  /**
   * Create new admin user
   */
  async createAdmin(adminData) {
    return apiCall('/admins', {
      method: 'POST',
      body: JSON.stringify(adminData),
    });
  },

  /**
   * Update admin profile
   */
  async updateAdmin(adminId, adminData) {
    return apiCall(`/admins?id=${adminId}`, {
      method: 'PUT',
      body: JSON.stringify(adminData),
    });
  },

  /**
   * Delete admin user
   */
  async deleteAdmin(adminId) {
    return apiCall(`/admins?id=${adminId}`, { method: 'DELETE' });
  },

  /**
   * Toggle admin active status
   */
  async toggleAdminStatus(adminId, isActive) {
    return apiCall(`/admins?id=${adminId}`, {
      method: 'PUT',
      body: JSON.stringify({ is_active: isActive }),
    });
  },
};

// ==================== BATCH OPERATIONS ====================

/**
 * Get complete store dashboard data
 */
export async function getStoreDashboard() {
  try {
    const [config, cakes, bookings] = await Promise.all([
      storeConfigAPI.getConfig(),
      cakesAPI.getCakes(),
      bookingsAPI.getAllBookings(),
    ]);

    return {
      config,
      cakes,
      bookings,
    };
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
    throw error;
  }
}

/**
 * Get cake with all its booking details
 */
export async function getCakeWithBookings(cakeId) {
  try {
    const [cake, bookingData] = await Promise.all([
      cakesAPI.getCakeById(cakeId),
      bookingsAPI.getBookingsByCake(cakeId),
    ]);

    return {
      cake,
      ...bookingData,
    };
  } catch (error) {
    console.error('Failed to fetch cake with bookings:', error);
    throw error;
  }
}
