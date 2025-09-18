
'use client';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { Check, Clock, Goal as GoalIcon, Sparkles } from 'lucide-react';
import Confetti from 'react-confetti';
import { useWindowSize } from '@uidotdev/usehooks';

export default function FinalCelebration() {
  const { data, activeGoal, coach, setNewGoal, viewArchive, viewUpsell } = useAppContext();
  const { width, height } = useWindowSize();

  if (!coach || !activeGoal) return null;

  const totalSteps = activeGoal.actionPlan.steps.length;
  const totalTimeMinutes = Math.floor(activeGoal.totalTimeSpent / 60);
  const finalCelebrationMessage = data.finalCelebrationMessage || coach.celebrations.final;

  const showStreakUpsell = data.showStreakUpsell;

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 text-center" style={{ backgroundColor: `${coach.colors.primary}26`}}>
      <Confetti width={width!} height={height!} recycle={false} numberOfPieces={showStreakUpsell ? 800: 500} gravity={0.1} />
      <main className="flex-1 flex flex-col items-center justify-center">
        {showStreakUpsell ? (
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-4">
            🔥 3-Goal Streak! 🔥
            </h1>
        ) : (
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter mb-4">
            🎉 You Did It! 🎉
            </h1>
        )}
        <div className="text-7xl bg-background p-4 rounded-full mb-4 shadow-lg animate-bounce">{coach.emoji}</div>
        <p className="text-lg italic text-foreground/80 max-w-md">"{finalCelebrationMessage}"</p>
      </main>

      <footer className="w-full space-y-6">
        <Card className="text-left shadow-lg">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <GoalIcon className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Achievement</p>
                <p className="font-semibold">{activeGoal.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Total focus time</p>
                <p className="font-semibold">{totalTimeMinutes} minute{totalTimeMinutes !== 1 && 's'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Check className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Steps completed</p>
                <p className="font-semibold">{totalSteps}/{totalSteps}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 gap-3">
          {showStreakUpsell && (
             <Button
                onClick={() => viewUpsell('streak')}
                size="lg"
                className="w-full h-14 text-lg font-bold animate-pulse"
                style={{
                    boxShadow: `0 0 20px ${coach.colors.primary}`,
                    backgroundColor: coach.colors.primary,
                }}
            >
                <Sparkles className="mr-2 h-5 w-5" />
                Keep the Streak Alive with Pro!
            </Button>
          )}
          <Button 
            onClick={setNewGoal} 
            className="w-full h-12 text-lg font-bold"
            style={{ backgroundColor: showStreakUpsell ? undefined : coach.colors.primary }}
            variant={showStreakUpsell ? 'outline' : 'default'}
          >
            Set New Goal
          </Button>
          {!showStreakUpsell && (
            <Button 
                onClick={viewArchive}
                variant="ghost"
                className="text-muted-foreground"
            >
                View My Goals
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
