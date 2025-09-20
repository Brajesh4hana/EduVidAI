// Summarize a lesson extract.

'use server';

/**
 * @fileOverview A lesson extract summarization AI agent.
 *
 * - summarizeLessonExtract - A function that handles the lesson extract summarization process.
 * - SummarizeLessonExtractInput - The input type for the summarizeLessonExtract function.
 * - SummarizeLessonExtractOutput - The return type for the summarizeLessonExtract function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeLessonExtractInputSchema = z.object({
  lessonExtract: z
    .string()
    .describe('The lesson extract to be summarized.'),
});
export type SummarizeLessonExtractInput = z.infer<typeof SummarizeLessonExtractInputSchema>;

const SummarizeLessonExtractOutputSchema = z.object({
  summary: z.string().describe('The summary of the lesson extract.'),
});
export type SummarizeLessonExtractOutput = z.infer<typeof SummarizeLessonExtractOutputSchema>;

export async function summarizeLessonExtract(input: SummarizeLessonExtractInput): Promise<SummarizeLessonExtractOutput> {
  return summarizeLessonExtractFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeLessonExtractPrompt',
  input: {schema: SummarizeLessonExtractInputSchema},
  output: {schema: SummarizeLessonExtractOutputSchema},
  prompt: `You are an expert teacher specializing in summarizing lesson extracts.

  You will use this information to summarize the lesson extract, and identify the key information.

  Lesson Extract: {{{lessonExtract}}}`,
});

const summarizeLessonExtractFlow = ai.defineFlow(
  {
    name: 'summarizeLessonExtractFlow',
    inputSchema: SummarizeLessonExtractInputSchema,
    outputSchema: SummarizeLessonExtractOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
