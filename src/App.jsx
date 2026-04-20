import React, { Suspense, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { CartProvider } from '@/contexts/CartContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { SupabaseProvider } from '@/contexts/SupabaseContext';
import { AuthProvider } from '@/contexts/AuthContext';

// Create a client for React Query
const queryClient = new QueryClient();

// Lazy load pages for better initial load time
const HomePage = React.lazy(() => import('@/pages/HomePage'));
const ProductsPage = React.lazy(() => import('@/pages/ProductsPage'));
const ProductDetailPage = React.lazy(() => import('@/pages/ProductDetailPage'));
const CakeDetailPage = React.lazy(() => import('@/pages/CakeDetailPage'));
const CheckoutPage = React.lazy(() => import('@/pages/CheckoutPage'));
const CakeCategoriesPage = React.lazy(() => import('@/pages/CakeCategoriesPage'));
const OrderTrackingPage = React.lazy(() => import('@/pages/OrderTrackingPage'));
const MyOrdersPage = React.lazy(() => import('@/pages/MyOrdersPage'));

// Admin pages
const AdminLoginPage = React.lazy(() => import('@/pages/AdminLoginPage'));
const AdminDashboardPage = React.lazy(() => import('@/pages/AdminDashboardPage'));
const AdminCakesPage = React.lazy(() => import('@/pages/admin/AdminCakesPage'));
const AdminCategoriesPage = React.lazy(() => import('@/pages/admin/AdminCategoriesPage'));
const AdminReservationsPage = React.lazy(() => import('@/pages/admin/AdminReservationsPage'));
const AdminSchedulePage = React.lazy(() => import('@/pages/admin/AdminSchedulePage'));
const AdminOptionsPage = React.lazy(() => import('@/pages/admin/AdminOptionsPage'));
const AdminSettingsPage = React.lazy(() => import('@/pages/admin/AdminSettingsPage'));

// 404 Page Component
const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-white">
    <div className="text-center px-4">
      <h1 className="text-4xl font-bold text-[#5A3E55] mb-2">404</h1>
      <p className="text-lg text-gray-600 mb-6">الصفحة غير موجودة</p>
      <a href="/" className="inline-block bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600 transition">
        العودة للرئيسية
      </a>
    </div>
  </div>
);

// Loading fallback component
const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-white">
    <div className="text-center">
      <div className="inline-block w-12 h-12 rounded-full border-3 border-pink-200 border-t-pink-500 animate-spin mb-4"></div>
      <p className="text-[#5A3E55] font-medium">جاري تحميل...</p>
    </div>
  </div>
);

function App() {

  return (
    <QueryClientProvider client={queryClient}>
      <SupabaseProvider>
        <AuthProvider>
          <ThemeProvider>
            <CartProvider>
              <Router basename="/beauty">
                <div className="min-h-screen">
                  <Suspense fallback={<PageFallback />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/products" element={<ProductsPage />} />
                      <Route path="/products/:category" element={<ProductsPage />} />
                      <Route path="/cake/:cakeId" element={<CakeDetailPage />} />
                      <Route path="/product/:category/:cleanName/:id" element={<ProductDetailPage />} />
                      <Route path="/product/:category/:cleanName" element={<ProductDetailPage />} />
                      <Route path="/product/:slug" element={<ProductDetailPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/categories" element={<CakeCategoriesPage />} />
                      <Route path="/my-orders" element={<MyOrdersPage />} />
                      <Route path="/track-order" element={<OrderTrackingPage />} />

                      {/* Admin routes */}
                      <Route path="/admin/login" element={<AdminLoginPage />} />
                      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                      <Route path="/admin/cakes" element={<AdminCakesPage />} />
                      <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                      <Route path="/admin/reservations" element={<AdminReservationsPage />} />
                      <Route path="/admin/schedule" element={<AdminSchedulePage />} />
                      <Route path="/admin/options" element={<AdminOptionsPage />} />
                      <Route path="/admin/settings" element={<AdminSettingsPage />} />

                      {/* Catch-all for 404 */}
                      <Route path="/dashboard" element={<NotFoundPage />} />
                      <Route path="/dashboard/*" element={<NotFoundPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Suspense>
                  <Toaster />
                </div>
              </Router>
            </CartProvider>
          </ThemeProvider>
        </AuthProvider>
      </SupabaseProvider>
    </QueryClientProvider>
  );
}

export default App;
