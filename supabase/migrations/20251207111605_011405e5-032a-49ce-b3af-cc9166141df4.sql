-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  avatar_url TEXT,
  total_xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create activities table
CREATE TABLE public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('planks', 'pushups', 'squats', 'steps', 'running', 'cycling', 'swimming')),
  count INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER DEFAULT 0,
  calories_burned INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  image_url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create badges table
CREATE TABLE public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  xp_required INTEGER DEFAULT 0,
  activity_type TEXT,
  activity_count INTEGER DEFAULT 0,
  streak_required INTEGER DEFAULT 0,
  tier TEXT CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum', 'diamond')) DEFAULT 'bronze'
);

-- Create user_badges junction table
CREATE TABLE public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  badge_id UUID REFERENCES public.badges(id) ON DELETE CASCADE NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

-- Create daily_goals table
CREATE TABLE public.daily_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL,
  target_count INTEGER NOT NULL,
  current_count INTEGER DEFAULT 0,
  date DATE DEFAULT CURRENT_DATE,
  completed BOOLEAN DEFAULT false,
  UNIQUE(user_id, activity_type, date)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_goals ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Activities policies
CREATE POLICY "Users can view own activities" ON public.activities FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own activities" ON public.activities FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own activities" ON public.activities FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own activities" ON public.activities FOR DELETE USING (auth.uid() = user_id);

-- Badges policies (public read)
CREATE POLICY "Anyone can view badges" ON public.badges FOR SELECT USING (true);

-- User badges policies
CREATE POLICY "Users can view own badges" ON public.user_badges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can earn badges" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Daily goals policies
CREATE POLICY "Users can view own goals" ON public.daily_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own goals" ON public.daily_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own goals" ON public.daily_goals FOR UPDATE USING (auth.uid() = user_id);

-- Create trigger for new user profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update profile XP and level
CREATE OR REPLACE FUNCTION public.update_user_stats()
RETURNS TRIGGER AS $$
DECLARE
  new_total_xp INTEGER;
  new_level INTEGER;
  last_date DATE;
  new_streak INTEGER;
BEGIN
  -- Get current stats
  SELECT total_xp, last_activity_date, current_streak INTO new_total_xp, last_date, new_streak
  FROM public.profiles WHERE id = NEW.user_id;
  
  -- Add XP
  new_total_xp := COALESCE(new_total_xp, 0) + NEW.xp_earned;
  
  -- Calculate level (every 500 XP = 1 level)
  new_level := GREATEST(1, (new_total_xp / 500) + 1);
  
  -- Update streak
  IF last_date IS NULL OR last_date < CURRENT_DATE - INTERVAL '1 day' THEN
    new_streak := 1;
  ELSIF last_date = CURRENT_DATE - INTERVAL '1 day' THEN
    new_streak := COALESCE(new_streak, 0) + 1;
  END IF;
  
  -- Update profile
  UPDATE public.profiles SET
    total_xp = new_total_xp,
    level = new_level,
    current_streak = new_streak,
    longest_streak = GREATEST(COALESCE(longest_streak, 0), new_streak),
    last_activity_date = CURRENT_DATE,
    updated_at = now()
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_activity_created
  AFTER INSERT ON public.activities
  FOR EACH ROW EXECUTE FUNCTION public.update_user_stats();

-- Insert default badges
INSERT INTO public.badges (name, description, icon, xp_required, activity_type, activity_count, streak_required, tier) VALUES
('First Steps', 'Complete your first activity', '🎯', 0, NULL, 1, 0, 'bronze'),
('Getting Warmed Up', 'Earn 100 XP', '⚡', 100, NULL, 0, 0, 'bronze'),
('Rising Star', 'Earn 500 XP', '⭐', 500, NULL, 0, 0, 'silver'),
('Fitness Pro', 'Earn 1000 XP', '🏆', 1000, NULL, 0, 0, 'gold'),
('Legend', 'Earn 5000 XP', '👑', 5000, NULL, 0, 0, 'diamond'),
('Push It', 'Complete 100 pushups', '💪', 0, 'pushups', 100, 0, 'bronze'),
('Plank Master', 'Hold planks for 10 minutes total', '🧘', 0, 'planks', 600, 0, 'silver'),
('Squat Champion', 'Complete 200 squats', '🦵', 0, 'squats', 200, 0, 'gold'),
('Step Counter', 'Walk 10,000 steps', '🚶', 0, 'steps', 10000, 0, 'silver'),
('Marathon Runner', 'Walk 100,000 steps', '🏃', 0, 'steps', 100000, 0, 'platinum'),
('3 Day Streak', 'Maintain a 3-day streak', '🔥', 0, NULL, 0, 3, 'bronze'),
('Week Warrior', 'Maintain a 7-day streak', '🔥', 0, NULL, 0, 7, 'silver'),
('Month Master', 'Maintain a 30-day streak', '🔥', 0, NULL, 0, 30, 'gold'),
('Consistency King', 'Maintain a 100-day streak', '🔥', 0, NULL, 0, 100, 'diamond');