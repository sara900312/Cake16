# Cake Media Gallery - Implementation Guide

## Overview

This guide explains the new cake media features that allow displaying multiple images and videos for each cake product.

## What Was Updated

### 1. Database Changes (Supabase)

The `cakes` table now includes the following new columns:

```sql
image1 (TEXT)      -- First additional image URL
image2 (TEXT)      -- Second additional image URL  
image3 (TEXT)      -- Third additional image URL
video_url (TEXT)   -- Video URL (9:16 aspect ratio - vertical)
```

**Migration File:** `CAKE_MEDIA_MIGRATION.sql`

To apply the migration to your Supabase database:
1. Go to Supabase Dashboard → SQL Editor
2. Create a new query
3. Copy and paste the SQL from `CAKE_MEDIA_MIGRATION.sql`
4. Execute the query

### 2. Backend Changes (`src/lib/cakeService.js`)

The `getCakes()` and `getCakeById()` functions now return the new media fields:

```javascript
{
  id: cake.id,
  name: cake.name_en,
  // ... other fields ...
  image: cake.image,          // Main/primary image
  image1: cake.image1,        // First additional image
  image2: cake.image2,        // Second additional image
  image3: cake.image3,        // Third additional image
  video_url: cake.video_url,  // Video URL
}
```

### 3. New Component: CakeMediaGalleryModal

**File:** `src/components/CakeMediaGalleryModal.jsx`

A full-featured modal that displays:
- **Images Tab:** Gallery with main image + 3 additional images
  - Thumbnail navigation
  - Arrow navigation (previous/next)
  - Keyboard shortcuts (← → arrows)
  - Image counter
  - Smooth transitions between images

- **Video Tab:** 
  - 9:16 aspect ratio (vertical/portrait) support
  - Native HTML5 video player with controls
  - Auto-disabled if no video is available

Features:
- Responsive design
- Touch-friendly
- Keyboard navigation
- Graceful fallbacks for missing images/videos
- Animated transitions

### 4. Updated Component: CakeCard (`src/components/CakeCard.jsx`)

The cake card now displays two buttons:

1. **احجز الآن** (Book Now)
   - Opens the reservation modal
   - Allows customers to reserve a cake
   - Always visible

2. **شاهد الصور والفيديو** (View Photos and Videos)
   - Opens the media gallery modal
   - Only visible if there are media items (image1, image2, image3, or video_url)
   - Icon: Image icon with descriptive text

## How to Use

### Adding Images and Videos to Cakes

1. **Via Supabase Dashboard:**
   - Go to Supabase Dashboard
   - Navigate to the `cakes` table
   - Edit any cake row
   - Add URLs to the new columns:
     - `image1`, `image2`, `image3` - Image URLs
     - `video_url` - Video URL (must be 9:16 aspect ratio)
   - Save the changes

2. **Via API/Code:**
   ```javascript
   const { data, error } = await supabase
     .from('cakes')
     .update({
       image1: 'https://example.com/cake1.jpg',
       image2: 'https://example.com/cake2.jpg',
       image3: 'https://example.com/cake3.jpg',
       video_url: 'https://example.com/cake-video.mp4'
     })
     .eq('id', cakeId);
   ```

### Image and Video Requirements

- **Images:**
  - Format: JPG, PNG, WebP
  - URL must be publicly accessible
  - Any aspect ratio (system will handle with `object-contain`)

- **Videos:**
  - Format: MP4, WebM (supported by HTML5 video)
  - Aspect Ratio: **9:16 (vertical/portrait)** - Important!
  - URL must be publicly accessible with CORS enabled
  - Recommended duration: 15-60 seconds for product showcase

### URL Formats Accepted

The system accepts both:
- Full URLs: `https://cdn.example.com/images/cake1.jpg`
- Relative paths: `/images/cakes/cake1.jpg` (if served from your app)

## User Interface Behavior

### Desktop View
- Two buttons below cake information:
  1. "احجز الآن" - pink gradient button
  2. "شاهد الصور والفيديو" - outlined button (only if media exists)
- Gallery modal opens with smooth animation
- Arrow navigation in the modal
- Thumbnail strip for quick image selection

### Mobile View
- Same button layout, stacked vertically
- Modal is full-screen or max-height
- Touch-friendly navigation
- Swipe or tap thumbnails to switch images

### Gallery Modal Features
- **Tab System:** Switch between Images and Video
- **Image Navigation:**
  - Click arrows (or use keyboard ← →)
  - Click thumbnails for direct access
  - Image counter shows current position
  - Smooth fade transitions

- **Video Playback:**
  - Full HTML5 video controls (play, pause, volume, fullscreen)
  - Maintains 9:16 aspect ratio
  - Auto-disabled if no video available

- **Keyboard Shortcuts:**
  - ← → : Navigate between images
  - Esc : Close modal

## What If Media Is Missing?

- **No Additional Images (image1, image2, image3):**
  - Only the main `image` is shown
  - Gallery button still appears if video exists
  - "No images available" message shown in images tab

- **No Video:**
  - Video tab appears as disabled/grayed out
  - "No video available" message shown if user tries to view

- **No Media At All (no image1, image2, image3, or video_url):**
  - Gallery button doesn't appear on the card
  - Only the "Book Now" button is visible

## Example Database Data

Here's an example of a cake with complete media:

```javascript
{
  id: 1,
  name_en: "Chocolate Delight",
  name_ar: "متعة الشوكولاتة",
  description: "Rich chocolate cake with creamy frosting",
  base_price: 45.99,
  image: "https://cdn.example.com/chocolate-main.jpg",
  image1: "https://cdn.example.com/chocolate-angle1.jpg",
  image2: "https://cdn.example.com/chocolate-angle2.jpg",
  image3: "https://cdn.example.com/chocolate-close.jpg",
  video_url: "https://cdn.example.com/chocolate-promo.mp4",
  available: true,
  max_quantity: 6
}
```

## Reservation Functionality

The existing cake reservation system is unchanged:
- Clicking "احجز الآن" opens the CakeReservationModal
- Creates a record in `cake_reservations` table
- All existing fields (customer_name, phone, notes, quantity, etc.) work as before
- Status tracking (Pending, Confirmed, Cancelled) remains functional

## Troubleshooting

### Gallery Button Not Appearing
- **Cause:** No media URLs in the database
- **Solution:** Add at least one URL to image1, image2, image3, or video_url
- **Check:** Make sure URLs are not null/empty strings

### Images Not Loading
- **Cause:** Invalid URL or CORS issue
- **Solution:** 
  - Verify URLs are accessible and public
  - Check image hosting service CORS settings
  - Use image URLs without query parameters if possible

### Video Not Playing
- **Cause:** Wrong format, CORS issue, or invalid URL
- **Solution:**
  - Verify video is MP4 or WebM format
  - Check aspect ratio is 9:16
  - Enable CORS on video hosting service
  - Test URL directly in browser

### Modal Not Opening
- **Cause:** JavaScript error or import issue
- **Solution:**
  - Check browser console for errors
  - Verify CakeMediaGalleryModal component is imported
  - Clear browser cache and refresh

## Technical Details

### Component Hierarchy
```
ProductsPage
  ├── CakeCard
  │   ├── CakeReservationModal
  │   └── CakeMediaGalleryModal
  └── [Other components]
```

### State Management
- CakeCard manages `showGalleryModal` state
- CakeMediaGalleryModal manages `activeTab` (images/video) and `currentImageIndex`
- All data comes from the cake object passed as prop

### Performance Notes
- Images lazy load only when modal opens
- Videos use native HTML5 player (efficient)
- Thumbnails are small and load quickly
- Keyboard navigation is instant (no API calls)

## Future Enhancements

Potential improvements:
- Add zoom on images
- Implement image lazy loading
- Add lightbox mode
- Support for custom video player
- Image optimization/CDN integration
- Drag to navigate between images

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review browser console for error messages
3. Verify database setup with CAKE_DATABASE_SETUP.md
4. Test with sample data first

---

## Quick Start Checklist

- [ ] Run the SQL migration in Supabase
- [ ] Verify new columns appear in cakes table
- [ ] Add image/video URLs to at least one cake
- [ ] Visit products page and verify gallery button appears
- [ ] Click gallery button and test image/video display
- [ ] Test on mobile and desktop
- [ ] Test reservation functionality (should still work)
