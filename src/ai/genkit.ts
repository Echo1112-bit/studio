import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiVersion: 'v1',
      location: 'us-central1',
    }),
  ],
  model: 'gemini-pro',
});
