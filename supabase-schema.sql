-- =============================================
-- NICUTrack Database Schema for Supabase
-- Run this in Supabase SQL Editor (Database > SQL Editor)
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- PROFILES TABLE (extends auth.users)
-- =============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  display_name TEXT,
  weight_unit TEXT DEFAULT 'both' CHECK (weight_unit IN ('metric', 'imperial', 'both')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile when user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================
-- BABIES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS babies (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  birth_date DATE,
  birth_weight INTEGER, -- grams
  gestational_age INTEGER, -- weeks at birth
  color TEXT DEFAULT '#df6459',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS babies_user_id_idx ON babies(user_id);

-- =============================================
-- WEIGHTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS weights (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE NOT NULL,
  weight INTEGER NOT NULL, -- grams
  date DATE NOT NULL,
  time TIME,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS weights_baby_id_idx ON weights(baby_id);
CREATE INDEX IF NOT EXISTS weights_date_idx ON weights(date);

-- =============================================
-- FEEDS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS feeds (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  time TIME,
  volume_ml INTEGER,
  duration_min INTEGER,
  method TEXT CHECK (method IN ('NG', 'OG', 'bottle', 'breast')),
  by_mouth_ml INTEGER,
  tolerance TEXT CHECK (tolerance IN ('good', 'spit-up', 'emesis', 'residual')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS feeds_baby_id_idx ON feeds(baby_id);
CREATE INDEX IF NOT EXISTS feeds_date_idx ON feeds(date);

-- =============================================
-- DIAPERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS diapers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  time TIME,
  type TEXT CHECK (type IN ('wet', 'dirty', 'both', 'dry')),
  stool_amount TEXT CHECK (stool_amount IN ('small', 'moderate', 'large')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS diapers_baby_id_idx ON diapers(baby_id);
CREATE INDEX IF NOT EXISTS diapers_date_idx ON diapers(date);

-- =============================================
-- EVENTS TABLE (desats, bradys, apneas)
-- =============================================
CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  time TIME,
  type TEXT CHECK (type IN ('desat', 'brady', 'apnea')),
  duration INTEGER, -- seconds
  lowest_value INTEGER, -- O2 sat % or HR bpm
  intervention TEXT CHECK (intervention IN ('self-resolved', 'stimulation', 'increased-o2', 'bagging')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS events_baby_id_idx ON events(baby_id);
CREATE INDEX IF NOT EXISTS events_date_idx ON events(date);

-- =============================================
-- DAILY VITALS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS daily_vitals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  girth DECIMAL(4,1), -- cm
  respiratory_support TEXT,
  o2_setting INTEGER, -- percentage
  nurse TEXT,
  doctor TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS daily_vitals_baby_id_idx ON daily_vitals(baby_id);
CREATE INDEX IF NOT EXISTS daily_vitals_date_idx ON daily_vitals(date);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- This ensures users can only access their own data
-- =============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE babies ENABLE ROW LEVEL SECURITY;
ALTER TABLE weights ENABLE ROW LEVEL SECURITY;
ALTER TABLE feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE diapers ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_vitals ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only read/update their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Babies: users can CRUD their own babies
CREATE POLICY "Users can view own babies" ON babies
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own babies" ON babies
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own babies" ON babies
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own babies" ON babies
  FOR DELETE USING (auth.uid() = user_id);

-- Weights: users can CRUD their own weights
CREATE POLICY "Users can view own weights" ON weights
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own weights" ON weights
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own weights" ON weights
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own weights" ON weights
  FOR DELETE USING (auth.uid() = user_id);

-- Feeds: users can CRUD their own feeds
CREATE POLICY "Users can view own feeds" ON feeds
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own feeds" ON feeds
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own feeds" ON feeds
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own feeds" ON feeds
  FOR DELETE USING (auth.uid() = user_id);

-- Diapers: users can CRUD their own diapers
CREATE POLICY "Users can view own diapers" ON diapers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own diapers" ON diapers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own diapers" ON diapers
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own diapers" ON diapers
  FOR DELETE USING (auth.uid() = user_id);

-- Events: users can CRUD their own events
CREATE POLICY "Users can view own events" ON events
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own events" ON events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own events" ON events
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own events" ON events
  FOR DELETE USING (auth.uid() = user_id);

-- Daily Vitals: users can CRUD their own daily vitals
CREATE POLICY "Users can view own daily_vitals" ON daily_vitals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own daily_vitals" ON daily_vitals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily_vitals" ON daily_vitals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own daily_vitals" ON daily_vitals
  FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- UPDATED_AT TRIGGER
-- Automatically updates updated_at on row changes
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_babies_updated_at BEFORE UPDATE ON babies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_weights_updated_at BEFORE UPDATE ON weights
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feeds_updated_at BEFORE UPDATE ON feeds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_diapers_updated_at BEFORE UPDATE ON diapers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_vitals_updated_at BEFORE UPDATE ON daily_vitals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- SUCCESS MESSAGE
-- =============================================
SELECT 'NICUTrack database schema created successfully!' AS status;
