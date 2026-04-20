import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import {
  Cake,
  Tags,
  ShoppingCart,
  Settings,
  LogOut,
  BarChart3,
  Menu,
  X,
  Calendar,
  Gift,
} from 'lucide-react';

const AdminLayout = ({ children }) => {
  const { user, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: 'تم تسجيل الخروج',
        description: 'تم تسجيل خروجك بنجاح',
      });
      navigate('/');
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء تسجيل الخروج',
        variant: 'destructive',
      });
    }
  };

  const menuItems = [
    {
      label: 'نظرة عامة',
      href: '/admin/dashboard',
      icon: BarChart3,
    },
    {
      label: 'الكيكات',
      href: '/admin/cakes',
      icon: Cake,
    },
    {
      label: 'الفئات',
      href: '/admin/categories',
      icon: Tags,
    },
    {
      label: 'الحجوزات',
      href: '/admin/reservations',
      icon: ShoppingCart,
    },
    {
      label: 'جدول الأوقات',
      href: '/admin/schedule',
      icon: Calendar,
    },
    {
      label: 'الخيارات',
      href: '/admin/options',
      icon: Gift,
    },
    {
      label: 'الإعدادات',
      href: '/admin/settings',
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg lg:hidden"
          >
            {sidebarOpen ? (
              <X className="h-6 w-6 text-gray-600" />
            ) : (
              <Menu className="h-6 w-6 text-gray-600" />
            )}
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-pink-400 to-pink-600">
              <Cake className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-[#5A3E55]">لوحة الكيك</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white text-xs font-bold">
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <div className="text-sm">
                <p className="font-medium text-[#5A3E55]">{user?.email}</p>
                <p className="text-xs text-gray-600">مدير</p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-gray-600 hover:bg-gray-100"
            >
              <LogOut className="h-4 w-4 ml-2" />
              <span className="hidden sm:inline">خروج</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div
          className={`${
            sidebarOpen ? 'w-64' : 'w-0'
          } hidden lg:block bg-white border-l border-gray-200 transition-all duration-300`}
        >
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;

              return (
                <button
                  key={item.href}
                  onClick={() => navigate(item.href)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-right transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-50 to-pink-100 text-pink-600 border-r-4 border-pink-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 lg:hidden z-30" onClick={() => setSidebarOpen(false)} />
        )}
        <div
          className={`fixed left-0 top-16 bottom-0 w-64 bg-white border-l border-gray-200 transform transition-transform lg:hidden z-40 ${
            sidebarOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;

              return (
                <button
                  key={item.href}
                  onClick={() => {
                    navigate(item.href);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-right transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-50 to-pink-100 text-pink-600 border-r-4 border-pink-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-6 lg:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
