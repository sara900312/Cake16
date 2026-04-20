# Store Admin API - التثبيت والإعداد

دليل شامل لتثبيت وتفعيل نظام إدارة متجر الكيك على Supabase.

## الخطوة 1️⃣: تطبيق SQL Migration

قم بتطبيق migration جدول `user_profiles` على Supabase:

### الطريقة الأولى: استخدام Supabase Dashboard

1. اذهب إلى [Supabase Dashboard](https://supabase.com/dashboard)
2. اختر مشروعك
3. انتقل إلى `SQL Editor`
4. انسخ محتوى الملف: `supabase/migrations/001_create_user_profiles.sql`
5. الصق وقم بـ Run

### الطريقة الثانية: استخدام Supabase CLI

```bash
# تسجيل الدخول
supabase login

# ربط المشروع
supabase link --project-ref ykyzviqwscrjjkucorlp

# تطبيق الـ migrations
supabase db push
```

---

## الخطوة 2️⃣: التحقق من الجداول الموجودة

تأكد من وجود جميع الجداول المطلوبة:

```sql
-- تحقق من الجداول
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

**الجداول المطلوبة:**
- ✅ `auth.users` (من Supabase Auth)
- ✅ `user_profiles` (سنقوم بإنشاؤها)
- ✅ `cakes` (موجودة بالفعل)
- ✅ `cake_reservations` (موجودة بالفعل)
- ✅ `store_config` (موجودة بالفعل)

### إذا كانت أي جداول ناقصة:

```sql
-- إنشاء جدول cakes إن لم يكن موجوداً
CREATE TABLE IF NOT EXISTS cakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar VARCHAR(255) NOT NULL,
  name_en VARCHAR(255) NOT NULL,
  description TEXT,
  base_price DECIMAL(10, 2) NOT NULL,
  category_id UUID,
  image TEXT,
  image1 TEXT,
  image2 TEXT,
  image3 TEXT,
  video_url TEXT,
  max_quantity INTEGER DEFAULT 6,
  available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء جدول cake_reservations إن لم يكن موجوداً
CREATE TABLE IF NOT EXISTS cake_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cake_id UUID NOT NULL REFERENCES cakes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  selected_options JSONB,
  payment_proof TEXT,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء جدول store_config إن لم يكن موجوداً
CREATE TABLE IF NOT EXISTS store_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_open BOOLEAN DEFAULT true,
  open_time TIME DEFAULT '08:00',
  close_time TIME DEFAULT '22:00',
  open_days INTEGER[] DEFAULT ARRAY[0,1,2,3,4,5,6],
  max_per_cake INTEGER DEFAULT 6,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## الخطوة 3️⃣: نشر Edge Function

### الطريقة الأولى: استخدام Supabase CLI

```bash
# تسجيل الدخول
supabase login

# ربط المشروع
supabase link --project-ref ykyzviqwscrjjkucorlp

# نشر الـ function
supabase functions deploy store-admin-api
```

### التحقق من النشر:

```bash
# عرض الـ functions المنشورة
supabase functions list
```

---

## الخطوة 4️⃣: إنشاء أول Admin

### الطريقة الأولى: استخدام Supabase Dashboard

1. اذهب إلى `Authentication > Users`
2. انقر على `Add user`
3. أدخل:
   - **Email**: بريدك الإلكتروني (Gmail مثلاً)
   - **Password**: كلمة مرور قوية
   - اختياري: **User Metadata** أضف:
     ```json
     {
       "full_name": "Admin Name",
       "role": "admin"
     }
     ```
4. انقر `Save`

### التحقق من إنشاء user_profile:

```sql
-- تحقق من أن user_profile تم إنشاؤه تلقائياً
SELECT id, email, full_name, role FROM user_profiles;
```

### الطريقة الثانية: استخدام API من الـ Frontend

```javascript
import { adminsAPI } from '@/lib/storeAdminService';

// تحتاج إلى أن تكون مصرحاً كـ admin بالفعل
const newAdmin = await adminsAPI.createAdmin({
  email: 'admin@example.com',
  password: 'securePassword123',
  full_name: 'Admin Full Name',
  phone: '964XXXXXXXXX',
});
```

---

## الخطوة 5️⃣: اختبار الـ API

### استخدام cURL:

```bash
# احصل على token (بعد تسجيل الدخول من الـ frontend)
TOKEN="your-auth-token-here"

# جرب الحصول على store config
curl -X GET \
  https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/store-admin-api/store-config \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# جرب إنشاء كيك
curl -X POST \
  https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/store-admin-api/cakes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name_ar": "كيك الشوكولاتة",
    "name_en": "Chocolate Cake",
    "base_price": 50000,
    "max_quantity": 6,
    "available": true
  }'
```

### استخدام JavaScript من الـ Frontend:

```javascript
import { cakesAPI } from '@/lib/storeAdminService';

// بعد تسجيل الدخول كـ admin
const cake = await cakesAPI.createCake({
  name_ar: 'كيك الفراولة',
  name_en: 'Strawberry Cake',
  base_price: 45000,
  description: 'كيك لذيذ بالفراولة',
  image: 'https://example.com/image.jpg',
  max_quantity: 8,
  available: true,
});

console.log('Cake created:', cake);
```

---

## الخطوة 6️⃣: إنشاء Admin Panel (اختياري)

إليك مثال بسيط لإنشاء واجهة Admin:

```jsx
// pages/AdminDashboard.jsx
import { useEffect, useState } from 'react';
import { useStoreAdminAPI } from '@/hooks/useStoreAdminAPI';

export default function AdminDashboard() {
  const { getStoreDashboardData, loading, error } = useStoreAdminAPI();
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const data = await getStoreDashboardData();
    setDashboard(data);
  };

  if (loading) return <div>جاري التحميل...</div>;
  if (error) return <div>خطأ: {error}</div>;
  if (!dashboard) return <div>لا توجد بيانات</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">لوحة المتجر</h1>

      {/* Store Status */}
      <section className="mb-8 p-4 border rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">حالة المتجر</h2>
        <p>
          الحالة: {dashboard.config.store_open ? '🟢 مفتوح' : '🔴 مغلق'}
        </p>
        <p>ساعات الفتح: {dashboard.config.open_time} - {dashboard.config.close_time}</p>
        <p>الحد الأقصى للكيك الواحد: {dashboard.config.max_per_cake}</p>
      </section>

      {/* Cakes */}
      <section className="mb-8 p-4 border rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">الكيكات ({dashboard.cakes.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dashboard.cakes.map(cake => (
            <div key={cake.id} className="p-3 border rounded">
              <h3 className="font-semibold">{cake.name_ar}</h3>
              <p>السعر: {cake.base_price} د.ع</p>
              <p>الحد الأقصى: {cake.max_quantity}</p>
              <p>الحالة: {cake.available ? '✅ متاح' : '❌ غير متاح'}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bookings */}
      <section className="mb-8 p-4 border rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">الحجوزات ({dashboard.bookings.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 text-right">الكيك</th>
                <th className="p-2 text-right">الكمية</th>
                <th className="p-2 text-right">الحالة</th>
                <th className="p-2 text-right">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.bookings.map(booking => (
                <tr key={booking.id} className="border-t">
                  <td className="p-2">{booking.cakes?.name_ar}</td>
                  <td className="p-2">{booking.quantity}</td>
                  <td className="p-2">
                    {booking.status === 'Confirmed' && '✅'}
                    {booking.status === 'Pending' && '⏳'}
                    {booking.status === 'Cancelled' && '❌'}
                    {booking.status}
                  </td>
                  <td className="p-2 text-sm">{new Date(booking.created_at).toLocaleDateString('ar')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
```

---

## استكشاف الأخطاء

### المشكلة: "Admin authentication required"
**الحل**: 
- تأكد من تسجيل الدخول كـ admin
- تحقق من أن `user_profiles` جدول موجود
- تأكد من أن الـ user له `role = 'admin'`

### المشكلة: "Missing Supabase configuration"
**الحل**:
- تحقق من متغيرات البيئة في Supabase Dashboard
- تأكد من نشر الـ function بشكل صحيح

### المشكلة: CORS error
**الحل**:
- CORS مفتوح على `'*'` حالياً
- إذا أردت تقييده، عدل `corsHeaders` في الـ function

### المشكلة: "Table not found"
**الحل**:
- قم بتطبيق SQL migrations أعلاه
- تحقق من أن الجداول موجودة في Supabase Dashboard

---

## الخطوات التالية

1. ✅ أنشئ واجهة Admin Dashboard
2. ✅ ربط الـ API مع الـ frontend components
3. ✅ إضافة validation و error handling
4. ✅ إضافة real-time updates باستخدام Supabase Realtime
5. ✅ إضافة تقارير وإحصائيات
6. ✅ تكامل مع نظام الإشعارات

---

## الدعم والمساعدة

للأسئلة والمشاكل:
- 📖 اقرأ التوثيق الكاملة في `supabase/functions/store-admin-api/README.md`
- 💬 استخدم React Hook `useStoreAdminAPI` للتطوير السريع
- 🔍 تحقق من logs في Supabase Dashboard > Functions

---

## ملاحظات أمنية مهمة

- 🔒 **لا تشارك** `SUPABASE_SERVICE_ROLE_KEY`
- 🔐 استخدم متغيرات البيئة لجميع الـ secrets
- 👤 تأكد من وجود **Row Level Security (RLS)** على الجداول
- 📝 راقب **audit logs** للعمليات الحساسة
- 🔑 غيّر كلمات مرور الـ Admins بشكل دوري
