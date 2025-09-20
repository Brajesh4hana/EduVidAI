# **App Name**: EduVidAI

## Core Features:

- Input Capture: Accept text-based lesson content and attached image or diagram via dedicated input fields.
- Video Player: Display generated 3D educational videos directly within the app, in a dedicated video player element.
- Video Generation Trigger: Provide a clear 'Generate Video' button to initiate the video creation process.
- Multimodal Reasoning with Gemini: Leverage Gemini 2.5 tool to parse text and interpret images, generating appropriate video prompts based on the inputs.
- 3D Video Generation: Use the Vertex AI Veo model (veo-3.0-generate-001) to create short (10-15 second) 3D educational videos from the generated prompts and input image.
- Metadata Return: Return a JSON response containing the video URL, detected topic, and video duration to the front end.
- Content Moderation: Ensure all generated video content is safe and appropriate for K-12 learners using built-in content moderation tool from Gemini.

## Style Guidelines:

- Primary color: Soft blue (#64B5F6) to evoke a sense of calm and trustworthiness.
- Background color: Very light blue (#E3F2FD) for a clean and uncluttered look.
- Accent color: Yellow-orange (#FFB74D) to draw attention to important elements such as the 'Generate Video' button.
- Body and headline font: 'PT Sans', a humanist sans-serif font known for combining modernity with warmth, is used for both headings and body text.
- Use simple, educational icons relevant to various topics covered in the videos.
- Maintain a clean, intuitive layout that is easy to navigate.
- Subtle animations such as loading spinners during video generation can enhance user experience.