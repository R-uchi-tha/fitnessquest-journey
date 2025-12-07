import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useProfile } from './useProfile';
import { useActivities } from './useActivities';

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  xp_required: number;
  activity_type: string | null;
  activity_count: number;
  streak_required: number;
  tier: BadgeTier;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
  badge?: Badge;
}

export function useBadges() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { getActivityTotals, activities } = useActivities();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      const { data, error } = await supabase
        .from('badges')
        .select('*')
        .order('xp_required', { ascending: true });

      if (error) {
        console.error('Error fetching badges:', error);
      } else {
        // Cast the tier to BadgeTier
        const typedBadges = data.map((badge) => ({
          ...badge,
          tier: badge.tier as BadgeTier,
        }));
        setBadges(typedBadges);
      }
    };

    fetchBadges();
  }, []);

  useEffect(() => {
    if (!user) {
      setUserBadges([]);
      setLoading(false);
      return;
    }

    const fetchUserBadges = async () => {
      const { data, error } = await supabase
        .from('user_badges')
        .select('*, badge:badges(*)')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching user badges:', error);
      } else {
        setUserBadges(
          data.map((ub: { badge: Record<string, unknown> } & Record<string, unknown>) => ({
            ...ub,
            badge: ub.badge ? { ...ub.badge, tier: (ub.badge.tier as string) as BadgeTier } as Badge : undefined,
          })) as UserBadge[]
        );
      }
      setLoading(false);
    };

    fetchUserBadges();
  }, [user]);

  const checkAndAwardBadges = async () => {
    if (!user || !profile) return [];

    const totals = getActivityTotals();
    const earnedBadgeIds = userBadges.map((ub) => ub.badge_id);
    const newBadges: Badge[] = [];

    for (const badge of badges) {
      if (earnedBadgeIds.includes(badge.id)) continue;

      let qualified = false;

      // XP-based badges
      if (badge.xp_required > 0 && profile.total_xp >= badge.xp_required) {
        qualified = true;
      }

      // Activity-based badges
      if (badge.activity_type && badge.activity_count > 0) {
        const activityTotal = totals[badge.activity_type as keyof typeof totals] || 0;
        if (activityTotal >= badge.activity_count) {
          qualified = true;
        }
      }

      // Streak-based badges
      if (badge.streak_required > 0 && profile.current_streak >= badge.streak_required) {
        qualified = true;
      }

      // First activity badge
      if (badge.name === 'First Steps' && activities.length >= 1) {
        qualified = true;
      }

      if (qualified) {
        const { error } = await supabase
          .from('user_badges')
          .insert({ user_id: user.id, badge_id: badge.id });

        if (!error) {
          newBadges.push(badge);
          setUserBadges((prev) => [
            ...prev,
            { id: badge.id, user_id: user.id, badge_id: badge.id, earned_at: new Date().toISOString(), badge },
          ]);
        }
      }
    }

    return newBadges;
  };

  const getBadgeProgress = (badge: Badge) => {
    if (!profile) return 0;

    const totals = getActivityTotals();

    if (badge.xp_required > 0) {
      return Math.min(100, (profile.total_xp / badge.xp_required) * 100);
    }

    if (badge.activity_type && badge.activity_count > 0) {
      const total = totals[badge.activity_type as keyof typeof totals] || 0;
      return Math.min(100, (total / badge.activity_count) * 100);
    }

    if (badge.streak_required > 0) {
      return Math.min(100, (profile.current_streak / badge.streak_required) * 100);
    }

    if (badge.name === 'First Steps') {
      return activities.length >= 1 ? 100 : 0;
    }

    return 0;
  };

  const isEarned = (badgeId: string) => {
    return userBadges.some((ub) => ub.badge_id === badgeId);
  };

  return {
    badges,
    userBadges,
    loading,
    checkAndAwardBadges,
    getBadgeProgress,
    isEarned,
  };
}
