
'use client';

import { useState, useEffect } from 'react';
import Confetti from 'react-confetti';
import Image from 'next/image';
import { useWindowSize } from '@uidotdev/usehooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Clock, Settings, CheckCircle2, Circle, Pause, Play, Calendar, Sparkles, Zap, Trophy, BookOpen, Check } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { format, isToday, isThisWeek, parseISO } from 'date-fns';
import type { Coach, ActionPlan } from '@/lib/types';
import { Stamp } from '../ui/stamp';


const TargetDateDisplay = ({ dateString, coach }: { dateString: string; coach: Coach }) => {
    try {
        const date = parseISO(dateString);
        
        const copyMap = {
            luna: { icon: <Sparkles className="h-4 w-4 text-muted-foreground" />, text: "If we start now, we can finish around {date}." },
            marcus: { icon: <Zap className="h-4 w-4 text-muted-foreground" />, text: "Start now and you can crush this by {date}!" },
            zoe: { icon: <Trophy className="h-4 w-4 text-muted-foreground" />, text: "Let's go! We can hit this goal by {date}!" },
            'dr-chen': { icon: <Calendar className="h-4 w-4 text-muted-foreground" />, text: "Analysis indicates starting now enables completion by {date}." }
        };

        let { icon, text } = copyMap[coach.id] || copyMap.luna;
        let dateText = format(date, 'MMM d');

        if (isToday(date)) {
            dateText = 'today';
        } else if (isThisWeek(date, { weekStartsOn: 1 })) {
            dateText = `this ${format(date, 'EEEE')}`;
        }
        
        text = text.replace('{date}', dateText);
        
        return (
             <p className="text-sm font-semibold flex items-center gap-2">
                {icon} {text}
            </p>
        );
    } catch (error) {
        // Fallback for invalid date string
        return (
            <p className="text-sm font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                {dateString}
            </p>
        );
    }
};


export default function ChecklistExecution() {
  const { data, activeGoal, coach, backToGoalInput, viewSettings, toggleStepInChecklist, addTimeToGoal, showConfetti, setShowConfetti } = useAppContext();
  const [isLeaveAlertOpen, setIsLeaveAlertOpen] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const { width, height } = useWindowSize();

  const isCompleted = activeGoal?.status === 'completed';

  useEffect(() => {
    if (isPaused || isCompleted) {
        return;
    }
    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => {
        clearInterval(interval);
        addTimeToGoal(seconds);
        setSeconds(0);
    };
  }, [isPaused, addTimeToGoal, isCompleted]);

  useEffect(() => {
    if(showConfetti) {
        const timer = setTimeout(() => setShowConfetti(false), 5000); // Confetti disappears after 5 seconds
        return () => clearTimeout(timer);
    }
  }, [showConfetti, setShowConfetti]);
  
  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  if (!coach || !activeGoal || !activeGoal.actionPlan) return null;

  const planData = activeGoal.actionPlan as ActionPlan;

  return (
    <>
      {showConfetti && <Confetti width={width!} height={height!} recycle={false} numberOfPieces={300} />}
      <div className="flex flex-1 flex-col">
        <header className="p-4 border-b flex items-center justify-between gap-2 bg-background sticky top-0 z-10">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setIsLeaveAlertOpen(true)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-center truncate px-2">{activeGoal.title}</h1>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={viewSettings}>
              <Settings className="h-5 w-5" />
          </Button>
        </header>
        
        <div className="flex-1 relative">
            <ScrollArea className="absolute inset-0">
            <div className="p-4 space-y-4">
                {isCompleted && activeGoal.completedAt && (
                    <div className="p-3 bg-green-100 border border-green-200 rounded-lg text-center font-semibold text-green-800 flex items-center justify-center gap-2">
                        <Check className="h-5 w-5" />
                        Completed on {format(parseISO(activeGoal.completedAt), 'MMM d, yyyy')}
                    </div>
                )}
                <div className="space-y-2 rounded-lg bg-secondary p-3 h-auto">
                <div className="flex items-start gap-3">
                    <div className="w-10 h-10 relative flex-shrink-0">
                      <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                    </div>
                    <div>
                        <p className="font-semibold text-sm">{coach.name} says:</p>
                        <p className="text-sm text-muted-foreground italic">"{activeGoal.actionPlan.coachComment}"</p>
                    </div>
                </div>
                </div>
                
                <Card>
                    <CardContent className="p-3 space-y-2 text-sm">
                    {planData.intent === 'skill' && planData.timeframe ? (
                        <>
                        <p className="font-semibold flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-muted-foreground" /> 
                            Learning Cycle: {planData.timeframe.min}-{planData.timeframe.max} {planData.timeframe.unit}s
                        </p>
                        <TargetDateDisplay dateString={planData.targetDate} coach={coach} />
                        </>
                    ) : (
                        <>
                        <p className="font-semibold flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" /> {planData.totalTimeEstimate}
                        </p>
                        <TargetDateDisplay dateString={planData.targetDate} coach={coach} />
                        </>
                    )}
                    </CardContent>
                </Card>

                {data.settings.showTimer && !isCompleted && (
                    <div className="flex items-center justify-center gap-4 p-2 bg-card rounded-md border">
                        <div className="text-center font-mono text-sm flex-1">
                            ⏱️ Focused for {formatTime(seconds)}
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setIsPaused(!isPaused)}>
                            {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
                        </Button>
                    </div>
                )}

                <div className="space-y-2 relative">
                    {isCompleted && activeGoal.completedAt && <Stamp date={activeGoal.completedAt} className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />}
                    {activeGoal.actionPlan.steps.map((step) => {
                        const isStepCompleted = activeGoal.completedSteps.includes(step.stepNumber);
                        return (
                            <div
                                key={step.stepNumber}
                                className={cn(
                                    "p-3 rounded-lg transition-all duration-200 bg-card",
                                    !isCompleted && "cursor-pointer hover:bg-card/80",
                                    isCompleted && "opacity-75"
                                )}
                                onClick={() => {
                                    if (isCompleted) return;
                                    if (!isStepCompleted) {
                                        addTimeToGoal(seconds);
                                        setSeconds(0);
                                    }
                                    toggleStepInChecklist(activeGoal.id, step.stepNumber)
                                }}
                            >
                                <div className="flex items-start gap-3">
                                    <div>
                                        {isStepCompleted ? (
                                            <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                                        ) : (
                                            <Circle className="h-5 w-5 text-muted-foreground/50 mt-0.5" />
                                        )}
                                    </div>
                                    <div className={cn('flex-1 transition-all', isStepCompleted && 'text-muted-foreground line-through')}>
                                        <p className="font-semibold">{step.emoji} {step.actionTitle}</p>
                                        <p className="text-sm italic mt-1">"{step.coachGuidance}"</p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>

            </div>
            </ScrollArea>
        </div>
      </div>

      <AlertDialog open={isLeaveAlertOpen} onOpenChange={setIsLeaveAlertOpen}>
          <AlertDialogContent>
          <AlertDialogHeader>
              <AlertDialogTitle>Leave Current Goal?</AlertDialogTitle>
              <AlertDialogDescription>
                You can continue this goal later from your Archives. Your focus time on this screen will be saved.
              </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
              <AlertDialogCancel>Stay Here</AlertDialogCancel>
              <AlertDialogAction onClick={() => {
                  addTimeToGoal(seconds);
                  backToGoalInput();
              }}>
                Go to Home
              </AlertDialogAction>
          </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    
