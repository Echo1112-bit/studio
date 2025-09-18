
import {z} from 'genkit';

export type CoachId = 'dr-chen' | 'luna' | 'marcus' | 'zoe';

export interface Coach {
  id: CoachId;
  name: string;
  title: string;
  emoji: string;
  isCharacter?: boolean;
  quote: string;
  perfectFor: string;
  colors: {
    primary: string;
    primaryHsl: string;
  };
  serviceEmoji: string;
  examples: string[];
  celebrations: {
    step: string[];
    final: string;
  };
}

export interface ActionStep {
  stepNumber: number;
  actionTitle: string;
  coachGuidance: string;
  timeEstimate: string;
  emoji: string;
}

export type ExecutionMode = 'focus' | 'checklist';

export interface ActionPlan {
  steps: ActionStep[];
  totalTimeEstimate: string;
  coachComment: string;
  targetDate: string; // YYYY-MM-DD
  recommendedMode: ExecutionMode;
}

export type GoalStatus = 'in-progress' | 'completed';

export interface StepHistory {
  stepIndex: number;
  timeSpent: number;
  completedAt: string;
}

export interface Goal {
    id: string;
    title: string;
    coachId: CoachId;
    actionPlan: ActionPlan;
    status: GoalStatus;
    createdAt: string;
    completedAt?: string;
    currentStepIndex: number;
    totalTimeSpent: number;
    stepHistory: StepHistory[];
    completedSteps: number[];
}

export type AppStatus =
  | 'loading'
  | 'login'
  | 'coach_selection'
  | 'goal_input'
  | 'generating_plan'
  | 'action_plan'
  | 'execution'
  | 'step_completion'
  | 'final_celebration'
  | 'archive'
  | 'personal_center'
  | 'settings'
  | 'checklist_execution'
  | 'coach_details'
  | 'upsell';

export type UpsellMode = 'generic' | 'streak' | 'habit';

export interface AppSettings {
    showTimer: boolean;
    reminderTime: string;
    executionMode: ExecutionMode;
    useMockData: boolean;
    subscriptionStatus: 'free' | 'pro';
    freePlansUsed: number;
    consecutiveActiveDays: number;
    lastActiveDate: string; // ISO date string YYYY-MM-DD
    completedGoalsInaRow: number;
}

export interface AppData {
  appStatus: AppStatus;
  coachId?: CoachId;
  activeGoalId?: string;
  goals: Goal[];
  darkMode: boolean;
  settings: AppSettings;
  bestStreak: number;
  finalCelebrationMessage?: string;
  showStreakUpsell?: boolean;
  upsellMode?: UpsellMode;
}


// AI-related types that were moved from feedback-generation.ts
export const FeedbackInputSchema = z.object({
  coachPersonality: z
    .enum(['Dr. Chen', 'Luna', 'Marcus', 'Zoe'])
    .describe('The selected coach personality.'),
  feedbackType: z.enum(['micro', 'macro'])
    .describe('The type of feedback to generate. "micro" for a single step, "macro" for the whole goal.'),
  goalTitle: z.string().describe('The overall goal.'),
  completedStepTitle: z.string().optional()
    .describe('The title of the step just completed. Required for "micro" feedback.'),
  remainingStepsCount: z.number().optional()
    .describe('How many steps are left to complete the goal. Required for "micro" feedback.'),
});
export type FeedbackInput = z.infer<typeof FeedbackInputSchema>;

export const FeedbackOutputSchema = z.object({
  feedbackMessage: z.string().describe("The generated feedback message from the coach, tailored to their personality and the context. Keep it concise (15-25 words)."),
});
export type FeedbackOutput = z.infer<typeof FeedbackOutputSchema>;
