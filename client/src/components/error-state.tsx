import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, MessageCircle } from "lucide-react";

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
  onContactSupport?: () => void;
}

export function ErrorState({ 
  message = "We couldn't process your document. Please check that it's a valid PDF or image file and try again.",
  onRetry,
  onContactSupport
}: ErrorStateProps) {
  return (
    <Card className="border-destructive" data-testid="error-section">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 bg-destructive rounded-full flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-destructive-foreground" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-destructive mb-2">Processing Failed</h3>
            <p className="text-foreground mb-4" data-testid="error-message">
              {message}
            </p>
            <div className="flex space-x-3">
              <Button
                onClick={onRetry}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="retry-button"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              {onContactSupport && (
                <Button
                  variant="ghost"
                  onClick={onContactSupport}
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="contact-support-button"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Contact Support
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
