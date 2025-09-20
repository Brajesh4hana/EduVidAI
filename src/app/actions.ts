"use server";

import { generateEducationalVideo } from "@/ai/flows/generate-educational-video";
import { moderateVideoContent } from "@/ai/flows/moderate-video-content";
import { healthCheck as apiHealthCheck } from "@/ai/flows/health-check";
import { summarizeLessonExtract as apiSummarizeLessonExtract } from "@/ai/flows/summarize-lesson-extract";
import type { GenerateEducationalVideoOutput } from "@/ai/flows/generate-educational-video";
import type { ModerateVideoContentOutput } from "@/ai/flows/moderate-video-content";
import type { HealthCheckOutput } from "@/ai/flows/health-check";
import type { SummarizeLessonExtractOutput } from "@/ai/flows/summarize-lesson-extract";

interface VideoResult {
  video: GenerateEducationalVideoOutput;
  moderation: ModerateVideoContentOutput;
}

export async function generateAndModerateVideo(input: {
  lessonExtract: string;
  imageDiagram?: string; // base64 data URI
}): Promise<VideoResult> {
  try {
    const videoResult = await generateEducationalVideo({
      lessonExtract: input.lessonExtract,
      imageDiagram: input.imageDiagram,
    });

    // Moderation might need adjustment if it relies on video content,
    // but for now we'll moderate based on the URL and topic.
    const moderationResult = await moderateVideoContent({
      videoUrl: videoResult.videoUrl, // Passing the URL for moderation context
      topic: videoResult.topic,
    });

    return {
      video: videoResult,
      moderation: moderationResult,
    };
  } catch (error) {
    console.error("Error generating or moderating video:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to process video: ${error.message}`);
    }
    throw new Error("An unknown error occurred during video processing.");
  }
}

export async function healthCheck(): Promise<HealthCheckOutput> {
    try {
        const result = await apiHealthCheck();
        return result;
    } catch (error) {
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        console.error("Health check failed in action:", message);
        throw new Error(message);
    }
}

export async function summarizeLessonExtract(lessonExtract: string): Promise<SummarizeLessonExtractOutput> {
    try {
        const result = await apiSummarizeLessonExtract({ lessonExtract });
        return result;
    } catch (error) {
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        console.error("Summarization failed in action:", message);
        throw new Error(message);
    }
}
