-- 🔧 QUICK FIX FOR RLS POLICY ERROR
-- Copy this entire SQL and paste it in Supabase Dashboard > SQL Editor > RUN

-- ============================================
-- 1. FIX store_config TABLE
-- ============================================

-- Disable RLS temporarily
ALTER TABLE store_config DISABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "allow_read_store_config" ON store_config;
DROP POLICY IF EXISTS "allow_insert_store_config" ON store_config;
DROP POLICY IF EXISTS "allow_update_store_config" ON store_config;
DROP POLICY IF EXISTS "allow_delete_store_config" ON store_config;
DROP POLICY IF EXISTS "Allow public read store_config" ON store_config;
DROP POLICY IF EXISTS "Allow admin insert store_config" ON store_config;
DROP POLICY IF EXISTS "Allow admin update store_config" ON store_config;
DROP POLICY IF EXISTS "Allow admin delete store_config" ON store_config;

-- Re-enable RLS
ALTER TABLE store_config ENABLE ROW LEVEL SECURITY;

-- Create new policies
CREATE POLICY "Allow public read store_config" ON store_config
  FOR SELECT USING (true);

CREATE POLICY "Allow admin insert store_config" ON store_config
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Allow admin update store_config" ON store_config
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Allow admin delete store_config" ON store_config
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 2. FIX cakes TABLE (Optional but Recommended)
-- ============================================

ALTER TABLE cakes DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_read_cakes" ON cakes;
DROP POLICY IF EXISTS "allow_insert_cakes" ON cakes;
DROP POLICY IF EXISTS "allow_update_cakes" ON cakes;
DROP POLICY IF EXISTS "allow_delete_cakes" ON cakes;
DROP POLICY IF EXISTS "Allow public read cakes" ON cakes;
DROP POLICY IF EXISTS "Allow admin insert cakes" ON cakes;
DROP POLICY IF EXISTS "Allow admin update cakes" ON cakes;
DROP POLICY IF EXISTS "Allow admin delete cakes" ON cakes;

ALTER TABLE cakes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read cakes" ON cakes
  FOR SELECT USING (available = true OR EXISTS (
    SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Allow admin insert cakes" ON cakes
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Allow admin update cakes" ON cakes
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Allow admin delete cakes" ON cakes
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 3. FIX cake_reservations TABLE (Optional but Recommended)
-- ============================================

ALTER TABLE cake_reservations DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_read_cake_reservations" ON cake_reservations;
DROP POLICY IF EXISTS "allow_insert_cake_reservations" ON cake_reservations;
DROP POLICY IF EXISTS "allow_update_cake_reservations" ON cake_reservations;
DROP POLICY IF EXISTS "Allow users read own reservations" ON cake_reservations;
DROP POLICY IF EXISTS "Allow users insert own reservations" ON cake_reservations;
DROP POLICY IF EXISTS "Allow admin update reservations" ON cake_reservations;

ALTER TABLE cake_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users read own reservations" ON cake_reservations
  FOR SELECT USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Allow users insert own reservations" ON cake_reservations
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Allow admin update reservations" ON cake_reservations
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 4. VERIFY THE FIX
-- ============================================
-- Run this to verify policies are created correctly
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles
FROM pg_policies
WHERE schemaname = 'public' 
  AND tablename IN ('store_config', 'cakes', 'cake_reservations')
ORDER BY tablename, policyname;

-- ============================================
-- 5. OPTIONAL: CREATE DEFAULT store_config IF EMPTY
-- ============================================
-- Uncomment and run if store_config is empty

/*
INSERT INTO store_config (store_open, open_time, close_time, open_days, max_per_cake)
SELECT 
  true,
  '08:00',
  '22:00',
  ARRAY[0,1,2,3,4,5,6],
  6
WHERE NOT EXISTS (SELECT 1 FROM store_config);
*/

-- ============================================
-- DONE! ✅
-- Now refresh your app and the error should be gone
-- ============================================
