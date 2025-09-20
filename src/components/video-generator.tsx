"use client";

import { useState, useRef, useEffect, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { Upload, X, Loader2, Video, AlertCircle, Paperclip, Wifi, WifiOff, Pilcrow, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { generateAndModerateVideo, healthCheck, summarizeLessonExtract } from "@/app/actions";
import type { GenerateEducationalVideoOutput } from "@/ai/flows/generate-educational-video";
import type { ModerateVideoContentOutput } from "@/ai/flows/moderate-video-content";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Separator } from "./ui/separator";

interface VideoResult {
  video: GenerateEducationalVideoOutput;
  moderation: ModerateVideoContentOutput;
}

type ApiStatus = 'pending' | 'healthy' | 'unhealthy';

export function VideoGenerator() {
  const { toast } = useToast();
  const [lesson, setLesson] = useState("");
  const [summary, setSummary] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressMessage, setProgressMessage] = useState("");
  const [result, setResult] = useState<VideoResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<ApiStatus>('pending');
  const [apiMessage, setApiMessage] = useState<string | null>(null);
  const [connectedModel, setConnectedModel] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const isLoading = isSummarizing || isGenerating;

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const status = await healthCheck();
        setApiStatus('healthy');
        setApiMessage(status.message);
        setConnectedModel(status.model);
      } catch (error) {
        setApiStatus('unhealthy');
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        setApiMessage(errorMessage);
        toast({
            variant: "destructive",
            title: "AI Service Unreachable",
            description: "Could not connect to the AI service. Please try again later.",
        });
      }
    };
    checkApiStatus();
  }, [toast]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: "destructive",
          title: "Image too large",
          description: "Please select an image smaller than 4MB.",
        });
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSummarize = async () => {
    if (!lesson.trim()) {
      toast({
        variant: "destructive",
        title: "Missing lesson extract",
        description: "Please provide a lesson extract to summarize.",
      });
      return;
    }
    setIsSummarizing(true);
    setError(null);
    setSummary("");
    setResult(null);
    try {
      const response = await summarizeLessonExtract(lesson);
      setSummary(response.summary);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Summarization Failed",
        description: errorMessage,
      });
    } finally {
      setIsSummarizing(false);
    }
  };


  const handleGenerateVideo = async (e: FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) {
      toast({
        variant: "destructive",
        title: "Missing summary",
        description: "Please generate a summary before creating a video.",
      });
      return;
    }

    setIsGenerating(true);
    setError(null);
    setResult(null);
    setProgressMessage("Generating video script...");

    try {
      const imageBase64 = imageFile ? await fileToBase64(imageFile) : undefined;
      
      setProgressMessage("Generating video, this can take up to 2 minutes...");

      const response = await generateAndModerateVideo({
        lessonExtract: summary,
        imageDiagram: imageBase64,
      });

      setProgressMessage("Moderating video content...");
      
      setResult(response);

    } catch (error) {
      let errorMessage = "An unknown error occurred.";
      if (error instanceof Error) {
          if (error.message.includes('GEMINI_API_KEY_NOT_SET')) {
              errorMessage = "The GEMINI_API_KEY is not set on the server. Please configure this environment variable to generate videos.";
          } else {
              errorMessage = error.message;
          }
      }
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Video Generation Failed",
        description: errorMessage,
      });
      console.error(error);
    } finally {
      setIsGenerating(false);
      setProgressMessage("");
    }
  };
  
  const handleLessonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLesson(e.target.value);
    setSummary("");
    setError(null);
    setResult(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create an Educational Video</CardTitle>
          <CardDescription>
            Provide a lesson snippet, summarize it for a video script, and then generate the video.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow grid gap-4">
            {apiStatus === 'unhealthy' && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Connection Error</AlertTitle>
                    <AlertDescription>
                        Could not connect to the AI video generation service. Please try again later.
                    </AlertDescription>
                </Alert>
            )}
            <div className="grid gap-2">
              <Label htmlFor="lesson-extract" className="flex items-center gap-2"><Pilcrow /> Lesson / Page Extract</Label>
              <Textarea
                id="lesson-extract"
                placeholder="e.g., The mitochondria is the powerhouse of the cell..."
                rows={8}
                value={lesson}
                onChange={handleLessonChange}
                disabled={isLoading || apiStatus !== 'healthy'}
                className="resize-none"
              />
            </div>

            <div className="flex items-center gap-2">
                <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleSummarize} 
                    disabled={isLoading || !lesson.trim() || apiStatus !== 'healthy'}>
                        {isSummarizing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Summarize for Video
                </Button>
                {imagePreview ? (
                  <div className="relative h-10 w-16 rounded-md border p-1">
                    <Image src={imagePreview} alt="Image preview" fill className="object-contain" />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -right-2 -top-2 h-5 w-5 rounded-full z-10"
                      onClick={removeImage}
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isLoading || apiStatus !== 'healthy'}
                        aria-label="Upload image"
                        >
                        <Paperclip className="h-5 w-5" />
                    </Button>
                )}
                 <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/png, image/jpeg, image/gif"
                    disabled={isLoading}
                />
            </div>
            
            {summary && (
              <div className="grid gap-2">
                <Label htmlFor="summary" className="flex items-center gap-2"><Sparkles className="text-accent"/> AI Generated Summary</Label>
                 <div className="p-3 rounded-md border bg-slate-50 text-sm text-slate-700">
                    {summary}
                </div>
              </div>
            )}
        </CardContent>
        <Separator className="my-4" />
        <CardFooter className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {apiStatus === 'pending' && <><Loader2 className="h-4 w-4 animate-spin" /><span>Checking...</span></>}
                {apiStatus === 'healthy' && apiMessage && (
                    <div className="flex items-center gap-2" title={`Connected to ${connectedModel}`}>
                        <Wifi className="h-4 w-4 text-green-500" />
                        <span>{apiMessage}</span>
                    </div>
                )}
                {apiStatus === 'unhealthy' && <><WifiOff className="h-4 w-4 text-red-500" /><span>Connection failed</span></>}
            </div>
            <Button
                type="button"
                onClick={handleGenerateVideo}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
                size="lg"
                disabled={isGenerating || !summary || apiStatus !== 'healthy'}
            >
                {isGenerating ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                </>
                ) : (
                "Generate Video"
                )}
            </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Video /> Generated Video</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center aspect-video bg-slate-100 dark:bg-slate-900 rounded-b-lg">
          {isGenerating && (
            <div className="flex flex-col items-center gap-4 text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-semibold text-lg font-headline">{progressMessage}</p>
              <p className="text-muted-foreground">Please keep this page open.</p>
            </div>
          )}

          {!isGenerating && error && (
            <div className="rounded-md border border-destructive bg-destructive/10 p-4 text-destructive w-full">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-8 w-8 flex-shrink-0" />
                  <div>
                    <h3 className="font-bold font-headline">Video Generation Failed</h3>
                    <p className="text-sm mt-1">{error}</p>
                  </div>
                </div>
              </div>
          )}

          {!isGenerating && !error && result && (
            result.moderation.isSafe ? (
              <div className="w-full h-full overflow-hidden rounded-md">
                <video src={`${result.video.videoUrl}&key=${result.video.apiKey}`} controls autoPlay loop className="aspect-video h-full w-full object-contain" />
              </div>
            ) : (
              <div className="rounded-md border border-destructive bg-destructive/10 p-4 text-destructive w-full">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-8 w-8 flex-shrink-0" />
                  <div>
                    <h3 className="font-bold font-headline">Content Moderation Failed</h3>
                    <p>The video was flagged as potentially unsafe.</p>
                    <p className="text-sm mt-1"><span className="font-semibold">Reason:</span> {result.moderation.reason}</p>
                  </div>
                </div>
              </div>
            )
          )}

          {!isGenerating && !result && !error && (
            <div className="text-center text-muted-foreground">
              <Video className="h-16 w-16 mx-auto" />
              <p className="mt-2">Your generated video will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
