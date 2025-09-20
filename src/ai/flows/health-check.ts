'use server';

/**
 * @fileOverview A simple flow to check the health of the Gemini API connection.
 *
 * - healthCheck - A function that sends a simple request to the AI model.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const HealthCheckOutputSchema = z.object({
  message: z.string(),
  model: z.string(),
});
export type HealthCheckOutput = z.infer<typeof HealthCheckOutputSchema>;


export async function healthCheck(): Promise<HealthCheckOutput> {
  return healthCheckFlow();
}

const healthCheckFlow = ai.defineFlow(
  {
    name: 'healthCheckFlow',
    inputSchema: z.void(),
    outputSchema: HealthCheckOutputSchema,
  },
  async () => {
    try {
      const { output, usage } = await ai.generate({
        prompt: 'Hi, greet me in Hindi',
      });
      return {
        message: output || 'No response text.',
        model: usage?.model || 'googleai/gemini-2.5-flash',
      };
    } catch (error) {
      console.error('Health check failed:', error);
      throw new Error('Failed to connect to the AI service.');
    }
  }
);
