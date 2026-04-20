import { supabase } from './supabaseClient';

/**
 * Booking Availability Service
 * Handles all logic for determining if a cake can be booked
 */

// Get count of confirmed + pending reservations for a specific cake
export const getReservationCountForCake = async (cakeId) => {
  try {
    const { data, error } = await supabase
      .from('cake_reservations')
      .select('id, quantity', { count: 'exact' })
      .eq('cake_id', cakeId)
      .in('status', ['Confirmed', 'Pending']);

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    // Sum quantities from all reservations
    const totalQuantity = data?.reduce((sum, reservation) => sum + (reservation.quantity || 1), 0) || 0;
    const totalCount = data?.length || 0;

    return {
      count: totalCount,
      totalQuantity: totalQuantity,
    };
  } catch (error) {
    console.error(`Error getting reservation count for cake ${cakeId}:`, error);
    return { count: 0, totalQuantity: 0 };
  }
};

// Check if a specific cake can be booked right now
export const canBookCakeNow = async (cake, storeConfig) => {
  if (!storeConfig) {
    return { available: false, reason: 'Store configuration not available' };
  }

  // Check if store is open
  if (!storeConfig.store_open) {
    return { available: false, reason: 'Store is currently closed' };
  }

  // Check if today is an open day
  const currentDay = new Date().getDay();
  if (!storeConfig.open_days.includes(currentDay)) {
    return { available: false, reason: 'Store is closed today' };
  }

  // Check if current time is within store hours
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  if (currentTime < storeConfig.open_time) {
    return { available: false, reason: `Bookings open at ${storeConfig.open_time}` };
  }

  if (currentTime > storeConfig.close_time) {
    return { available: false, reason: `Bookings closed at ${storeConfig.close_time}` };
  }

  // Check if cake is available
  if (!cake.available) {
    return { available: false, reason: 'This cake is not available' };
  }

  // Check if max quantity is reached
  const maxQuantity = cake.max_quantity || storeConfig.max_per_cake || 6;
  const reservationData = await getReservationCountForCake(cake.id);

  if (reservationData.count >= maxQuantity) {
    return { available: false, reason: 'Maximum bookings reached for this cake' };
  }

  // All checks passed
  return { available: true, reason: null };
};

// Get available quantity for a cake
export const getAvailableQuantity = async (cake, storeConfig) => {
  const maxQuantity = cake.max_quantity || storeConfig?.max_per_cake || 6;
  const reservationData = await getReservationCountForCake(cake.id);
  const availableSlots = maxQuantity - reservationData.count;

  return {
    booked: reservationData.count,
    available: Math.max(0, availableSlots),
    max: maxQuantity,
  };
};

// Get disable reason for booking button
export const getBookingDisableReason = async (cake, storeConfig) => {
  const bookingCheck = await canBookCakeNow(cake, storeConfig);
  
  if (bookingCheck.available) {
    return null;
  }

  return bookingCheck.reason;
};

// Format availability message for display
export const formatAvailabilityMessage = (cake, availabilityData) => {
  if (availabilityData.available === 0) {
    return 'No bookings available - fully booked';
  }

  if (availabilityData.available === 1) {
    return `${availabilityData.available} booking available`;
  }

  return `${availabilityData.available} bookings available`;
};

// Format availability message in Arabic
export const formatAvailabilityMessageAr = (cake, availabilityData) => {
  if (availabilityData.available === 0) {
    return 'لا توجد حجوزات متاحة - تم الامتلاء';
  }

  if (availabilityData.available === 1) {
    return `حجز واحد متاح`;
  }

  return `${availabilityData.available} حجوزات متاحة`;
};
