# Store Admin API

شامل Edge Function لإدارة متجر الكيك على Supabase مع التحكم الكامل في الكيكات والحجوزات وإعدادات المتجر.

## الميزات الرئيسية

### 🔐 الأمان والمصادقة
- تحقق من صلاحيات Admin مستخدم قبل أي عملية
- استخدام Supabase Auth مع Bearer tokens
- جميع العمليات تتطلب تصريح من Admin

### 📦 إدارة الكيكات
- ✅ إنشاء كيك جديد (الاسم بالعربي والإنجليزي، السعر، الصور، الفيديو، الحد الأقصى)
- ✅ تعديل كيك موجود
- ✅ حذف كيك
- ✅ تفعيل/تعطيل كيك
- ✅ تحديث الحد الأقصى للكيك

### 📋 عرض الحجوزات
- ✅ عرض جميع الحجوزات
- ✅ عرض حجوزات كل كيك
- ✅ حساب الكمية المتاحة تلقائياً (max_quantity - مجموع Confirmed + Pending)
- ✅ عرض تفاصيل الزبون والخيارات المختارة

### 🛒 إدارة المتجر
- ✅ التحكم في حالة المتجر (مفتوح/مغلق)
- ✅ تعديل أوقات الفتح والغلق اليومية
- ✅ تعديل الأيام المفتوحة
- ✅ تعديل الحد الأقصى لكل كيك (max_per_cake)

### 👥 إدارة Admins
- ✅ إضافة Admin جديد (Gmail + Password)
- ✅ عرض جميع Admins
- ✅ تعديل بيانات Admin
- ✅ تعطيل/تفعيل Admin
- ✅ حذف Admin

## المتطلبات

### جداول قاعدة البيانات المطلوبة
```
- user_profiles (للمستخدمين والـ Admins)
- cakes (للكيكات)
- cake_reservations (للحجوزات)
- store_config (لإعدادات المتجر)
- cake_options (اختياري: للخيارات الإضافية)
```

### بيانات Supabase المطلوبة
```
SUPABASE_URL: الرابط الأساسي لـ Supabase
SUPABASE_SERVICE_ROLE_KEY: مفتاح الخادم (يجب أن يكون سري)
```

## API Endpoints

### 🔧 Store Configuration

#### GET `/store-admin-api/store-config`
احصل على إعدادات المتجر الحالية

**Response:**
```json
{
  "success": true,
  "data": {
    "store_open": true,
    "open_time": "08:00",
    "close_time": "22:00",
    "open_days": [0,1,2,3,4,5,6],
    "max_per_cake": 6,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

#### PUT `/store-admin-api/store-config`
حدّث إعدادات المتجر

**Request Body:**
```json
{
  "store_open": true,
  "open_time": "09:00",
  "close_time": "23:00",
  "open_days": [1,2,3,4,5],
  "max_per_cake": 10
}
```

---

### 🍰 Cakes Management

#### GET `/store-admin-api/cakes`
احصل على جميع الكيكات

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name_ar": "كيك الشوكولاتة",
      "name_en": "Chocolate Cake",
      "description": "وصف الكيك",
      "base_price": 50000,
      "category_id": "uuid",
      "image": "url",
      "image1": "url",
      "image2": "url",
      "image3": "url",
      "video_url": "url",
      "max_quantity": 6,
      "available": true,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### GET `/store-admin-api/cakes?id=UUID`
احصل على كيك محدد

#### POST `/store-admin-api/cakes`
أنشئ كيك جديد

**Request Body:**
```json
{
  "name_ar": "كيك الفراولة",
  "name_en": "Strawberry Cake",
  "description": "وصف الكيك",
  "base_price": 45000,
  "category_id": "uuid",
  "image": "https://example.com/image.jpg",
  "image1": "https://example.com/image1.jpg",
  "image2": "https://example.com/image2.jpg",
  "image3": "https://example.com/image3.jpg",
  "video_url": "https://example.com/video.mp4",
  "max_quantity": 8,
  "available": true
}
```

#### PUT `/store-admin-api/cakes?id=UUID`
حدّث كيك موجود

**Request Body:** (يمكن تحديث أي من الحقول أعلاه)

#### DELETE `/store-admin-api/cakes?id=UUID`
احذف كيك

---

### 📋 Bookings Management

#### GET `/store-admin-api/bookings`
احصل على جميع الحجوزات

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "cake_id": "uuid",
      "user_id": "uuid",
      "quantity": 2,
      "selected_options": { /* custom options */ },
      "payment_proof": "url",
      "status": "Confirmed",
      "created_at": "2024-01-01T00:00:00Z",
      "confirmed_at": "2024-01-01T12:00:00Z",
      "cakes": {
        "id": "uuid",
        "name_ar": "كيك الشوكولاتة",
        "name_en": "Chocolate Cake",
        "base_price": 50000,
        "max_quantity": 6
      }
    }
  ]
}
```

#### GET `/store-admin-api/bookings?cake_id=UUID`
احصل على حجوزات كيك محدد (مع حساب الكمية المتاحة)

**Response:**
```json
{
  "success": true,
  "data": {
    "cake": {
      "id": "uuid",
      "name_ar": "كيك الشوكولاتة",
      "name_en": "Chocolate Cake",
      "base_price": 50000,
      "max_quantity": 6
    },
    "available_quantity": 3,
    "total_bookings": 3,
    "bookings": [ /* array of bookings */ ]
  }
}
```

#### PUT `/store-admin-api/bookings?id=UUID`
حدّث حالة حجز

**Request Body:**
```json
{
  "status": "Confirmed" // أو "Pending" أو "Cancelled"
}
```

---

### 👥 Admins Management

#### GET `/store-admin-api/admins`
احصل على جميع الـ Admins

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "email": "admin@example.com",
      "full_name": "Admin Name",
      "phone": "964XXXXXXXXX",
      "role": "admin",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### GET `/store-admin-api/admins?id=UUID`
احصل على Admin محدد

#### POST `/store-admin-api/admins`
أنشئ Admin جديد

**Request Body:**
```json
{
  "email": "newadmin@gmail.com",
  "password": "securePassword123",
  "full_name": "Admin Full Name",
  "phone": "964XXXXXXXXX"
}
```

#### PUT `/store-admin-api/admins?id=UUID`
حدّث بيانات Admin

**Request Body:**
```json
{
  "full_name": "Updated Name",
  "phone": "964XXXXXXXXX",
  "is_active": true
}
```

#### DELETE `/store-admin-api/admins?id=UUID`
احذف Admin

---

## الاستخدام من الـ Frontend

### تثبيت الخدمة
```javascript
import { 
  storeConfigAPI,
  cakesAPI,
  bookingsAPI,
  adminsAPI,
  getStoreDashboard,
  getCakeWithBookings
} from '@/lib/storeAdminService';
```

### أمثلة الاستخدام

#### الحصول على إعدادات المتجر
```javascript
try {
  const config = await storeConfigAPI.getConfig();
  console.log('Store status:', config.store_open);
} catch (error) {
  console.error('Failed to fetch config:', error);
}
```

#### تبديل حالة المتجر
```javascript
await storeConfigAPI.toggleStoreStatus(false); // إغلاق المتجر
```

#### إنشاء كيك جديد
```javascript
const newCake = await cakesAPI.createCake({
  name_ar: 'كيك الفراولة',
  name_en: 'Strawberry Cake',
  base_price: 45000,
  image: 'https://example.com/image.jpg',
  max_quantity: 8,
  available: true
});
```

#### الحصول على حجوزات كيك محدد
```javascript
const bookingData = await bookingsAPI.getBookingsByCake(cakeId);
console.log('Available quantity:', bookingData.available_quantity);
console.log('Bookings:', bookingData.bookings);
```

#### تأكيد حجز
```javascript
await bookingsAPI.confirmBooking(bookingId);
```

#### الحصول على لوحة معلومات المتجر
```javascript
const dashboard = await getStoreDashboard();
console.log('Config:', dashboard.config);
console.log('Cakes:', dashboard.cakes);
console.log('All bookings:', dashboard.bookings);
```

---

## معالجة الأخطاء

جميع الأخطاء ترجع مع رسالة واضحة:

```json
{
  "error": "رسالة الخطأ",
  "details": "تفاصيل إضافية"
}
```

### HTTP Status Codes
- `200`: نجاح العملية
- `201`: تم الإنشاء بنجاح
- `400`: طلب غير صحيح
- `401`: غير مصرح (ليس Admin)
- `404`: الـ endpoint أو الموارد غير موجودة
- `405`: طريقة الطلب غير مدعومة
- `500`: خطأ في الخادم

---

## ملاحظات الأمان

1. **المصادقة**: جميع الـ endpoints تتطلب Bearer token صحيح
2. **التصريح**: جميع الـ endpoints تتطلب role = 'admin'
3. **CORS**: معدة للسماح لجميع الأصول (يمكن تقييدها)
4. **قاعدة البيانات**: استخدم SERVICE_ROLE_KEY فقط من الخادم
5. **تسجيل التغييرات**: جميع الجداول لها created_at و updated_at

---

## نشر الـ Edge Function

```bash
# من مجلد المشروع
supabase functions deploy store-admin-api

# أو مع متغيرات البيئة
supabase functions deploy store-admin-api \
  --env SUPABASE_URL=https://your.supabase.co \
  --env SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## التطورات المستقبلية المقترحة

- [ ] Real-time updates باستخدام Supabase Realtime
- [ ] Batch operations للعمليات الكبيرة
- [ ] تقارير وإحصائيات المبيعات
- [ ] تكامل مع بوابات الدفع
- [ ] نظام الإشعارات المتقدم
- [ ] Audit logs لتتبع تغييرات الـ Admin
