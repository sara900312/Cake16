-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ENUM types for cake management
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE app_role AS ENUM ('admin', 'customer');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cake_option_type') THEN
    CREATE TYPE cake_option_type AS ENUM ('size', 'shape', 'flavor', 'addon');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'commission_type') THEN
    CREATE TYPE commission_type AS ENUM ('percentage', 'fixed');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'day_of_week') THEN
    CREATE TYPE day_of_week AS ENUM ('sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'reservation_status') THEN
    CREATE TYPE reservation_status AS ENUM ('pending', 'confirmed', 'rejected', 'completed', 'cancelled');
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    NULL;
END
$$;

-- Create user_roles table (if not exists)
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL UNIQUE,
  role app_role NOT NULL DEFAULT 'customer',
  created_at timestamp with time zone DEFAULT now(),
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create cake_categories table
CREATE TABLE IF NOT EXISTS cake_categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(255) NOT NULL UNIQUE,
  description text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create cakes table
CREATE TABLE IF NOT EXISTS cakes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(255) NOT NULL,
  description text,
  base_price numeric(10, 2) NOT NULL DEFAULT 0,
  category_id uuid REFERENCES cake_categories(id) ON DELETE SET NULL,
  is_available boolean DEFAULT true,
  display_order integer DEFAULT 0,
  max_daily_reservations integer DEFAULT 10,
  preparation_hours integer DEFAULT 24,
  image_1_url varchar(500),
  image_2_url varchar(500),
  image_3_url varchar(500),
  video_url varchar(500),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create cake_options table
CREATE TABLE IF NOT EXISTS cake_options (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  cake_id uuid NOT NULL REFERENCES cakes(id) ON DELETE CASCADE,
  name varchar(255) NOT NULL,
  option_type cake_option_type NOT NULL,
  additional_price numeric(10, 2) DEFAULT 0,
  is_active boolean DEFAULT true,
  is_default boolean DEFAULT false,
  display_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create cake_commission table
CREATE TABLE IF NOT EXISTS cake_commission (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  cake_id uuid NOT NULL UNIQUE REFERENCES cakes(id) ON DELETE CASCADE,
  commission_type commission_type DEFAULT 'percentage',
  commission_value numeric(10, 2) DEFAULT 0,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create cake_store_schedule table
CREATE TABLE IF NOT EXISTS cake_store_schedule (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  day_of_week day_of_week NOT NULL UNIQUE,
  is_open boolean DEFAULT true,
  open_time time,
  close_time time,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create store_config table
CREATE TABLE IF NOT EXISTS store_config (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_name varchar(255) NOT NULL DEFAULT 'Cake Store',
  is_store_open boolean DEFAULT true,
  global_max_daily_reservations integer DEFAULT 50,
  currency varchar(3) DEFAULT 'SAR',
  contact_phone varchar(20),
  contact_email varchar(255),
  address text,
  closed_message text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create cake_reservations table
CREATE TABLE IF NOT EXISTS cake_reservations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  cake_id uuid NOT NULL REFERENCES cakes(id) ON DELETE RESTRICT,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name varchar(255) NOT NULL,
  customer_email varchar(255),
  customer_phone varchar(20) NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  reservation_date date NOT NULL,
  reservation_time time,
  selected_options jsonb,
  special_instructions text,
  total_price numeric(10, 2) NOT NULL DEFAULT 0,
  status reservation_status DEFAULT 'pending',
  admin_notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_cakes_category_id ON cakes(category_id);
CREATE INDEX IF NOT EXISTS idx_cakes_is_available ON cakes(is_available);
CREATE INDEX IF NOT EXISTS idx_cake_options_cake_id ON cake_options(cake_id);
CREATE INDEX IF NOT EXISTS idx_cake_reservations_cake_id ON cake_reservations(cake_id);
CREATE INDEX IF NOT EXISTS idx_cake_reservations_user_id ON cake_reservations(user_id);
CREATE INDEX IF NOT EXISTS idx_cake_reservations_status ON cake_reservations(status);
CREATE INDEX IF NOT EXISTS idx_cake_reservations_date ON cake_reservations(reservation_date);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);

-- Create functions for role checking
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION has_role(
  _role app_role,
  _user_id uuid
)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = _user_id AND role = _role
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS on all tables
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cake_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE cakes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cake_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE cake_commission ENABLE ROW LEVEL SECURITY;
ALTER TABLE cake_store_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE cake_reservations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for cake_categories (public read, admin write)
CREATE POLICY "Allow public to read active categories" ON cake_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Allow admin to manage categories" ON cake_categories
  FOR ALL USING (is_admin());

-- RLS Policies for cakes (public read, admin write)
CREATE POLICY "Allow public to read available cakes" ON cakes
  FOR SELECT USING (is_available = true);

CREATE POLICY "Allow admin to manage cakes" ON cakes
  FOR ALL USING (is_admin());

-- RLS Policies for cake_options (public read, admin write)
CREATE POLICY "Allow public to read active options" ON cake_options
  FOR SELECT USING (is_active = true);

CREATE POLICY "Allow admin to manage options" ON cake_options
  FOR ALL USING (is_admin());

-- RLS Policies for cake_commission (admin only)
CREATE POLICY "Allow admin to manage commissions" ON cake_commission
  FOR ALL USING (is_admin());

-- RLS Policies for cake_store_schedule (public read, admin write)
CREATE POLICY "Allow public to read schedule" ON cake_store_schedule
  FOR SELECT USING (true);

CREATE POLICY "Allow admin to manage schedule" ON cake_store_schedule
  FOR ALL USING (is_admin());

-- RLS Policies for store_config (public read, admin write)
CREATE POLICY "Allow public to read config" ON store_config
  FOR SELECT USING (true);

CREATE POLICY "Allow admin to manage config" ON store_config
  FOR ALL USING (is_admin());

-- RLS Policies for cake_reservations
CREATE POLICY "Allow users to read their own reservations" ON cake_reservations
  FOR SELECT USING (
    auth.uid() = user_id OR
    auth.uid() IN (SELECT user_id FROM user_roles WHERE role = 'admin')
  );

CREATE POLICY "Allow public to create reservations" ON cake_reservations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow admin to manage all reservations" ON cake_reservations
  FOR ALL USING (is_admin());

-- RLS Policy for user_roles (admin only)
CREATE POLICY "Allow admin to manage user roles" ON user_roles
  FOR ALL USING (is_admin());

-- Initial store config data (insert one default config)
INSERT INTO store_config (store_name, is_store_open, global_max_daily_reservations, currency)
VALUES ('مخزن الكيك', true, 50, 'SAR')
ON CONFLICT DO NOTHING;

-- Initial store schedule data (all days)
INSERT INTO cake_store_schedule (day_of_week, is_open, open_time, close_time)
VALUES
  ('sunday', true, '09:00', '22:00'),
  ('monday', true, '09:00', '22:00'),
  ('tuesday', true, '09:00', '22:00'),
  ('wednesday', true, '09:00', '22:00'),
  ('thursday', true, '09:00', '22:00'),
  ('friday', true, '09:00', '22:00'),
  ('saturday', true, '09:00', '22:00')
ON CONFLICT DO NOTHING;
