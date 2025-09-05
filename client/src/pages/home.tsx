import { useState } from "react";
import { Link } from "wouter";
import { FileUpload } from "@/components/file-upload";
import { DataTable } from "@/components/data-table";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { AuthModal } from "@/components/auth-modal";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { processDocument } from "@/lib/api";
import { CheckCircle, FileText, Table, BarChart3, CreditCard } from "lucide-react";
import type { ProcessDocumentResponse } from "@shared/schema";

interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

type ProcessingState = 'idle' | 'processing' | 'completed' | 'error';

interface ProcessingResult extends ProcessDocumentResponse {
  error?: string;
  savedFormatId?: string;
  formatDescription?: string;
}

export default function Home() {
  const [state, setState] = useState<ProcessingState>('idle');
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [user, setUser] = useState<GoogleUser | null>(null);
  const { toast } = useToast();

  const handleProcessDocument = async (files: File[], formatDescription: string, savedFormatId?: string) => {
    setState('processing');
    setResult(null);

    try {
      const response = await processDocument(files, formatDescription, savedFormatId);
      setResult({
        ...response,
        savedFormatId,
        formatDescription,
      });
      setState('completed');
      
      toast({
        title: "Documents processed successfully!",
        description: `Extracted ${response.recordCount} records from ${files.length} file${files.length > 1 ? 's' : ''} in ${response.processingTime.toFixed(1)} seconds`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      setResult({ ...result, error: errorMessage } as ProcessingResult);
      setState('error');
      
      toast({
        title: "Processing failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleRetry = () => {
    setState('idle');
    setResult(null);
  };

  const handleProcessAnother = () => {
    setState('idle');
    setResult(null);
  };

  const handleContactSupport = () => {
    window.open('mailto:support@autodataextract.com?subject=Document Processing Issue', '_blank');
  };

  const handleSignIn = () => {
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = (googleUser: GoogleUser) => {
    setUser(googleUser);
    toast({
      title: "Welcome!",
      description: `Signed in as ${googleUser.name}`,
    });
  };

  const handleSignOut = () => {
    setUser(null);
    toast({
      title: "Signed out",
      description: "You have been signed out successfully",
    });
  };

  const handleDataUpdate = (data: Array<Record<string, any>>, columns: string[]) => {
    if (result) {
      setResult({
        ...result,
        extractedData: data,
        columns: columns,
        recordCount: data.length
      });
    }
  };

  return (
    <div className="min-h-screen bg-background dark">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="text-primary-foreground text-sm" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">AutoData Extract</h1>
                <p className="text-xs text-muted-foreground">Extract structured data intelligently</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/pricing">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-pricing">
                  Pricing
                </span>
              </Link>
              <Link href="/support">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-support">
                  Support
                </span>
              </Link>
              {user ? (
                <div className="flex items-center space-x-3">
                  <img 
                    src={user.picture} 
                    alt={user.name}
                    className="w-8 h-8 rounded-full border border-border"
                  />
                  <span className="text-sm font-medium text-foreground">{user.name}</span>
                  <button 
                    className="text-muted-foreground hover:text-foreground text-sm"
                    data-testid="button-sign-out"
                    onClick={handleSignOut}
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button 
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors"
                  data-testid="button-sign-in"
                  onClick={handleSignIn}
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Transform Documents into{" "}
            <span className="text-primary">Structured Data</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Upload any PDF or image document and get clean, structured data extracted automatically using advanced AI vision technology.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>PDF & Image Support</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Custom Output Formats</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>CSV/XLSX Export</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>AI-Powered Extraction</span>
            </div>
          </div>
        </div>

        {/* Processing Interface */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Upload Section */}
          <FileUpload
            onProcessDocument={handleProcessDocument}
            isProcessing={state === 'processing'}
          />

          {/* Instructions Section */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold text-foreground mb-6">How it works</h2>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold text-sm">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Upload your document</h3>
                    <p className="text-sm text-muted-foreground">
                      Choose any PDF or image file containing the data you want to extract
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold text-sm">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Describe the output</h3>
                    <p className="text-sm text-muted-foreground">
                      Tell us what data to extract and how to organize it in columns
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold text-sm">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Get structured data</h3>
                    <p className="text-sm text-muted-foreground">
                      View results in a clean table and download as CSV or Excel
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold text-foreground mb-3">Popular use cases:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <CreditCard className="w-4 h-4 text-green-500" />
                    <span>Invoice data extraction</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Table className="w-4 h-4 text-blue-500" />
                    <span>Table digitization</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-purple-500" />
                    <span>Form data capture</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <BarChart3 className="w-4 h-4 text-orange-500" />
                    <span>Report data mining</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dynamic Content Based on State */}
        {state === 'processing' && (
          <LoadingState />
        )}

        {state === 'completed' && result && !result.error && (
          <DataTable
            data={result.extractedData}
            columns={result.columns}
            recordCount={result.recordCount}
            processingTime={result.processingTime}
            onProcessAnother={handleProcessAnother}
            savedFormatId={result.savedFormatId}
            formatDescription={result.formatDescription}
            onDataUpdate={handleDataUpdate}
          />
        )}

        {state === 'error' && (
          <ErrorState
            message={result?.error}
            onRetry={handleRetry}
            onContactSupport={handleContactSupport}
          />
        )}

        {/* Auth Modal */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex justify-center">
            <div className="text-center">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <FileText className="text-primary-foreground text-sm" />
                </div>
                <span className="text-xl font-bold text-foreground">AutoData Extract</span>
              </div>
              <p className="text-muted-foreground mb-4 max-w-md">
                Transform any document into structured data using advanced AI vision technology. 
                Fast, accurate, and easy to use.
              </p>
            </div>
            
          </div>
          
          <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-muted-foreground text-sm">
              © 2024 AutoData Extract. All rights reserved.
            </p>
            <p className="text-muted-foreground text-sm mt-4 md:mt-0">
              Built with ❤️ using OpenAI GPT-5 Vision
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
