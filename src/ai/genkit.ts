import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI()],
  models: {
    'gemini-pro': {
      path: 'gemini-pro',
    },
  },
  model: 'gemini-pro',
});
