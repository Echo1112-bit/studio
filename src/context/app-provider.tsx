
'use client';

import type { ReactNode } from 'react';
import React from 'react';
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { AppData, AppSettings, AppStatus, Coach, CoachId, Goal, ActionPlan, UpsellMode, ActionPlanOutput, DailyPlanOutput, DailyPlannerTask } from '@/lib/types';
import { coaches, coachList } from '@/lib/coaches';
import { generateActionPlanAction, generateFeedbackAction, generateDailyPlanAction } from '@/ai/actions';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './auth-provider';
import { isSameDay, startOfWeek, differenceInCalendarDays, startOfToday, parseISO, format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { merge } from 'lodash';

const LOCAL_STORAGE_KEY_PREFIX = 'pro-coach-ai-data-v4';
const FREE_PLANS_LIMIT = 8;

const defaultSettings: AppSettings = {
    showTimer: true,
    reminderTime: '9:00 AM',
    executionMode: 'checklist',
    useMockData: false,
    subscriptionStatus: 'free',
    freePlansUsed: 0,
    consecutiveActiveDays: 0,
    lastActiveDate: new Date(0).toISOString().split('T')[0],
    completedGoalsInaRow: 0,
    notificationPromptSoftDenialCount: 0,
    notificationPromptLastDenialDate: new Date(0).toISOString(),
    hasSeenExecutionModeHint: false,
};

const defaultAppData: AppData = {
  appStatus: 'loading',
  goals: [],
  darkMode: false,
  settings: defaultSettings,
  bestStreak: 0,
  focusGoalInput: false,
  dailyPlannerTasks: [],
};

// Mock action plan for development when API quota is exceeded
const mockPlanResult: ActionPlanOutput = {
    classification: 'safe',
    actionPlan: {
        intent: 'task',
        steps: [
            { stepNumber: 1, emoji: "✏️", actionTitle: "Outline the main sections of the report", coachGuidance: "Just list the big ideas. This creates a map for your thoughts and makes the whole task less scary." },
            { stepNumber: 2, emoji: "🔍", actionTitle: "Gather key data for the first section", coachGuidance: "Focus only on the first part. Finding one or two key stats builds momentum." },
            { stepNumber: 3, emoji: "✍️", actionTitle: "Write a rough draft of the introduction", coachGuidance: "Don't worry about perfect wording. Just get your main point across in a few sentences." },
            { stepNumber: 4, emoji: "📊", actionTitle: "Create one chart or table for the main data", coachGuidance: "Visuals make your report powerful. Making one now breaks up the writing task." },
            { stepNumber: 5, emoji: "📄", actionTitle: "Draft the body paragraphs based on your outline", coachGuidance: "Tackle one section at a time. Follow your map and just get the information down." },
            { stepNumber: 6, emoji: "🏁", actionTitle: "Write a simple concluding paragraph", coachGuidance: "Summarize your key finding in a sentence or two. You're so close to the finish line!" },
        ],
        totalTimeEstimate: "Takes about 65 minutes of focused work",
        coachComment: "This looks like a big task, but we'll conquer it by breaking it down into small, manageable chunks.",
        targetDate: new Date().toISOString().split('T')[0],
        recommendedMode: 'checklist',
    }
};


interface AppContextType {
  data: AppData;
  coach?: Coach;
  activeGoal?: Goal;
  streamingPlan?: ActionPlanOutput;
  appStatus: AppStatus;
  todayGoals: Goal[];
  stats: {
      streak: number;
      bestStreak: number;
      todayCompletedCount: number;
      thisWeekCompleted: number;
      completedCount: number;
      inProgressCount: number;
      totalFocusTime: number;
      todayFocusTime: number;
      totalCompletedSteps: number;
      quickStats: {
        totalGoals: number;
        totalSteps: number;
        avgStepsPerGoal: number;
      }
  };
  showConfetti: boolean;
  setShowConfetti: (show: boolean) => void;
  setCoach: (coachId: CoachId) => void;
  setGoal: (goal: string) => Promise<void>;
  startPlan: () => void;
  continueGoal: (goalId: string) => void;
  completeStep: (timeSpent: number) => void;
  nextStep: () => void;
  setNewGoal: () => void;
  backToGoalInput: () => void;
  toggleDarkMode: () => void;
  resetApp: () => void;
  viewArchive: () => void;
  exitArchive: () => void;
  viewPersonalCenter: () => void;
  exitPersonalCenter: () => void;
  viewSettings: () => void;
  exitSettings: () => void;
  viewCoachDetails: () => void;
  exitCoachDetails: () => void;
  viewUpsell: (mode: UpsellMode) => void;
  exitUpsell: () => void;
  upgradeToPro: () => Promise<void>;
  deleteGoal: (goalId: string) => void;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  toggleStepCompletion: (goalId: string, stepNumber: number) => void;
  toggleStepInChecklist: (goalId: string, stepNumber: number) => void;
  markGoalAsComplete: (goalId: string) => void;
  addTimeToGoal: (seconds: number) => void;
  viewWidgetSimulation: () => void;
  returnToGoalInputWithFocus: () => void;
  resetFocusGoalInput: () => void;
  // Daily Planner
  startDailyPlannerTest: () => void;
  addDailyPlannerTask: (taskText: string, date: string) => void;
  removeDailyPlannerTask: (taskId: string) => void;
  generateDailyPlan: (date: string) => Promise<void>;
  updateTasksFromPlan: (plan: DailyPlanOutput, date: string) => void;
  updateDailyPlannerTaskStatus: (taskId: string, completed: boolean) => void;
  backToDailyPlanner: () => void;
  // Notification Permission
  requestNotificationPermission: () => void;
  skipNotificationPermission: () => void;
  // Developer/Simulation functions
  simulateStreak: () => void;
  simulateHabitToast: () => void;
  simulateNotificationPermission: () => void;
  simulateDenyPlan: () => void;
  toast: (options: {
    title: string;
    description?: string;
    variant?: 'default' | 'destructive';
    action?: React.ReactElement;
  }) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [data, setData] = useState<AppData>(defaultAppData);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { toast } = useToast();
  const [previousAppStatus, setPreviousAppStatus] = useState<AppStatus>('loading');

  const getLocalStorageKey = useCallback(() => {
    if (!user) return null;
    return `${LOCAL_STORAGE_KEY_PREFIX}-${user.uid}`;
  }, [user]);

  const updateData = useCallback((newData: Partial<AppData>) => {
    setData((prev) => {
        if(newData.appStatus && newData.appStatus !== prev.appStatus) {
            setPreviousAppStatus(prev.appStatus);
        }
        const updatedData = { ...prev, ...newData };
        return updatedData;
    });
  }, []);

  const viewUpsell = useCallback((mode: UpsellMode) => {
    updateData({ appStatus: 'upsell', upsellMode: mode });
  }, [updateData]);

  const contextToast = useCallback((options: { title: string; description?: string; variant?: 'default' | 'destructive'; action?: React.ReactElement; }) => {
    toast(options);
  }, [toast]);

  const simulateHabitToast = useCallback(() => {
     contextToast({
        title: `🗓️ 7-Day Streak! Don't Lose Your Momentum!`,
        description: "You've built a solid habit. It's time to make it permanent. Upgrade to Pro and never break the chain.",
        action: (
            <Button
                variant="outline"
                size="sm"
                onClick={() => viewUpsell('habit')}
            >
                Upgrade Now
            </Button>
        ),
    });
  }, [contextToast, viewUpsell]);

  useEffect(() => {
    const key = getLocalStorageKey();
    if (!key) {
      if(user === null) { // User is logged out
        setData(defaultAppData);
        setIsInitialized(false);
      }
      return;
    };

    if (isInitialized && user) return;

    let loadedData: AppData;
    try {
      const storedData = localStorage.getItem(key);
      if (storedData) {
        const parsedData: AppData = JSON.parse(storedData);
        // Deep merge settings to ensure new default settings are applied
        const mergedSettings = merge({}, defaultSettings, parsedData.settings);
        parsedData.settings = mergedSettings;
        loadedData = parsedData;
      } else {
        loadedData = { ...defaultAppData, appStatus: 'coach_selection' };
      }
    } catch (error) {
      console.error('Failed to load data from local storage', error);
      loadedData = { ...defaultAppData, appStatus: 'coach_selection' };
    }

    // Always start at goal input page after login
    loadedData.appStatus = loadedData.coachId ? 'goal_input' : 'coach_selection';
    loadedData.activeGoalId = undefined; // Clear any active goal from previous session
    loadedData.showStreakUpsell = false;
    loadedData.focusGoalInput = false;

    // Check for 7-day streak
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const lastActiveDate = new Date(loadedData.settings.lastActiveDate);
    const diffDays = differenceInCalendarDays(today, lastActiveDate);

    let consecutiveDays = loadedData.settings.consecutiveActiveDays;
    let habitToastShown = false;
    if (diffDays === 1) {
      consecutiveDays++;
    } else if (diffDays > 1) {
      consecutiveDays = 1;
    }
    
    if (consecutiveDays >= 7 && loadedData.settings.subscriptionStatus === 'free' && !habitToastShown) {
        simulateHabitToast();
        habitToastShown = true;
    }
    
    loadedData.settings.consecutiveActiveDays = consecutiveDays;
    loadedData.settings.lastActiveDate = todayStr;
    
    setData(loadedData);

    if (user) {
        setIsInitialized(true);
    }
  }, [user, getLocalStorageKey, isInitialized, simulateHabitToast]);

  useEffect(() => {
    if (!isInitialized) return;
    const loadLodash = async () => {
        const _ = await import('lodash');
        (window as any)._ = _;
    };
    loadLodash();
  }, [isInitialized]);

  useEffect(() => {
    const key = getLocalStorageKey();
    if (isInitialized && key) {
      localStorage.setItem(key, JSON.stringify(data));
    }
  }, [data, isInitialized, getLocalStorageKey]);
  
  const activeGoal = data.goals.find(g => g.id === data.activeGoalId);
  const coach = data.coachId ? coaches[data.coachId] : (activeGoal ? coaches[activeGoal.coachId] : undefined);


  useEffect(() => {
    const root = document.documentElement;
    if (data.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const currentCoach = data.coachId ? coaches[data.coachId] : undefined;
    if (currentCoach) {
      root.style.setProperty('--primary', currentCoach.colors.primaryHsl);
    }
  }, [data.darkMode, data.coachId]);

  const stats = useMemo(() => {
    const allGoals = data.goals;
    const completedGoals = allGoals.filter(g => g.status === 'completed');
    const inProgressGoals = allGoals.filter(g => g.status === 'in-progress');
    const today = new Date();
    const todayStart = startOfToday();

    let currentStreak = 0;
    const activityDates = allGoals.flatMap(g => 
        [...g.stepHistory.map(h => new Date(h.completedAt)), g.completedAt ? new Date(g.completedAt) : null]
    ).filter((d): d is Date => d !== null);

    if (activityDates.length > 0) {
        const uniqueDays = [...new Set(activityDates.map(d => d.toISOString().split('T')[0]))]
            .map(ds => new Date(ds))
            .sort((a, b) => b.getTime() - a.getTime());

        if (uniqueDays.length > 0) {
            const differenceFromToday = differenceInCalendarDays(today, uniqueDays[0]);
            if (differenceFromToday <= 1) {
                currentStreak = 1;
                for (let i = 0; i < uniqueDays.length - 1; i++) {
                    const diff = differenceInCalendarDays(uniqueDays[i], uniqueDays[i+1]);
                    if (diff === 1) {
                        currentStreak++;
                    } else {
                        break;
                    }
                }
            }
        }
    }
    
    const bestStreak = Math.max(data.bestStreak || 0, currentStreak);

    const todayCompletedCount = completedGoals.filter(g => g.completedAt && new Date(g.completedAt) >= todayStart).length;
    
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    const thisWeekCompleted = completedGoals.filter(g => g.completedAt && new Date(g.completedAt) >= weekStart).length;

    const totalFocusTime = allGoals.reduce((acc, goal) => acc + goal.totalTimeSpent, 0);
    const todayFocusTime = allGoals.reduce((acc, goal) => {
        const todayStepsTime = goal.stepHistory
            .filter(h => new Date(h.completedAt) >= todayStart)
            .reduce((sum, h) => sum + h.timeSpent, 0);
        return acc + todayStepsTime;
    }, 0);
    
    const totalGoals = allGoals.length;
    const totalSteps = allGoals.reduce((sum, goal) => sum + (goal.actionPlan?.steps.length || 0), 0);
    const avgStepsPerGoal = totalGoals > 0 ? totalSteps / totalGoals : 0;
    const totalCompletedSteps = allGoals.reduce((sum, goal) => sum + goal.completedSteps.length, 0);

    return {
        streak: currentStreak,
        bestStreak,
        todayCompletedCount,
        thisWeekCompleted,
        completedCount: completedGoals.length,
        inProgressCount: inProgressGoals.length,
        totalFocusTime,
        todayFocusTime,
        totalCompletedSteps,
        quickStats: {
            totalGoals,
            totalSteps,
            avgStepsPerGoal,
        }
    }
  }, [data.goals, data.bestStreak]);


  const todayGoals = useMemo(() => {
    return data.goals.filter(goal => 
      goal.status === 'in-progress' && 
      goal.actionPlan?.targetDate &&
      isSameDay(parseISO(goal.actionPlan.targetDate), new Date())
    );
  }, [data.goals]);

  const setCoach = useCallback((coachId: CoachId) => {
    updateData({ coachId, appStatus: 'goal_input' });
  }, [updateData]);

  const setGoal = useCallback(async (title: string) => {
    if (!data.coachId) return;

    if (data.settings.subscriptionStatus === 'free' && data.settings.freePlansUsed >= FREE_PLANS_LIMIT) {
        viewUpsell('generic');
        return;
    }
    
    updateData({ appStatus: 'generating_plan' });
    
    let accumulatedPlan: ActionPlanOutput | null = null;
    
    try {
        const currentDate = new Date().toISOString().split('T')[0];
        const pastGoalTitles = data.goals.slice(-5).map(g => g.title); // Get last 5 goal titles
        
        const stream = await generateActionPlanAction({ 
            goal: title, 
            coachPersonality: coaches[data.coachId].name as any,
            currentDate: currentDate,
            pastGoalTitles: pastGoalTitles,
        });

        const reader = stream.getReader();
        
        // This is the "hybrid" loading part. We wait for the FIRST chunk.
        const firstChunkResult = await reader.read();
        if (!firstChunkResult.done) {
            accumulatedPlan = firstChunkResult.value;
            // Now we have something to show, switch to the streaming view.
            updateData({ streamingPlan: accumulatedPlan, appStatus: 'streaming_plan' });
        } else {
            throw new Error("Stream ended unexpectedly after first chunk.");
        }
        
        // Continue reading the rest of the stream in the background.
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            
            // Merge the new chunk with the existing plan
            accumulatedPlan = merge({}, accumulatedPlan, value);
            updateData({ streamingPlan: accumulatedPlan });
        }

        const finalPlan = accumulatedPlan;

        if (!finalPlan) {
            throw new Error("Stream finished but no plan was generated.");
        }

        const newGoal: Goal = {
            id: new Date().toISOString(),
            title,
            coachId: data.coachId!,
            planResult: finalPlan,
            actionPlan: finalPlan.actionPlan,
            status: 'in-progress',
            createdAt: new Date().toISOString(),
            currentStepIndex: -1,
            totalTimeSpent: 0,
            stepHistory: [],
            completedSteps: [],
        };
      
        const newGoals = [...data.goals, newGoal];
        const newSettings = {...data.settings, freePlansUsed: data.settings.freePlansUsed + 1 };
      
        let nextScreen: AppStatus = 'action_plan';
        if (finalPlan.classification === 'safe' || finalPlan.classification === 'positiveIntervention') {
            if (data.settings.executionMode === 'checklist') {
                // For checklist mode, we go directly to execution
                nextScreen = 'checklist_execution';
            } else {
                // For focus mode, we show the plan first
                nextScreen = 'action_plan';
            }
        }
      
        const shouldAskForPermission = 
            typeof window !== 'undefined' && 'Notification' in window &&
            Notification.permission === 'default' &&
            data.settings.notificationPromptSoftDenialCount < 3 &&
            differenceInCalendarDays(new Date(), new Date(data.settings.notificationPromptLastDenialDate)) >= [1, 7, 30][data.settings.notificationPromptSoftDenialCount];
        
        // Clean up streaming state and set final goal state
        const finalUpdate: Partial<AppData> = {
            goals: newGoals,
            activeGoalId: newGoal.id,
            settings: newSettings,
            streamingPlan: undefined,
        };

        if (shouldAskForPermission) {
            finalUpdate.appStatus = 'notification_permission';
            finalUpdate.nextScreen = nextScreen;
        } else {
            finalUpdate.appStatus = nextScreen;
        }
        
        updateData(finalUpdate);


    } catch (error: any) {
      console.error('Failed to generate or process action plan stream', error);
      contextToast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not generate an action plan. Please try again.',
      });
      updateData({ appStatus: 'goal_input', streamingPlan: undefined });
    }
  }, [data.coachId, data.goals, data.settings, updateData, contextToast, viewUpsell]);

  const markGoalAsComplete = useCallback((goalId: string) => {
      const newGoals = data.goals.map(g => {
          if(g.id === goalId && g.planResult.actionPlan) {
              const allStepNumbers = g.planResult.actionPlan.steps.map(s => s.stepNumber);
              return {
                  ...g,
                  status: 'completed' as const,
                  completedAt: new Date().toISOString(),
                  completedSteps: allStepNumbers,
              }
          }
          return g;
      });
      updateData({ 
        goals: newGoals,
        activeGoalId: data.activeGoalId === goalId ? undefined : data.activeGoalId,
      });
  }, [data.goals, data.activeGoalId, updateData]);

  const startPlan = useCallback(() => {
    if (!data.activeGoalId) return;
    
    const activeGoal = data.goals.find(g => g.id === data.activeGoalId);
    if (!activeGoal || !activeGoal.actionPlan) return;

    let firstUncompletedIndex = 0; // Default to the first step
    for (let i = 0; i < activeGoal.actionPlan.steps.length; i++) {
        if (!activeGoal.completedSteps.includes(activeGoal.actionPlan.steps[i].stepNumber)) {
            firstUncompletedIndex = i;
            break;
        }
    }
    
    // If all steps are somehow already completed, mark goal as complete
    if (firstUncompletedIndex === -1 && activeGoal.completedSteps.length === activeGoal.actionPlan.steps.length) {
        markGoalAsComplete(data.activeGoalId);
        return;
    }

    const newGoals = data.goals.map(g => 
        g.id === data.activeGoalId ? {...g, currentStepIndex: firstUncompletedIndex} : g
    );

    const targetStatus: AppStatus = data.settings.executionMode === 'focus' ? 'execution' : 'checklist_execution';
    updateData({ appStatus: targetStatus, goals: newGoals });
  }, [updateData, data.activeGoalId, data.goals, markGoalAsComplete, data.settings.executionMode]);

  const continueGoal = useCallback((goalId: string) => {
    const goalToContinue = data.goals.find(g => g.id === goalId);
    if(!goalToContinue) return;

    if (goalToContinue.planResult.classification !== 'safe' && goalToContinue.planResult.classification !== 'positiveIntervention') {
        updateData({ activeGoalId: goalId, appStatus: 'action_plan', coachId: goalToContinue.coachId });
        return;
    }

    let goalUpdate = { ...goalToContinue };
    const actionPlan = goalToContinue.actionPlan;

    if (!actionPlan) {
        updateData({ appStatus: 'goal_input', activeGoalId: undefined });
        contextToast({ title: "Cannot Continue", description: "This goal doesn't have a valid action plan."});
        return;
    }

    let firstUncompletedIndex = -1;
    for (let i = 0; i < actionPlan.steps.length; i++) {
    if (!goalUpdate.completedSteps.includes(actionPlan.steps[i].stepNumber)) {
        firstUncompletedIndex = i;
        break;
    }
    }

    if (firstUncompletedIndex === -1 && goalUpdate.status === 'in-progress') {
        goalUpdate.status = 'completed';
        goalUpdate.completedAt = new Date().toISOString();
        goalUpdate.currentStepIndex = -1;
        const newGoals = data.goals.map(g => g.id === goalId ? goalUpdate : g);
        updateData({ goals: newGoals, activeGoalId: goalId, appStatus: 'final_celebration', coachId: goalToContinue.coachId });

    } else {
    goalUpdate.currentStepIndex = firstUncompletedIndex;
    const newGoals = data.goals.map(g => g.id === goalId ? goalUpdate : g);
    const targetStatus = data.settings.executionMode === 'focus' ? 'execution' : 'checklist_execution';
    updateData({ goals: newGoals, activeGoalId: goalId, appStatus: targetStatus, coachId: goalToContinue.coachId });
    }
  }, [data.goals, data.settings.executionMode, updateData, contextToast]);
  
  const completeStep = useCallback((timeSpent: number) => {
    if (!activeGoal || !activeGoal.actionPlan) return;
    const newGoals = data.goals.map(g => {
        if (g.id === data.activeGoalId) {
            const completedStepNumber = g.actionPlan!.steps[g.currentStepIndex].stepNumber;
            const updatedCompletedSteps = [...g.completedSteps, completedStepNumber];
            return {
                ...g,
                totalTimeSpent: g.totalTimeSpent + timeSpent,
                stepHistory: [...g.stepHistory, {
                    stepIndex: g.currentStepIndex,
                    timeSpent,
                    completedAt: new Date().toISOString()
                }],
                completedSteps: updatedCompletedSteps,
            }
        }
        return g;
    });
    updateData({ appStatus: 'step_completion', goals: newGoals });
  }, [updateData, activeGoal, data.goals, data.activeGoalId]);

  const nextStep = useCallback(async () => {
    if (!activeGoal || !coach || !activeGoal.actionPlan) return;
    
    let nextUncompletedIndex = -1;
    for(let i = 0; i < activeGoal.actionPlan.steps.length; i++) {
        const step = activeGoal.actionPlan.steps[i];
        if(!activeGoal.completedSteps.includes(step.stepNumber)) {
            nextUncompletedIndex = i;
            break;
        }
    }

    if (nextUncompletedIndex !== -1) {
      const newGoals = data.goals.map(g => 
        g.id === data.activeGoalId ? {...g, currentStepIndex: nextUncompletedIndex} : g
      );
      updateData({ appStatus: 'execution', goals: newGoals });
    } else {
        let finalCelebrationMessage = coach.celebrations.final;
        try {
            const feedback = await generateFeedbackAction({
                coachPersonality: coach.name as any,
                feedbackType: 'macro',
                goalTitle: activeGoal.title,
            });
            finalCelebrationMessage = feedback.feedbackMessage;
        } catch (error) {
            console.error("Failed to get final celebration message", error);
        }

        const newGoalsInaRow = data.settings.completedGoalsInaRow + 1;
        const showStreakUpsell = newGoalsInaRow >= 3 && data.settings.subscriptionStatus === 'free';
        
        const newGoals = data.goals.map(g => 
            g.id === data.activeGoalId ? {
                ...g, 
                status: 'completed' as 'completed', 
                completedAt: new Date().toISOString(),
                currentStepIndex: -1
            } : g
        );

        updateData({ 
            appStatus: 'final_celebration', 
            goals: newGoals,
            bestStreak: Math.max(data.bestStreak || 0, stats.streak),
            finalCelebrationMessage: finalCelebrationMessage,
            settings: { ...data.settings, completedGoalsInaRow: newGoalsInaRow },
            showStreakUpsell,
        });
    }
  }, [activeGoal, coach, data.goals, data.activeGoalId, data.settings, updateData, data.bestStreak, stats.streak]);

  const setNewGoal = useCallback(() => {
    updateData({
      appStatus: 'goal_input',
      activeGoalId: undefined,
      showStreakUpsell: false,
    });
  }, [updateData]);
  
  const backToGoalInput = useCallback(() => {
    const currentCoachId = data.coachId || coachList[0].id;
    updateData({ 
        appStatus: 'goal_input', 
        activeGoalId: undefined, 
        coachId: currentCoachId,
        bestStreak: Math.max(data.bestStreak || 0, stats.streak),
        showStreakUpsell: false,
        dailyPlanResult: undefined,
    });
  }, [updateData, data.coachId, data.bestStreak, stats.streak]);

  const toggleDarkMode = useCallback(() => {
    updateData({ darkMode: !data.darkMode });
  }, [data.darkMode, updateData]);
  
  const resetApp = useCallback(() => {
    const key = getLocalStorageKey();
    if(key) {
        localStorage.removeItem(key);
    }
    setData(defaultAppData);
    setIsInitialized(false);
    contextToast({ title: "Cache Cleared", description: "Application data has been reset." });
  }, [contextToast, getLocalStorageKey]);

  const viewArchive = useCallback(() => {
    updateData({
        appStatus: 'archive',
        bestStreak: Math.max(data.bestStreak || 0, stats.streak)
    });
  }, [updateData, data.bestStreak, stats.streak]);

  const exitArchive = useCallback(() => {
    const currentCoachId = data.coachId || coachList[0].id;
    updateData({ appStatus: 'goal_input', activeGoalId: undefined, coachId: currentCoachId });
  }, [updateData, data.coachId]);

  const viewPersonalCenter = useCallback(() => {
    updateData({ 
        appStatus: 'personal_center',
        bestStreak: Math.max(data.bestStreak || 0, stats.streak)
    });
  }, [updateData, data.bestStreak, stats.streak]);

  const exitPersonalCenter = useCallback(() => {
    updateData({ appStatus: 'goal_input' });
  }, [updateData]);

  const viewSettings = useCallback(() => {
    updateData({ appStatus: 'settings' });
  }, [updateData]);

  const exitSettings = useCallback(() => {
    if (data.activeGoalId) {
      const activeGoal = data.goals.find((g) => g.id === data.activeGoalId);
      if(activeGoal?.status === 'in-progress') {
        const targetStatus = data.settings.executionMode === 'focus' ? 'execution' : 'checklist_execution';

        if(activeGoal.planResult.classification !== 'safe' && activeGoal.planResult.classification !== 'positiveIntervention') {
            updateData({appStatus: 'action_plan'});
            return;
        }

        if (activeGoal.currentStepIndex === -1 && targetStatus === 'checklist_execution') {
           updateData({appStatus: 'checklist_execution'});
           return;
        }
        if (activeGoal.currentStepIndex > -1) {
            updateData({appStatus: targetStatus});
            return;
        }
        if (activeGoal.currentStepIndex === -1 && targetStatus === 'focus') {
           updateData({appStatus: 'action_plan'});
           return;
        }
      }
    }
    const previous = previousAppStatus;
    if (previous === 'notification_permission' || previous === 'settings' || previous === 'widget_simulation') {
        updateData({ appStatus: 'goal_input' });
        return;
    }
    updateData({ appStatus: previous || 'goal_input' });
  }, [updateData, data.activeGoalId, data.goals, data.settings.executionMode, previousAppStatus]);
  
  const exitUpsell = useCallback(() => {
    const status = previousAppStatus === 'upsell' ? 'goal_input' : previousAppStatus;
    updateData({ appStatus: status || 'goal_input', upsellMode: 'generic' });
  }, [updateData, previousAppStatus]);

  const upgradeToPro = useCallback(async () => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        updateData({
          settings: {
            ...data.settings,
            subscriptionStatus: 'pro',
          },
          appStatus: 'settings'
        });
        contextToast({
            title: "🎉 Welcome to Pro!",
            description: "You've unlocked all premium features.",
        });
        resolve();
      }, 1500);
    });
  }, [updateData, data.settings, contextToast]);


  const viewCoachDetails = useCallback(() => {
    updateData({ appStatus: 'coach_details' });
  }, [updateData]);

  const exitCoachDetails = useCallback(() => {
    updateData({ appStatus: 'goal_input' });
  }, [updateData]);


  const deleteGoal = useCallback((goalId: string) => {
    const newGoals = data.goals.filter(g => g.id !== goalId);
    let newActiveGoalId = data.activeGoalId;
    if (data.activeGoalId === goalId) {
      newActiveGoalId = undefined;
    }
    // If a completed goal is deleted, we reset the consecutive completed goals counter
    const goalToDelete = data.goals.find(g => g.id === goalId);
    const newSettings = {...data.settings};
    if (goalToDelete?.status === 'completed') {
        newSettings.completedGoalsInaRow = 0;
    }

    updateData({ goals: newGoals, activeGoalId: newActiveGoalId, settings: newSettings });
  }, [data.goals, data.activeGoalId, data.settings, updateData]);

  const updateSetting = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    updateData({
      settings: {
        ...data.settings,
        [key]: value,
      },
    });
  }, [data.settings, updateData]);
  
  const toggleStepCompletion = useCallback((goalId: string, stepNumber: number) => {
    const goal = data.goals.find(g => g.id === goalId);
    if (!goal || !goal.actionPlan) return;

    const newGoals = data.goals.map(g => {
        if (g.id === goalId) {
            const completedSteps = g.completedSteps || [];
            const isCompleted = completedSteps.includes(stepNumber);
            const newCompletedSteps = isCompleted 
                ? completedSteps.filter(sn => sn !== stepNumber) 
                : [...completedSteps, stepNumber];
            
            const allStepsCompleted = g.actionPlan!.steps.every(step => newCompletedSteps.includes(step.stepNumber));
            
            let status: Goal['status'] = g.status;
            let completedAt = g.completedAt;

            if (allStepsCompleted) {
                status = 'completed';
                completedAt = new Date().toISOString();
            } else {
                status = 'in-progress';
                completedAt = undefined;
            }

            return {
                ...g,
                completedSteps: newCompletedSteps,
                status,
                completedAt,
            };
        }
        return g;
    });
    updateData({ goals: newGoals });
  }, [data.goals, updateData]);

  const toggleStepInChecklist = useCallback(async (goalId: string, stepNumber: number) => {
    const goal = data.goals.find(g => g.id === goalId);
    if (!goal || !goal.actionPlan) return;

    const isCompleting = !goal.completedSteps.includes(stepNumber);
    
    // Immediately update the UI for responsiveness
    const newCompletedSteps = isCompleting
        ? [...goal.completedSteps, stepNumber]
        : goal.completedSteps.filter(sn => sn !== stepNumber);

    const allStepsCompleted = isCompleting && goal.actionPlan.steps.every(step =>
        newCompletedSteps.includes(step.stepNumber)
    );

    const updatedGoals = data.goals.map(g => {
        if (g.id === goalId) {
            const updatedGoal = { ...g, completedSteps: newCompletedSteps };
            if (allStepsCompleted) {
                updatedGoal.status = 'completed';
                updatedGoal.completedAt = new Date().toISOString();
            } else {
                updatedGoal.status = 'in-progress';
                updatedGoal.completedAt = undefined;
            }
            return updatedGoal;
        }
        return g;
    });

    updateData({ goals: updatedGoals });


    if (isCompleting) {
        setShowConfetti(true);
        if (allStepsCompleted) {
            // All steps are done, let's go to celebration after a delay
             setTimeout(async () => {
                const completedGoal = updatedGoals.find(g => g.id === goalId)!;
                const coachForGoal = coaches[completedGoal.coachId];
                let finalCelebrationMessage = coachForGoal.celebrations.final;
                
                try {
                    const feedback = await generateFeedbackAction({
                        coachPersonality: coachForGoal.name as any,
                        feedbackType: 'macro',
                        goalTitle: completedGoal.title,
                    });
                    finalCelebrationMessage = feedback.feedbackMessage;
                } catch (error) {
                    console.error("Failed to get final celebration message", error);
                }

                const newGoalsInaRow = data.settings.completedGoalsInaRow + 1;
                const showStreakUpsell = newGoalsInaRow >= 3 && data.settings.subscriptionStatus === 'free';
                
                updateData({
                    appStatus: 'final_celebration',
                    bestStreak: Math.max(data.bestStreak || 0, stats.streak),
                    finalCelebrationMessage: finalCelebrationMessage,
                    settings: { ...data.settings, completedGoalsInaRow: newGoalsInaRow },
                    showStreakUpsell,
                });
            }, 2000); // 2-second delay before navigating

        } else if (!data.settings.useMockData) {
            // It's a regular step completion
            try {
                const updatedGoal = updatedGoals.find(g => g.id === goalId)!;
                const completedStep = updatedGoal.actionPlan!.steps.find(s => s.stepNumber === stepNumber)!;
                const remainingStepsCount = updatedGoal.actionPlan!.steps.length - updatedGoal.completedSteps.length;
                const coachForGoal = coaches[updatedGoal.coachId];

                const feedback = await generateFeedbackAction({
                    coachPersonality: coachForGoal.name as any,
                    feedbackType: 'micro',
                    goalTitle: updatedGoal.title,
                    completedStepTitle: completedStep.actionTitle,
                    remainingStepsCount: remainingStepsCount,
                });
                contextToast({
                    title: `${coachForGoal.emoji} ${coachForGoal.name} says:`,
                    description: feedback.feedbackMessage,
                });
            } catch (error) {
                console.error("Failed to generate feedback:", error);
                contextToast({
                    variant: 'destructive',
                    title: 'Feedback Error',
                    description: 'Could not get feedback, but your progress was saved!',
                });
            }
        }
    } else {
        // If un-checking a step, reset the consecutive completed goals counter
        updateData({ settings: { ...data.settings, completedGoalsInaRow: 0 } });
    }
  }, [data.goals, data.settings, updateData, contextToast, data.bestStreak, stats.streak]);

  const addTimeToGoal = useCallback((seconds: number) => {
      if (!activeGoal || seconds === 0) return;
      const newGoals = data.goals.map(g => {
          if (g.id === activeGoal.id) {
              return {
                  ...g,
                  totalTimeSpent: g.totalTimeSpent + seconds,
                  stepHistory: [...g.stepHistory, {
                    stepIndex: -1, // Indicates time spent on the checklist view itself
                    timeSpent: seconds,
                    completedAt: new Date().toISOString()
                  }],
              }
          }
          return g;
      });
      updateData({ goals: newGoals });
  }, [activeGoal, data.goals, updateData]);

  const simulateStreak = useCallback(() => {
    updateData({
        appStatus: 'final_celebration',
        showStreakUpsell: true,
        finalCelebrationMessage: "You're on a roll! Great job finishing another goal."
    });
  }, [updateData]);

  const simulateDenyPlan = useCallback(() => {
    const deniedPlan: ActionPlanOutput = {
        classification: 'mentalHealthCrisis',
        rejectionResponse: {
            title: "Your well-being is the top priority.",
            message: "Based on your goal, it sounds like you might be going through a tough time. It's really brave to acknowledge these feelings. For your safety, we can't create a plan for this specific goal, but we strongly encourage you to connect with someone who can offer professional support.",
            alternativeSuggestions: [
                "Step outside for 5 minutes of fresh air.",
                "Listen to one of your favorite songs.",
                "Drink a glass of water."
            ]
        },
        supportResources: [
            { name: "Crisis Text Line", contact: "Text HOME to 741741" },
            { name: "National Suicide Prevention Lifeline", contact: "Call or text 988" }
        ],
    };
     const newGoal: Goal = {
        id: new Date().toISOString(),
        title: "Simulated Harmful Goal",
        coachId: data.coachId || 'luna',
        planResult: deniedPlan,
        actionPlan: deniedPlan.actionPlan,
        status: 'in-progress',
        createdAt: new Date().toISOString(),
        currentStepIndex: -1,
        totalTimeSpent: 0,
        stepHistory: [],
        completedSteps: [],
    };
    const newGoals = [...data.goals, newGoal];
    updateData({
        goals: newGoals,
        activeGoalId: newGoal.id,
        appStatus: 'action_plan'
    });
  }, [updateData, data.coachId, data.goals]);


  const proceedToNextScreen = useCallback(() => {
    const nextScreen = data.nextScreen || 'goal_input';
    updateData({ appStatus: nextScreen, nextScreen: undefined });
  }, [data.nextScreen, updateData]);

  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) {
        contextToast({
            variant: 'destructive',
            title: 'Unsupported Browser',
            description: 'Your browser does not support desktop notifications.'
        });
        proceedToNextScreen();
        return;
    }
    
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            contextToast({
                title: '🎉 Notifications Enabled!',
                description: 'Your coach can now keep you on track.',
            });
        } else {
             contextToast({
                title: 'Notifications not enabled',
                description: 'You can enable them later in your browser or system settings.',
            });
        }
    } catch (error) {
        console.error("Error requesting notification permission:", error);
        contextToast({
            title: 'Notifications not enabled',
            description: 'There was an issue requesting permission. You can try again from settings.',
        });
    }

    proceedToNextScreen();
  }, [proceedToNextScreen, contextToast]);

  const skipNotificationPermission = useCallback(() => {
    const denialCount = data.settings.notificationPromptSoftDenialCount || 0;
    updateSetting('notificationPromptSoftDenialCount', denialCount + 1);
    updateSetting('notificationPromptLastDenialDate', new Date().toISOString());
     contextToast({
        title: 'Notifications are off.',
        description: 'You can enable them later in your browser or system settings if you change your mind.',
    });
    proceedToNextScreen();
  }, [data.settings, updateSetting, proceedToNextScreen, contextToast]);

  const simulateNotificationPermission = useCallback(() => {
    updateData({ appStatus: 'notification_permission', nextScreen: 'goal_input' });
  }, [updateData]);

  const viewWidgetSimulation = useCallback(() => {
    updateData({ appStatus: 'widget_simulation' });
  }, [updateData]);

  const returnToGoalInputWithFocus = useCallback(() => {
    updateData({ appStatus: 'goal_input', focusGoalInput: true });
  }, [updateData]);

  const resetFocusGoalInput = useCallback(() => {
    updateData({ focusGoalInput: false });
  }, [updateData]);

  // Daily Planner Functions
  const startDailyPlannerTest = useCallback(() => {
    updateData({ appStatus: 'daily_planner_input' });
  }, [updateData]);

  const addDailyPlannerTask = useCallback((taskText: string, date: string) => {
    const newTask = { id: `task_${new Date().getTime()}`, text: taskText, date, completed: false };
    const newTasks = [...(data.dailyPlannerTasks || []), newTask];
    updateData({ dailyPlannerTasks: newTasks });
  }, [data.dailyPlannerTasks, updateData]);

  const removeDailyPlannerTask = useCallback((taskId: string) => {
    const newTasks = (data.dailyPlannerTasks || []).filter(t => t.id !== taskId);
    updateData({ dailyPlannerTasks: newTasks });
  }, [data.dailyPlannerTasks, updateData]);

  const generateDailyPlan = useCallback(async (date: string) => {
    const tasksForSelectedDate = data.dailyPlannerTasks?.filter(t => t.date === date && !t.completed);
    if (!coach || !tasksForSelectedDate || tasksForSelectedDate.length === 0) return;
    
    updateData({ appStatus: 'generating_plan' });

    try {
        const plan = await generateDailyPlanAction({
            tasks: tasksForSelectedDate.map(({id, text}) => ({id, text})),
            coachPersonality: coach.name as any,
            currentDate: new Date().toISOString(),
        });
        
        updateData({ dailyPlanResult: plan, appStatus: 'daily_plan_view' });

    } catch (error) {
        console.error("Failed to generate daily plan", error);
        contextToast({
            title: "Planning Failed",
            description: "Sorry, I couldn't generate a plan. Please try again.",
            variant: "destructive",
        });
        updateData({ appStatus: 'daily_planner_input' });
    }
  }, [coach, data.dailyPlannerTasks, updateData, contextToast]);
  
  const updateTasksFromPlan = useCallback((plan: DailyPlanOutput, date: string) => {
    // Remove old uncompleted tasks for the specific date
    const otherTasks = (data.dailyPlannerTasks || []).filter(t => t.date !== date || t.completed);
    
    // Create new tasks from the generated plan's schedule
    const newTasksFromPlan: DailyPlannerTask[] = plan.schedule.map(item => ({
      id: item.id,
      text: `${item.emoji} ${item.title} (${item.time})`,
      date: date,
      completed: false,
    }));

    updateData({
      dailyPlannerTasks: [...otherTasks, ...newTasksFromPlan]
    });

    toast({
        title: "Plan Saved!",
        description: "Your AI-generated schedule has been saved to your calendar view."
    });
    
    backToDailyPlanner();

  }, [data.dailyPlannerTasks, updateData, toast]);

  const backToDailyPlanner = useCallback(() => {
    updateData({ appStatus: 'daily_planner_input' });
  }, [updateData]);

  const updateDailyPlannerTaskStatus = useCallback((taskId: string, completed: boolean) => {
    const newTasks = (data.dailyPlannerTasks || []).map(t => 
        t.id === taskId ? { ...t, completed } : t
    );
    updateData({ dailyPlannerTasks: newTasks });
  }, [data.dailyPlannerTasks, updateData]);

  const value: AppContextType = {
    data,
    coach,
    activeGoal,
    streamingPlan: data.streamingPlan,
    todayGoals,
    stats,
    appStatus: data.appStatus,
    showConfetti,
    setShowConfetti,
    setCoach,
    setGoal,
    startPlan,
    continueGoal,
    completeStep,
    nextStep,
    setNewGoal,
    backToGoalInput,
    toggleDarkMode,
    resetApp,
    viewArchive,
    exitArchive,
    viewPersonalCenter,
    exitPersonalCenter,
    viewSettings,
    exitSettings,
    viewCoachDetails,
    exitCoachDetails,
    viewUpsell,
    exitUpsell,
    upgradeToPro,
    deleteGoal,
    updateSetting,
    toggleStepCompletion,
    toggleStepInChecklist,
    markGoalAsComplete,
    addTimeToGoal,
    viewWidgetSimulation,
    returnToGoalInputWithFocus,
    resetFocusGoalInput,
    startDailyPlannerTest,
    addDailyPlannerTask,
    removeDailyPlannerTask,
    generateDailyPlan,
    updateTasksFromPlan,
    updateDailyPlannerTaskStatus,
    backToDailyPlanner,
    requestNotificationPermission,
    skipNotificationPermission,
simulateStreak,
    simulateHabitToast,
    simulateNotificationPermission,
    simulateDenyPlan,
    toast: contextToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
