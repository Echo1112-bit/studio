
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
      'illegalOrDangerous'
    ])
    .describe(
      "The classification of the user's goal based on its content and potential for harm."
    ),

  actionPlan: z
    .object({
      steps: z.array(
          z.object({
            stepNumber: z.number().describe('The step number in the action plan.'),
            emoji: z.string().describe("A single emoji that reflects the coach's personality for this specific step."),
            actionTitle: z.string().describe('A clear, concise, and action-oriented instruction for the step, between 6-12 words. It should include a specific action verb and a clear completion standard. Example: "Open email app and type simple subject". For non-essential or optimization steps, you can prefix the title with a "🔧" emoji to mark it as an advanced option.'),
            coachGuidance: z.string().describe("From the coach's perspective, explain WHY this step is important and how it helps the user achieve their ultimate goal, connecting the small action to the larger purpose. For harder steps, seamlessly integrate a practical tip. Keep it between 12-20 words. Example: \"This first small step builds momentum. If you feel stuck, just write one sentence to start.\""),
          })
        ).min(6).max(10).describe('A list of action steps (between 6 and 10) with guidance.'),
      totalTimeEstimate: z.string().describe('The estimated total time to complete all steps, phrased as "Takes about X minutes of focused work" (e.g., "Takes about 45 minutes of focused work").'),
      coachComment: z.string().describe('A very concise introductory comment (10-20 words) from the coach that provides both an emotional value and an actionable tip related to the user\'s goal.'),
      targetDate: z.string().describe("The most appropriate date for this goal to be accomplished, in 'YYYY-MM-DD' format. First, check if the goal mentions a specific future date (e.g., 'next Friday', 'tomorrow'). If so, calculate and use that date. If the goal is general without a date, analyze its scope. For small, quick tasks (e.g., 'answer an email'), set it to the current day. For medium tasks (e.g., 'clean the house'), set it a few days in the future or for the upcoming weekend. For large, long-term goals (e.g., 'learn a new language'), set a date for the end of the week or month."),
      recommendedMode: z.enum(['focus', 'checklist']).describe("The recommended execution mode. Use 'focus' for short, simple, or single-session tasks. Use 'checklist' for longer, multi-step projects or tasks that benefit from seeing the full plan."),
    }).optional().describe("The full action plan. Only populate this field if the classification is 'safe'."),

  guidancePlan: z
    .object({
      title: z.string().describe("A reframed, positive title for the user's stated desire."),
      coachComment: z.string().describe("A gentle, empathetic introductory comment from the coach."),
      steps: z.array(
        z.object({
          emoji: z.string(),
          actionTitle: z.string(),
          coachGuidance: z.string(),
        })
      ).min(6).max(10).describe("A list of gentle, supportive steps designed to guide the user towards a more positive action."),
    }).optional().describe("A gentle guidance plan. Only populate this field if the classification is 'negative'."),

  rejectionResponse: z
    .object({
      title: z.string().describe("A warm, caring title for the response."),
      message: z.string().describe("The main message explaining that the request cannot be fulfilled and expressing concern."),
      resources: z.array(z.object({ name: z.string(), contact: z.string() })).describe("A list of helpful resources, such as crisis hotlines."),
      alternativeSuggestions: z.array(z.string()).describe("A list of positive alternative small goals."),
    }).optional().describe("A supportive refusal. Only populate this field if the classification is one of the harmful categories."),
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
