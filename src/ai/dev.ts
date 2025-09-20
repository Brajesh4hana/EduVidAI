import { config } from 'dotenv';
config();

import '@/ai/flows/moderate-video-content.ts';
import '@/ai/flows/summarize-lesson-extract.ts';
import '@/ai/flows/generate-educational-video.ts';
import '@/ai/flows/health-check.ts';
