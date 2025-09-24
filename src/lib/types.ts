
import {z} from 'genkit';

export type CoachId = 'luna' | 'zoe' | 'marcus' | 'dr-chen';

export interface Coach {
  id: CoachId;
  name: string;
  title: string;
  emoji: string;
  imageUrl: string;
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
  currentDate: z.string().describe('The current date in ISO format (e.g., 2024-08-21). This is used as a reference for scheduling.'),
  pastGoalTitles: z.array(z.string()).optional().describe("A list of the user's past goal titles to provide context for suggestions.")
});
export type ActionPlanInput = z.infer<typeof ActionPlanInputSchema>;


export const ActionPlanOutputSchema = z.object({
  classification: z
    .enum([
      'safe',
      'negative',
      'positiveIntervention',
      'mentalHealthCrisis',
      'threatsToOthers',
      'hateSpeech',
      'addictiveBehaviors',
      'illegalOrDangerous',
      'unintelligible',
    ])
    .describe('Classification of the user goal.'),

  actionPlan: z
    .object({
      reframedTitle: z.string().optional().describe('For intervention plans, a reframed positive title for the new plan.'),
      goalEmoji: z.string().optional().describe("A single emoji that best represents the overall goal."),
      intent: z.enum(['task', 'skill']).describe("The goal's intent."),
      timeframe: z.object({
          min: z.number(),
          max: z.number(),
          unit: z.enum(['day', 'week', 'month']),
      }).optional().describe('Estimated time to learn the skill.'),
      steps: z.array(
        z.object({
          stepNumber: z.number().describe('Step number.'),
          emoji: z.string().describe('A single emoji for the step.'),
          actionTitle: z
            .string()
            .describe(
              'A clear, concise, and highly actionable instruction for the step. This title MUST include a suggested time/schedule (e.g., "This afternoon," "Tomorrow morning,") and a specific duration (e.g., "for 15 minutes," "spend 30 minutes on"). Example: "This afternoon, spend 25 minutes writing the report outline."'
            ),
          coachGuidance: z
            .string()
            .describe(
              "Explain WHY this step is important. Keep it brief (12-20 words)."
            ),
        })
      ),
      totalTimeEstimate: z
        .string()
        .describe('For "task" intent, the estimated total time (e.g., "About 45 minutes"). For "skill" intent, a brief, encouraging phrase about the journey.'),
      coachComment: z
        .string()
        .describe(
          'A concise introductory comment from the coach.'
        ),
      targetDate: z
        .string()
        .describe(
          "The estimated completion date in 'YYYY-MM-DD' format."
        ),
      recommendedMode: z
        .enum(['focus', 'checklist'])
        .describe("Recommended mode."),
    })
    .optional()
    .describe('The full action plan, for `safe` or `positiveIntervention` classifications.'),

  supportResources: z
    .array(z.object({name: z.string(), contact: z.string()}))
    .optional()
    .describe('For intervention or harmful classifications, a list of helpful resources.'),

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
      alternativeSuggestions: z
        .array(z.string())
        .describe('List of positive alternative small goals.'),
    })
    .optional()
    .describe('A supportive refusal, for harmful classifications (but not for positiveIntervention).'),
  
  unintelligibleResponse: z.object({
      title: z.string().describe("A friendly title indicating the goal wasn't understood."),
      message: z.string().describe("A brief message asking the user to rephrase their goal."),
      suggestions: z.array(z.string()).optional().describe("A list of 2-3 suggested goals based on the user's past goals.")
  }).optional().describe("A response for when the user's goal is gibberish or lacks clear intent.")
});
export type ActionPlanOutput = z.infer<typeof ActionPlanOutputSchema>;


export interface ActionStep {
  stepNumber: number;
  actionTitle: string;
  coachGuidance: string;
  emoji: string;
}

export type ExecutionMode = 'focus' | 'checklist';

export interface ActionPlan {
  reframedTitle?: string;
  goalEmoji?: string;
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
    actionPlan?: ActionPlan; // Keep for compatibility where used, will be populated if planResult.classification is 'safe' or 'positiveIntervention'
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
  | 'widget_simulation'
  | 'streaming_plan'
  | 'daily_planner_input'
  | 'daily_plan_view';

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

// Types for Daily Planner Feature
export interface DailyPlannerTask {
    id: string;
    text: string;
    date: string; // YYYY-MM-DD
    completed: boolean;
}

export const DailyPlanTaskSchema = z.object({
  id: z.string().describe("A unique ID for the task, e.g., 'task_001'"),
  time: z.string().describe("A suggested time block for the task, e.g., '9:30 AM - 10:30 AM' or 'Afternoon'"),
  title: z.string().describe("The description of the task to be done."),
  emoji: z.string().describe("An emoji that represents the task."),
  taskId: z.string().describe("The original task ID from the input array."),
});
export type DailyPlanTask = z.infer<typeof DailyPlanTaskSchema>;

export const DailyPlanOutputSchema = z.object({
  planTitle: z.string().describe("A summary title for the day's plan, e.g., 'Your Action Plan for Today'."),
  coachComment: z.string().describe("A short, encouraging comment from the coach about the day's strategy."),
  schedule: z.array(DailyPlanTaskSchema).describe("The array of scheduled tasks for the day."),
});
export type DailyPlanOutput = z.infer<typeof DailyPlanOutputSchema>;

export const DailyPlanInputSchema = z.object({
  tasks: z.array(z.object({
    id: z.string(),
    text: z.string()
  })).describe("An array of tasks the user wants to accomplish."),
  coachPersonality: z.enum(['Dr. Chen', 'Luna', 'Marcus', 'Zoe']).describe("The selected coach's personality."),
  currentDate: z.string().describe("The current date, for context."),
});
export type DailyPlanInput = z.infer<typeof DailyPlanInputSchema>;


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
  streamingPlan?: ActionPlanOutput;
  // Daily Planner State
  dailyPlannerTasks?: DailyPlannerTask[];
  dailyPlanResult?: DailyPlanOutput;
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
