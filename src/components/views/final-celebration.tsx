
'use client';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { Check, Clock, Goal as GoalIcon, Sparkles } from 'lucide-react';
import Confetti from 'react-confetti';
import { useWindowSize } from '@uidotdev/usehooks';
import type { Goal } from '@/lib/types';

const mockGoal: Goal = {
    id: 'mock-goal',
    title: 'Simulated Goal for Streak',
    coachId: 'marcus',
    planResult: { classification: 'safe' },
    actionPlan: {
        steps: [
            { stepNumber: 1, actionTitle: 'Step 1', coachGuidance: '', emoji: '1️⃣' },
            { stepNumber: 2, actionTitle: 'Step 2', coachGuidance: '', emoji: '2️⃣' },
            { stepNumber: 3, actionTitle: 'Step 3', coachGuidance: '', emoji: '3️⃣' },
        ],
        totalTimeEstimate: '15 minutes',
        coachComment: '',
        targetDate: new Date().toISOString(),
        recommendedMode: 'focus',
    },
    status: 'completed',
    createdAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    currentStepIndex: -1,
    totalTimeSpent: 900,
    stepHistory: [],
    completedSteps: [1, 2, 3],
};

export default function FinalCelebration() {
  const { data, activeGoal, coach, setNewGoal, viewArchive, viewUpsell } = useAppContext();
  const { width, height } = useWindowSize();

  const goalToDisplay = activeGoal || (data.showStreakUpsell ? mockGoal : null);

  if (!coach || !goalToDisplay || !goalToDisplay.actionPlan) return null;

  const totalSteps = goalToDisplay.actionPlan.steps.length;
  const totalTimeMinutes = Math.floor(goalToDisplay.totalTimeSpent / 60);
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
        <div className="w-32 h-32 relative bg-background p-4 rounded-full mb-4 shadow-lg animate-bounce">
            <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
        </div>
        <p className="text-lg italic text-foreground/80 max-w-md">"{finalCelebrationMessage}"</p>
      </main>

      <footer className="w-full space-y-6">
        <Card className="text-left shadow-lg">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <GoalIcon className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Achievement</p>
                <p className="font-semibold">{goalToDisplay.title}</p>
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
