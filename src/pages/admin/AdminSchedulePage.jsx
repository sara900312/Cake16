import React, { useState, useEffect } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';
import AdminLayout from '@/components/admin/AdminLayout';
import { Loader2, Calendar, Save, AlertCircle, CheckCircle2, Users } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { getWeeklySchedule, updateScheduleDay, getDayName, countReservationsForDate } from '@/lib/cakeService';

const AdminSchedulePage = () => {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState({});

  // Load schedule on mount
  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const data = await getWeeklySchedule();

      // Count reservations for each day (for the current week, using today as reference)
      const today = new Date();
      const enrichedSchedule = await Promise.all(
        (data || []).map(async (day) => {
          // Count reservations for this day of week (using a date that matches this day)
          let dayDate = new Date(today);
          const currentDayOfWeek = today.getDay();
          const targetDayOfWeek = day.day_of_week;

          // Calculate days difference
          let daysDiff = targetDayOfWeek - currentDayOfWeek;
          if (daysDiff < 0) daysDiff += 7; // Future week
          if (daysDiff === 0) daysDiff = 0; // Today

          dayDate.setDate(dayDate.getDate() + daysDiff);

          const confirmedCount = await countReservationsForDate(dayDate);

          return {
            ...day,
            confirmedReservations: confirmedCount,
          };
        })
      );

      setSchedule(enrichedSchedule || []);
      setChanges({});
    } catch (error) {
      console.error('Error loading schedule:', error);
      toast({
        title: 'خطأ',
        description: 'فشل تحميل الجدول الأسبوعي',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDay = (dayOfWeek) => {
    const dayData = schedule.find(d => d.day_of_week === dayOfWeek);
    const newIsOpen = !dayData?.is_open;

    setSchedule(prev =>
      prev.map(day =>
        day.day_of_week === dayOfWeek
          ? {
            ...day,
            is_open: newIsOpen,
            open_time: newIsOpen ? day.open_time || '09:00' : null,
            close_time: newIsOpen ? day.close_time || '22:00' : null,
          }
          : day
      )
    );

    setChanges(prev => ({
      ...prev,
      [dayOfWeek]: true,
    }));
  };

  const handleTimeChange = (dayOfWeek, field, value) => {
    setSchedule(prev =>
      prev.map(day =>
        day.day_of_week === dayOfWeek
          ? {
            ...day,
            [field]: field === 'max_reservations' ? Math.max(1, parseInt(value) || 50) : value,
          }
          : day
      )
    );

    setChanges(prev => ({
      ...prev,
      [dayOfWeek]: true,
    }));
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);

      const changedDays = Object.keys(changes)
        .map(Number)
        .filter(dayOfWeek => changes[dayOfWeek]);

      if (changedDays.length === 0) {
        toast({
          title: 'لا توجد تغييرات',
          description: 'لم تقم بأي تغييرات على الجدول',
        });
        return;
      }

      const promises = changedDays.map(dayOfWeek => {
        const dayData = schedule.find(d => d.day_of_week === dayOfWeek);
        return updateScheduleDay(dayOfWeek, dayData);
      });

      await Promise.all(promises);

      toast({
        title: 'تم الحفظ بنجاح',
        description: `تم تحديث ${changedDays.length} يوم(أيام)`,
      });

      setChanges({});
      await loadSchedule();
    } catch (error) {
      console.error('Error saving schedule:', error);
      toast({
        title: 'خطأ في الحفظ',
        description: error.message || 'فشل حفظ الجدول الأسبوعي',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        </div>
      </AdminLayout>
    );
  }

  const hasChanges = Object.values(changes).some(v => v);
  const changedCount = Object.values(changes).filter(v => v).length;

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-[#5A3E55]">جدول أوقات العمل</h1>
          <p className="mt-2 text-gray-600">إدارة أوقات عمل المتجر لكل يوم من أيام الأسبوع</p>
        </div>

        {/* Info Alert */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900">ملاحظة مهمة</h3>
            <p className="text-sm text-blue-800 mt-1">
              عند تعطيل يوم معين، لن يتمكن الزبائن من الحجز في ذلك اليوم. عند تفعيل يوم، يجب تحديد أوقات الفتح والإغلاق والحد الأقصى للحجوزات.
            </p>
            <p className="text-sm text-blue-800 mt-2">
              عندما يصل عدد الحجوزات المؤكدة للحد الأقصى، سيتم عرض قائمة انتظار للعملاء الجدد.
            </p>
          </div>
        </div>

        {/* Weekly Schedule Grid */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[#5A3E55] mb-6">إدارة أوقات العمل والحجوزات</h2>

            {/* Color Legend */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                <span>مفتوح</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                <span>ممتلئ</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
                <span>مغلق</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 bg-orange-600 rounded-full"></div>
                <span>تم التعديل</span>
              </div>
            </div>

            <div className="space-y-4">
              {schedule.map(day => (
                <ScheduleDayCard
                  key={day.day_of_week}
                  dayOfWeek={day.day_of_week}
                  day={day}
                  onToggle={handleToggleDay}
                  onTimeChange={handleTimeChange}
                  hasChanged={changes[day.day_of_week]}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {hasChanges && (
              <span className="flex items-center gap-2 text-orange-600">
                <AlertCircle className="h-4 w-4" />
                {changedCount} تغيير(ات) لم يتم حفظها
              </span>
            )}
          </div>
          <button
            onClick={handleSaveAll}
            disabled={!hasChanges || saving}
            className={`inline-flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-all ${
              hasChanges && !saving
                ? 'bg-pink-500 text-white hover:bg-pink-600 cursor-pointer'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                حفظ أوقات العمل
              </>
            )}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};

// Schedule Day Card Component
const ScheduleDayCard = ({ dayOfWeek, day, onToggle, onTimeChange, hasChanged }) => {
  const dayName = getDayName(dayOfWeek, 'ar');
  const isOpen = day.is_open;
  const confirmedCount = day.confirmedReservations || 0;
  const maxReservations = day.max_reservations || 50;
  const remainingSlots = Math.max(0, maxReservations - confirmedCount);
  const isFull = confirmedCount >= maxReservations;

  return (
    <div
      className={`rounded-lg border p-4 transition-all ${
        hasChanged
          ? 'border-orange-300 bg-orange-50'
          : isOpen
          ? isFull
            ? 'border-red-200 bg-red-50'
            : 'border-green-200 bg-green-50'
          : 'border-gray-200 bg-gray-50'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-[#5A3E55]">{dayName}</h3>
          {isOpen ? (
            <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${
              isFull
                ? 'bg-red-200 text-red-700'
                : 'bg-green-200 text-green-700'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isFull ? 'bg-red-600' : 'bg-green-600'}`}></span>
              {isFull ? 'ممتلئ' : 'مفتوح'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-gray-300 text-gray-700 rounded-full">
              <span className="w-2 h-2 bg-gray-600 rounded-full"></span>
              مغلق
            </span>
          )}

          {/* Reservations Status */}
          {isOpen && (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full">
              <Users className="w-3 h-3" />
              {confirmedCount}/{maxReservations}
            </span>
          )}
        </div>

        {/* Toggle Switch */}
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={isOpen}
            onChange={() => onToggle(dayOfWeek)}
            className="sr-only"
          />
          <div
            className={`w-14 h-8 rounded-full transition-colors ${
              isOpen ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <div
              className={`w-7 h-7 bg-white rounded-full shadow transition-transform duration-300 ${
                isOpen ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            ></div>
          </div>
        </label>
      </div>

      {/* Time Inputs and Reservations Limit */}
      {isOpen && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                وقت الفتح
              </label>
              <input
                type="time"
                value={day.open_time || '09:00'}
                onChange={e => onTimeChange(dayOfWeek, 'open_time', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                وقت الإغلاق
              </label>
              <input
                type="time"
                value={day.close_time || '22:00'}
                onChange={e => onTimeChange(dayOfWeek, 'close_time', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-center"
              />
            </div>
          </div>

          {/* Max Reservations Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                الحد الأقصى للحجوزات اليومية
              </label>
              <span className="text-xs text-gray-600">
                متبقي: <span className={isFull ? 'text-red-600 font-semibold' : 'text-green-600 font-semibold'}>{remainingSlots}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                value={day.max_reservations || 50}
                onChange={e => onTimeChange(dayOfWeek, 'max_reservations', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-center"
              />
              <span className="text-gray-600 font-semibold whitespace-nowrap">
                / {confirmedCount}
              </span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              تم حجز {confirmedCount} من أصل {maxReservations} حجوزة
            </p>
          </div>
        </div>
      )}

      {!isOpen && (
        <div className="space-y-3">
          <div className="text-center py-4 text-gray-500 text-sm">
            المتجر مغلق في هذا اليوم
          </div>
          {/* Still show max reservations field even when closed for future use */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الحد الأقصى للحجوزات (عند الفتح)
            </label>
            <input
              type="number"
              min="1"
              value={day.max_reservations || 50}
              onChange={e => onTimeChange(dayOfWeek, 'max_reservations', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-center opacity-75"
              disabled={!isOpen}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSchedulePage;
