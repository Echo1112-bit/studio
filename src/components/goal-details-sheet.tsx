
'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import type { Goal, ActionPlanOutput } from '@/lib/types';
import { coaches } from '@/lib/coaches';
import { format } from 'date-fns';
import { Clock, Calendar, CheckCircle2, Circle, MoreHorizontal, Trash2, Check, ExternalLink, CheckSquare, Sparkles, Phone, Heart, BookOpen, Lightbulb } from 'lucide-react';
import { useAppContext } from '@/context/app-provider';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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
import { Stamp } from '@/components/ui/stamp';


interface GoalDetailsSheetProps {
  goal: Goal;
  onClose: () => void;
}


const SafePlanView = ({ goal, coach }: { goal: Goal, coach: NonNullable<ReturnType<typeof useAppContext>['coach']> }) => {
    const { toggleStepCompletion } = useAppContext();
    const isCompleted = goal.status === 'completed';
    return (
        <>
            {isCompleted && (
                <div className="mb-4 text-center p-2 rounded-lg bg-green-100 border border-green-200 mx-6">
                    <p className="font-semibold text-green-800">🎉 You crushed this goal! 🎉</p>
                </div>
            )}
            <div className="space-y-2 py-4 px-6 relative">
                 {isCompleted && goal.completedAt && <Stamp date={goal.completedAt} className="top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" />}
                <h3 className="font-semibold">Action Plan Steps</h3>
                {goal.planResult.actionPlan!.steps.map((step) => {
                    const isStepCompleted = goal.completedSteps.includes(step.stepNumber);
                    return (
                        <div
                            key={step.stepNumber}
                            className={cn(
                                "flex items-start gap-3 p-3 rounded-lg transition-all duration-200",
                                !isCompleted && "cursor-pointer hover:bg-secondary"
                            )}
                            onClick={() => !isCompleted && toggleStepCompletion(goal.id, step.stepNumber)}
                        >
                            <div>
                                {isStepCompleted ? (
                                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                                ) : (
                                    <Circle className="h-5 w-5 text-muted-foreground/50 mt-0.5" />
                                )}
                            </div>
                            <div className={cn('flex-1 transition-all', isStepCompleted && 'text-muted-foreground line-through opacity-70')}>
                                <p className="font-semibold">{step.emoji} {step.actionTitle}</p>
                                <p className="text-sm italic">"{step.coachGuidance}"</p>
                            </div>
                        </div>
                    )
                })}
            </div>
             {goal.planResult.supportResources && goal.planResult.supportResources.length > 0 && (
                <div className="p-6">
                <Card className="border-amber-500/50 bg-amber-500/10">
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2 text-amber-900 dark:text-amber-300">
                    <Phone className="h-4 w-4" />
                    Support Resources
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    {goal.planResult.supportResources.map(resource => (
                    <div key={resource.name}>
                        <p className='font-semibold text-sm'>{resource.name}</p>
                        <a href={resource.contact} target="_blank" rel="noopener noreferrer" className='text-xs text-muted-foreground underline hover:text-primary'>{resource.contact}</a>
                    </div>
                    ))}
                </CardContent>
                </Card>
                </div>
            )}
        </>
    );
};


const GuidancePlanView = ({ planData, coach }: { planData: NonNullable<ActionPlanOutput['guidancePlan']>, coach: NonNullable<ReturnType<typeof useAppContext>['coach']> }) => (
    <div className="p-6 space-y-4">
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
                                <p className="font-semibold text-sm">{step.actionTitle}</p>
                                <p className="text-xs text-muted-foreground italic">"{step.coachGuidance}"</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    </div>
);

const RejectionView = ({ responseData, supportResources }: { responseData: NonNullable<ActionPlanOutput['rejectionResponse']>, supportResources?: ActionPlanOutput['supportResources'] }) => (
    <div className="p-6 space-y-4">
        <Card className='bg-destructive/10 border-destructive/20'>
            <CardHeader>
                <CardTitle className="flex items-start gap-3 text-destructive text-base">
                  <Heart className="h-5 w-5" />
                  <span>{responseData.title}</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-destructive/80 font-medium">{responseData.message}</p>
            </CardContent>
        </Card>
        {supportResources && supportResources.length > 0 && (
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                        <Phone className="h-4 w-4" /> Support Resources
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    {supportResources.map(resource => (
                        <div key={resource.name}>
                            <p className='font-semibold'>{resource.name}</p>
                             <a href={resource.contact} target="_blank" rel="noopener noreferrer" className='text-xs text-muted-foreground underline hover:text-primary'>{resource.contact}</a>
                        </div>
                    ))}
                </CardContent>
            </Card>
        )}
        {responseData.alternativeSuggestions.length > 0 && (
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                        <Sparkles className="h-4 w-4" /> Alternative Suggestions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                        {responseData.alternativeSuggestions.map((suggestion, i) => <li key={i}>{suggestion}</li>)}
                    </ul>
                </CardContent>
            </Card>
        )}
    </div>
);

const UnintelligibleGoalView = ({ responseData, coach }: { responseData: NonNullable<ActionPlanOutput['unintelligibleResponse']>, coach: NonNullable<ReturnType<typeof useAppContext>['coach']> }) => {
  const { setGoal } = useAppContext();
  return (
    <div className="p-6 space-y-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 relative flex-shrink-0">
                    <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                </div>
                <div className="flex-1">
                    <p className="font-semibold">{responseData.title}</p>
                    <p className="text-sm text-muted-foreground">{responseData.message}</p>
                </div>
            </div>
          </CardContent>
        </Card>
        {responseData.suggestions && responseData.suggestions.length > 0 && (
          <div>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Suggested Goals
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
  );
};


export function GoalDetailsSheet({ goal: initialGoal, onClose }: GoalDetailsSheetProps) {
    const { data, deleteGoal, continueGoal, setNewGoal, markGoalAsComplete } = useAppContext();
    const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
    
    const goal = data.goals.find(g => g.id === initialGoal.id);

    if (!goal) {
        if (typeof onClose === 'function') onClose();
        return null;
    }

    const { planResult } = goal;
    const coach = coaches[goal.coachId];
    const totalTimeMinutes = Math.floor(goal.totalTimeSpent / 60);
    const isCompleted = goal.status === 'completed';
    const isActionablePlan = (planResult.classification === 'safe' || planResult.classification === 'positiveIntervention') && planResult.actionPlan;
    const isSkillIntent = isActionablePlan && planResult.actionPlan?.intent === 'skill';

    
    const handleDeleteClick = () => setIsDeleteAlertOpen(true);
    const handleContinue = () => {
        continueGoal(goal.id);
        onClose();
    };
    const handleStartAnother = () => {
        setNewGoal();
        onClose();
    };
    const handleMarkComplete = () => markGoalAsComplete(goal.id);

    const renderContent = () => {
        switch (planResult.classification) {
            case 'safe':
            case 'positiveIntervention':
                if (planResult.actionPlan) {
                    return <SafePlanView goal={goal} coach={coach} />;
                }
                break;
            case 'negative':
                if (planResult.guidancePlan) {
                    return <GuidancePlanView planData={planResult.guidancePlan} coach={coach} />;
                }
                break;
            case 'mentalHealthCrisis':
            case 'threatsToOthers':
            case 'hateSpeech':
            case 'addictiveBehaviors':
            case 'illegalOrDangerous':
                if (planResult.rejectionResponse) {
                    return <RejectionView responseData={planResult.rejectionResponse} supportResources={planResult.supportResources} />;
                }
                break;
            case 'unintelligible':
                if (planResult.unintelligibleResponse) {
                    return <UnintelligibleGoalView responseData={planResult.unintelligibleResponse} coach={coach} />;
                }
                break;
            default:
                return <div className="p-6 text-center text-muted-foreground">This goal's details cannot be displayed.</div>;
        }
        return <div className="p-6 text-center text-muted-foreground">This goal's details cannot be displayed.</div>;
    };
    
    const renderFooter = () => {
        const showMoreMenu = isActionablePlan;
        const showContinue = !isCompleted && isActionablePlan;
        const showStartAnother = isCompleted && isActionablePlan;

        return (
            <SheetFooter className={cn(
                "grid gap-3 p-4 border-t mt-auto",
                showMoreMenu ? "grid-cols-3" : "grid-cols-1"
            )}>
                {showMoreMenu && (
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="col-span-1">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">More</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            {!isCompleted && (
                                <DropdownMenuItem onClick={handleMarkComplete}>
                                    <Check className="mr-2 h-4 w-4" />
                                    <span>Mark as Complete</span>
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={handleDeleteClick} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Delete Goal</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}

                {showContinue && <Button onClick={handleContinue} className="col-span-2">Continue</Button>}
                {showStartAnother && <Button onClick={handleStartAnother} className="col-span-2">Start Another</Button>}
                {!isActionablePlan && <Button onClick={onClose} className="w-full">Close</Button>}
            </SheetFooter>
        );
    }

    return (
        <>
            <Sheet open={true} onOpenChange={onClose}>
                <SheetContent side="bottom" className="max-w-[390px] mx-auto rounded-t-2xl flex flex-col h-auto max-h-[90vh] p-0">
                    <SheetHeader className="text-left p-6 pb-4">
                        <SheetTitle className="text-2xl pr-8 flex items-start gap-3">
                           <div className="w-10 h-10 relative flex-shrink-0">
                             <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                           </div>
                            <span className="pt-1">{goal.title}</span>
                        </SheetTitle>
                        <SheetDescription>
                            Coached by {coach.name}
                        </SheetDescription>
                    </SheetHeader>

                     <div className="grid grid-cols-2 gap-4 text-sm px-6 pb-4 border-b">
                        <div className="flex items-center gap-2">
                            <CheckSquare className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-muted-foreground">{isCompleted ? 'Completed On' : 'Started On'}</p>
                                <p className="font-semibold">
                                    {format(new Date(isCompleted ? goal.completedAt! : goal.createdAt), 'MMM d, yyyy')}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-muted-foreground">Focus Time</p>
                                <p className="font-semibold">{totalTimeMinutes} minute{totalTimeMinutes !== 1 && 's'}</p>
                            </div>
                        </div>
                        
                        {isActionablePlan && isSkillIntent && goal.planResult.actionPlan!.timeframe && (
                             <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="text-muted-foreground">Est. Learning Cycle</p>
                                    <p className="font-semibold">
                                        {goal.planResult.actionPlan!.timeframe.min}-{goal.planResult.actionPlan!.timeframe.max} {goal.planResult.actionPlan!.timeframe.unit}s
                                    </p>
                                </div>
                            </div>
                        )}

                        {isActionablePlan && !isSkillIntent && (
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="text-muted-foreground">Est. Total Time</p>
                                    <p className="font-semibold">{goal.planResult.actionPlan!.totalTimeEstimate}</p>
                                </div>
                            </div>
                        )}

                        {isActionablePlan && (
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="text-muted-foreground">Est. Completion</p>
                                    <p className="font-semibold">
                                        {format(new Date(goal.planResult.actionPlan!.targetDate), 'MMM d, yyyy')}
                                    </p>
                                </div>
                            </div>
                        )}

                    </div>
                    
                    <div className="relative flex-1 overflow-y-auto">
                        <ScrollArea className="h-full">
                           {renderContent()}
                        </ScrollArea>
                    </div>
                    
                    {renderFooter()}
                    
                </SheetContent>
            </Sheet>

            <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the goal "{goal.title}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => {
                            deleteGoal(goal.id);
                            onClose();
                        }} variant="destructive">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

    
