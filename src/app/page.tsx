import { Logo } from "@/components/logo";
import { VideoGenerator } from "@/components/video-generator";

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/50 backdrop-blur-sm px-4 md:px-6">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center p-4 md:p-6">
        <div className="w-full max-w-4xl">
          <VideoGenerator />
        </div>
      </main>
    </div>
  );
}
