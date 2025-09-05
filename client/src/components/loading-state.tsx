import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from "react";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Processing your document..." }: LoadingStateProps) {
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("Analyzing document structure...");

  useEffect(() => {
    const statusMessages = [
      "Analyzing document structure...",
      "Reading document content...",
      "Extracting data using AI...",
      "Formatting results...",
      "Almost done..."
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = Math.min(prev + Math.random() * 15, 95);
        
        // Update status message based on progress
        const messageIndex = Math.floor((newProgress / 100) * statusMessages.length);
        if (messageIndex !== currentIndex && messageIndex < statusMessages.length) {
          currentIndex = messageIndex;
          setStatusMessage(statusMessages[messageIndex]);
        }
        
        return newProgress;
      });
    }, 800);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card data-testid="loading-section">
      <CardContent className="p-8 text-center">
        <div className="mb-4">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">{message}</h3>
        <p className="text-muted-foreground mb-6">
          Our AI is reading your document and extracting the requested data
        </p>
        <div className="max-w-md mx-auto">
          <Progress value={progress} className="mb-2" data-testid="progress-bar" />
          <p className="text-sm text-muted-foreground" data-testid="status-message">
            {statusMessage}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
