
'use server';

/**
 * @fileOverview Generates contextual feedback for the user based on their progress.
 * It can generate two types of feedback:
 * - "micro": For completing a single step.
 * - "macro": For completing an entire goal.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const FeedbackInputSchema = z.object({
  coachPersonality: z
    .enum(['Dr. Chen', 'Luna', 'Marcus', 'Zoe'])
    .describe('The selected coach personality.'),
  feedbackType: z.enum(['micro', 'macro'])
    .describe('The type of feedback to generate. "micro" for a single step, "macro" for the whole goal.'),
  goalTitle: z.string().describe('The title of the overall goal.'),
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


export async function generateFeedback(input: FeedbackInput): Promise<FeedbackOutput> {
  return generateFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'feedbackPrompt',
  input: {schema: FeedbackInputSchema},
  output: {schema: FeedbackOutputSchema},
  prompt: `You are an AI-powered procrastination coach. Your task is to generate a personalized, encouraging message for the user based on their progress.

**Coach Personalities & Styles:**
*   **🧠 Dr. Chen (Rational Analyst)**: Logical, systematic, data-driven. (e.g., "That step is logically complete. Proceeding to the next variable will maintain efficiency.")
*   **💖 Luna (Gentle Supporter)**: Warm, patient, uses "we". (e.g., "We've finished that part beautifully. Let's gently move to the next step when we're ready.")
*   **⚡ Marcus (Action Coach)**: Direct, energetic, motivational. (e.g., "Done! Don't stop now, keep that momentum and crush the next task!")
*   **😄 Zoe (Fun Motivator)**: Playful, humorous, uses gamification. (e.g., "Side quest complete! You've earned +10 EXP. Now, onto the next challenge!")

**Context:**
*   **Coach**: {{coachPersonality}}
*   **Goal**: {{goalTitle}}
*   **Feedback Type**: {{feedbackType}}

{{#if completedStepTitle}}
*   **Just Finished**: {{completedStepTitle}}
*   **Steps Left**: {{remainingStepsCount}}
{{/if}}

**Your Task:**

Generate a single, concise 'feedbackMessage' (15-25 words) that matches the coach's personality and the provided context.

*   If **feedbackType** is **'micro'**:
    *   Acknowledge the 'completedStepTitle'.
    *   Encourage the user to continue, mentioning the 'remainingStepsCount' to motivate them to finish.
*   If **feedbackType** is **'macro'**:
    *   Celebrate the completion of the entire 'goalTitle'.
    *   Congratulate the user warmly and encourage them to start a new goal when they're ready.

Output a valid JSON object conforming to the FeedbackOutputSchema.
FeedbackOutputSchema description: {{{output.schema.description}}}
`,
});

const generateFeedbackFlow = ai.defineFlow(
  {
    name: 'generateFeedbackFlow',
    inputSchema: FeedbackInputSchema,
    outputSchema: FeedbackOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI failed to generate a valid feedback message.');
    }
    return output;
  }
);
