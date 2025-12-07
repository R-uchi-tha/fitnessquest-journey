import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export type ActivityType = 'planks' | 'pushups' | 'squats' | 'steps' | 'running' | 'cycling' | 'swimming';

export interface Activity {
  id: string;
  user_id: string;
  activity_type: ActivityType;
  count: number;
  duration_seconds: number;
  calories_burned: number;
  xp_earned: number;
  image_url: string | null;
  notes: string | null;
  created_at: string;
}

const XP_RATES: Record<ActivityType, number> = {
  pushups: 2,
  squats: 2,
  planks: 3,
  steps: 0.1,
  running: 5,
  cycling: 4,
  swimming: 6,
};

const CALORIE_RATES: Record<ActivityType, number> = {
  pushups: 0.5,
  squats: 0.6,
  planks: 0.1,
  steps: 0.04,
  running: 1.2,
  cycling: 0.8,
  swimming: 1.5,
};

export function useActivities() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setActivities([]);
      setLoading(false);
      return;
    }

    const fetchActivities = async () => {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching activities:', error);
      } else {
        setActivities(data as Activity[]);
      }
      setLoading(false);
    };

    fetchActivities();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('activities-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activities',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setActivities((prev) => [payload.new as Activity, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const addActivity = async (
    activityType: ActivityType,
    count: number,
    durationSeconds: number = 0,
    notes?: string,
    imageUrl?: string
  ) => {
    if (!user) return { error: new Error('Not authenticated') };

    const xpEarned = Math.round(count * XP_RATES[activityType]);
    const caloriesBurned = Math.round(count * CALORIE_RATES[activityType]);

    const { data, error } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        activity_type: activityType,
        count,
        duration_seconds: durationSeconds,
        xp_earned: xpEarned,
        calories_burned: caloriesBurned,
        notes,
        image_url: imageUrl,
      })
      .select()
      .single();

    return { data: data as Activity, error };
  };

  const getTodayStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayActivities = activities.filter(
      (a) => a.created_at.split('T')[0] === today
    );

    return {
      totalXp: todayActivities.reduce((sum, a) => sum + a.xp_earned, 0),
      totalCalories: todayActivities.reduce((sum, a) => sum + a.calories_burned, 0),
      activityCount: todayActivities.length,
      activities: todayActivities,
    };
  };

  const getWeekStats = () => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekActivities = activities.filter(
      (a) => new Date(a.created_at) >= weekAgo
    );

    const byDay: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      byDay[dateStr] = 0;
    }

    weekActivities.forEach((a) => {
      const dateStr = a.created_at.split('T')[0];
      if (byDay[dateStr] !== undefined) {
        byDay[dateStr] += a.xp_earned;
      }
    });

    return {
      totalXp: weekActivities.reduce((sum, a) => sum + a.xp_earned, 0),
      totalCalories: weekActivities.reduce((sum, a) => sum + a.calories_burned, 0),
      byDay,
    };
  };

  const getActivityTotals = () => {
    const totals: Record<ActivityType, number> = {
      pushups: 0,
      squats: 0,
      planks: 0,
      steps: 0,
      running: 0,
      cycling: 0,
      swimming: 0,
    };

    activities.forEach((a) => {
      totals[a.activity_type] += a.count;
    });

    return totals;
  };

  return {
    activities,
    loading,
    addActivity,
    getTodayStats,
    getWeekStats,
    getActivityTotals,
  };
}
