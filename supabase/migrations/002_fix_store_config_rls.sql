-- Fix RLS Policies for store_config table
-- This script resolves the "new row violates row-level security policy" error

-- Step 1: Disable RLS temporarily to fix the table
ALTER TABLE store_config DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop existing policies if any
DROP POLICY IF EXISTS "allow_read_store_config" ON store_config;
DROP POLICY IF EXISTS "allow_insert_store_config" ON store_config;
DROP POLICY IF EXISTS "allow_update_store_config" ON store_config;
DROP POLICY IF EXISTS "allow_delete_store_config" ON store_config;

-- Step 3: Re-enable RLS
ALTER TABLE store_config ENABLE ROW LEVEL SECURITY;

-- Step 4: Create new permissive policies

-- Policy: Everyone can read store config (it's public information)
CREATE POLICY "Allow public read store_config" ON store_config
  FOR SELECT
  USING (true);

-- Policy: Only admins can insert store config
CREATE POLICY "Allow admin insert store_config" ON store_config
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Only admins can update store config
CREATE POLICY "Allow admin update store_config" ON store_config
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Only admins can delete store config
CREATE POLICY "Allow admin delete store_config" ON store_config
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Also fix similar issues for other tables
-- Fix cake_reservations table
ALTER TABLE cake_reservations DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "allow_read_cake_reservations" ON cake_reservations;
DROP POLICY IF EXISTS "allow_insert_cake_reservations" ON cake_reservations;
DROP POLICY IF EXISTS "allow_update_cake_reservations" ON cake_reservations;
ALTER TABLE cake_reservations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own reservations
CREATE POLICY "Allow users read own reservations" ON cake_reservations
  FOR SELECT
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  ));

-- Policy: Users can insert their own reservations
CREATE POLICY "Allow users insert own reservations" ON cake_reservations
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Policy: Admins can update reservations
CREATE POLICY "Allow admin update reservations" ON cake_reservations
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Fix cakes table
ALTER TABLE cakes DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "allow_read_cakes" ON cakes;
DROP POLICY IF EXISTS "allow_insert_cakes" ON cakes;
DROP POLICY IF EXISTS "allow_update_cakes" ON cakes;
DROP POLICY IF EXISTS "allow_delete_cakes" ON cakes;
ALTER TABLE cakes ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read available cakes
CREATE POLICY "Allow public read cakes" ON cakes
  FOR SELECT
  USING (available = true OR EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  ));

-- Policy: Only admins can insert cakes
CREATE POLICY "Allow admin insert cakes" ON cakes
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Only admins can update cakes
CREATE POLICY "Allow admin update cakes" ON cakes
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Only admins can delete cakes
CREATE POLICY "Allow admin delete cakes" ON cakes
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Verify policies are in place
SELECT tablename, policyname FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
