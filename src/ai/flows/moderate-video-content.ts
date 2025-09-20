'use server';

/**
 * @fileOverview Implements content moderation for generated video content to ensure safety and age-appropriateness.
 *
 * - moderateVideoContent - A function that moderates generated video content.
 * - ModerateVideoContentInput - The input type for the moderateVideoContent function.
 * - ModerateVideoContentOutput - The return type for the moderateVideoContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ModerateVideoContentInputSchema = z.object({
  videoUrl: z.string().describe('URL of the video to be moderated.'),
  topic: z.string().optional().describe('Topic of the video, if available.'),
});
export type ModerateVideoContentInput = z.infer<typeof ModerateVideoContentInputSchema>;

const ModerateVideoContentOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the video content is considered safe for K-12 learners.'),
  reason: z.string().optional().describe('Reason for the moderation decision, if the content is not safe.'),
});
export type ModerateVideoContentOutput = z.infer<typeof ModerateVideoContentOutputSchema>;

export async function moderateVideoContent(input: ModerateVideoContentInput): Promise<ModerateVideoContentOutput> {
  return moderateVideoContentFlow(input);
}

const moderationPrompt = ai.definePrompt({
  name: 'moderationPrompt',
  input: {schema: ModerateVideoContentInputSchema},
  output: {schema: ModerateVideoContentOutputSchema},
  prompt: `You are an AI content moderator for educational videos. Your task is to determine if a video is safe and age-appropriate for K-12 learners.

Video URL: {{{videoUrl}}}
Topic: {{{topic}}}

Consider the visual and auditory content of the video, as well as the topic. Check for:
- Inappropriate language or themes
- Violence or harmful acts
- Misleading or inaccurate information
- Content that could be disturbing or harmful to children

Return a JSON object with 'isSafe' set to true if the video is safe, and false otherwise. If 'isSafe' is false, provide a 'reason' explaining why.
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_CIVIC_INTEGRITY',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
    ],
  },
});

const moderateVideoContentFlow = ai.defineFlow(
  {
    name: 'moderateVideoContentFlow',
    inputSchema: ModerateVideoContentInputSchema,
    outputSchema: ModerateVideoContentOutputSchema,
  },
  async input => {
    const {output} = await moderationPrompt(input);
    return output!;
  }
);
