"use client";

import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { Upload, X, Loader2, Video, AlertCircle, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { generateAndModerateVideo } from "@/app/actions";
import type { GenerateEducationalVideoOutput } from "@/ai/flows/generate-educational-video";
import type { ModerateVideoContentOutput } from "@/ai/flows/moderate-video-content";

interface VideoResult {
  video: GenerateEducationalVideoOutput;
  moderation: ModerateVideoContentOutput;
}

export function VideoGenerator() {
  const { toast } = useToast();
  const [lesson, setLesson] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<VideoResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!lesson.trim()) {
      toast({
        variant: "destructive",
        title: "Missing lesson extract",
        description: "Please provide a lesson extract to generate a video.",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const imageBase64 = imageFile ? await fileToBase64(imageFile) : undefined;
      const response = await generateAndModerateVideo({
        lessonExtract: lesson,
        imageDiagram: imageBase64,
      });
      setResult(response);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Video Generation Failed",
        description: errorMessage,
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create an Educational Video</CardTitle>
          <CardDescription>
            Provide a snippet of a lesson and optionally a relevant diagram.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
          <CardContent className="flex-grow grid gap-6">
            <div className="grid gap-2">
              <Label htmlFor="lesson-extract">Lesson / Page Extract</Label>
              <Textarea
                id="lesson-extract"
                placeholder="e.g., The mitochondria is the powerhouse of the cell..."
                rows={10}
                value={lesson}
                onChange={(e) => setLesson(e.target.value)}
                disabled={isLoading}
                className="resize-none"
              />
            </div>
            {imagePreview && (
              <div className="relative mx-auto mt-1 h-24 w-full max-w-xs rounded-lg border p-2">
                <Image src={imagePreview} alt="Image preview" fill className="object-contain" />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute -right-2 -top-2 h-6 w-6 rounded-full z-10"
                  onClick={removeImage}
                  aria-label="Remove image"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between items-center">
            <Button
              type="submit"
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90 flex-grow"
              size="lg"
              disabled={isLoading || !lesson}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Video"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="ml-2 flex-shrink-0"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              aria-label="Upload image"
            >
              <Paperclip className="h-5 w-5" />
            </Button>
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
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Video /> Generated Video</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center aspect-video bg-slate-100 dark:bg-slate-900 rounded-b-lg">
          {isLoading && (
            <div className="flex flex-col items-center gap-4 text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-semibold text-lg font-headline">Generating your video...</p>
              <p className="text-muted-foreground">This may take up to a minute.</p>
            </div>
          )}

          {!isLoading && result && (
            result.moderation.isSafe ? (
              <div className="w-full h-full overflow-hidden rounded-md">
                <video src={result.video.videoUrl} controls autoPlay loop className="aspect-video h-full w-full object-contain" />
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

          {!isLoading && !result && (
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
