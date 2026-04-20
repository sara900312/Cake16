import React, { useState, useEffect } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';
import AdminLayout from '@/components/admin/AdminLayout';
import { Loader2, Cake, Tags, ShoppingCart, CheckCircle2, XCircle, Store } from 'lucide-react';

const AdminDashboardPage = () => {
  const { supabase } = useSupabase();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      if (!supabase) return;

      try {
        const [cakesRes, categoriesRes, reservationsRes, pendingRes, configRes] = await Promise.all([
          supabase.from('cakes').select('id', { count: 'exact', head: true }),
          supabase.from('cake_categories').select('id', { count: 'exact', head: true }),
          supabase.from('cake_reservations').select('id', { count: 'exact', head: true }),
          supabase
            .from('cake_reservations')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'pending'),
          supabase.from('store_config').select('is_store_open, store_name').maybeSingle(),
        ]);

        setStats({
          totalCakes: cakesRes.count ?? 0,
          totalCategories: categoriesRes.count ?? 0,
          totalReservations: reservationsRes.count ?? 0,
          pendingReservations: pendingRes.count ?? 0,
          storeOpen: configRes.data?.is_store_open ?? false,
          storeName: configRes.data?.store_name ?? 'مخزن الكيك',
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [supabase]);

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="mt-2 text-3xl font-bold text-[#5A3E55]">{value}</p>
        </div>
        <div
          className="flex h-12 w-12 items-center justify-center rounded-lg text-white"
          style={{ backgroundColor: color }}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );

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
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-[#5A3E55]">نظرة عامة</h1>
          <p className="mt-2 text-gray-600">
            مرحباً بك في لوحة إدارة <span className="font-semibold">{stats?.storeName}</span>
          </p>
        </div>

        {/* Store Status */}
        <div
          className="rounded-xl border p-6 shadow-sm"
          style={{
            background: stats?.storeOpen
              ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(16, 185, 129, 0.02) 100%)'
              : 'linear-gradient(135deg, rgba(239, 68, 68, 0.05) 0%, rgba(239, 68, 68, 0.02) 100%)',
            borderColor: stats?.storeOpen ? '#d1fae5' : '#fee2e2',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-lg text-white"
                style={{
                  backgroundColor: stats?.storeOpen ? '#10b981' : '#ef4444',
                }}
              >
                {stats?.storeOpen ? (
                  <CheckCircle2 className="h-7 w-7" />
                ) : (
                  <XCircle className="h-7 w-7" />
                )}
              </div>
              <div>
                <p className="text-sm text-gray-600">حالة المتجر</p>
                <h2 className="text-xl font-bold text-[#5A3E55]">
                  {stats?.storeOpen ? 'المتجر مفتوح' : 'المتجر مغلق'}
                </h2>
              </div>
            </div>
            <Store className="h-8 w-8 text-gray-400" />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Cake}
            label="إجمالي الكيكات"
            value={stats?.totalCakes ?? 0}
            color="#C86496"
          />
          <StatCard
            icon={Tags}
            label="الفئات"
            value={stats?.totalCategories ?? 0}
            color="#3B82F6"
          />
          <StatCard
            icon={ShoppingCart}
            label="الحجوزات الكلية"
            value={stats?.totalReservations ?? 0}
            color="#10B981"
          />
          <StatCard
            icon={ShoppingCart}
            label="الحجوزات المعلقة"
            value={stats?.pendingReservations ?? 0}
            color="#F59E0B"
          />
        </div>

        {/* Quick Start Guide */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#5A3E55] mb-4">خطوات سريعة</h3>
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm font-bold text-pink-600">
                1
              </div>
              <p className="text-sm text-gray-700">أضف الفئات أولاً (مثل: كيك الأعراس، كيك أعياد الميلاد)</p>
            </div>
            <div className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm font-bold text-pink-600">
                2
              </div>
              <p className="text-sm text-gray-700">أنشئ الكيكات وارفع الصور والفيديو لكل كيكة</p>
            </div>
            <div className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm font-bold text-pink-600">
                3
              </div>
              <p className="text-sm text-gray-700">حدد خيارات كل كيكة (الحجم، الشكل، النكهة، الإضافات)</p>
            </div>
            <div className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm font-bold text-pink-600">
                4
              </div>
              <p className="text-sm text-gray-700">اضبط أوقات العمل وإعدادات المتجر</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
