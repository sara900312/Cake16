import { useEffect, useState, useCallback } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';
import {
  areReservationsAvailableToday,
  countTodayReservations,
  getMaxReservationsForToday,
} from '@/lib/cakeService';

/**
 * Hook to check reservation availability for today
 * Returns availability status, current count, max count, and remaining slots
 */
export const useReservationAvailability = () => {
  const { supabase } = useSupabase();
  const [availability, setAvailability] = useState({
    available: false,
    reason: 'loading', // loading | available | full | closed | error
    message: 'جاري التحقق...',
    current: 0,
    max: 0,
    remaining: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check availability
  const checkAvailability = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await areReservationsAvailableToday();
      setAvailability(result);
      setError(null);
    } catch (err) {
      setError(err.message);
      setAvailability({
        available: false,
        reason: 'error',
        message: 'خطأ في التحقق من الحجوزات',
        current: 0,
        max: 0,
        remaining: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    checkAvailability();

    if (!supabase) return;

    // Subscribe to changes in reservations
    const subscription = supabase
      .channel('cake_reservations')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'cake_reservations',
        },
        () => checkAvailability()
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'cake_reservations',
        },
        () => checkAvailability()
      )
      .subscribe();

    return () => {
      if (supabase && subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, [checkAvailability, supabase]);

  // Refetch every minute to ensure freshness
  useEffect(() => {
    const timer = setInterval(checkAvailability, 60000);
    return () => clearInterval(timer);
  }, [checkAvailability]);

  return {
    ...availability,
    isLoading,
    error,
    refetch: checkAvailability,
  };
};

/**
 * Hook to get display info for reservation availability
 * Returns formatted strings and colors for UI display
 */
export const useReservationAvailabilityDisplay = () => {
  const availability = useReservationAvailability();

  const getDisplayInfo = () => {
    const { available, reason, remaining, current, max, message } = availability;

    if (availability.isLoading) {
      return {
        status: 'loading',
        message: 'جاري التحقق...',
        color: '#6b7280',
        badgeColor: 'bg-gray-100 text-gray-700',
        icon: '⏳',
        disabled: true,
      };
    }

    if (reason === 'closed') {
      return {
        status: 'closed',
        message: 'المتجر مغلق',
        color: '#ef4444',
        badgeColor: 'bg-red-100 text-red-700',
        icon: '🔴',
        disabled: true,
      };
    }

    if (reason === 'full') {
      return {
        status: 'waitlist',
        message: 'الحجوزات امتلأت - قائمة انتظار',
        detailMessage: `جميع الحجوزات الـ ${max} مؤكدة. هل تريد الانتظار؟`,
        color: '#f59e0b',
        badgeColor: 'bg-amber-100 text-amber-700',
        icon: '⚠️',
        disabled: false,
        showWaitlist: true,
      };
    }

    if (reason === 'available') {
      return {
        status: 'available',
        message: `${remaining} حجوزات متاحة`,
        detailMessage: `تم حجز ${current} من ${max}`,
        color: '#10b981',
        badgeColor: 'bg-green-100 text-green-700',
        icon: '🟢',
        disabled: false,
      };
    }

    if (reason === 'error') {
      return {
        status: 'error',
        message: 'خطأ في التحقق',
        color: '#6b7280',
        badgeColor: 'bg-gray-100 text-gray-700',
        icon: '❌',
        disabled: true,
      };
    }

    return {
      status: 'unknown',
      message: message,
      color: '#6b7280',
      badgeColor: 'bg-gray-100 text-gray-700',
      icon: '❓',
      disabled: true,
    };
  };

  return {
    ...availability,
    displayInfo: getDisplayInfo(),
  };
};
