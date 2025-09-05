import { Link } from "wouter";
import { Check, FileText, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Pricing() {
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Simple, Transparent <span className="text-primary">Pricing</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that fits your document processing needs. Start free and scale as you grow.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Plan */}
          <Card className="relative border-2 border-border hover:border-primary/50 transition-all duration-200">
            <CardHeader className="pb-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-foreground mb-2">Free</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-foreground">$0</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <p className="text-muted-foreground">Perfect for trying out our service</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">10 documents per month</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">PDF & Image support</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">Custom output formats</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">CSV/XLSX export</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">AI-powered extraction</span>
                </div>
              </div>
              
              <Link href="/">
                <Button className="w-full" variant="outline" data-testid="button-get-started-free">
                  Get Started Free
                </Button>
              </Link>
              
              <p className="text-xs text-center text-muted-foreground">
                No credit card required
              </p>
            </CardContent>
          </Card>

          {/* Starter Plan */}
          <Card className="relative border-2 border-primary shadow-lg transform scale-105">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                Most Popular
              </div>
            </div>
            <CardHeader className="pb-6 pt-8">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-foreground mb-2">Starter</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-foreground">$9</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <p className="text-muted-foreground">~$0.09 per document</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">100 documents per month</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">PDF & Image support</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">Custom output formats</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">CSV/XLSX export</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">AI-powered extraction</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">Priority support</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-foreground">Batch processing</span>
                </div>
              </div>
              
              <Button className="w-full" data-testid="button-upgrade-starter">
                Upgrade to Starter
              </Button>
              
              <p className="text-xs text-center text-muted-foreground">
                Cancel anytime
              </p>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-8">Frequently Asked Questions</h2>
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-left">
              <h3 className="font-semibold text-foreground mb-2">What file formats do you support?</h3>
              <p className="text-muted-foreground">We support PDF documents and all major image formats (JPG, PNG, TIFF, etc.).</p>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-foreground mb-2">How accurate is the data extraction?</h3>
              <p className="text-muted-foreground">Our AI-powered extraction typically achieves 90-95% accuracy on standard documents. You can also edit and correct any data before export.</p>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-foreground mb-2">Can I cancel my subscription anytime?</h3>
              <p className="text-muted-foreground">Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your current billing period.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}