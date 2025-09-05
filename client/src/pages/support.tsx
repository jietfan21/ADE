import { useState } from "react";
import { Link } from "wouter";
import { FileText, ArrowLeft, Mail, Send, Check } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Support() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) {
      toast({
        title: "Message required",
        description: "Please provide details about what you need help with.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      await apiRequest("POST", "/api/support", {
        email: email.trim() || null,
        message: message.trim(),
      });

      setIsSubmitted(true);
      toast({
        title: "Message sent successfully!",
        description: "We'll get back to you as soon as possible.",
      });
    } catch (error) {
      toast({
        title: "Failed to send message",
        description: "Please try again or contact us directly at 321ballislifeballislife@gmail.com",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background dark">
        {/* Header */}
        <header className="bg-card border-b border-border shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/">
                <div className="flex items-center space-x-3 cursor-pointer">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <FileText className="text-primary-foreground text-sm" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-foreground">AutoData Extract</h1>
                    <p className="text-xs text-muted-foreground">Extract structured data intelligently</p>
                  </div>
                </div>
              </Link>
              <Link href="/">
                <Button variant="ghost" className="flex items-center space-x-2" data-testid="button-back-home">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Home</span>
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="text-center">
            <CardContent className="pt-12 pb-12">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-4">Message Sent Successfully!</h1>
              <p className="text-muted-foreground mb-6">
                Thank you for reaching out. We've received your message and will get back to you as soon as possible.
              </p>
              <Link href="/">
                <Button data-testid="button-back-to-home">Back to Home</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background dark">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/">
              <div className="flex items-center space-x-3 cursor-pointer">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <FileText className="text-primary-foreground text-sm" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">AutoData Extract</h1>
                  <p className="text-xs text-muted-foreground">Extract structured data intelligently</p>
                </div>
              </div>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="flex items-center space-x-2" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Home</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Get <span className="text-primary">Support</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Need help with document processing? We're here to assist you.
          </p>
        </div>

        {/* Contact Form */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-foreground">Send us a message</h2>
            <p className="text-muted-foreground">
              Tell us what you need help with and we'll get back to you as soon as possible.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">
                  Email Address <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background"
                  data-testid="input-email"
                />
                <p className="text-xs text-muted-foreground">
                  Provide your email if you'd like us to respond directly to you.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-foreground">
                  How can we help you? <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="message"
                  placeholder="Describe your issue or question in detail..."
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="bg-background resize-none"
                  required
                  data-testid="input-message"
                />
                <p className="text-xs text-muted-foreground">
                  Please be as specific as possible so we can provide the best assistance.
                </p>
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isSubmitting}
                data-testid="button-send-message"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Additional Contact Info */}
        <div className="mt-8 text-center">
          <p className="text-muted-foreground">
            You can also reach us directly at{" "}
            <a
              href="mailto:321ballislifeballislife@gmail.com"
              className="text-primary hover:underline"
              data-testid="link-email-direct"
            >
              321ballislifeballislife@gmail.com
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}