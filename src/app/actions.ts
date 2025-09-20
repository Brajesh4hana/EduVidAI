"use server";

import { generateEducationalVideo } from "@/ai/flows/generate-educational-video";
import { moderateVideoContent } from "@/ai/flows/moderate-video-content";
import { healthCheck as apiHealthCheck } from "@/ai/flows/health-check";
import type { GenerateEducationalVideoOutput } from "@/ai/flows/generate-educational-video";
import type { ModerateVideoContentOutput } from "@/ai/flows/moderate-video-content";
import type { HealthCheckOutput } from "@/ai/flows/health-check";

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

    const moderationResult = await moderateVideoContent({
      videoUrl: videoResult.videoUrl,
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

interface HealthCheckResult {
  ok: boolean;
  message: string;
  model?: string;
}

export async function healthCheck(): Promise<HealthCheckResult> {
    try {
        const result = await apiHealthCheck();
        return { ok: true, message: "Successfully connected to AI service.", model: result.model };
    } catch (error) {
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        return { ok: false, message };
    }
}
