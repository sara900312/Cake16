import { useEffect, useState } from 'react';
import { getReservationCountForCake, getAvailableQuantity, canBookCakeNow } from '../lib/bookingAvailabilityService';
import { supabase } from '../lib/supabaseClient';
import { useStoreConfig } from './useStoreConfig';

export const useCakeAvailableBookings = (cakeId, cake) => {
  const { config: storeConfig } = useStoreConfig();
  const [availability, setAvailability] = useState({
    booked: 0,
    available: 0,
    max: 6,
    canBook: false,
    disableReason: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAvailability = async () => {
    if (!cakeId || !cake || !storeConfig) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null); // Clear previous errors

      // Get availability data with default fallback
      let availData;
      try {
        availData = await getAvailableQuantity(cake, storeConfig);
      } catch (err) {
        console.error('Error getting availability quantity:', err);
        availData = {
          booked: 0,
          available: cake.max_quantity || storeConfig.max_per_cake || 6,
          max: cake.max_quantity || storeConfig.max_per_cake || 6,
        };
      }

      // Check if booking is possible with default fallback
      let bookingCheck;
      try {
        bookingCheck = await canBookCakeNow(cake, storeConfig);
      } catch (err) {
        console.error('Error checking booking availability:', err);
        bookingCheck = { available: false, reason: 'Unable to check availability' };
      }

      setAvailability({
        booked: availData.booked || 0,
        available: availData.available || 0,
        max: availData.max || 6,
        canBook: bookingCheck.available || false,
        disableReason: bookingCheck.reason || null,
      });
    } catch (err) {
      const errorMessage = err?.message || 'Unknown error fetching cake availability';
      setError(errorMessage);
      console.error('Error in fetchAvailability:', err);
      // Set a default state to prevent UI from breaking
      setAvailability({
        booked: 0,
        available: cake?.max_quantity || 6,
        max: cake?.max_quantity || 6,
        canBook: false,
        disableReason: 'Unable to load availability',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!cakeId || !storeConfig) return;

    fetchAvailability();

    // Subscribe to real-time updates on cake_reservations
    const subscription = supabase
      .channel(`cake_reservations_${cakeId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cake_reservations',
          filter: `cake_id=eq.${cakeId}`,
        },
        () => fetchAvailability()
      )
      .subscribe();

    // Recheck availability every minute (for time-based changes)
    const interval = setInterval(() => {
      fetchAvailability();
    }, 60000);

    return () => {
      supabase.removeChannel(subscription);
      clearInterval(interval);
    };
  }, [cakeId, storeConfig]);

  return {
    availability,
    isLoading,
    error,
    refetch: fetchAvailability,
  };
};
