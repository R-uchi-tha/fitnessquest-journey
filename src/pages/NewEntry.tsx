import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useActivities, ActivityType } from '@/hooks/useActivities';
import { useAuth } from '@/hooks/useAuth';
import { useBadges } from '@/hooks/useBadges';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { ArrowLeft, Dumbbell, PersonStanding, Footprints, Bike, Waves, Timer } from 'lucide-react';

const ACTIVITIES = [
  { type: 'pushups' as ActivityType, icon: Dumbbell, label: 'Push-ups', unit: 'reps' },
  { type: 'squats' as ActivityType, icon: PersonStanding, label: 'Squats', unit: 'reps' },
  { type: 'planks' as ActivityType, icon: Timer, label: 'Planks', unit: 'seconds' },
  { type: 'steps' as ActivityType, icon: Footprints, label: 'Steps', unit: 'steps' },
  { type: 'cycling' as ActivityType, icon: Bike, label: 'Cycling', unit: 'minutes' },
  { type: 'swimming' as ActivityType, icon: Waves, label: 'Swimming', unit: 'minutes' },
];

export default function NewEntry() {
  const navigate = useNavigate();
  const { addActivity } = useActivities();
  const { checkAndAwardBadges } = useBadges();
  const { user } = useAuth();
  const [selected, setSelected] = useState<ActivityType | null>(null);
  const [count, setCount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selected || !count) return;
    setLoading(true);

    // If user is logged in, save to backend via Supabase
    if (user) {
      const { error } = await addActivity(selected, parseInt(count));

      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        const newBadges = await checkAndAwardBadges();
        if (newBadges.length > 0) {
          toast({ title: '🏆 Badge Earned!', description: `You earned: ${newBadges.map((b) => b.name).join(', ')}` });
        } else {
          toast({ title: 'Activity logged!', description: 'Keep up the great work!' });
        }
        navigate('/');
      }
    } else {
      // Not logged in: save locally and prompt to create account
      try {
        const key = 'fitquest:pendingEntries';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        existing.push({ type: selected, count: parseInt(count), created_at: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(existing));
        toast({ title: 'Saved locally', description: 'Entry saved in your browser. Create an account to persist this data.' });
        navigate('/');
      } catch (e) {
        toast({ title: 'Error', description: 'Could not save locally', variant: 'destructive' });
      }
    }

    setLoading(false);
  };

  const selectedActivity = ACTIVITIES.find((a) => a.type === selected);

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-md mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-orbitron font-bold">Log Activity</h1>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card variant="neon">
            <CardHeader>
              <CardTitle>Select Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {ACTIVITIES.map((activity, i) => (
                  <motion.button
                    key={activity.type}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + i * 0.05 }}
                    onClick={() => setSelected(activity.type)}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                      selected === activity.type
                        ? 'border-primary bg-primary/20 shadow-glow'
                        : 'border-border bg-muted/50 hover:border-primary/50'
                    }`}
                  >
                    <activity.icon className={`w-8 h-8 mx-auto mb-2 ${selected === activity.type ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className="text-sm font-medium">{activity.label}</p>
                  </motion.button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {selected && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card variant="glass">
              <CardHeader>
                <CardTitle>How many {selectedActivity?.unit}?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  type="number"
                  placeholder={`Enter ${selectedActivity?.unit}`}
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="text-center text-2xl font-orbitron"
                />
                <div className="flex gap-2">
                  {[10, 25, 50, 100].map((val) => (
                    <Button key={val} variant="outline" size="sm" className="flex-1" onClick={() => setCount(val.toString())}>
                      {val}
                    </Button>
                  ))}
                </div>
                <Button variant="neon" size="lg" className="w-full" onClick={handleSubmit} disabled={!count || loading}>
                  {loading ? 'Saving...' : 'Log Activity'}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
