import React from 'react';
import { AlertCircle, CheckCircle, TrendingDown } from 'lucide-react';
import { useCakeAvailableBookings } from '@/hooks/useCakeAvailableBookings';
import { formatAvailabilityMessageAr } from '@/lib/bookingAvailabilityService';

const CakeAvailabilityStatus = ({ cakeId, cake, showLabel = true, compact = false }) => {
  const { availability, isLoading } = useCakeAvailableBookings(cakeId, cake);

  if (isLoading) {
    return (
      <div className="text-center py-2">
        <div className="inline-block w-4 h-4 rounded-full border-2 border-pink-200 border-t-pink-500 animate-spin"></div>
      </div>
    );
  }

  const isFullyBooked = availability.available === 0;
  const percentageBooked = (availability.booked / availability.max) * 100;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {availability.canBook ? (
          <CheckCircle className="h-4 w-4 text-green-600" />
        ) : (
          <AlertCircle className="h-4 w-4 text-red-600" />
        )}
        <span className={`text-xs font-semibold ${
          availability.canBook ? 'text-green-600' : 'text-red-600'
        }`}>
          {availability.available} متاح
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Availability Count */}
      <div className={`flex items-center gap-3 p-3 rounded-lg ${
        isFullyBooked 
          ? 'bg-red-50 border border-red-200' 
          : 'bg-green-50 border border-green-200'
      }`}>
        <div className="flex-shrink-0">
          {isFullyBooked ? (
            <TrendingDown className="h-5 w-5 text-red-600" />
          ) : (
            <CheckCircle className="h-5 w-5 text-green-600" />
          )}
        </div>
        <div className="flex-1">
          <p className={`text-sm font-semibold ${
            isFullyBooked ? 'text-red-700' : 'text-green-700'
          }`}>
            {formatAvailabilityMessageAr(cake, availability)}
          </p>
          <p className="text-xs text-[#5A3E55]/60 mt-1">
            {availability.booked} من أصل {availability.max} حجز
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-[#FF2F92] to-[#FF1B6D] h-full rounded-full transition-all duration-300"
            style={{ width: `${percentageBooked}%` }}
          ></div>
        </div>
        <p className="text-xs text-[#5A3E55]/60">
          {percentageBooked.toFixed(0)}% مكتمل
        </p>
      </div>

      {/* Disable Reason (if applicable) */}
      {availability.disableReason && !availability.canBook && (
        <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-yellow-700">
            {availability.disableReason}
          </p>
        </div>
      )}
    </div>
  );
};

export default CakeAvailabilityStatus;
