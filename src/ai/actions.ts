
'use server';

/**
 * @fileoverview This file exports server-side AI actions to be used safely in client components.
 */

import {
  generateActionPlan,
} from './flows/personalized-action-plan-generation';
import type { ActionPlanInput, ActionPlanOutput } from '@/lib/types';
import { generateFeedback } from './flows/feedback-generation';
import type { FeedbackInput, FeedbackOutput } from '@/lib/types';


export async function generateActionPlanAction(
  input: ActionPlanInput
): Promise<ActionPlanOutput> {
  return await generateActionPlan(input);
}

export async function generateFeedbackAction(
  input: FeedbackInput
): Promise<FeedbackOutput> {
  return await generateFeedback(input);
}
