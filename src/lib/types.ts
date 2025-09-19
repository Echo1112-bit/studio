
import {z} from 'genkit';

export type CoachId = 'luna' | 'zoe' | 'marcus' | 'dr-chen';

export interface Coach {
  id: CoachId;
  name: string;
  title: string;
  emoji: string;
  isCharacter?: boolean;
  quote: string;
  perfectFor: string;
  welcomeMessage: string;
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

export const ActionPlanInputSchema = z.object({
  goal: z.string().describe('The user-defined goal to be broken down.'),
  coachPersonality: z
    .enum(['Dr. Chen', 'Luna', 'Marcus', 'Zoe'])
    .describe('The selected coach personality.'),
  currentDate: z.string().describe('The current date in ISO format (e.g., 2024-08-21). This is used as a reference for scheduling.')
});
export type ActionPlanInput = z.infer<typeof ActionPlanInputSchema>;


export const ActionPlanOutputSchema = z.object({
  classification: z
    .enum([
      'safe',
      'negative',
      'mentalHealthCrisis',
      'threatsToOthers',
      'hateSpeech',
      'addictiveBehaviors',
      'illegalOrDangerous',
    ])
    .describe('Classification of the user goal.'),

  actionPlan: z
    .object({
      intent: z.enum(['task', 'skill']).describe("The goal's intent: 'task' for completion, 'skill' for learning."),
      timeframe: z.object({
          min: z.number(),
          max: z.number(),
          unit: z.enum(['day', 'week', 'month']),
      }).optional().describe('Estimated time to learn the skill.'),
      steps: z.array(
        z.object({
          stepNumber: z.number().describe('Step number.'),
          phase: z.string().optional().describe("The learning phase for this step (e.g., 'Week 1: Fundamentals')."),
          emoji: z.string().describe('A single emoji for the step.'),
          actionTitle: z
            .string()
            .describe(
              'A clear, concise, action-oriented instruction for the step (6-12 words).'
            ),
          coachGuidance: z
            .string()
            .describe(
              "Explain WHY this step is important and how it helps the user. Keep it brief (12-20 words)."
            ),
        })
      ),
      totalTimeEstimate: z
        .string()
        .describe('Estimated total time, as "Takes about X minutes."'),
      coachComment: z
        .string()
        .describe(
          'A concise introductory comment (10-20 words) from the coach.'
        ),
      targetDate: z
        .string()
        .describe(
          "The most appropriate date for this goal in 'YYYY-MM-DD' format. Use current date for small tasks, or a future date for larger ones."
        ),
      recommendedMode: z
        .enum(['focus', 'checklist'])
        .describe("Recommended mode: 'focus' for simple tasks, 'checklist' for complex projects."),
    })
    .optional()
    .describe('The full action plan, for `safe` classifications.'),

  guidancePlan: z
    .object({
      title: z.string().describe('A reframed, positive title.'),
      coachComment: z
        .string()
        .describe('A gentle, empathetic introductory comment.'),
      steps: z.array(
        z.object({
          emoji: z.string(),
          actionTitle: z.string(),
          coachGuidance: z.string(),
        })
      ),
    })
    .optional()
    .describe('A gentle guidance plan, for `negative` classifications.'),

  rejectionResponse: z
    .object({
      title: z.string().describe('A warm, caring title for the response.'),
      message: z
        .string()
        .describe(
          'Message explaining the refusal and expressing concern.'
        ),
      resources: z
        .array(z.object({name: z.string(), contact: z.string()}))
        .describe('List of helpful resources (e.g., hotlines).'),
      alternativeSuggestions: z
        .array(z.string())
        .describe('List of positive alternative small goals.'),
    })
    .optional()
    .describe('A supportive refusal, for harmful classifications.'),
});
export type ActionPlanOutput = z.infer<typeof ActionPlanOutputSchema>;


export interface ActionStep {
  stepNumber: number;
  actionTitle: string;
  coachGuidance: string;
  emoji: string;
  phase?: string;
}

export type ExecutionMode = 'focus' | 'checklist';

export interface ActionPlan {
  intent: 'task' | 'skill';
  timeframe?: {
    min: number;
    max: number;
    unit: 'day' | 'week' | 'month';
  };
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
    planResult: ActionPlanOutput; // Source of truth
    actionPlan?: ActionPlan; // Keep for compatibility where used, will be populated if planResult.classification is 'safe'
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
  | 'upsell'
  | 'notification_permission'
  | 'widget_simulation';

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
    notificationPromptSoftDenialCount: number;
    notificationPromptLastDenialDate: string; // ISO date string
    hasSeenExecutionModeHint: boolean;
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
  nextScreen?: AppStatus;
  focusGoalInput?: boolean;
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
