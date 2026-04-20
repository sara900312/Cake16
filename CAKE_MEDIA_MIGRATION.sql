-- Migration: Add image and video fields to cakes table
-- Purpose: Add support for multiple images and video for each cake
-- Date: 2024

-- Add new columns to cakes table
ALTER TABLE cakes ADD COLUMN IF NOT EXISTS image1 TEXT;
ALTER TABLE cakes ADD COLUMN IF NOT EXISTS image2 TEXT;
ALTER TABLE cakes ADD COLUMN IF NOT EXISTS image3 TEXT;
ALTER TABLE cakes ADD COLUMN IF NOT EXISTS video_url TEXT;

-- Add comments to document the new columns
COMMENT ON COLUMN cakes.image1 IS 'First additional image URL for the cake';
COMMENT ON COLUMN cakes.image2 IS 'Second additional image URL for the cake';
COMMENT ON COLUMN cakes.image3 IS 'Third additional image URL for the cake';
COMMENT ON COLUMN cakes.video_url IS 'Video URL with 9:16 aspect ratio (vertical/portrait)';

-- Optional: Create an index for faster queries if needed
-- CREATE INDEX IF NOT EXISTS idx_cakes_media ON cakes(image1, image2, image3, video_url);

-- Verify the columns were added
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'cakes' AND column_name IN ('image1', 'image2', 'image3', 'video_url');
