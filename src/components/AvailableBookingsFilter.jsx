import React, { useState, useMemo } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCakeAvailableBookings } from '@/hooks/useCakeAvailableBookings';
import { useStoreConfig } from '@/hooks/useStoreConfig';

const AvailableBookingsFilter = ({ cakes = [], onFilterChange }) => {
  const [filterActive, setFilterActive] = useState(false);
  const { config: storeConfig } = useStoreConfig();

  // Count cakes with available bookings
  const availableCakesCount = useMemo(() => {
    if (!cakes.length || !storeConfig || !storeConfig.store_open) {
      return 0;
    }

    let count = 0;
    cakes.forEach(cake => {
      // A cake is considered "bookable" if it's available and store is open
      if (cake.available !== false) {
        count++;
      }
    });

    return count;
  }, [cakes, storeConfig]);

  const handleToggleFilter = () => {
    const newState = !filterActive;
    setFilterActive(newState);
    
    if (newState) {
      // Filter for available bookings
      const filtered = cakes.filter(cake => cake.available !== false);
      onFilterChange(filtered, true);
    } else {
      // Reset filter
      onFilterChange(cakes, false);
    }
  };

  const isStoreOpen = storeConfig?.store_open;

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={handleToggleFilter}
        disabled={!isStoreOpen || availableCakesCount === 0}
        className={`flex items-center gap-2 font-semibold rounded-full transition-all duration-200 ${
          filterActive
            ? 'gradient-bg text-white'
            : isStoreOpen && availableCakesCount > 0
            ? 'border-[#FF2F92]/30 text-[#5A3E55] hover:bg-[#FF2F92]/10 hover:border-[#FF2F92]/60 border'
            : 'border border-gray-300 text-gray-400 cursor-not-allowed'
        }`}
        title={!isStoreOpen ? 'Store is currently closed' : availableCakesCount === 0 ? 'No cakes available for booking' : ''}
      >
        <Sparkles className="h-4 w-4" />
        <span>الحجوزات المتاحة</span>
        {availableCakesCount > 0 && (
          <span className={`ml-2 px-2 py-0.5 rounded text-xs font-bold ${
            filterActive 
              ? 'bg-white/30' 
              : 'bg-[#FF2F92]/20 text-[#FF2F92]'
          }`}>
            {availableCakesCount}
          </span>
        )}
        {filterActive && <X className="h-4 w-4" />}
      </Button>
    </div>
  );
};

export default AvailableBookingsFilter;
