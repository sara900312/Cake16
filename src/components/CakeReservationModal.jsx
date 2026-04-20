import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Phone, User, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSupabase } from '@/contexts/SupabaseContext';
import { toast } from '@/components/ui/use-toast';
import { formatPrice } from '@/data/products';
import { useStoreStatusDisplay } from '@/hooks/useStoreStatusDisplay';
import { useReservationAvailabilityDisplay } from '@/hooks/useReservationAvailability';

const CakeReservationModal = ({ cake, isOpen, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isWaitlist, setIsWaitlist] = useState(false);
  const [loading, setLoading] = useState(false);
  const { supabase } = useSupabase();
  const storeStatus = useStoreStatusDisplay();
  const reservationStatus = useReservationAvailabilityDisplay();

  const handleReservation = async () => {
    // Check if store is open
    if (!storeStatus.isOpen) {
      toast({
        title: 'المتجر مغلق',
        description: storeStatus.buttonTooltip || 'لا يمكنك إجراء حجز في الوقت الحالي',
        variant: 'destructive',
      });
      return;
    }

    // Validation
    if (!customerName.trim()) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال اسمك',
        variant: 'destructive',
      });
      return;
    }

    if (!customerPhone.trim()) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال رقم الهاتف',
        variant: 'destructive',
      });
      return;
    }

    if (quantity < 1 || quantity > cake.max_quantity) {
      toast({
        title: 'خطأ',
        description: `الكمية يجب أن تكون بين 1 و ${cake.max_quantity}`,
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);

      // Determine the reservation status
      let reservationStatus = 'Pending';
      let successMessage = 'تم الحجز بنجاح! ✓';
      let successDescription = 'سيتم التواصل معك قريباً للتأكيد';

      // If on waitlist, set status accordingly
      if (isWaitlist && !reservationStatus.available) {
        reservationStatus = 'Waitlist';
        successMessage = 'تمت إضافتك إلى قائمة الانتظار ✓';
        successDescription = 'سيتم التواصل معك عندما تتوفر حجوزات جديدة';
      }

      // For now, we'll save with user_id as 0 since we don't have auth
      // In a real app, this would be the authenticated user's ID
      const { data, error } = await supabase
        .from('cake_reservations')
        .insert([
          {
            cake_id: cake.id,
            user_id: 0, // Placeholder - replace with actual user ID
            quantity: quantity,
            selected_options: {
              customer_name: customerName,
              customer_phone: customerPhone,
              notes: notes,
              is_waitlist: isWaitlist && !reservationStatus.available,
            },
            status: reservationStatus,
          },
        ])
        .select();

      if (error) throw error;

      toast({
        title: successMessage,
        description: successDescription,
      });

      // Reset form and close
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      setQuantity(1);
      setIsWaitlist(false);
      onClose();
    } catch (error) {
      console.error('Reservation error:', error);
      toast({
        title: 'خطأ في الحجز',
        description: error.message || 'حدث خطأ أثناء محاولة الحجز',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-pink-100 bg-gradient-to-r from-pink-50 to-rose-50">
          <h2 className="text-xl font-bold text-[#FF2F92]">احجز {cake.name_en}</h2>
          <button
            onClick={onClose}
            className="text-[#5A3E55] hover:bg-pink-200/50 rounded-full p-1 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Store Status Alert */}
          {!storeStatus.isOpen && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-700">المتجر مغلق حالياً</p>
                <p className="text-xs text-red-600 mt-1">{storeStatus.hoursMessage}</p>
              </div>
            </div>
          )}

          {/* Reservation Status Alert */}
          {!reservationStatus.available && reservationStatus.displayInfo.showWaitlist && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-700">{reservationStatus.displayInfo.message}</p>
                <p className="text-xs text-amber-600 mt-1">{reservationStatus.displayInfo.detailMessage}</p>
              </div>
            </div>
          )}

          {/* Cake Summary */}
          <div className="bg-pink-50 rounded-lg p-4 space-y-2">
            <p className="text-sm text-[#5A3E55]">
              <span className="font-semibold">الكيك:</span> {cake.name_en}
            </p>
            <p className="text-sm text-[#5A3E55]">
              <span className="font-semibold">السعر:</span> {formatPrice(cake.base_price || cake.price)}
            </p>
            <p className="text-xs text-[#5A3E55]/70">
              {cake.description}
            </p>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
              الكمية (حد أقصى {cake.max_quantity})
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-lg border border-pink-300 text-[#FF2F92] font-bold hover:bg-pink-50 transition-colors"
              >
                −
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.min(cake.max_quantity, Math.max(1, parseInt(e.target.value) || 1)))}
                className="flex-1 text-center px-3 py-2 border border-pink-300 rounded-lg font-semibold text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF2F92]"
                min="1"
                max={cake.max_quantity}
              />
              <button
                onClick={() => setQuantity(Math.min(cake.max_quantity, quantity + 1))}
                className="w-10 h-10 rounded-lg border border-pink-300 text-[#FF2F92] font-bold hover:bg-pink-50 transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Customer Name */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
              اسمك
            </label>
            <div className="relative">
              <User className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="أدخل اسمك"
                className="w-full pr-10 pl-4 py-2.5 border border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF2F92] text-[#1A1A1A] placeholder-[#5A3E55]/50"
              />
            </div>
          </div>

          {/* Customer Phone */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
              رقم الهاتف
            </label>
            <div className="relative">
              <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="أدخل رقم الهاتف"
                className="w-full pr-10 pl-4 py-2.5 border border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF2F92] text-[#1A1A1A] placeholder-[#5A3E55]/50"
              />
            </div>
          </div>

          {/* Waitlist Option - if reservations are full */}
          {!reservationStatus.available && reservationStatus.displayInfo.showWaitlist && (
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isWaitlist}
                  onChange={(e) => setIsWaitlist(e.target.checked)}
                  className="w-4 h-4 accent-amber-600 rounded"
                />
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    الانضمام إلى قائمة الانتظار
                  </p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    سيتم إخطارك فور توفر حجوزات جديدة
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
              ملاحظات (اختياري)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أضف ملاحظاتك..."
              className="w-full p-3 border border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF2F92] text-[#1A1A1A] placeholder-[#5A3E55]/50 resize-none h-24"
            />
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-700">
              سيتم التواصل معك عبر الهاتف لتأكيد الحجز والحصول على المزيد من التفاصيل
            </p>
          </div>

          {/* Total Price */}
          <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-lg p-4">
            <p className="text-sm text-[#5A3E55] mb-1">الإجمالي:</p>
            <p className="text-2xl font-bold text-[#FF2F92]">
              {formatPrice((cake.base_price || cake.price) * quantity)}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex gap-3 p-6 border-t border-pink-100 bg-white">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-pink-300 text-[#5A3E55] hover:bg-pink-50"
          >
            إلغاء
          </Button>
          <Button
            onClick={handleReservation}
            disabled={loading || !storeStatus.isOpen}
            className={`flex-1 font-bold transition-all ${
              storeStatus.isOpen
                ? isWaitlist && !reservationStatus.available
                  ? 'bg-amber-500 text-white hover:bg-amber-600'
                  : 'gradient-bg text-white hover:opacity-90'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {!storeStatus.isOpen
              ? 'المتجر مغلق'
              : loading
              ? 'جاري المعالجة...'
              : isWaitlist && !reservationStatus.available
              ? 'الانضمام لقائمة الانتظار'
              : 'تأكيد الحجز'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default CakeReservationModal;
