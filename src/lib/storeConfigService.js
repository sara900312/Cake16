import { supabase } from './supabaseClient';

/**
 * Store Configuration Service
 * Handles all operations related to store settings and configuration
 * 
 * Database Schema:
 * - store_config table with fields:
 *   - id (primary key)
 *   - store_open (BOOLEAN) - Whether the store is open for bookings
 *   - open_time (TIME) - Daily opening time for bookings (HH:MM format)
 *   - close_time (TIME) - Daily closing time for bookings (HH:MM format)
 *   - open_days (JSON/ARRAY) - Days of week open for bookings (0-6, where 0=Sunday)
 *   - max_per_cake (INTEGER) - Default max bookings per cake
 *   - created_at (TIMESTAMP)
 *   - updated_at (TIMESTAMP)
 */

// Default configuration fallback
const DEFAULT_CONFIG = {
  store_open: true,
  open_time: '08:00',
  close_time: '22:00',
  open_days: [0, 1, 2, 3, 4, 5, 6], // All days
  max_per_cake: 6,
};

// Get current store configuration
export const getStoreConfig = async () => {
  try {
    // First, try to get existing config without .single() to handle empty table
    const { data, error } = await supabase
      .from('store_config')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Error fetching store config:', error);
      // Return default config on error (RLS or network issue)
      return DEFAULT_CONFIG;
    }

    // If data exists, return the first row
    if (data && data.length > 0) {
      return data[0];
    }

    // If table is empty, return default config
    // Note: Don't try to auto-create from frontend due to RLS restrictions
    // Creating should be done via Admin API (Edge Function) instead
    console.warn('⚠️  store_config table is empty. Using default configuration.');
    console.warn('💡 Tip: Use the Store Admin API (Edge Function) to create config, not the frontend client.');
    return DEFAULT_CONFIG;
  } catch (error) {
    console.error('Error in getStoreConfig:', error);
    return DEFAULT_CONFIG;
  }
};

// Update store configuration
// Note: This now uses the Store Admin API (Edge Function) for updates
// For admin operations, use storeAdminService.js instead
export const updateStoreConfig = async (configData) => {
  try {
    // Import here to avoid circular dependencies
    const { storeConfigAPI } = await import('./storeAdminService.js');

    // Use the Admin API for updates (requires Admin authentication)
    return await storeConfigAPI.updateConfig(configData);
  } catch (error) {
    console.error('Error in updateStoreConfig:', error);

    // Fallback: try direct update (will fail if RLS is strict)
    try {
      const existing = await getStoreConfig();

      if (existing && existing.id) {
        const { data, error: updateError } = await supabase
          .from('store_config')
          .update({
            ...configData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .select();

        if (updateError) {
          console.error('RLS Error - Must use Admin API:', updateError);
          throw new Error('Admin authentication required. Use Store Admin API to update config.');
        }

        return data && data.length > 0 ? data[0] : existing;
      } else {
        throw new Error('Store config not found');
      }
    } catch (fallbackError) {
      console.error('Fallback update also failed:', fallbackError);
      throw new Error('Failed to update store config. Please use the Store Admin API.');
    }
  }
};

// Update store open/closed status
export const updateStoreStatus = async (isOpen) => {
  try {
    return await updateStoreConfig({ store_open: isOpen });
  } catch (error) {
    console.error('Error updating store status:', error);
    throw error;
  }
};

// Check if store is currently open for bookings
export const isStoreCurrentlyOpen = (config) => {
  if (!config.store_open) {
    return false;
  }

  const now = new Date();
  const currentDay = now.getDay();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // Check if today is in open_days
  if (!config.open_days.includes(currentDay)) {
    return false;
  }

  // Check if current time is within store hours
  if (currentTime < config.open_time || currentTime > config.close_time) {
    return false;
  }

  return true;
};

// Get next opening time
export const getNextOpeningTime = (config) => {
  if (isStoreCurrentlyOpen(config)) {
    return null; // Store is currently open
  }

  const now = new Date();
  const [openHour, openMinute] = config.open_time.split(':').map(Number);
  
  let nextOpen = new Date(now);
  nextOpen.setHours(openHour, openMinute, 0, 0);

  // If today's opening time has passed, start from tomorrow
  if (nextOpen <= now) {
    nextOpen.setDate(nextOpen.getDate() + 1);
  }

  // Find the next open day
  let daysChecked = 0;
  while (daysChecked < 7) {
    if (config.open_days.includes(nextOpen.getDay())) {
      return nextOpen;
    }
    nextOpen.setDate(nextOpen.getDate() + 1);
    daysChecked++;
  }

  return null; // No open days found
};

// Format time for display
export const formatTimeDisplay = (timeString) => {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours);
  const minute = parseInt(minutes);
  return `${hour}:${String(minute).padStart(2, '0')}`;
};

// Get day name in English
export const getDayName = (dayIndex) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayIndex];
};

// Get day name in Arabic
export const getDayNameAr = (dayIndex) => {
  const daysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  return daysAr[dayIndex];
};
