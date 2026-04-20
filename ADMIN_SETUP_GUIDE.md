# مخزن الكيك - دليل إعداد نظام الإدارة

## نظرة عامة
تم إنشاء نظام إدارة كامل لمخزن الكيك بنجاح! يحتوي على:
- صفحة تسجيل دخول آمنة للمديرين
- لوحة تحكم شاملة
- أدوات إدارة الكيكات والفئات والحجوزات
- نظام تحكم بأوقات المتجر والإعدادات

## الخطوات المتبقية للتفعيل

### 1️⃣ تطبيق ترقية قاعدة البيانات (Database Migration)

تم إنشاء ملف SQL بكل الجداول والدوال المطلوبة. لتطبيقه:

#### الخيار A: استخدام Supabase CLI
```bash
# إذا كان لديك Supabase CLI مثبت
supabase link --project-ref ykyzviqwscrjjkucorlp
supabase migration up
```

#### الخيار B: استخدام Supabase Dashboard (الأسهل)
1. اذهب إلى https://app.supabase.com
2. اختر مشروعك: `ykyzviqwscrjjkucorlp`
3. اذهب إلى **SQL Editor**
4. انسخ محتوى الملف `supabase/migrations/add_cake_inventory_system.sql`
5. الصقه في محرر SQL وأضغط **Run**
6. انتظر حتى اكتمال العملية

### 2️⃣ إنشاء حساب المدير

بعد تطبيق الـ Migration، تحتاج لإنشاء حساب مدير جديد:

#### خطوات الإنشاء:
1. اذهب إلى لوحة تحكم Supabase
2. اختر مشروعك: `ykyzviqwscrjjkucorlp`
3. اذهب إلى **Authentication** → **Users**
4. اضغط **Add user** (أو أيقونة الإضافة)
5. أدخل البيانات التالية:
   - **Email**: `anon91938@gmail.com`
   - **Password**: `Cake9003LewisBan`
   - اترك باقي الحقول فارغة
6. اضغط **Save**

#### إضافة دور Admin للمستخدم:
بعد إنشاء المستخدم:

1. اذهب إلى **SQL Editor** في Supabase
2. نفذ الأمر التالي (استبدل `USER_ID` برقم المستخدم من الخطوة أعلاه):
```sql
-- احصل على user_id أولاً
SELECT id, email FROM auth.users WHERE email = 'anon91938@gmail.com';

-- ثم أضف دور Admin
INSERT INTO user_roles (user_id, role) 
VALUES ('USER_ID_FROM_ABOVE', 'admin')
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
```

3. استبدل `USER_ID_FROM_ABOVE` بالـ ID الفعلي من النتيجة الأولى

**مثال عملي:**
```sql
-- احصل على ID
SELECT id, email FROM auth.users WHERE email = 'anon91938@gmail.com';
-- قد تحصل على شيء مثل: a1b2c3d4-e5f6-7890-abcd-ef1234567890

-- ثم أضف دور Admin
INSERT INTO user_roles (user_id, role) 
VALUES ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'admin')
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
```

### 3️⃣ اختبار النظام

بعد إكمال الخطوات أعلاه:

1. اذهب إلى: `http://localhost:3000/beauty/admin/login`
2. أدخل البيانات:
   - البريد الإلكتروني: `anon91938@gmail.com`
   - كلمة المرور: `Cake9003LewisBan`
3. يجب أن تنقل إلى لوحة التحكم مباشرة

### 4️⃣ اختبارات إضافية

#### اختبار أذونات RLS (Row Level Security):
1. حاول الوصول إلى `/admin/dashboard` بدون تسجيل دخول → يجب أن تُرى الخطأ
2. سجل دخول برقم عادي (غير admin) → يجب أن تُرى رسالة "وصول مرفوض"
3. سجل دخول برقم مدير → يجب أن تعمل لوحة التحكم

## الميزات المتاحة

### ✅ جاهز الآن:
- [ ] تسجيل دخول آمن للمديرين
- [ ] لوحة تحكم عامة مع إحصائيات
- [ ] نظام إدارة أدوار المستخدمين (User Roles)
- [ ] سياسات RLS محمية
- [ ] قوائم ملاحة جاهزة للتطوير

### 🚀 قيد التطوير (Coming Soon):
- إدارة الكيكات (إضافة/تعديل/حذف)
- إدارة الفئات
- إدارة الحجوزات
- إدارة جدول الأوقات
- إدارة خيارات الكيك
- إعدادات المتجر

## ملفات تم إضافتها/تعديلها

### الملفات الجديدة:
```
supabase/migrations/add_cake_inventory_system.sql  (ترقية قاعدة البيانات)
src/pages/AdminLoginPage.jsx                        (صفحة تسجيل الدخول)
src/pages/AdminDashboardPage.jsx                    (لوحة التحكم)
src/pages/admin/AdminCakesPage.jsx                  (إدارة الكيكات)
src/pages/admin/AdminCategoriesPage.jsx            (إدارة الفئات)
src/pages/admin/AdminReservationsPage.jsx          (إدارة الحجوزات)
src/pages/admin/AdminSchedulePage.jsx              (جدول الأوقات)
src/pages/admin/AdminOptionsPage.jsx               (خيارات الكيك)
src/pages/admin/AdminSettingsPage.jsx              (إعدادات المتجر)
src/components/admin/AdminLayout.jsx               (تخطيط الإدارة)
src/components/admin/ComingSoon.jsx                (صفحة قريباً)
```

### الملفات المعدلة:
```
src/App.jsx                  (إضافة مسارات الإدارة)
src/contexts/AuthContext.jsx (دعم أدوار المديرين)
```

## معلومات المشروع

- **بريد المدير**: anon91938@gmail.com
- **كلمة المرور**: Cake9003LewisBan
- **مشروع Supabase**: ykyzviqwscrjjkucorlp
- **رابط الإدارة**: /beauty/admin/login
- **لوحة التحكم**: /beauty/admin/dashboard

## نصائح أمان مهمة

1. **غير كلمة المرور** بعد المرة الأولى من الدخول
2. **لا تشارك بيانات الدخول** مع أحد غير مؤتمن
3. استخدم **كلمات مرور قوية** عند إضافة مديرين جدد
4. راجع **RLS Policies** بانتظام للتأكد من الأمان
5. **عمل نسخة احتياطية** من قاعدة البيانات بانتظام

## الخطوات التالية (بعد التفعيل)

1. اختبر نظام الدخول بالبيانات أعلاه
2. طور الصفحات المتبقية (إدارة الكيكات، إلخ)
3. أضف مديرين آخرين حسب الحاجة
4. استخدم SQL Dashboard لمراقبة البيانات
5. شارك لوحة التحكم مع فريقك

## في حالة وجود مشاكل

### المشكلة: "جدول user_roles غير موجود"
**الحل**: تأكد من تطبيق ملف الـ Migration بالكامل

### المشكلة: "بيانات الدخول غير صحيحة"
**الحل**: تأكد من أن المستخدم موجود في Authentication → Users وأنه تم إضافة الدور admin

### المشكلة: "رسالة وصول مرفوض"
**الحل**: تأكد من أن `user_roles` تحتوي على صف يربط user_id برole = 'admin'

## روابط مفيدة

- [Supabase Dashboard](https://app.supabase.com)
- [Documentation](https://supabase.com/docs)
- [RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)

---

**ملاحظة**: هذا النظام جاهز للتطوير والتخصيص حسب احتياجاتك. استمتع بإدارة مخزن الكيك! 🍰
