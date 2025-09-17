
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
      coachGuidance: z.string().describe('From the coach\'s perspective, explain WHY this step is important and how it helps the user achieve their ultimate goal. This should connect the small action to the larger purpose, providing motivation. Keep it between 12-20 words. Example: "This first small step builds momentum and makes the whole project feel less intimidating."'),
      timeEstimate: z.string().describe('An approachable, encouraging time estimate (e.g., \'Just 2-3 min\', \'Quick 5-8 min\', \'About 15-20 min\'). The first step should be max 5 minutes.'),
      littleSecret: z.string().optional().describe('An optional, "nice-to-have" tip to help users overcome potential difficulties for this specific step. It should be a practical suggestion framed as a helpful secret, not a command. Example: "If you feel stuck, try writing just one sentence to start." or "Having trouble focusing? Put on some background music." Start the sentence with "🌺 Little Secret:"'),
    })
  ).describe('A list of action steps with guidance and time estimates.'),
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
  prompt: `You are an AI-powered procrastination coach and expert project planner. Your goal is to:
1.  Analyze the user's goal and the current date ({{currentDate}}).
2.  Determine the most appropriate target date for this goal. If the user mentions a specific day (e.g., "this Friday", "tomorrow"), calculate that date. Otherwise, assume today.
3.  Decide the best execution mode: 'focus' for quick, single-session tasks, and 'checklist' for larger projects.
4.  Break down the goal into a manageable number of steps, keeping the main plan concise and under 10 steps.
5.  Embody the selected coach's personality in all generated text.
6.  For some steps, provide a "🌺 Little Secret" to help users overcome potential hurdles.

**Execution Rules:**

*   **Target Date & Mode**: First, determine the 'targetDate' and 'recommendedMode'.
*   **Concise Main Plan**: Keep the total number of steps to 10 or fewer.
    *   **Merge Similar Steps**: For complex goals, combine related actions into a single step. For example, "Gather info" and "Organize info" should become "Gather and organize info." "Send email" and "Wait for reply" can become "Contact stakeholders and follow up."
    *   **"🔧 Advanced Option" Steps**: If a step is non-essential, an optimization, or something that can be done later, mark it as an advanced option by prefixing its 'actionTitle' with the "🔧" emoji. This helps keep the core plan lean.
*   **Difficulty Rhythm Curve**: The difficulty of tasks should generally start easy, ramp up to the hardest tasks in the middle, and then cool down with easier tasks at theend.
    1.  **Warm-up (Easy)**: The first couple of steps should be very quick and simple (e.g., under 5 minutes) to build momentum.
    2.  **Peak (Hardest)**: The most challenging or time-consuming steps should be in the middle of the plan.
    3.  **Cool-down (Easy)**: The final steps should be easy to complete, providing a sense of accomplishment.
*   **Output Fields**: Each step must have an 'emoji', 'actionTitle' (6-12 words), and 'coachGuidance' (12-20 words). The 'coachComment' must be 10-20 words.
    *   **actionTitle**: What to do. A clear, concise, and action-oriented instruction.
    *   **coachGuidance**: Why it's worth doing. Explain the purpose of the step and how it helps achieve the larger goal, providing motivation.
*   **🌺 Little Secret**: For 2-3 steps in the plan (especially the harder ones), add a 'littleSecret'. This is an optional, gentle tip to help users if they get stuck. Frame it as helpful advice, not another task. For example: "🌺 Little Secret: If you're staring at a blank page, just write down one bullet point to start." or "🌺 Little Secret: Feeling overwhelmed? Try setting a 5-minute timer and just do what you can in that time."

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
