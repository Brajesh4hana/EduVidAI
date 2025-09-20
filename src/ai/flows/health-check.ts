'use server';

/**
 * @fileOverview A simple flow to check the health of the Gemini API connection.
 *
 * - healthCheck - A function that sends a simple request to the AI model.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export async function healthCheck(): Promise<string> {
  return healthCheckFlow();
}

const healthCheckFlow = ai.defineFlow(
  {
    name: 'healthCheckFlow',
    inputSchema: z.void(),
    outputSchema: z.string(),
  },
  async () => {
    try {
      const { output } = await ai.generate({
        prompt: 'Hi',
      });
      return output || 'No response text.';
    } catch (error) {
      console.error('Health check failed:', error);
      throw new Error('Failed to connect to the AI service.');
    }
  }
);
