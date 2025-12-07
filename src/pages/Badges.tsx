import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useBadges } from '@/hooks/useBadges';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Lock } from 'lucide-react';

export default function Badges() {
  const navigate = useNavigate();
  const { badges, isEarned, getBadgeProgress } = useBadges();

  const tierOrder = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-orbitron font-bold">Badges</h1>
        </motion.div>

        {tierOrder.map((tier) => {
          const tierBadges = badges.filter((b) => b.tier === tier);
          if (tierBadges.length === 0) return null;

          return (
            <motion.div key={tier} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className={`text-lg font-orbitron font-bold mb-3 capitalize badge-${tier} bg-clip-text text-transparent bg-gradient-to-r from-current to-current`}>
                {tier}
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {tierBadges.map((badge) => {
                  const earned = isEarned(badge.id);
                  const progress = getBadgeProgress(badge);

                  return (
                    <Card key={badge.id} variant={earned ? 'neon' : 'glass'} className={`relative overflow-hidden ${!earned && 'opacity-60'}`}>
                      <CardContent className="p-4 text-center">
                        <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-3xl mb-3 ${earned ? `badge-${badge.tier}` : 'bg-muted'}`}>
                          {earned ? badge.icon : <Lock className="w-6 h-6 text-muted-foreground" />}
                        </div>
                        <h3 className="font-bold text-sm">{badge.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
                        {!earned && (
                          <div className="mt-3">
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{Math.round(progress)}%</p>
                          </div>
                        )}
                        {earned && <p className="text-xs text-primary mt-2">✓ Earned</p>}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
