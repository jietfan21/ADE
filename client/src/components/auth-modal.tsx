import { useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { GoogleAuth } from './google-auth';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Shield, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: GoogleUser) => void;
}

export function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const { toast } = useToast();

  const handleAuthSuccess = (user: GoogleUser) => {
    toast({
      title: "Welcome!",
      description: `Successfully signed in as ${user.name}`,
    });
    onAuthSuccess(user);
    onClose();
  };

  const handleAuthError = (error: string) => {
    toast({
      title: "Authentication failed",
      description: error,
      variant: "destructive",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md dark">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold text-foreground">
              Sign in to AutoData Extract
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-6 w-6 p-0"
              data-testid="button-close-auth-modal"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Benefits Section */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-foreground">Save your extraction formats</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-foreground">Track your document processing history</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-foreground">Access advanced features</span>
            </div>
          </div>

          {/* Google Auth Section */}
          <div className="border-t pt-6">
            <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
              <GoogleAuth
                onSuccess={handleAuthSuccess}
                onError={handleAuthError}
              />
            </GoogleOAuthProvider>
          </div>

          {/* Security Notice */}
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-start space-x-2">
              <Shield className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">
                  Your privacy is protected. We only access basic profile information to create your account.
                  No documents are stored permanently unless you choose to save extraction formats.
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}