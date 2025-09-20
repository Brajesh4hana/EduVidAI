'use server';

/**
 * @fileOverview Flow to generate a 3D educational video from text and image inputs.
 *
 * - generateEducationalVideo - A function that handles the video generation process.
 * - GenerateEducationalVideoInput - The input type for the generateEducationalVideo function.
 * - GenerateEducationalVideoOutput - The return type for the generateEducationalVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type {GenerateRequestPart} from '@genkit-ai/googleai';

const GenerateEducationalVideoInputSchema = z.object({
  lessonExtract: z.string().describe('The lesson extract text.'),
  imageDiagram: z
    .string()
    .optional()
    .describe(
      "An image or diagram related to the lesson extract, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateEducationalVideoInput = z.infer<
  typeof GenerateEducationalVideoInputSchema
>;

const GenerateEducationalVideoOutputSchema = z.object({
  videoUrl: z.string().describe('URL of the generated video.'),
  topic: z.string().describe('Detected topic of the video.'),
  duration: z.number().describe('Duration of the video in seconds.'),
  apiKey: z.string().describe('API key for accessing the video URL.'),
});
export type GenerateEducationalVideoOutput = z.infer<
  typeof GenerateEducationalVideoOutputSchema
>;

export async function generateEducationalVideo(
  input: GenerateEducationalVideoInput
): Promise<GenerateEducationalVideoOutput> {
  return generateEducationalVideoFlow(input);
}

const generateVideoPrompt = ai.definePrompt({
  name: 'generateVideoPrompt',
  input: {schema: GenerateEducationalVideoInputSchema},
  output: {schema: z.string().nullable()},
  prompt: `You are an AI video script writer for K-12 educational content. You will receive a lesson summary and optionally an image related to the lesson.
Your task is to generate a concise video prompt that describes a 3D educational video explaining the concept. The video should be engaging and easy to understand for K-12 learners. The video should be between 5 and 8 seconds long.

Lesson Summary: {{{lessonExtract}}}
{{#if imageDiagram}}
Based on the provided lesson summary and the image, generate a prompt for a video.
Image/Diagram: {{media url=imageDiagram}}
{{/if}}

Video Prompt:`,
});

const generateEducationalVideoFlow = ai.defineFlow(
  {
    name: 'generateEducationalVideoFlow',
    inputSchema: GenerateEducationalVideoInputSchema,
    outputSchema: GenerateEducationalVideoOutputSchema,
  },
  async input => {
    const {output} = await generateVideoPrompt(input);

    const videoPrompt =
      output || 'A 3D animated video explaining a cube for a 6th-grade student, showing its faces, edges, and vertices.';

    const promptParts: GenerateRequestPart[] = [{text: videoPrompt}];
    if (input.imageDiagram) {
      promptParts.push({
        media: {
          contentType: input.imageDiagram.substring(
            5,
            input.imageDiagram.indexOf(';base64')
          ),
          url: input.imageDiagram,
        },
      });
    }

    let {operation} = await ai.generate({
      model: 'googleai/veo-2.0-generate-001',
      prompt: promptParts,
      config: {
        durationSeconds: 8,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Video generation failed to start. Please try again.');
    }

    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('Failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find(p => !!p.media);
    if (!video || !video.media) {
      throw new Error('The AI model did not return a video. Please try again.');
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY_NOT_SET: The GEMINI_API_KEY environment variable is not configured on the server.');
    }

    return {
      videoUrl: video.media.url,
      topic: 'Educational Video',
      duration: 8,
      apiKey: apiKey,
    };
  }
);
