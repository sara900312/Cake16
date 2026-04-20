import { useMemo } from 'react';
import { useCakeStoreStatus } from './useCakeStoreStatus';

/**
 * Hook to get store status display information for customers
 * Includes colors, icons, messages, and availability status
 */
export const useStoreStatusDisplay = () => {
  const { isOpen, todaySchedule, isLoading, getTimeUntilClosing, getTimeUntilOpening, getTodayInfo } = useCakeStoreStatus();

  const statusDisplay = useMemo(() => {
    const todayInfo = getTodayInfo();

    if (isOpen) {
      // Store is open
      const timeUntilClosing = getTimeUntilClosing();
      let closingMessage = 'المتجر مفتوح الآن';

      if (timeUntilClosing) {
        if (timeUntilClosing <= 60) {
          closingMessage = `يغلق بعد ${timeUntilClosing} دقيقة`;
        } else if (timeUntilClosing <= 120) {
          closingMessage = `يغلق بعد ساعة`;
        }
      }

      return {
        isOpen: true,
        status: 'open',
        statusAr: 'مفتوح',
        message: closingMessage,
        hoursMessage: `ساعات العمل اليوم: ${todaySchedule?.open_time} - ${todaySchedule?.close_time}`,
        color: '#10b981',
        backgroundColor: '#ecfdf5',
        borderColor: '#a7f3d0',
        badgeColor: 'bg-green-100 text-green-700',
        icon: '🟢',
        buttonDisabled: false,
        buttonTooltip: null,
      };
    } else {
      // Store is closed
      const timeUntilOpening = getTimeUntilOpening();
      const isTodayOpen = todaySchedule?.is_open;

      let message = 'المتجر مغلق حالياً';
      let hoursMessage = '';

      if (isTodayOpen) {
        message = 'المتجر مغلق حالياً';
        hoursMessage = `سيفتح الساعة ${todaySchedule?.open_time}`;
      } else {
        message = 'المتجر مغلق اليوم';
        hoursMessage = '';
      }

      return {
        isOpen: false,
        status: 'closed',
        statusAr: 'مغلق',
        message,
        hoursMessage,
        color: '#ef4444',
        backgroundColor: '#fef2f2',
        borderColor: '#fecaca',
        badgeColor: 'bg-red-100 text-red-700',
        icon: '🔴',
        buttonDisabled: true,
        buttonTooltip: 'المتجر مغلق حالياً - لا يمكنك الحجز الآن',
      };
    }
  }, [isOpen, todaySchedule, getTimeUntilClosing, getTimeUntilOpening, getTodayInfo]);

  return {
    ...statusDisplay,
    isLoading,
    todaySchedule,
  };
};
