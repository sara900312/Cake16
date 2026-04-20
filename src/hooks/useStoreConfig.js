import { useEffect, useState } from 'react';
import { getStoreConfig, updateStoreConfig, isStoreCurrentlyOpen, getNextOpeningTime } from '../lib/storeConfigService';
import { supabase } from '../lib/supabaseClient';

export const useStoreConfig = () => {
  const [config, setConfig] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [nextOpeningTime, setNextOpeningTime] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchConfig = async () => {
    try {
      setIsLoading(true);
      setError(null); // Clear previous errors
      const data = await getStoreConfig();

      // Ensure data is valid
      if (data) {
        setConfig(data);
        setIsOpen(isStoreCurrentlyOpen(data));
        setNextOpeningTime(getNextOpeningTime(data));
      } else {
        throw new Error('Invalid store config data');
      }
    } catch (err) {
      const errorMessage = err?.message || 'Unknown error fetching store config';
      setError(errorMessage);
      console.error('Error fetching store config:', err);
      // Set a default valid config on error
      setConfig({
        store_open: true,
        open_time: '08:00',
        close_time: '22:00',
        open_days: [0, 1, 2, 3, 4, 5, 6],
        max_per_cake: 6,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('store_config_updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_config' },
        () => fetchConfig()
      )
      .subscribe();

    // Check store status every minute
    const interval = setInterval(() => {
      if (config) {
        setIsOpen(isStoreCurrentlyOpen(config));
        setNextOpeningTime(getNextOpeningTime(config));
      }
    }, 60000); // 1 minute

    return () => {
      supabase.removeChannel(subscription);
      clearInterval(interval);
    };
  }, []);

  const updateConfig = async (newConfig) => {
    try {
      const updated = await updateStoreConfig(newConfig);
      setConfig(updated);
      setIsOpen(isStoreCurrentlyOpen(updated));
      setNextOpeningTime(getNextOpeningTime(updated));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateStatus = async (isOpenValue) => {
    return updateConfig({ store_open: isOpenValue });
  };

  return {
    config,
    isOpen,
    nextOpeningTime,
    isLoading,
    error,
    updateConfig,
    updateStatus,
    refetch: fetchConfig,
  };
};
