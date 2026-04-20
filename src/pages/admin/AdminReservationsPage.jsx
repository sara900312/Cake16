import React, { useState, useEffect } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';
import AdminLayout from '@/components/admin/AdminLayout';
import { Loader2, Calendar, Trash2, Eye, Search, X, Filter, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { getReservations, updateReservationStatus } from '@/lib/cakeService';

const AdminReservationsPage = () => {
  const { supabase } = useSupabase();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadReservations();
  }, [supabase]);

  const loadReservations = async () => {
    if (!supabase) return;

    setLoading(true);
    try {
      const data = await getReservations();
      setReservations(data || []);
    } catch (error) {
      console.error('Error loading reservations:', error);
      toast({
        title: 'خطأ',
        description: 'فشل تحميل الحجوزات',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (reservationId, newStatus) => {
    setUpdating(true);
    try {
      await updateReservationStatus(reservationId, newStatus);
      
      setReservations(reservations.map(res =>
        res.id === reservationId ? { ...res, status: newStatus } : res
      ));

      toast({
        title: 'نجح',
        description: 'تم تحديث حالة الحجز بنجاح',
      });

      if (selectedReservation?.id === reservationId) {
        setSelectedReservation(prev => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      console.error('Error updating reservation:', error);
      toast({
        title: 'خطأ',
        description: 'فشل تحديث حالة الحجز',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف هذا الحجز؟')) return;

    try {
      const { error } = await supabase
        .from('cake_reservations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setReservations(reservations.filter(res => res.id !== id));

      toast({
        title: 'نجح',
        description: 'تم حذف الحجز بنجاح',
      });

      if (selectedReservation?.id === id) {
        setShowDetailsModal(false);
        setSelectedReservation(null);
      }
    } catch (error) {
      console.error('Error deleting reservation:', error);
      toast({
        title: 'خطأ',
        description: 'فشل حذف الحجز',
        variant: 'destructive',
      });
    }
  };

  const filteredReservations = reservations.filter(reservation => {
    const matchesSearch =
      reservation.cakes?.name_ar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.cakes?.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.id?.toString().includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || reservation.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-700';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'Rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'مؤكد';
      case 'Pending':
        return 'قيد الانتظار';
      case 'Rejected':
        return 'مرفوض';
      case 'Waitlist':
        return 'قائمة انتظار';
      default:
        return status;
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-700';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'Rejected':
        return 'bg-red-100 text-red-700';
      case 'Waitlist':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-gray-100 text-gray-700';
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

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#5A3E55]">إدارة الحجوزات</h1>
            <p className="mt-1 text-gray-600">إجمالي: {reservations.length} حجز</p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
            <Input
              placeholder="ابحث عن حجز أو كيك..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg text-right appearance-none bg-white"
            >
              <option value="all">جميع الحالات</option>
              <option value="Pending">قيد الانتظار</option>
              <option value="Confirmed">مؤكد</option>
              <option value="Waitlist">قائمة الانتظار</option>
              <option value="Rejected">مرفوض</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-gray-200 bg-white overflow-x-auto">
          {filteredReservations.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد حجوزات</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الكيك</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الزبون</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الكمية</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الحالة</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReservations.map((reservation) => (
                  <tr key={reservation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-[#5A3E55]">
                      <div>
                        <p className="font-semibold">{reservation.cakes?.name_ar}</p>
                        <p className="text-xs text-gray-500">{reservation.cakes?.name_en}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      رقم الطلب: {String(reservation.id).slice(0, 8)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{reservation.quantity} حصة</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(reservation.created_at).toLocaleDateString('ar-IQ')}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeStyle(reservation.status)}`}>
                        {getStatusLabel(reservation.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:bg-blue-50"
                          onClick={() => {
                            setSelectedReservation(reservation);
                            setShowDetailsModal(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(reservation.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedReservation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-[#5A3E55]">
                تفاصيل الحجز
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Cake Info */}
              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-bold text-[#5A3E55] mb-4">معلومات الكيك</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-[#5A3E55]">الاسم</Label>
                    <p className="text-gray-700">{selectedReservation.cakes?.name_ar}</p>
                    <p className="text-sm text-gray-500">{selectedReservation.cakes?.name_en}</p>
                  </div>
                  {selectedReservation.cakes?.image && (
                    <div>
                      <Label className="text-[#5A3E55]">صورة الكيك</Label>
                      <img
                        src={selectedReservation.cakes.image}
                        alt={selectedReservation.cakes?.name_ar}
                        className="w-32 h-32 object-cover rounded-lg mt-2"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Reservation Details */}
              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-bold text-[#5A3E55] mb-4">تفاصيل الحجز</h3>
                <div className="grid grid-cols-2 gap-4 text-right">
                  <div>
                    <Label className="text-[#5A3E55]">رقم الحجز</Label>
                    <p className="text-gray-700 font-mono">{String(selectedReservation.id)}</p>
                  </div>
                  <div>
                    <Label className="text-[#5A3E55]">الكمية</Label>
                    <p className="text-gray-700">{selectedReservation.quantity} حصة</p>
                  </div>
                  <div>
                    <Label className="text-[#5A3E55]">تاريخ الحجز</Label>
                    <p className="text-gray-700">
                      {new Date(selectedReservation.created_at).toLocaleDateString('ar-IQ')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-[#5A3E55]">الوقت</Label>
                    <p className="text-gray-700">
                      {new Date(selectedReservation.created_at).toLocaleTimeString('ar-IQ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Selected Options */}
              {selectedReservation.selected_options && Object.keys(selectedReservation.selected_options).length > 0 && (
                <div className="border rounded-lg p-4">
                  <h3 className="text-lg font-bold text-[#5A3E55] mb-4">الخيارات والملاحظات</h3>
                  <div className="space-y-2">
                    {Object.entries(selectedReservation.selected_options).map(([key, value]) => {
                      const displayKey = key === 'customer_name' ? 'اسم الزبون' : key === 'customer_phone' ? 'رقم الهاتف' : key === 'notes' ? 'الملاحظات' : key;
                      return (
                        <div key={key} className="text-gray-700">
                          <span className="font-semibold">{displayKey}: </span>
                          {Array.isArray(value) ? value.join(', ') : String(value)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Payment Proof */}
              {selectedReservation.payment_proof && (
                <div className="border rounded-lg p-4">
                  <h3 className="text-lg font-bold text-[#5A3E55] mb-4">إثبات الدفع</h3>
                  <img
                    src={selectedReservation.payment_proof}
                    alt="Payment Proof"
                    className="w-full max-h-96 object-contain rounded-lg"
                  />
                </div>
              )}

              {/* Status Management */}
              <div className="border rounded-lg p-4 bg-pink-50">
                <h3 className="text-lg font-bold text-[#5A3E55] mb-4">إدارة الحالة</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-[#5A3E55]" />
                    <span className="text-gray-700">
                      الحالة الحالية: <span className="font-bold">{getStatusLabel(selectedReservation.status)}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Button
                      onClick={() => handleStatusChange(selectedReservation.id, 'Confirmed')}
                      disabled={updating || selectedReservation.status === 'Confirmed'}
                      className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2 text-sm"
                    >
                      <Check className="h-4 w-4" />
                      تأكيد
                    </Button>
                    <Button
                      onClick={() => handleStatusChange(selectedReservation.id, 'Pending')}
                      disabled={updating || selectedReservation.status === 'Pending'}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white flex items-center gap-2 text-sm"
                    >
                      <AlertCircle className="h-4 w-4" />
                      قيد الانتظار
                    </Button>
                    <Button
                      onClick={() => handleStatusChange(selectedReservation.id, 'Waitlist')}
                      disabled={updating || selectedReservation.status === 'Waitlist'}
                      className="bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-2 text-sm"
                    >
                      <AlertCircle className="h-4 w-4" />
                      قائمة انتظار
                    </Button>
                    <Button
                      onClick={() => handleStatusChange(selectedReservation.id, 'Rejected')}
                      disabled={updating || selectedReservation.status === 'Rejected'}
                      className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 text-sm"
                    >
                      <X className="h-4 w-4" />
                      رفض
                    </Button>
                  </div>
                </div>
              </div>

              {/* Delete Button */}
              <Button
                onClick={() => {
                  if (window.confirm('هل تريد حذف هذا الحجز؟')) {
                    handleDelete(selectedReservation.id);
                  }
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white"
              >
                حذف الحجز
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminReservationsPage;
