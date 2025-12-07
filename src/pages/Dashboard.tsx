import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useActivities } from '@/hooks/useActivities';
import { useBadges } from '@/hooks/useBadges';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dumbbell, Flame, Trophy, Zap, Plus, Award, LogOut, TrendingUp, Target, Sparkles } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { getTodayStats, getWeekStats } = useActivities();
  const { userBadges, checkAndAwardBadges } = useBadges();

  useEffect(() => {
    if (user && profile) {
      checkAndAwardBadges();
    }
  }, [user, profile]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Portfolio/Demo View for non-logged-in users
  if (!user) {
    return (
      <div className="min-h-screen p-4 pb-24">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header with Login/Signup */}
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Dumbbell className="w-8 h-8 text-primary glow-primary" />
              <h1 className="text-2xl font-orbitron font-bold text-gradient-primary">FitQuest</h1>
            </div>
            <Link to="/auth">
              <Button variant="neon">Sign In</Button>
            </Link>
          </motion.div>

          {/* Hero Section */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
            <Card variant="neon" className="overflow-hidden">
              <CardContent className="p-8 text-center">
                <motion.div initial={{ y: -20 }} animate={{ y: 0 }} className="inline-flex items-center gap-2 mb-4">
                  <Sparkles className="w-8 h-8 text-accent" />
                  <h2 className="text-4xl font-orbitron font-bold text-gradient-primary">Welcome to FitQuest</h2>
                  <Sparkles className="w-8 h-8 text-accent" />
                </motion.div>
                <p className="text-lg text-muted-foreground mb-6">
                  Level up your fitness journey. Earn XP, unlock badges, and track your progress like never before.
                </p>
                <div className="flex gap-4 justify-center flex-wrap">
                  <Link to="/auth">
                    <Button variant="neon" size="lg">Create Account</Button>
                  </Link>
                  <Link to="/auth">
                    <Button variant="outline" size="lg">Sign In</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Features */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: Zap, title: 'Earn XP', description: 'Gain experience points for every workout' },
                { icon: Target, title: 'Track Progress', description: 'Monitor your daily and weekly stats' },
                { icon: Trophy, title: 'Unlock Badges', description: 'Achieve milestones and earn rewards' },
              ].map((feature, i) => (
                <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }}>
                  <Card variant="glass">
                    <CardContent className="p-6 text-center">
                      <feature.icon className="w-12 h-12 mx-auto mb-4 text-primary glow-primary" />
                      <h3 className="font-bold mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Demo Stats */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <Card variant="gradient">
              <CardHeader>
                <CardTitle className="text-center">Sample Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Day Streak', value: '14', icon: Flame },
                    { label: 'Total XP', value: '2,450', icon: Zap },
                    { label: 'Badges', value: '8', icon: Trophy },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center p-4 rounded-lg bg-muted/50">
                      <stat.icon className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* CTA Section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <Card variant="neon">
              <CardContent className="p-8 text-center">
                <h3 className="text-2xl font-bold mb-4">Ready to Start Your Journey?</h3>
                <p className="text-muted-foreground mb-6">
                  Join thousands of users who are leveling up their fitness game
                </p>
                <Link to="/auth">
                  <Button variant="neon" size="lg" className="w-full md:w-auto">
                    Get Started Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  // Logged-in User Dashboard
  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) return null;

  const todayStats = getTodayStats();
  const weekStats = getWeekStats();
  const xpForNextLevel = profile.level * 500;
  const xpProgress = ((profile.total_xp % 500) / 500) * 100;

  return (
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Dumbbell className="w-8 h-8 text-primary glow-primary" />
            <h1 className="text-2xl font-orbitron font-bold text-gradient-primary">FitQuest</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={signOut}>
            <LogOut className="w-5 h-5" />
          </Button>
        </motion.div>

        {/* Level & XP */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <Card variant="neon" className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-muted-foreground text-sm">LEVEL</p>
                  <p className="text-5xl font-orbitron font-bold text-gradient-primary">{profile.level}</p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground text-sm">TOTAL XP</p>
                  <p className="text-3xl font-orbitron font-bold text-primary">{profile.total_xp.toLocaleString()}</p>
                </div>
              </div>
              <div className="relative h-4 bg-muted rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="absolute h-full bg-gradient-xp rounded-full"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                {profile.total_xp % 500} / 500 XP to Level {profile.level + 1}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Flame, value: profile.current_streak, label: 'Day Streak', color: 'text-streak glow-fire' },
            { icon: Zap, value: todayStats.totalXp, label: 'Today XP', color: 'text-primary glow-primary' },
            { icon: Trophy, value: userBadges.length, label: 'Badges', color: 'text-accent glow-accent' },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }}>
              <Card variant="glass" className="text-center p-4">
                <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                <p className="text-2xl font-orbitron font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Weekly Progress */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card variant="gradient">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Weekly Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between h-32 gap-2">
                {Object.entries(weekStats.byDay).map(([date, xp], i) => {
                  const maxXp = Math.max(...Object.values(weekStats.byDay), 1);
                  const height = (xp / maxXp) * 100;
                  const day = new Date(date).toLocaleDateString('en', { weekday: 'short' });
                  return (
                    <div key={date} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(height, 8)}%` }}
                        transition={{ duration: 0.5, delay: 0.6 + i * 0.05 }}
                        className={`w-full rounded-t-lg ${xp > 0 ? 'bg-gradient-xp' : 'bg-muted'}`}
                      />
                      <span className="text-xs text-muted-foreground">{day}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-center mt-4 text-muted-foreground">
                Total: <span className="text-primary font-bold">{weekStats.totalXp} XP</span>
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Badges Preview */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <Card variant="glass">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-accent" />
                Recent Badges
              </CardTitle>
              <Link to="/badges">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 overflow-x-auto pb-2">
                {userBadges.slice(0, 5).map((ub) => (
                  <div key={ub.id} className="flex-shrink-0 text-center">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl badge-${ub.badge?.tier || 'bronze'}`}>
                      {ub.badge?.icon}
                    </div>
                    <p className="text-xs mt-2 text-muted-foreground">{ub.badge?.name}</p>
                  </div>
                ))}
                {userBadges.length === 0 && (
                  <p className="text-muted-foreground text-sm">Complete activities to earn badges!</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Floating Action Button */}
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8, type: 'spring' }} className="fixed bottom-6 right-6">
        <Link to="/new-entry">
          <Button variant="neon" size="xl" className="rounded-full w-16 h-16 p-0 shadow-neon">
            <Plus className="w-8 h-8" />
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
