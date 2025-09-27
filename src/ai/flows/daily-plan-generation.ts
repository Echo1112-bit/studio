
'use server';
/**
 * @fileOverview A flow for generating a smart daily plan from a list of tasks.
 */
import {ai} from '@/ai/genkit';
import {
  DailyPlanInputSchema,
  type DailyPlanInput,
  DailyPlanOutputSchema,
  type DailyPlanOutput
} from '@/lib/types';
import {z} from 'zod';

export async function generateDailyPlanFlow(input: DailyPlanInput): Promise<DailyPlanOutput> {

  const dailyPlanPrompt = ai.definePrompt({
    name: 'dailyPlanPrompt',
    input: { schema: DailyPlanInputSchema },
    output: { schema: DailyPlanOutputSchema },
    config: {
      model: 'gemini-1.5-flash-latest',
    },
    prompt: `You are an expert productivity coach. Your user has given you a list of tasks they want to accomplish today. Your job is to organize these tasks into a logical, actionable, and motivating daily schedule. **Do not simply list the user's tasks back to them.** Your value is in breaking down larger tasks and structuring the day intelligently.

**User Input:**
*   **Tasks**: {{{json tasks}}}
*   **Coach Personality**: {{coachPersonality}}
*   **Current Date**: {{currentDate}}

**Your Task (in 3 steps):**

1.  **Analyze & Strategize**:
    *   Review all tasks. Identify which are high-energy (require deep focus, like 'write a report', 'learn a new concept') versus low-energy (like 'answer emails', 'tidy up').
    *   Identify any "quick wins" (under 15 mins) that can build momentum.
    *   Apply productivity principles: The best strategy is to tackle 1-2 high-energy tasks in the morning, take a proper break, then handle creative or lower-energy tasks in the afternoon.
    *   **Crucially, if a user task is broad (e.g., "Learn programming", "Work on project"), you MUST break it down into a concrete, timed, actionable first step for today's plan (e.g., "Spend 45 minutes completing the first module of the Python course", "Dedicate one hour to drafting the project outline").**

2.  **Structure the Schedule**:
    *   Break the day into logical blocks (e.g., 'Morning Focus Block', 'Lunch & Recharge', 'Afternoon Creative Block', 'Evening Wind-Down').
    *   Assign each task (or sub-task you created) to a time block. Be realistic about timing. Use specific time suggestions (e.g., '9:30 AM - 10:30 AM') where appropriate.
    *   **MUST include at least one significant break (e.g., for lunch).**
    *   Group similar small tasks together if it makes sense (e.g., run all errands at once).

3.  **Generate the Plan**:
    *   \`planTitle\`: Create a simple title, like "Your Action Plan for Today".
    *   \`coachComment\`: Write a short (1-2 sentences), encouraging opening comment that reflects the selected coach's personality and **explains the strategy** for the day (e.g., "We'll tackle the heavy cognitive lifts this morning, freeing up your afternoon for more creative pursuits!").
    *   \`schedule\`: Build the array of scheduled tasks. Each task MUST have:
        *   \`id\`: A unique ID like 'task_001', 'task_002'.
        *   \`time\`: The suggested time block or specific time (e.g., '9:30 AM - 10:30 AM', 'Afternoon').
        *   \`title\`: The **specific, actionable** task description. For broad user tasks, this should be the **concrete first step you defined**. Example: "Spend 45 minutes on the first module of the Python course".
        *   \`emoji\`: A suitable emoji for the task.
        *   \`taskId\`: The original task ID from the input array that this step relates to.

**Output Format**:
Produce a single, valid JSON object that conforms to the DailyPlanOutputSchema.
{{{json output.schema}}}
`,
  });

  const { output } = await dailyPlanPrompt(input);
  if (!output) {
    throw new Error("AI failed to generate a valid daily plan.");
  }
  return output;
}
