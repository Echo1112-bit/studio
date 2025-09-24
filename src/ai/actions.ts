'use server';

/**
 * @fileoverview This file exports server-side AI actions to be used safely in client components.
 */

import {
  generateActionPlanStream,
} from './flows/personalized-action-plan-generation';
import type { ActionPlanInput, ActionPlanOutput, DailyPlanInput, DailyPlanOutput } from '@/lib/types';
import { generateFeedback } from './flows/feedback-generation';
import type { FeedbackInput, FeedbackOutput } from '@/lib/types';
import { generateDailyPlanFlow } from './flows/daily-plan-generation';


export async function generateActionPlanAction(
  input: ActionPlanInput
): Promise<ReadableStream<ActionPlanOutput>> {
    // We are creating a new ReadableStream to send to the client.
    const stream = new ReadableStream({
        async start(controller) {
            try {
                // We get the stream from the AI.
                const aiStream = await generateActionPlanStream(input);
                
                // We read from the AI stream and enqueue the data into our client-facing stream.
                for await (const chunk of aiStream) {
                    // This is the critical fix:
                    // We extract the plain, serializable 'output' object from the complex Genkit chunk.
                    if (chunk.output) {
                      controller.enqueue(chunk.output);
                    }
                }
                
                // Once the AI stream is done, we close our stream.
                controller.close();
            } catch (error) {
                console.error('Error in generateActionPlanAction stream:', error);
                // If an error occurs, we close the stream and report the error.
                controller.error(error);
            }
        },
    });

    return stream;
}

export async function generateFeedbackAction(
  input: FeedbackInput
): Promise<FeedbackOutput> {
  return await generateFeedback(input);
}

export async function generateDailyPlanAction(
  input: DailyPlanInput
): Promise<DailyPlanOutput> {
  return await generateDailyPlanFlow(input);
}

    