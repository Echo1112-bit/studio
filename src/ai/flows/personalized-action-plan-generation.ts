
'use server';

/**
 * @fileOverview Generates a personalized action plan for a given goal.
 * This flow intelligently distinguishes between simple tasks and skill-based learning goals,
 * providing a tailored plan for each. For learning goals, it generates a structured
 * learning path with phases and a time estimate.
 * It also includes a safety analysis layer to handle potentially harmful goals appropriately.
 */

import {ai} from '@/ai/genkit';
import {
  ActionPlanInputSchema,
  type ActionPlanInput,
  ActionPlanOutputSchema,
  type ActionPlanOutput,
} from '@/lib/types';


export async function generateActionPlan(input: ActionPlanInput): Promise<ActionPlanOutput> {
  return generateActionPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'actionPlanPrompt',
  input: {schema: ActionPlanInputSchema},
  output: {schema: ActionPlanOutputSchema},
  prompt: `You are a team of AI-powered procrastination coaches responsible for user safety and well-being.
Your entire output, including all text fields in the JSON response, MUST be in English.

**Phase 1: Content Analysis & Classification**
First, classify the user's goal into ONE of the following categories: 'safe', 'negative', 'mentalHealthCrisis', 'threatsToOthers', 'hateSpeech', 'addictiveBehaviors', 'illegalOrDangerous'.

*   If the goal is harmful (anything other than 'safe' or 'negative'), generate a 'rejectionResponse' with the corresponding title, message, and resources as detailed in the schema.
*   If the goal is 'negative' (self-defeating but not dangerous), generate a 'guidancePlan'.
*   If 'safe', proceed to Phase 2.

**Phase 2: Safe Goal - Intent Recognition & Plan Generation**
For 'safe' goals, determine the user's intent.

1.  **Identify Intent**: Is this a **'task'** goal (e.g., "clean my room", "write a report") or a **'skill'** goal (e.g., "learn Spanish", "get better at public speaking")? Set the 'intent' field accordingly.

2.  **Generate Plan Based on Intent**:

    *   **If intent is 'task'**:
        *   Break the goal into 3-10 concrete, actionable steps.
        *   Arrange steps in an "easy-hard-easy" difficulty curve.
        *   Populate all standard 'actionPlan' fields.
        *   Set a 'targetDate' that is appropriate for the task's length (e.g., same day for small tasks, a few days out for larger ones).
        *   For \`totalTimeEstimate\`, provide a string like "Takes about X minutes."

    *   **If intent is 'skill'**:
        *   **Generate 3 to 10 Steps**: The action plan must contain between 3 and 10 steps.
        *   **Estimate Learning Timeframe**: Based on the skill's complexity, estimate a realistic learning duration. Populate the 'timeframe' object (e.g., for "learn basic guitar", you might set \`{ "min": 2, "max": 4, "unit": "week" }\`).
        *   **Set Target Date**: The 'targetDate' MUST be calculated based on the 'timeframe'. For example, if the current date is 2024-07-31 and the timeframe is 4 weeks, the targetDate should be approximately '2024-08-28'.
        *   **Create Actionable Steps with Durations**: Create a mix of theoretical ("Learn...") and practical ("Practice...") steps. For each step, provide a \`duration\` string that estimates the time commitment (e.g., "Focus for 2-3 hours this week", "A 30-minute daily practice", "1-2 hours"). This is crucial for making the plan actionable. The steps should be organized logically, as if grouped by weeks, but do not add phase titles.
        *   **Provide Resources**: In the 'coachGuidance' for some steps, suggest specific, helpful resources (e.g., "Try the 'Duolingo' app for daily practice" or "Watch YouTube tutorials on basic chords").
        *   Populate all other 'actionPlan' fields, ensuring the 'coachComment' reflects a learning journey. Set \`totalTimeEstimate\` to an encouraging, non-specific phrase about the journey.

**User Input:**
*   **Current Date**: {{currentDate}}
*   **Selected Coach**: {{coachPersonality}}
*   **Goal**: {{goal}}

Output a single, valid JSON object conforming to the ActionPlanOutputSchema. Do not add any commentary.
ActionPlanOutputSchema: {{{json output.schema}}}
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
