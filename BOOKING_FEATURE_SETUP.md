# Advanced Cake Booking Feature - Setup & Implementation Guide

## Overview

This guide covers the advanced booking feature for the cake store that includes store configuration management, dynamic booking availability, and smart UI feedback.

## Database Schema

### 1. store_config Table

This table stores the store's booking configuration settings.

```sql
CREATE TABLE store_config (
  id BIGSERIAL PRIMARY KEY,
  store_open BOOLEAN DEFAULT true,
  open_time TIME DEFAULT '08:00:00',
  close_time TIME DEFAULT '22:00:00',
  open_days JSONB DEFAULT '[0,1,2,3,4,5,6]',
  max_per_cake INTEGER DEFAULT 6,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Field Explanations:**
- `store_open`: Boolean flag to manually close/open the store for bookings
- `open_time`: Daily booking opening time (HH:MM format, stored as TIME type)
- `close_time`: Daily booking closing time (HH:MM format, stored as TIME type)
- `open_days`: Array of day indices (0=Sunday, 1=Monday, ..., 6=Saturday). Store is only open for booking on these days
- `max_per_cake`: Default maximum booking slots per cake (can be overridden by individual cake settings)

### 2. Existing Tables (Updated)

The following existing tables are used:

**cakes table:**
- `id`: Cake identifier
- `available`: Boolean indicating if cake is available for booking
- `max_quantity`: Maximum booking slots for this specific cake (overrides store default)
- `name_en`, `name_ar`: Cake names
- `base_price`: Cake price
- `description`: Cake description
- `image`, `image1`, `image2`, `image3`: Cake images
- `video_url`: Cake video

**cake_reservations table:**
- `id`: Reservation identifier
- `cake_id`: Reference to cake
- `user_id`: Reference to user
- `quantity`: Number of portions booked
- `selected_options`: JSON object with selected cake options
- `payment_proof`: Payment evidence
- `status`: Reservation status ('Pending', 'Confirmed', 'Cancelled')
- `created_at`: When reservation was created
- `confirmed_at`: When reservation was confirmed

## Core Services & Utilities

### 1. storeConfigService.js
**Location:** `src/lib/storeConfigService.js`

**Key Functions:**

- `getStoreConfig()` - Retrieves current store configuration
- `updateStoreConfig(configData)` - Updates store configuration
- `isStoreCurrentlyOpen(config)` - Checks if store is open NOW
- `getNextOpeningTime(config)` - Calculates when store opens next
- `formatTimeDisplay(timeString)` - Formats time for display
- `getDayNameAr(dayIndex)` - Returns Arabic day name

**Usage Example:**
```javascript
const config = await getStoreConfig();
const isOpen = isStoreCurrentlyOpen(config); // true/false
const nextOpen = getNextOpeningTime(config); // Date object or null
```

### 2. bookingAvailabilityService.js
**Location:** `src/lib/bookingAvailabilityService.js`

**Key Functions:**

- `getReservationCountForCake(cakeId)` - Gets count of Confirmed + Pending reservations
- `canBookCakeNow(cake, storeConfig)` - Comprehensive check if cake is bookable
- `getAvailableQuantity(cake, storeConfig)` - Gets available slots vs total
- `getBookingDisableReason(cake, storeConfig)` - Returns reason why booking is disabled
- `formatAvailabilityMessage(cake, availabilityData)` - English availability message
- `formatAvailabilityMessageAr(cake, availabilityData)` - Arabic availability message

**Booking Check Factors:**
1. `storeConfig.store_open` = true
2. Current day in `storeConfig.open_days`
3. Current time between `open_time` and `close_time`
4. `cake.available` = true
5. Confirmed + Pending reservations < max_quantity

**Usage Example:**
```javascript
const check = await canBookCakeNow(cake, storeConfig);
if (check.available) {
  // User can book
} else {
  console.log(check.reason); // "Store closed", "Max bookings reached", etc.
}
```

## React Hooks

### 1. useStoreConfig
**Location:** `src/hooks/useStoreConfig.js`

Manages store configuration state with real-time updates.

**Returns:**
```javascript
{
  config: { store_open, open_time, close_time, open_days, max_per_cake },
  isOpen: boolean,           // Is store open RIGHT NOW
  nextOpeningTime: Date|null,
  isLoading: boolean,
  error: string|null,
  updateConfig(newConfig),   // Update entire config
  updateStatus(isOpen),      // Toggle store open/closed
  refetch()                  // Manual refresh
}
```

**Usage:**
```javascript
const { config, isOpen, nextOpeningTime } = useStoreConfig();
```

### 2. useCakeAvailableBookings
**Location:** `src/hooks/useCakeAvailableBookings.js`

Tracks booking availability for a specific cake.

**Returns:**
```javascript
{
  availability: {
    booked: number,        // Number of booked slots
    available: number,     // Number of available slots
    max: number,           // Maximum slots
    canBook: boolean,      // Can user book now?
    disableReason: string|null // Why booking is disabled
  },
  isLoading: boolean,
  error: string|null,
  refetch()
}
```

**Usage:**
```javascript
const { availability } = useCakeAvailableBookings(cakeId, cake);
```

## UI Components

### 1. StoreStatusDisplay
**Location:** `src/components/StoreStatusDisplay.jsx`

Displays store hours, open days, and current status.

**Props:**
- `showDetails: boolean` - Show full details or just status (default: true)
- `compact: boolean` - Compact view (default: false)

**Features:**
- Shows if store is open/closed now
- Displays store hours (open_time - close_time)
- Lists open days in Arabic
- Shows next opening time if closed

**Example:**
```jsx
<StoreStatusDisplay showDetails={true} compact={false} />
```

### 2. CakeAvailabilityStatus
**Location:** `src/components/CakeAvailabilityStatus.jsx`

Displays cake-specific booking availability.

**Props:**
- `cakeId: number` - Cake ID
- `cake: object` - Cake data
- `showLabel: boolean` - Show label (default: true)
- `compact: boolean` - Compact view (default: false)

**Features:**
- Shows booked vs available slots
- Progress bar for booking status
- Disable reason tooltip
- Real-time updates

**Example:**
```jsx
<CakeAvailabilityStatus cakeId={1} cake={cake} />
```

### 3. AvailableBookingsFilter
**Location:** `src/components/AvailableBookingsFilter.jsx`

Filter button for showing only cakes available for booking.

**Props:**
- `cakes: array` - Array of cake objects
- `onFilterChange: function` - Callback when filter is toggled

**Features:**
- Shows count of available cakes
- Disabled if store is closed
- Toggle-able filter
- Visual feedback

**Example:**
```jsx
<AvailableBookingsFilter 
  cakes={allCakes} 
  onFilterChange={(filtered, isActive) => {
    // Handle filter
  }} 
/>
```

## Implementation in Pages

### CakeDetailPage
The detail page integrates:
1. **StoreStatusDisplay** - Shows store hours and open days
2. **CakeAvailabilityStatus** - Shows cake-specific availability
3. **Smart Booking Button** - Disabled with tooltip when booking not available

Features:
- Tooltip explaining why booking is disabled
- Real-time availability updates
- Store status visibility

### ProductsPage (Cakes Listing)
Added:
1. **AvailableBookingsFilter** - Filter button to show only bookable cakes
2. Integrated with existing filter system

## Configuration Examples

### Example 1: Open All Days, 8 AM to 10 PM
```javascript
{
  store_open: true,
  open_time: '08:00',
  close_time: '22:00',
  open_days: [0, 1, 2, 3, 4, 5, 6], // All days
  max_per_cake: 6
}
```

### Example 2: Closed on Sundays and Saturdays
```javascript
{
  store_open: true,
  open_time: '09:00',
  close_time: '21:00',
  open_days: [1, 2, 3, 4, 5], // Mon-Fri only
  max_per_cake: 8
}
```

### Example 3: Manual Store Closure
```javascript
{
  store_open: false, // Store is closed regardless of time/day
  open_time: '08:00',
  close_time: '22:00',
  open_days: [0, 1, 2, 3, 4, 5, 6],
  max_per_cake: 6
}
```

## API Endpoints

All data comes from Supabase via:
- `store_config` table - Via `storeConfigService`
- `cakes` table - Via existing `cakeService`
- `cake_reservations` table - Via existing `cakeService`

## Real-Time Features

- Store config updates trigger UI refresh via Supabase `postgres_changes`
- Reservation changes update availability counts in real-time
- Status checks every minute to handle time-based changes
- Optimistic updates prevent stale data

## Disable Reasons (Tooltip Messages)

When a booking is disabled, users see one of these reasons:

1. **"Store is currently closed"** - `store_open = false`
2. **"Store is closed today"** - Today not in `open_days`
3. **"Bookings open at {time}"** - Before `open_time`
4. **"Bookings closed at {time}"** - After `close_time`
5. **"This cake is not available"** - `cake.available = false`
6. **"Maximum bookings reached for this cake"** - All slots booked

## Counting Reservations

**Important:** Both "Confirmed" AND "Pending" reservations count towards the limit to prevent overbooking.

```javascript
// In bookingAvailabilityService.js
.in('status', ['Confirmed', 'Pending']) // Both count!
```

## Testing the Feature

1. **Set up store_config in Supabase:**
   - Add a row to store_config table with your settings
   
2. **Test Different Scenarios:**
   - Navigate to `/beauty/cake/1` (cake detail page)
   - Check if StoreStatusDisplay shows correctly
   - Check if CakeAvailabilityStatus shows slots
   - Try disabling store_open and see button disable with tooltip
   
3. **Test Filtering:**
   - Go to `/products?category_id=1`
   - Click "الحجوزات المتاحة" button
   - Filter should show/hide available cakes

4. **Test Real-Time:**
   - Open two browser windows
   - Update store_config in one
   - Other window should reflect changes

## Performance Considerations

- Hooks cache store config and refresh every 60 seconds
- Supabase real-time channels subscribe to changes
- Availability counts are calculated on-demand
- Lazy loading: components load data as needed

## Future Enhancements

1. **Admin Dashboard:**
   - Create a dedicated admin page to manage store_config
   - Add time picker UI for open_time/close_time
   - Checkbox UI for open_days selection
   
2. **Per-Cake Overrides:**
   - Allow individual cakes to have custom max_quantity
   - Custom open hours per cake
   
3. **Advanced Analytics:**
   - Track booking patterns
   - Show insights on most booked cakes
   - Peak hours analysis

4. **Notifications:**
   - Alert admins when max bookings reached
   - Email notifications for reservations
   - SMS reminders

## Troubleshooting

**Issue:** Button always shows as disabled
- Check: Is `store_config` table created with proper schema?
- Check: Is there at least one row in store_config?
- Check: Is `store_open = true`?

**Issue:** Real-time updates not working
- Check: Is your Supabase row level security configured?
- Check: Are you authenticated or have RLS disabled for testing?

**Issue:** Availability count is wrong
- Check: Are reservations showing correct status? ('Confirmed' vs 'Pending')
- Check: Is the count only including 'Confirmed' and 'Pending'?

## File Structure Summary

```
src/
├── lib/
│   ├── storeConfigService.js          (Store config logic)
│   └── bookingAvailabilityService.js  (Booking checks)
├── hooks/
│   ├── useStoreConfig.js              (Store config hook)
│   └── useCakeAvailableBookings.js    (Cake availability hook)
├── components/
│   ├── StoreStatusDisplay.jsx         (Store hours display)
│   ├── CakeAvailabilityStatus.jsx     (Cake slots display)
│   └── AvailableBookingsFilter.jsx    (Filter button)
└── pages/
    ├── CakeDetailPage.jsx             (Updated with new components)
    └── ProductsPage.jsx               (Updated with filter)
```

## Support

For questions or issues, refer to:
- `storeConfigService.js` - Detailed comments on all functions
- `bookingAvailabilityService.js` - Logic documentation
- Component files - JSX with inline documentation
