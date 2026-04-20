import React, { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSupabase } from '@/contexts/SupabaseContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { Loader2, ShieldCheck, Cake } from 'lucide-react';

const AdminLoginPage = () => {
  const { user, isAdmin, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    // Redirect directly to admin dashboard
    navigate('/admin/dashboard');
  }, [navigate]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: 'خطأ',
        description: 'يرجى ملء جميع الحقول',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      const { user: signedInUser, error } = await signIn(email, password);
      
      if (error) {
        toast({
          title: 'خطأ في تسجيل الدخول',
          description: error.message || 'بيانات الدخول غير صحيحة',
          variant: 'destructive',
        });
      } else if (signedInUser) {
        toast({
          title: 'نجح',
          description: 'تم تسجيل الدخول بنجاح',
        });
        // The useEffect above will handle navigation to admin dashboard
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error.message || 'حدث خطأ غير متوقع',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="inline-block w-12 h-12 rounded-full border-3 border-pink-200 border-t-pink-500 animate-spin mb-4"></div>
          <p className="text-[#5A3E55] font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10"
      dir="rtl"
      style={{
        background: 'linear-gradient(135deg, rgba(90, 62, 85, 0.05) 0%, rgba(200, 100, 150, 0.05) 100%)',
      }}
    >
      <div className="w-full max-w-md">
        {/* Header with logo */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-xl text-white"
            style={{
              background: 'linear-gradient(135deg, #C86496 0%, #5A3E55 100%)',
            }}
          >
            <Cake className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#5A3E55]">لوحة الكيك</h1>
            <p className="text-xs text-gray-600">Admin Dashboard</p>
          </div>
        </div>

        {/* Login card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-100 text-pink-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#5A3E55]">دخول المدير</h2>
              <p className="text-xs text-gray-600">هذه اللوحة مخصصة للمدراء فقط</p>
            </div>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email" className="text-right block text-[#5A3E55]">
                البريد الإلكتروني
              </Label>
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                className="border-gray-300 text-black placeholder:text-gray-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password" className="text-right block text-[#5A3E55]">
                كلمة المرور
              </Label>
              <Input
                id="admin-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                className="border-gray-300 text-black placeholder:text-gray-400"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#C86496] hover:bg-[#A85280] text-white font-medium"
              size="lg"
            >
              {submitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              دخول
            </Button>
          </form>

          {/* Info message */}
          <div className="mt-6 rounded-lg bg-blue-50 p-4">
            <p className="text-xs text-blue-700 leading-relaxed">
              <strong>ملاحظة:</strong> هذه اللوحة مخصصة لمديري المتجر فقط. إذا لم تكن تملك حساب إدارة، يرجى التواصل مع مالك المتجر.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
