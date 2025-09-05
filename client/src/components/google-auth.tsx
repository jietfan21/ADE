import { useState } from 'react';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';

interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

interface GoogleAuthProps {
  onSuccess: (user: GoogleUser) => void;
  onError: (error: string) => void;
}

export function GoogleAuth({ onSuccess, onError }: GoogleAuthProps) {
  const [isLoading, setIsLoading] = useState(false);

  const parseJwt = (token: string): any => {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
      console.error('Failed to parse JWT token:', e);
      return null;
    }
  };

  const handleGoogleSuccess = (credentialResponse: CredentialResponse) => {
    setIsLoading(true);
    
    try {
      if (!credentialResponse.credential) {
        throw new Error('No credential received from Google');
      }

      const userInfo = parseJwt(credentialResponse.credential);
      
      if (!userInfo) {
        throw new Error('Failed to parse user information');
      }

      const user: GoogleUser = {
        id: userInfo.sub,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
      };

      onSuccess(user);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      onError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    setIsLoading(false);
    onError('Google sign-in was cancelled or failed');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin mr-2" />
        <span className="text-muted-foreground">Signing in...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        size="large"
        theme="outline"
        shape="rectangular"
        text="signin_with"
        useOneTap={false}
        data-testid="google-login-button"
      />
      <p className="text-xs text-muted-foreground text-center">
        Sign in securely with your Google account
      </p>
    </div>
  );
}