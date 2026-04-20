import { supabase } from './supabaseClient';

/**
 * Cake Service - Maps cake table data to app format
 * Handles all operations related to cakes, options, reservations, and commission
 */

// ==================== CAKES ====================
export const getCakes = async (filters = {}) => {
  try {
    let query = supabase
      .from('cakes')
      .select('*');

    if (filters.available !== undefined) {
      query = query.eq('available', filters.available);
    }

    if (filters.id) {
      query = query.eq('id', filters.id);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Map cake data to app format
    return data?.map(cake => ({
      id: cake.id,
      name: cake.name_en, // Use English name as default
      name_ar: cake.name_ar,
      name_en: cake.name_en,
      description: cake.description,
      price: parseFloat(cake.base_price),
      base_price: parseFloat(cake.base_price),
      image: cake.image,
      image_url: cake.image,
      image1: cake.image1,
      image2: cake.image2,
      image3: cake.image3,
      video_url: cake.video_url,
      available: cake.available,
      max_quantity: cake.max_quantity || 6,
      created_at: cake.created_at,
      updated_at: cake.updated_at,
      // Add type field for app compatibility
      type: 'cake',
    })) || [];
  } catch (error) {
    console.error('Error fetching cakes:', error);
    return [];
  }
};

export const getCakeById = async (cakeId) => {
  try {
    const { data, error } = await supabase
      .from('cakes')
      .select('*')
      .eq('id', cakeId)
      .single();

    if (error) throw error;

    if (!data) return null;

    return {
      id: data.id,
      name: data.name_en,
      name_ar: data.name_ar,
      name_en: data.name_en,
      description: data.description,
      price: parseFloat(data.base_price),
      base_price: parseFloat(data.base_price),
      image: data.image,
      image_url: data.image,
      image1: data.image1,
      image2: data.image2,
      image3: data.image3,
      video_url: data.video_url,
      available: data.available,
      max_quantity: data.max_quantity || 6,
      created_at: data.created_at,
      updated_at: data.updated_at,
      type: 'cake',
    };
  } catch (error) {
    console.error(`Error fetching cake ${cakeId}:`, error);
    return null;
  }
};

// ==================== CAKE OPTIONS ====================
export const getCakeOptions = async (cakeId) => {
  try {
    const { data, error } = await supabase
      .from('cake_options')
      .select('*')
      .eq('cake_id', cakeId);

    if (error) throw error;

    // Group options by type
    const grouped = {};
    data?.forEach(option => {
      if (!grouped[option.option_type]) {
        grouped[option.option_type] = [];
      }
      grouped[option.option_type].push({
        id: option.id,
        type: option.option_type, // size, shape, flavor, decoration
        name: option.option_name,
        name_ar: option.option_name,
        price_modifier: parseFloat(option.additional_price || 0),
        additional_price: parseFloat(option.additional_price || 0),
      });
    });

    return grouped;
  } catch (error) {
    console.error(`Error fetching options for cake ${cakeId}:`, error);
    return {};
  }
};

// ==================== RESERVATIONS ====================
export const createReservation = async (reservationData) => {
  try {
    const payload = {
      cake_id: reservationData.cake_id,
      user_id: reservationData.user_id,
      quantity: reservationData.quantity || 1,
      selected_options: reservationData.selected_options || {},
      payment_proof: reservationData.payment_proof,
      status: 'Pending',
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('cake_reservations')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating reservation:', error);
    throw error;
  }
};

export const getReservations = async (userId = null, filters = {}) => {
  try {
    let query = supabase
      .from('cake_reservations')
      .select(`
        id,
        cake_id,
        user_id,
        quantity,
        selected_options,
        payment_proof,
        status,
        created_at,
        confirmed_at,
        cakes(id, name_ar, name_en, base_price, image)
      `);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching reservations:', error);
    return [];
  }
};

export const updateReservationStatus = async (reservationId, status) => {
  try {
    const { data, error } = await supabase
      .from('cake_reservations')
      .update({ 
        status,
        confirmed_at: status === 'Confirmed' ? new Date().toISOString() : null 
      })
      .eq('id', reservationId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating reservation:', error);
    throw error;
  }
};

// ==================== COMMISSION ====================
export const getCommission = async (cakeId) => {
  try {
    const { data, error } = await supabase
      .from('cake_commission')
      .select('*')
      .eq('cake_id', cakeId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    return data ? {
      id: data.id,
      cake_id: data.cake_id,
      commission_percent: parseFloat(data.commission_percent || 0),
      created_at: data.created_at,
    } : null;
  } catch (error) {
    console.error(`Error fetching commission for cake ${cakeId}:`, error);
    return null;
  }
};

// ==================== STORE SCHEDULE ====================
export const getStoreSchedule = async () => {
  try {
    const { data, error } = await supabase
      .from('cake_store_schedule')
      .select('*')
      .order('day_of_week', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching store schedule:', error);
    return [];
  }
};

export const getStoreStatus = async () => {
  try {
    const { data, error } = await supabase
      .from('cake_store_schedule')
      .select('store_open')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    return data?.store_open ?? true;
  } catch (error) {
    console.error('Error fetching store status:', error);
    return true;
  }
};

export const updateStoreStatus = async (isOpen) => {
  try {
    const { data, error } = await supabase
      .from('cake_store_schedule')
      .insert([{
        store_open: isOpen,
        open_datetime: isOpen ? new Date().toISOString() : null,
        close_datetime: !isOpen ? new Date().toISOString() : null,
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating store status:', error);
    throw error;
  }
};

// ==================== WEEKLY SCHEDULE MANAGEMENT ====================
export const updateScheduleDay = async (dayOfWeek, scheduleData) => {
  try {
    const { open_time, close_time, is_open, max_reservations } = scheduleData;

    // First, try to update existing record
    const { data: existingData, error: fetchError } = await supabase
      .from('cake_store_schedule')
      .select('id')
      .eq('day_of_week', dayOfWeek)
      .maybeSingle();

    let result;
    const updatePayload = {
      is_open,
      open_time: is_open ? open_time : null,
      close_time: is_open ? close_time : null,
      max_reservations: max_reservations ? Math.max(1, max_reservations) : 50, // Default to 50 if not set
      updated_at: new Date().toISOString(),
    };

    if (existingData) {
      // Update existing record
      const { data, error } = await supabase
        .from('cake_store_schedule')
        .update(updatePayload)
        .eq('id', existingData.id)
        .select()
        .single();

      if (error) throw error;
      result = data;
    } else {
      // Insert new record
      const { data, error } = await supabase
        .from('cake_store_schedule')
        .insert([{
          day_of_week: dayOfWeek,
          ...updatePayload,
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      result = data;
    }

    return result;
  } catch (error) {
    console.error(`Error updating schedule for day ${dayOfWeek}:`, error);
    throw error;
  }
};

// Initialize or get weekly schedule (ensures all 7 days exist)
export const getWeeklySchedule = async () => {
  try {
    const { data, error } = await supabase
      .from('cake_store_schedule')
      .select('*')
      .order('day_of_week', { ascending: true });

    if (error) throw error;

    // Create a map of existing days
    const schedule = {};
    data?.forEach(day => {
      schedule[day.day_of_week] = day;
    });

    // Ensure all 7 days exist with defaults
    const completeSchedule = [];
    for (let i = 0; i < 7; i++) {
      if (schedule[i]) {
        completeSchedule.push(schedule[i]);
      } else {
        // Default: closed
        completeSchedule.push({
          day_of_week: i,
          is_open: false,
          open_time: null,
          close_time: null,
        });
      }
    }

    return completeSchedule;
  } catch (error) {
    console.error('Error fetching weekly schedule:', error);
    return [];
  }
};

// Check if store is open based on current time and today's schedule
export const isStoreOpenNow = async () => {
  try {
    const now = new Date();
    // getDay(): 0=Sunday, 1=Monday, ..., 6=Saturday (matches our DB format)
    const todayDayOfWeek = now.getDay();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

    const schedule = await getWeeklySchedule();
    const todaySchedule = schedule.find(s => s.day_of_week === todayDayOfWeek);

    if (!todaySchedule || !todaySchedule.is_open) {
      return false;
    }

    // Check if current time is within working hours
    if (todaySchedule.open_time && todaySchedule.close_time) {
      const isAfterOpen = currentTime >= todaySchedule.open_time;
      const isBeforeClose = currentTime <= todaySchedule.close_time;
      return isAfterOpen && isBeforeClose;
    }

    return false;
  } catch (error) {
    console.error('Error checking if store is open now:', error);
    return false;
  }
};

// Get today's schedule details
export const getTodaySchedule = async () => {
  try {
    const now = new Date();
    // getDay(): 0=Sunday, 1=Monday, ..., 6=Saturday (matches our DB format)
    const todayDayOfWeek = now.getDay();

    const schedule = await getWeeklySchedule();
    const todaySchedule = schedule.find(s => s.day_of_week === todayDayOfWeek);

    return todaySchedule || {
      day_of_week: todayDayOfWeek,
      is_open: false,
      open_time: null,
      close_time: null,
    };
  } catch (error) {
    console.error('Error fetching today schedule:', error);
    return null;
  }
};

// Day names mapping (Sunday = 0)
export const getDayName = (dayOfWeek, locale = 'ar') => {
  const dayNamesAr = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const dayNamesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  if (locale === 'ar') {
    return dayNamesAr[dayOfWeek] || '';
  }
  return dayNamesEn[dayOfWeek] || '';
};

// ==================== DAILY RESERVATION LIMITS ====================

// Count confirmed reservations for a specific date
export const countReservationsForDate = async (date) => {
  try {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data, error, count } = await supabase
      .from('cake_reservations')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString())
      .eq('status', 'Confirmed');

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Error counting reservations for date:', error);
    return 0;
  }
};

// Count confirmed reservations for today
export const countTodayReservations = async () => {
  return countReservationsForDate(new Date());
};

// Get max reservations for a specific day of week
export const getMaxReservationsForDay = async (dayOfWeek) => {
  try {
    const { data, error } = await supabase
      .from('cake_store_schedule')
      .select('max_reservations')
      .eq('day_of_week', dayOfWeek)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') throw error;

    // Default to 50 if not set
    return data?.max_reservations || 50;
  } catch (error) {
    console.error(`Error fetching max reservations for day ${dayOfWeek}:`, error);
    return 50; // Default
  }
};

// Get max reservations for today
export const getMaxReservationsForToday = async () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  return getMaxReservationsForDay(dayOfWeek);
};

// Check if reservations are available for today
export const areReservationsAvailableToday = async () => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay();

    // Check if store is open today
    const { data: scheduleData, error: scheduleError } = await supabase
      .from('cake_store_schedule')
      .select('is_open, max_reservations')
      .eq('day_of_week', dayOfWeek)
      .maybeSingle();

    if (scheduleError && scheduleError.code !== 'PGRST116') throw scheduleError;

    if (!scheduleData?.is_open) {
      return {
        available: false,
        reason: 'closed',
        message: 'المتجر مغلق اليوم',
      };
    }

    // Count today's reservations
    const confirmedCount = await countTodayReservations();
    const maxReservations = scheduleData?.max_reservations || 50;

    const isAvailable = confirmedCount < maxReservations;

    return {
      available: isAvailable,
      reason: isAvailable ? 'available' : 'full',
      message: isAvailable
        ? `${maxReservations - confirmedCount} حجوزات متبقية اليوم`
        : 'لا توجد حجوزات متاحة اليوم',
      current: confirmedCount,
      max: maxReservations,
      remaining: Math.max(0, maxReservations - confirmedCount),
    };
  } catch (error) {
    console.error('Error checking reservation availability:', error);
    return {
      available: false,
      reason: 'error',
      message: 'خطأ في التحقق من الحجوزات',
      current: 0,
      max: 0,
      remaining: 0,
    };
  }
};

// Update max reservations for a day
export const updateMaxReservationsForDay = async (dayOfWeek, maxReservations) => {
  try {
    // First, check if record exists
    const { data: existingData, error: fetchError } = await supabase
      .from('cake_store_schedule')
      .select('id')
      .eq('day_of_week', dayOfWeek)
      .maybeSingle();

    if (fetchError && fetchError.code !== 'PGRST116') throw fetchError;

    let result;
    if (existingData) {
      // Update existing record
      const { data, error } = await supabase
        .from('cake_store_schedule')
        .update({
          max_reservations: Math.max(1, maxReservations), // Ensure at least 1
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingData.id)
        .select()
        .single();

      if (error) throw error;
      result = data;
    } else {
      // Insert new record with default values
      const { data, error } = await supabase
        .from('cake_store_schedule')
        .insert([{
          day_of_week: dayOfWeek,
          is_open: false,
          open_time: null,
          close_time: null,
          max_reservations: Math.max(1, maxReservations),
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      result = data;
    }

    return result;
  } catch (error) {
    console.error(`Error updating max reservations for day ${dayOfWeek}:`, error);
    throw error;
  }
};
