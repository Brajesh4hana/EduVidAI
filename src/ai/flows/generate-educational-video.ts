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
import * as fs from 'fs';
import {Readable } from 'stream';
import { MediaPart } from 'genkit';
import { GenerateRequestPart } from '@genkit-ai/googleai';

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
  output: {schema: z.string()},
  prompt: `You are an AI video script writer for K-12 educational content. You will receive a lesson extract and optionally an image related to the lesson.
Your task is to generate a concise video prompt that describes a 3D educational video explaining the concept. The video should be engaging and easy to understand for K-12 learners. The video should be between 10 and 15 seconds long.

Lesson Extract: {{{lessonExtract}}}
{{#if imageDiagram}}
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
    const videoPrompt = output || `A 3D educational video about: ${input.lessonExtract}`;

    const promptParts: GenerateRequestPart[] = [{ text: videoPrompt }];
    if (input.imageDiagram) {
        promptParts.push({
            media: {
                contentType: input.imageDiagram.substring(5, input.imageDiagram.indexOf(';base64')),
                url: input.imageDiagram,
            }
        });
    }

    let { operation } = await ai.generate({
      model: 'googleai/veo-3.0-generate-preview',
      prompt: promptParts,
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes. Note that this may take some time, maybe even up to a minute. Design the UI accordingly.
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      // Sleep for 5 seconds before checking again.
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video) {
      throw new Error('Failed to find the generated video');
    }

    // TODO: Implement proper video handling and topic detection.
    // For now, return dummy values.
    return {
      videoUrl: video.media!.url,
      topic: 'Educational Video',
      duration: 10,
    };
  }
);
