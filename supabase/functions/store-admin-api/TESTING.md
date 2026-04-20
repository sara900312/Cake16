# Store Admin API - Testing Guide

دليل اختبار شامل لجميع endpoints الـ API

## التحضير للاختبار

### 1. الحصول على Bearer Token

```bash
# استخدم curl أو postman للحصول على token
# 1. أنشئ حساب admin أو سجل دخول
# 2. استخرج access_token من Supabase Auth

# مثال باستخدام JavaScript
import { supabase } from '@/lib/supabaseClient';

const { data: { session }, error } = await supabase.auth.getSession();
const token = session?.access_token;
```

### 2. إعدادات الاختبار

```bash
# عرّف متغيرات البيئة
export SUPABASE_URL="https://ykyzviqwscrjjkucorlp.supabase.co"
export API_BASE="$SUPABASE_URL/functions/v1/store-admin-api"
export TOKEN="your-auth-token-here"

# تحقق من إعدادك
echo "API Base: $API_BASE"
echo "Token: ${TOKEN:0:20}..."
```

---

## ✅ Store Config Endpoints

### Test 1.1: GET Store Config

```bash
curl -X GET "$API_BASE/store-config" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected Response (200 OK):
{
  "success": true,
  "data": {
    "id": "uuid",
    "store_open": true,
    "open_time": "08:00",
    "close_time": "22:00",
    "open_days": [0, 1, 2, 3, 4, 5, 6],
    "max_per_cake": 6,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

### Test 1.2: Update Store Config (Toggle Status)

```bash
curl -X PUT "$API_BASE/store-config" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "store_open": false
  }'

# Expected Response (200 OK):
# Store should now be closed
```

### Test 1.3: Update Store Hours

```bash
curl -X PUT "$API_BASE/store-config" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "open_time": "09:00",
    "close_time": "23:00"
  }'

# Expected Response (200 OK):
# Store hours updated
```

### Test 1.4: Update Open Days

```bash
curl -X PUT "$API_BASE/store-config" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "open_days": [1, 2, 3, 4, 5]
  }'

# Expected Response (200 OK):
# Open days updated to exclude Saturday (0) and Sunday (6)
```

### Test 1.5: Update Max Per Cake

```bash
curl -X PUT "$API_BASE/store-config" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "max_per_cake": 10
  }'

# Expected Response (200 OK):
# Max per cake updated
```

---

## 🍰 Cakes Endpoints

### Test 2.1: GET All Cakes

```bash
curl -X GET "$API_BASE/cakes" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
{
  "success": true,
  "data": [
    {
      "id": "uuid1",
      "name_ar": "كيك الشوكولاتة",
      "name_en": "Chocolate Cake",
      "description": "وصف الكيك",
      "base_price": 50000,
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

### Test 2.2: CREATE New Cake

```bash
CAKE_ID=""
curl -X POST "$API_BASE/cakes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name_ar": "كيك الفراولة",
    "name_en": "Strawberry Cake",
    "description": "كيك لذيذ بالفراولة الطازة",
    "base_price": 45000,
    "image": "https://example.com/strawberry-main.jpg",
    "image1": "https://example.com/strawberry-1.jpg",
    "image2": "https://example.com/strawberry-2.jpg",
    "image3": "https://example.com/strawberry-3.jpg",
    "video_url": "https://example.com/strawberry-video.mp4",
    "max_quantity": 8,
    "available": true
  }' | tee cake_response.json

# Extract cake ID for next tests
# CAKE_ID=$(cat cake_response.json | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

# Expected Response (201 Created):
# New cake created with all fields
```

### Test 2.3: GET Single Cake

```bash
CAKE_ID="your-cake-id-here"
curl -X GET "$API_BASE/cakes?id=$CAKE_ID" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
# Single cake data
```

### Test 2.4: UPDATE Cake

```bash
curl -X PUT "$API_BASE/cakes?id=$CAKE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name_ar": "كيك الفراولة الفاخر",
    "base_price": 55000,
    "max_quantity": 10
  }'

# Expected Response (200 OK):
# Cake updated with new values
```

### Test 2.5: Toggle Cake Availability

```bash
curl -X PUT "$API_BASE/cakes?id=$CAKE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "available": false
  }'

# Expected Response (200 OK):
# Cake marked as unavailable
```

### Test 2.6: UPDATE Cake Max Quantity

```bash
curl -X PUT "$API_BASE/cakes?id=$CAKE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "max_quantity": 15
  }'

# Expected Response (200 OK):
# Max quantity updated
```

### Test 2.7: DELETE Cake

```bash
curl -X DELETE "$API_BASE/cakes?id=$CAKE_ID" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
{
  "success": true,
  "data": {
    "message": "Cake deleted successfully"
  }
}
```

---

## 📋 Bookings Endpoints

### Prerequisites
قبل اختبار الحجوزات، تأكد من:
1. وجود كيك واحد على الأقل
2. وجود حجز واحد على الأقل للكيك

### Test 3.1: GET All Bookings

```bash
curl -X GET "$API_BASE/bookings" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "cake_id": "uuid",
      "user_id": "uuid",
      "quantity": 2,
      "selected_options": {},
      "payment_proof": "url",
      "status": "Pending",
      "created_at": "2024-01-01T00:00:00Z",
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

### Test 3.2: GET Bookings for Specific Cake

```bash
CAKE_ID="your-cake-id-here"
curl -X GET "$API_BASE/bookings?cake_id=$CAKE_ID" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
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
    "bookings": [
      {
        "id": "uuid",
        "quantity": 2,
        "status": "Confirmed",
        "created_at": "2024-01-01T00:00:00Z"
      },
      {
        "id": "uuid",
        "quantity": 1,
        "status": "Pending",
        "created_at": "2024-01-01T01:00:00Z"
      }
    ]
  }
}
```

### Test 3.3: UPDATE Booking Status (Confirm)

```bash
BOOKING_ID="your-booking-id-here"
curl -X PUT "$API_BASE/bookings?id=$BOOKING_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Confirmed"
  }'

# Expected Response (200 OK):
# Booking marked as Confirmed
# confirmed_at timestamp set
```

### Test 3.4: UPDATE Booking Status (Cancel)

```bash
curl -X PUT "$API_BASE/bookings?id=$BOOKING_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Cancelled"
  }'

# Expected Response (200 OK):
# Booking marked as Cancelled
```

---

## 👥 Admins Endpoints

### Test 4.1: GET All Admins

```bash
curl -X GET "$API_BASE/admins" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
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

### Test 4.2: CREATE New Admin

```bash
NEW_ADMIN_ID=""
curl -X POST "$API_BASE/admins" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newadmin@example.com",
    "password": "SecurePassword123!",
    "full_name": "New Admin",
    "phone": "964XXXXXXXXX"
  }' | tee admin_response.json

# Expected Response (201 Created):
# New admin created
# NOTE: Store the ID for next tests
```

### Test 4.3: GET Single Admin

```bash
ADMIN_ID="your-admin-id-here"
curl -X GET "$API_BASE/admins?id=$ADMIN_ID" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
# Single admin data
```

### Test 4.4: UPDATE Admin

```bash
curl -X PUT "$API_BASE/admins?id=$ADMIN_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Updated Admin Name",
    "phone": "964YYYYYYYYY",
    "is_active": true
  }'

# Expected Response (200 OK):
# Admin updated
```

### Test 4.5: Toggle Admin Status

```bash
curl -X PUT "$API_BASE/admins?id=$ADMIN_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "is_active": false
  }'

# Expected Response (200 OK):
# Admin deactivated
```

### Test 4.6: DELETE Admin

```bash
curl -X DELETE "$API_BASE/admins?id=$ADMIN_ID" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200 OK):
{
  "success": true,
  "data": {
    "message": "Admin deleted successfully"
  }
}
```

---

## ❌ Error Cases Testing

### Test 5.1: Missing Authorization Header

```bash
curl -X GET "$API_BASE/store-config"

# Expected Response (401 Unauthorized):
{
  "error": "Missing or invalid authorization header",
  "details": null
}
```

### Test 5.2: Invalid Token

```bash
curl -X GET "$API_BASE/store-config" \
  -H "Authorization: Bearer invalid-token-123"

# Expected Response (401 Unauthorized):
{
  "error": "Invalid token",
  "details": null
}
```

### Test 5.3: Non-Admin User

```bash
# Use token from a regular customer account
curl -X POST "$API_BASE/cakes" \
  -H "Authorization: Bearer customer-token" \
  -H "Content-Type: application/json" \
  -d '{"name_ar": "test"}'

# Expected Response (401 Unauthorized):
{
  "error": "User is not an admin",
  "details": null
}
```

### Test 5.4: Invalid Input (Missing Required Field)

```bash
curl -X POST "$API_BASE/cakes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name_en": "Missing Arabic Name"
  }'

# Expected Response (400 Bad Request):
{
  "error": "name_ar and name_en are required",
  "details": null
}
```

### Test 5.5: Invalid Time Format

```bash
curl -X PUT "$API_BASE/store-config" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "open_time": "25:00"
  }'

# Expected Response (400 Bad Request):
{
  "error": "open_time must be in HH:MM format",
  "details": null
}
```

### Test 5.6: Non-existent Cake

```bash
curl -X GET "$API_BASE/cakes?id=non-existent-uuid" \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (500 Internal Server Error):
{
  "error": "Failed to fetch cakes",
  "details": "Error message from database"
}
```

---

## 🔄 Integration Testing

### Complete Workflow Test

```javascript
// Test complete workflow from start to finish
import { 
  storeConfigAPI,
  cakesAPI,
  bookingsAPI 
} from '@/lib/storeAdminService';

async function runIntegrationTest() {
  try {
    console.log('1️⃣ Fetching store config...');
    const config = await storeConfigAPI.getConfig();
    console.log('✅ Config:', config);

    console.log('2️⃣ Creating new cake...');
    const cake = await cakesAPI.createCake({
      name_ar: 'كيك التجربة',
      name_en: 'Test Cake',
      base_price: 50000,
      max_quantity: 5,
      available: true,
    });
    console.log('✅ Cake created:', cake);

    console.log('3️⃣ Updating cake...');
    const updated = await cakesAPI.updateCake(cake.id, {
      max_quantity: 10,
    });
    console.log('✅ Cake updated:', updated);

    console.log('4️⃣ Getting cake bookings...');
    const bookings = await bookingsAPI.getBookingsByCake(cake.id);
    console.log('✅ Bookings:', bookings);

    console.log('5️⃣ Cleaning up...');
    await cakesAPI.deleteCake(cake.id);
    console.log('✅ Cake deleted');

    console.log('\n✅ All integration tests passed!');
  } catch (error) {
    console.error('❌ Integration test failed:', error);
  }
}

runIntegrationTest();
```

---

## 📊 Performance Testing

```bash
# Test endpoint response time
time curl -X GET "$API_BASE/cakes" \
  -H "Authorization: Bearer $TOKEN"

# Load test with multiple concurrent requests
ab -n 100 -c 10 -H "Authorization: Bearer $TOKEN" \
  "$API_BASE/store-config"
```

---

## Checklist الاختبار النهائي

- [ ] ✅ All store config endpoints return 200/201/405 appropriately
- [ ] ✅ All cake endpoints work correctly
- [ ] ✅ All booking endpoints return correct available_quantity
- [ ] ✅ All admin endpoints authenticated correctly
- [ ] ✅ Authorization checks prevent non-admin access
- [ ] ✅ Invalid input returns 400 with clear error messages
- [ ] ✅ Non-existent resources return 404
- [ ] ✅ Integration workflow works end-to-end
- [ ] ✅ Response times are acceptable (<1000ms)
- [ ] ✅ No SQL injection vulnerabilities
- [ ] ✅ CORS headers are correct
- [ ] ✅ Error responses have proper structure

---

## الدعم والمساعدة

إذا واجهت مشاكل أثناء الاختبار:
1. تحقق من Supabase Dashboard Logs
2. تأكد من أن البيانات صحيحة
3. تحقق من أن الـ token صالح وللـ admin
4. راجع الملفات README.md للتفاصيل
