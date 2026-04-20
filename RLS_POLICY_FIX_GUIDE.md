# 🔧 دليل إصلاح خطأ RLS Policy

## ❌ المشكلة

عند تشغيل التطبيق، تحصل على هذا الخطأ:

```
Fetch error from https://ykyzviqwscrjjkucorlp.supabase.co/rest/v1/store_config?...
{"code":"42501","message":"new row violates row-level security policy for table \"store_config\""}
```

أو

```
Error creating default store config: [object Object]
```

---

## 🔍 السبب

جدول `store_config` موجود بالفعل في قاعدة البيانات لديك مع سياسات **Row Level Security (RLS)** تقيدية جداً تمنع:

1. ✅ القراءة من العملاء العاديين
2. ❌ الكتابة/الإدراج من العملاء العاديين
3. ❌ الإدراج من الـ Frontend (يستخدم anonKey)

الـ Frontend يحاول إنشاء صف افتراضي في `store_config` لكن السياسات تمنعه.

---

## ✅ الحل

### الخطوة 1️⃣: تطبيق SQL Migration الإصلاح

اذهب إلى **Supabase Dashboard > SQL Editor** وقم بـ:

1. انسخ محتوى الملف: `supabase/migrations/002_fix_store_config_rls.sql`
2. الصق الكود كاملاً
3. انقر **RUN**

هذا سوف:
- ✅ يعطّل RLS مؤقتاً
- ✅ يحذف السياسات القديمة السيئة
- ✅ يُعيد تفعيل RLS
- ✅ ينشئ سياسات جديدة صحيحة:
  - الجميع يستطيع **قراءة** `store_config`
  - الـ Admins فقط يستطيعون **كتابة** و**تحديث** و**حذف**

---

### الخطوة 2️⃣: التحقق من السياسات

اقم بتشغيل هذا الـ query للتحقق:

```sql
SELECT tablename, policyname, permissive, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('store_config', 'cakes', 'cake_reservations')
ORDER BY tablename, policyname;
```

**النتيجة المتوقعة:**

```
store_config     | Allow public read store_config           | PERMISSIVE | true
store_config     | Allow admin insert store_config           | PERMISSIVE | EXISTS (...)
store_config     | Allow admin update store_config           | PERMISSIVE | EXISTS (...)
store_config     | Allow admin delete store_config           | PERMISSIVE | EXISTS (...)
```

---

### الخطوة 3️⃣: إنشاء Store Config الافتراضي

بعد تطبيق الـ migration، قم بـ **تحديث الصفحة** (Refresh Preview).

سوف يقوم الـ Frontend تلقائياً بـ:
1. قراءة جدول `store_config` بدون أخطاء
2. إذا كان فارغاً، سيرجع Default Config

**أو** يمكنك إنشاء Store Config يدوياً:

```sql
INSERT INTO store_config (store_open, open_time, close_time, open_days, max_per_cake)
VALUES (
  true,
  '08:00',
  '22:00',
  ARRAY[0,1,2,3,4,5,6],
  6
);
```

---

## 🔄 التدفق الصحيح الآن

### للعمليات العادية (القراءة):
```
Frontend Client → Supabase (public read allowed) ✅
```

### لعمليات Admin (الكتابة/التحديث):
```
Frontend (Admin) → Store Admin API (Edge Function)
  ↓
Edge Function (Service Role Key) → Supabase ✅
```

---

## 🎯 استخدام Store Admin API

**بدلاً من** محاولة التحديث من الـ Frontend:

```javascript
// ❌ هذا قد يفشل بسبب RLS
await supabase.from('store_config').update({...}).eq('id', id);
```

**استخدم** Store Admin API:

```javascript
// ✅ هذا يعمل (يستخدم Service Role Key)
import { storeConfigAPI } from '@/lib/storeAdminService';

const updated = await storeConfigAPI.updateConfig({
  store_open: false,
  open_time: '09:00',
});
```

---

## 📋 ملخص الملفات المعدّلة

| الملف | التغيير |
|------|--------|
| `supabase/migrations/002_fix_store_config_rls.sql` | ✨ جديد - يصحح سياسات RLS |
| `src/lib/storeConfigService.js` | 🔧 محدث - يتعامل مع الأخطاء بشكل أفضل |

---

## 🚀 الخطوات الآن

1. ✅ [تطبيق SQL Migration](#الخطوة-1️⃣-تطبيق-sql-migration-الإصلاح)
2. ✅ [التحقق من السياسات](#الخطوة-2️⃣-التحقق-من-السياسات)
3. ✅ [تحديث الصفحة](#الخطوة-3️⃣-إنشاء-store-config-الافتراضي)
4. ✅ استخدام Store Admin API للعمليات الحساسة

---

## ❓ الأسئلة الشائعة

### س: لماذا نستخدم سياسات RLS؟
**ج:** لـ:
- 🔒 حماية البيانات من الوصول غير المصرح
- 🛡️ تطبيق الأمان على مستوى قاعدة البيانات
- 👥 السماح للعملاء العاديين بقراءة البيانات العامة فقط
- 🔐 تقييد التعديلات للـ Admins فقط

### س: لماذا لا يمكن للـ Frontend كتابة store_config؟
**ج:** لأنه سياسة أمان. فقط الـ Admins (عبر Edge Function) يجب أن يكونوا قادرين على تغيير إعدادات المتجر.

### س: هل يعمل الكود الآن؟
**ج:** نعم! بعد تطبيق `002_fix_store_config_rls.sql`:
- ✅ القراءة تعمل للجميع
- ✅ التحديثات تعمل للـ Admins عبر API
- ✅ لا مزيد من أخطاء RLS

### س: ماذا لو نسيت تطبيق الـ migration؟
**ج:** استمر في الخطأ. يجب تطبيق الـ migration أولاً.

---

## 💬 الدعم

إذا استمرت المشاكل بعد تطبيق الـ migration:

1. تحقق من أن الـ migration تم تطبيقها بنجاح
2. تحقق من وجود الـ user_profiles جدول
3. تأكد من أن لديك Admin user محفوظ
4. راجع Supabase Logs للتفاصيل

---

## ✨ الملخص

| قبل | بعد |
|-----|-----|
| ❌ store_config يفشل على القراءة | ✅ القراءة تعمل بدون مشاكل |
| ❌ RLS policies سيئة | ✅ RLS policies محسّنة |
| ❌ Frontend يحاول الكتابة | ✅ يستخدم Admin API للكتابة |
| ❌ أخطاء RLS مربكة | ✅ تعامل واضح مع الأخطاء |

**النتيجة:** تطبيق آمن وموثوق مع فصل واضح بين العمليات العامة والعمليات الحساسة! 🎉
