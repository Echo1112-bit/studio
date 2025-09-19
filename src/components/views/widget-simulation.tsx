
'use client';

import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, CheckCircle2, Circle, StickyNote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { coaches } from '@/lib/coaches';

export default function WidgetSimulation() {
  const { data, toggleStepInChecklist, returnToGoalInputWithFocus, exitSettings } = useAppContext();

  const latestInProgressGoal = useMemo(() => {
    return [...data.goals]
      .filter(g => g.status === 'in-progress' && g.actionPlan)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  }, [data.goals]);

  if (!latestInProgressGoal) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-muted p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-muted-foreground">
              <StickyNote className="h-5 w-5" />
              No Active Goal
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-4">You don't have any goals in progress.</p>
            <Button onClick={returnToGoalInputWithFocus}>
              <Plus className="mr-2 h-4 w-4" /> Create a New Goal
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { title, actionPlan, completedSteps } = latestInProgressGoal;
  const coach = coaches[latestInProgressGoal.coachId];

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={exitSettings}>
      <Card 
        className="w-full max-w-sm shadow-2xl border-2 border-primary/50"
        style={{ '--primary': coach.colors.primaryHsl } as React.CSSProperties}
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="flex-row items-center justify-between p-3">
          <CardTitle className="text-base truncate pr-2">
            {title} ({actionPlan!.steps.length} steps)
          </CardTitle>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={returnToGoalInputWithFocus}>
            <Plus className="h-5 w-5" />
          </Button>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <ScrollArea className="h-64">
            <div className="space-y-2 pr-2">
              {actionPlan!.steps.map((step) => {
                const isStepCompleted = completedSteps.includes(step.stepNumber);
                return (
                  <div
                    key={step.stepNumber}
                    className={cn(
                      "p-3 rounded-lg transition-all duration-200 cursor-pointer bg-secondary/50 hover:bg-secondary",
                    )}
                    onClick={() => toggleStepInChecklist(latestInProgressGoal.id, step.stepNumber)}
                  >
                    <div className="flex items-start gap-3">
                      <div>
                        {isStepCompleted ? (
                          <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                        ) : (
                          <Circle className="h-5 w-5 text-muted-foreground/50 mt-0.5" />
                        )}
                      </div>
                      <div className={cn('flex-1 transition-all', isStepCompleted && 'text-muted-foreground line-through opacity-70')}>
                        <p className="font-semibold text-sm">{step.emoji} {step.actionTitle}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
