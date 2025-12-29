import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, QrCode, Lock, Sparkles, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const UNLOCK_PASSWORD = "premium2024";

export default function PremiumUnlock() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      if (password === UNLOCK_PASSWORD) {
        setIsUnlocked(true);
        toast({
          title: "Premium Unlocked!",
          description: "You now have access to all premium features.",
        });
      } else {
        toast({
          title: "Invalid Password",
          description: "The password you entered is incorrect.",
          variant: "destructive",
        });
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleQRPayment = () => {
    // Simulate QR payment success
    setIsLoading(true);
    setTimeout(() => {
      setIsUnlocked(true);
      toast({
        title: "Payment Successful!",
        description: "Thank you for your purchase. Premium features are now unlocked.",
      });
      setIsLoading(false);
    }, 2000);
  };

  if (isUnlocked) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={() => navigate("/")}
            className="mb-6 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>

          <Card variant="premium" className="p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="p-4 rounded-full bg-primary/20">
                <Check className="h-12 w-12 text-primary" />
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-4">Premium Unlocked!</h1>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Congratulations! You now have full access to all premium features including:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 text-left max-w-2xl mx-auto">
              {[
                "AI-Powered Insights & Analytics",
                "Advanced Habit Tracking",
                "Personalized Meal Planning",
                "Premium Fitness Programs",
                "Priority Customer Support",
                "Ad-Free Experience",
                "Unlimited Data Storage",
                "Custom Themes & Layouts"
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-primary/5">
                  <Sparkles className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>

            <Button variant="hero" size="lg" onClick={() => navigate("/")}>
              Start Exploring Premium Features
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/")}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Unlock Premium Features</h1>
          <p className="text-muted-foreground">
            Get access to all premium features with a one-time payment or use an access code
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 items-center">
          {/* QR Code Section */}
          <Card variant="glass" className="p-8 h-full">
            <div className="flex flex-col items-center text-center h-full justify-center">
              <div className="p-4 rounded-full bg-primary/10 mb-4">
                <QrCode className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Pay with QR Code</h2>
              <p className="text-muted-foreground mb-6 text-sm">
                Scan the QR code below to complete your payment
              </p>
              
              {/* QR Code Placeholder */}
              <div className="w-48 h-48 bg-muted rounded-xl flex items-center justify-center mb-6 border-2 border-dashed border-muted-foreground/30">
                <div className="text-center">
                  <QrCode className="h-16 w-16 text-muted-foreground/50 mx-auto mb-2" />
                  <span className="text-xs text-muted-foreground">QR Code Placeholder</span>
                </div>
              </div>

              <p className="text-2xl font-bold text-primary mb-4">$9.99</p>
              <Button 
                variant="premium" 
                className="w-full"
                onClick={handleQRPayment}
                disabled={isLoading}
              >
                {isLoading ? "Processing..." : "Simulate Payment"}
              </Button>
            </div>
          </Card>

          {/* OR Divider */}
          <div className="flex lg:flex-col items-center gap-4 py-4">
            <div className="flex-1 lg:flex-none lg:h-24 w-full lg:w-px bg-border" />
            <span className="text-muted-foreground font-medium px-4 py-2 bg-muted rounded-full text-sm">
              OR
            </span>
            <div className="flex-1 lg:flex-none lg:h-24 w-full lg:w-px bg-border" />
          </div>

          {/* Password Section */}
          <Card variant="glass" className="p-8 h-full">
            <div className="flex flex-col items-center text-center h-full justify-center">
              <div className="p-4 rounded-full bg-primary/10 mb-4">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Use Access Code</h2>
              <p className="text-muted-foreground mb-6 text-sm">
                Enter your access code to unlock premium features
              </p>

              <form onSubmit={handlePasswordSubmit} className="w-full space-y-4">
                <div className="space-y-2 text-left">
                  <Label htmlFor="password">Access Code</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your access code"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  variant="hero" 
                  className="w-full"
                  disabled={isLoading || !password}
                >
                  {isLoading ? "Verifying..." : "Unlock Premium"}
                </Button>
              </form>

              <p className="text-xs text-muted-foreground mt-6">
                Don't have an access code? Purchase via QR code or contact support.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
