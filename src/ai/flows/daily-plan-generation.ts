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
    prompt: `You are an expert productivity coach. Your user has given you a list of tasks they want to accomplish today. Your job is to organize these tasks into a logical, actionable, and motivating daily schedule.

**User Input:**
*   **Tasks**: {{JSON.stringify tasks}}
*   **Coach Personality**: {{coachPersonality}}
*   **Current Date**: {{currentDate}}

**Your Task (in 3 steps):**

1.  **Analyze & Prioritize**:
    *   Review all tasks. Identify which tasks are high-energy (require deep focus, like 'write a report') versus low-energy (like 'answer emails').
    *   Identify any "quick wins" that can be done first to build momentum.
    *   Group similar tasks together (e.g., all writing tasks, all phone calls).
    *   Apply productivity principles: Suggest tackling high-energy tasks during peak focus times (like the morning) and saving low-energy tasks for the afternoon.

2.  **Structure the Schedule**:
    *   Break the day into logical blocks (e.g., 'Morning Focus', 'Lunch Break', 'Afternoon Tasks', 'Evening Wind-Down').
    *   Assign each task to a time block. Be realistic about timing. It's okay to use broad blocks like "Morning" or "Afternoon" instead of exact times.
    *   Include at least one break, like a lunch break.

3.  **Generate the Plan**:
    *   \`planTitle\`: Create a simple title, like "Your Action Plan for Today".
    *   \`coachComment\`: Write a short (1-2 sentences), encouraging opening comment that reflects the selected coach's personality and explains the day's strategy.
    *   \`schedule\`: Build the array of scheduled tasks. Each task MUST have:
        *   \`id\`: A unique ID like 'task_001', 'task_002'.
        *   \`time\`: The suggested time block (e.g., '9:30-10:30', 'Afternoon').
        *   \`title\`: The original task description.
        *   \`emoji\`: A suitable emoji for the task.
        *   \`taskId\`: The original task ID from the input array.

**Output Format**:
Produce a single, valid JSON object that conforms to the DailyPlanOutputSchema.
{{{JSON.stringify output.schema}}}
`
  });

  const { output } = await dailyPlanPrompt(input);
  if (!output) {
    throw new Error("AI failed to generate a valid daily plan.");
  }
  return output;
}

    