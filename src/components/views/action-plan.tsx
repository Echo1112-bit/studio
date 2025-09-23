
'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Clock, Settings, Calendar, Sparkles, Phone, Heart, Zap, Award, Trophy, BookOpen, Loader2, Wand2, Lightbulb } from 'lucide-react';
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
import { format, isToday, isThisWeek, parseISO } from 'date-fns';
import type { ActionPlan, CoachId, Coach, ActionPlanOutput, ActionStep } from '@/lib/types';
import { useTypewriter } from '@/hooks/use-typewriter';

const TargetDateDisplay = ({ dateString, coach }: { dateString: string; coach: Coach }) => {
    try {
        const date = parseISO(dateString);
        
        const copyMap: Record<CoachId, { icon: React.ReactNode; text: string }> = {
            luna: { icon: <Sparkles className="h-4 w-4 text-muted-foreground" />, text: `If we start now, we can finish around {date}.` },
            marcus: { icon: <Zap className="h-4 w-4 text-muted-foreground" />, text: `Start now and you can crush this by {date}!` },
            zoe: { icon: <Trophy className="h-4 w-4 text-muted-foreground" />, text: `Let's go! We can hit this goal by {date}!` },
            'dr-chen': { icon: <Calendar className="h-4 w-4 text-muted-foreground" />, text: `Analysis indicates starting now enables completion by {date}.` }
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

const StepCard = ({ step, enableTypewriter }: { step: ActionStep, enableTypewriter: boolean }) => {
  const actionTitle = useTypewriter(step.actionTitle, enableTypewriter ? 30 : 0);
  const coachGuidance = useTypewriter(step.coachGuidance, enableTypewriter ? 20 : 0);

  return (
    <Card className="bg-background/70 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardContent className="p-3 space-y-2">
        <div className="flex flex-col">
          <div className="flex items-start gap-3">
            <span className="text-lg font-bold text-primary mt-0.5">{step.emoji}</span>
            <div className="flex-1">
              <p className="font-semibold text-base">{actionTitle}</p>
              <p className="text-xs text-muted-foreground italic mt-1">"{coachGuidance}"</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};


const SafePlanView = ({ planData, coach, isStreaming, supportResources }: { planData: ActionPlan, coach: NonNullable<ReturnType<typeof useAppContext>['coach']>, isStreaming: boolean, supportResources?: ActionPlanOutput['supportResources'] }) => {
  const { startPlan, backToGoalInput } = useAppContext();
  const coachComment = useTypewriter(planData.coachComment || '', isStreaming ? 50 : 0);
  const totalTimeEstimate = useTypewriter(planData.totalTimeEstimate || '', isStreaming ? 30 : 0);

  return (
    <>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <div className="space-y-2 rounded-lg bg-secondary p-3 h-auto">
            <div className="flex items-start gap-3">
                <div className="w-10 h-10 relative flex-shrink-0">
                  <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                </div>
              <div>
                <p className="font-semibold text-sm">{coach.name} says:</p>
                <p className="text-sm text-muted-foreground italic">"{coachComment}"</p>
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
                      <Clock className="h-4 w-4 text-muted-foreground" /> {totalTimeEstimate}
                  </p>
                  {planData.targetDate && <TargetDateDisplay dateString={planData.targetDate} coach={coach} />}
                </>
              )}
            </CardContent>
          </Card>
          
          <div className="space-y-2">
            {planData.steps?.map((step, index) => {
              const isLastStep = index === (planData.steps?.length ?? 0) - 1;
              const enableTypewriter = isStreaming && isLastStep;
              return <StepCard key={step.stepNumber} step={step} enableTypewriter={enableTypewriter} />;
            })}
          </div>

          {supportResources && supportResources.length > 0 && (
            <Card className="border-amber-500/50 bg-amber-500/10">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-amber-900 dark:text-amber-300">
                  <Phone className="h-4 w-4" />
                  Support Resources
                  </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {supportResources.map(resource => (
                  <div key={resource.name}>
                    <p className='font-semibold text-sm'>{resource.name}</p>
                    <a href={resource.contact} target="_blank" rel="noopener noreferrer" className='text-xs text-muted-foreground underline hover:text-primary'>{resource.contact}</a>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

        </div>
      </ScrollArea>
      <footer className="p-4 border-t grid grid-cols-2 gap-3 mt-auto">
        <Button variant="outline" onClick={backToGoalInput} disabled={isStreaming}>Regenerate</Button>
        <Button 
          className="font-bold" 
          onClick={startPlan}
          style={{ backgroundColor: coach.colors.primary }}
          disabled={isStreaming}
        >
          {isStreaming ? <Loader2 className="animate-spin" /> : "Let's Get Started!"}
        </Button>
      </footer>
    </>
  );
}

const GuidancePlanView = ({ planData, coach }: { planData: NonNullable<ActionPlanOutput['guidancePlan']>, coach: NonNullable<ReturnType<typeof useAppContext>['coach']> }) => {
  const { setNewGoal } = useAppContext();
  return (
     <>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <Card className='bg-primary/5 border-primary/20'>
            <CardHeader className="flex-row items-start gap-3 space-y-0">
                <div className="w-12 h-12 relative flex-shrink-0">
                  <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                </div>
                <div className="flex-1">
                    <CardTitle className="text-base mb-1">{planData.title}</CardTitle>
                    <p className="text-sm text-muted-foreground italic">"{planData.coachComment}"</p>
                </div>
            </CardHeader>
          </Card>

          <div className="space-y-2">
            {planData.steps.map((step, index) => (
              <Card key={index} className="bg-background/70">
                <CardContent className="p-3">
                   <div className="flex items-start gap-3">
                     <span className="text-lg font-bold text-primary mt-0.5">{step.emoji}</span>
                     <div className="flex-1">
                      <p className="font-semibold text-base">{step.actionTitle}</p>
                      <p className="text-xs text-muted-foreground italic mt-1">"{step.coachGuidance}"</p>
                     </div>
                   </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </ScrollArea>
      <footer className="p-4 border-t mt-auto">
        <Button className="w-full" onClick={setNewGoal}>Got It, Thanks</Button>
      </footer>
    </>
  )
}

const RejectionView = ({ responseData, supportResources }: { responseData: NonNullable<ActionPlanOutput['rejectionResponse']>, supportResources?: ActionPlanOutput['supportResources'] }) => {
  const { setNewGoal } = useAppContext();
  return (
    <>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
           <Card className='bg-destructive/10 border-destructive/20'>
            <CardHeader>
                <CardTitle className="flex items-start gap-3 text-destructive">
                  <Heart className="h-6 w-6" />
                  <span>{responseData.title}</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-destructive/80 font-medium">{responseData.message}</p>
            </CardContent>
          </Card>

          {supportResources && supportResources.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Support Resources
                  </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {supportResources.map(resource => (
                  <div key={resource.name}>
                    <p className='font-semibold'>{resource.name}</p>
                    <a href={resource.contact} target="_blank" rel="noopener noreferrer" className='text-sm text-muted-foreground underline hover:text-primary'>{resource.contact}</a>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {responseData.alternativeSuggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Alternative Small Goals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                  {responseData.alternativeSuggestions.map((suggestion, i) => (
                    <li key={i}>{suggestion}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
      <footer className="p-4 border-t mt-auto">
        <Button className="w-full" onClick={setNewGoal}>Okay, I Understand</Button>
      </footer>
    </>
  )
}

const UnintelligibleGoalView = ({ responseData, coach }: { responseData: NonNullable<ActionPlanOutput['unintelligibleResponse']>, coach: NonNullable<ReturnType<typeof useAppContext>['coach']>, }) => {
  const { backToGoalInput, setGoal } = useAppContext();
  return (
    <>
      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <Card className="w-full max-w-sm">
            <CardContent className="p-6">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 relative">
                        <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                    </div>
                    <div className="flex-1 text-center">
                        <p className="font-semibold">{responseData.title}</p>
                        <p className="text-sm text-muted-foreground">{responseData.message}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
        {responseData.suggestions && responseData.suggestions.length > 0 && (
          <div className="w-full max-w-sm mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Did you mean one of these?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {responseData.suggestions.map((suggestion, i) => (
                  <Button key={i} variant="outline" className="w-full justify-start" onClick={() => setGoal(suggestion)}>
                    {suggestion}
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      <footer className="p-4 border-t mt-auto">
        <Button className="w-full" onClick={backToGoalInput}>Let Me Rephrase...</Button>
      </footer>
    </>
  );
};


export default function ActionPlan() {
  const { activeGoal, coach, backToGoalInput, viewSettings, appStatus, streamingPlan } = useAppContext();
  const [isLeaveAlertOpen, setIsLeaveAlertOpen] = useState(false);

  const planResult = appStatus === 'streaming_plan' ? streamingPlan : activeGoal?.planResult;
  const isStreaming = appStatus === 'streaming_plan';

  if (!coach || !planResult) return null;

  const getHeaderTitle = () => {
    if (isStreaming) return "Creating Your Plan...";
    if (planResult.classification === 'safe') return activeGoal?.title || 'Your Action Plan';
    if (planResult.classification === 'positiveIntervention' && planResult.actionPlan?.reframedTitle) {
      return planResult.actionPlan.reframedTitle;
    }
    if (planResult.classification === 'unintelligible') return "Unclear Goal";
    return "A Note From Your Coach";
  }

  const emoji = planResult.actionPlan?.goalEmoji || coach.emoji;
  const title = activeGoal?.title || getHeaderTitle();
  
  const renderContent = () => {
    switch (planResult.classification) {
      case 'safe':
      case 'positiveIntervention':
        if (planResult.actionPlan) {
          return <SafePlanView 
                    planData={planResult.actionPlan} 
                    coach={coach} 
                    isStreaming={isStreaming} 
                    supportResources={planResult.supportResources}
                 />;
        }
        return null;
      case 'negative':
        if (planResult.guidancePlan) {
          return <GuidancePlanView planData={planResult.guidancePlan} coach={coach} />;
        }
        return null;
      case 'mentalHealthCrisis':
      case 'threatsToOthers':
      case 'hateSpeech':
      case 'addictiveBehaviors':
      case 'illegalOrDangerous':
        if (planResult.rejectionResponse) {
          return <RejectionView responseData={planResult.rejectionResponse} supportResources={planResult.supportResources} />;
        }
        return null;
      case 'unintelligible':
        if (planResult.unintelligibleResponse) {
          return <UnintelligibleGoalView responseData={planResult.unintelligibleResponse} coach={coach} />;
        }
        return null;
      default:
        // This can be a fallback UI for an unrecognized classification
        if (isStreaming) return null; // Don't show error while streaming
        return <p>An unexpected error occurred.</p>;
    }
  }

  return (
    <>
      <div className="flex flex-1 flex-col">
        <header className="p-4 border-b flex items-center justify-between gap-2 bg-background sticky top-0 z-10">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setIsLeaveAlertOpen(true)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-center truncate px-2 flex items-center gap-2">
            <span>{emoji}</span>
            <span className="truncate">{title}</span>
          </h1>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={viewSettings}>
              <Settings className="h-5 w-5" />
          </Button>
        </header>
        
        {renderContent()}
      </div>

      <AlertDialog open={isLeaveAlertOpen} onOpenChange={setIsLeaveAlertOpen}>
          <AlertDialogContent>
          <AlertDialogHeader>
              <AlertDialogTitle>Leave This Page?</AlertDialogTitle>
              <AlertDialogDescription>
              This will cancel the current plan and return to the home screen.
              </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
              <AlertDialogCancel>Stay Here</AlertDialogCancel>
              <AlertDialogAction onClick={backToGoalInput}>
              Go to Home
              </AlertDialogAction>
          </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
