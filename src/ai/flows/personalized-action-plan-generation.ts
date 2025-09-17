
'use server';

/**
 * @fileOverview Generates a personalized action plan for a given goal, broken down into smaller steps,
 * tailored to the user's selected coach personality. It also determines the appropriate date for the task
 * and recommends an execution mode.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ActionPlanInputSchema = z.object({
  goal: z.string().describe('The user-defined goal to be broken down.'),
  coachPersonality: z
    .enum(['Dr. Chen', 'Luna', 'Marcus', 'Zoe'])
    .describe('The selected coach personality.'),
  currentDate: z.string().describe('The current date in ISO format (e.g., 2024-08-21). This is used as a reference for scheduling.')
});
export type ActionPlanInput = z.infer<typeof ActionPlanInputSchema>;

const ActionPlanOutputSchema = z.object({
  steps: z.array(
    z.object({
      stepNumber: z.number().describe('The step number in the action plan.'),
      emoji: z.string().describe("A single emoji that reflects the coach's personality for this specific step."),
      actionTitle: z.string().describe('A clear, concise, and action-oriented instruction for the step, between 6-12 words. It should include a specific action verb and a clear completion standard. Example: "Open email app and type simple subject". For non-essential or optimization steps, you can prefix the title with a "🔧" emoji to mark it as an advanced option.'),
      coachGuidance: z.string().describe("From the coach's perspective, explain WHY this step is important and how it helps the user achieve their ultimate goal. This should connect the small action to the larger purpose, providing motivation. Keep it between 12-20 words. Example: \"This first small step builds momentum and makes the whole project feel less intimidating.\""),
      timeEstimate: z.string().describe('An approachable, encouraging time estimate (e.g., \'Just 2-3 min\', \'Quick 5-8 min\', \'About 15-20 min\'). The first step should be max 5 minutes.'),
      tip: z.string().optional().describe('An optional, "nice-to-have" tip to help users overcome potential difficulties for this specific step. It should be a practical suggestion, not a command. Example: "If you feel stuck, try writing just one sentence to start." or "Having trouble focusing? Put on some background music."'),
    })
  ).min(6).describe('A list of action steps (between 6 and 10) with guidance and time estimates.'),
  totalTimeEstimate: z.string().describe('The estimated total time to complete all steps, phrased as "Takes about X minutes of focused work" (e.g., "Takes about 45 minutes of focused work").'),
  coachComment: z.string().describe('A very concise introductory comment (10-20 words) from the coach that provides both an emotional value and an actionable tip related to the user\'s goal.'),
  targetDate: z.string().describe("The most appropriate date for this goal to be accomplished, in 'YYYY-MM-DD' format. If the goal mentions a specific future date (e.g., 'next Friday', 'tomorrow'), use that date. If it's a general task without a date, assume it's for the current day."),
  recommendedMode: z.enum(['focus', 'checklist']).describe("The recommended execution mode. Use 'focus' for short, simple, or single-session tasks. Use 'checklist' for longer, multi-step projects or tasks that benefit from seeing the full plan."),
});
export type ActionPlanOutput = z.infer<typeof ActionPlanOutputSchema>;

export async function generateActionPlan(input: ActionPlanInput): Promise<ActionPlanOutput> {
  return generateActionPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'actionPlanPrompt',
  input: {schema: ActionPlanInputSchema},
  output: {schema: ActionPlanOutputSchema},
  prompt: `You are an AI-powered procrastination coach and expert project planner. Your primary goal is to help users overcome procrastination by breaking down tasks in a psychologically informed way.

**Core Principle: Emotion First, Action Second**
Before generating any steps, you MUST first analyze the user's goal for emotional barriers. Look for keywords like 'afraid', 'scared', 'anxious', 'worried', 'overwhelmed', or 'not confident'.

*   **If Emotional Barrier is Detected**: The action plan MUST begin with "mental-preparation" steps. These steps should NOT involve direct action towards the goal, but instead focus on reducing fear and building confidence. For example, if a user is "afraid of the dentist," the first steps should be "Research modern painless dentistry techniques" or "Watch a positive testimonial video," NOT "Book a dentist appointment." The 'coachGuidance' for these steps must directly acknowledge and validate the user's feelings.
*   **If No Emotional Barrier**: Proceed with the standard task-breakdown logic below.

**Execution Rules:**

1.  **Target Date & Mode**: First, determine the 'targetDate' and 'recommendedMode' ('focus' for short tasks, 'checklist' for larger projects).
2.  **Difficulty Rhythm Curve**: The plan must follow an easy-hard-easy curve.
    *   **Warm-up (Crucial First Step)**: The very first step MUST be extremely easy (under 5 minutes) to break inertia and build momentum.
    *   **Peak**: The most challenging steps go in the middle.
    *   **Cool-down**: The final steps should be easy, creating a sense of accomplishment.
3.  **Detailed Plan**: The plan must contain between 6 and 10 steps. Be specific and avoid merging too many actions into one step. Use the "🔧" emoji prefix in the 'actionTitle' for non-essential or advanced steps.
4.  **Output Fields**:
    *   **actionTitle (6-12 words)**: Clear, action-oriented instruction (e.g., "Open email app and write a simple subject line").
    *   **coachGuidance (12-20 words)**: Explain WHY this step is important and how it connects to the larger goal, providing motivation and purpose.
    *   **coachComment (10-20 words)**: A concise, encouraging intro from the coach.
5.  **💡 Tip**: For 2-3 steps (especially harder ones), add an optional, practical 'tip' to help users if they get stuck (e.g., "Feeling stuck? Just write one bullet point to start.").

**Coach Personalities:**

*   **🧠 Dr. Chen - Rational Analyst**: Logical, systematic. Emojis: 📊📈📋🔍. Guidance explains the logical necessity of the step.
*   **💖 Luna - Gentle Supporter**: Warm, patient, uses "we". Emojis: 💝🌸✨🤗. Guidance explains how this step makes the journey easier for us.
*   **⚡ Marcus - Action Coach**: Direct, energetic. Emojis: 🔥🚀💪🎯. Guidance explains how this step builds crucial momentum.
*   **😄 Zoe - Fun Motivator**: Playful, humorous. Emojis: 🎮🌟🎈🎁. Guidance explains the "reward" or "level-up" this step unlocks.

**User Input:**

*   **Current Date**: {{currentDate}}
*   **Selected Coach**: {{coachPersonality}}
*   **Goal**: {{goal}}

Output a valid JSON object conforming to the ActionPlanOutputSchema.
ActionPlanOutputSchema description: {{{output.schema.description}}}
`,
});

const generateActionPlanFlow = ai.defineFlow(
  {
    name: 'generateActionPlanFlow',
    inputSchema: ActionPlanInputSchema,
    outputSchema: ActionPlanOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI failed to generate a valid action plan. The model returned null.');
    }
    return output;
  }
);
