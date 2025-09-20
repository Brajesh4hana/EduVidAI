# EduVidAI: AI-Powered Educational Video Generator

## Project Summary

EduVidAI is a web application that leverages generative AI to automatically create short, 3D educational videos from text. It is designed to assist educators and content creators by transforming lesson extracts into engaging visual content suitable for K-12 learners.

### Features & Functionality

1.  **AI-Powered Summarization**: Users can input a piece of educational text, which the application summarizes into a concise video script using an AI model.
2.  **Text-to-Video Generation**: The generated script, along with an optional user-uploaded image for context, is sent to a powerful AI video model to produce a 3D animated video.
3.  **Content Moderation**: Before displaying the final video, it undergoes an AI-powered safety check to ensure the content is appropriate for its intended young audience.
4.  **Interactive UI**: A clean, two-panel interface allows users to input text, manage the generation process, and view the final video, with clear status updates and error handling throughout.

### Technologies Used

-   **Frontend**: Built with Next.js, React, and TypeScript for a modern, type-safe web experience.
-   **Styling**: Styled using Tailwind CSS and the ShadCN UI component library for a responsive and aesthetically pleasing design.
-   **Generative AI**: Powered by **Genkit**, a GenAI orchestration framework, interacting with Google's AI models:
    -   `gemini-2.5-flash` for text summarization and moderation tasks.
    -   `veo-2.0-generate-001` for the core text-to-video generation.
-   **Deployment**: The application is configured for easy deployment on Firebase App Hosting.

### Findings & Learnings

-   **Robust Error Handling is Crucial**: AI and other asynchronous operations can fail in unpredictable ways. Implementing clear, user-facing error messages (e.g., for missing API keys or failed model responses) is essential for a good user experience.
-   **Optimizing Data Transfer**: Initially, sending the generated video as a large Base64 string from the server to the client was unreliable and caused crashes. The more robust solution was to pass the secure video URL and API key directly to the client, allowing the browser to handle the download, which significantly improved stability.
-   **Iterative Prompt Engineering**: The quality of AI output is directly tied to the quality of the prompts. Refining prompts to be more specific (e.g., "summarize for an educational video script") and adding fallback or default prompts created a more resilient and predictable system.
