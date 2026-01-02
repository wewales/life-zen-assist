import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, QrCode, Lock, Sparkles, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const UNLOCK_PASSWORD = "premium2024";

export default function PremiumUnlock() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const returnTo = (location.state as { returnTo?: string })?.returnTo || "/";

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      if (password === UNLOCK_PASSWORD) {
        toast({
          title: "Premium Unlocked!",
          description: "You now have access to all premium features.",
        });
        navigate(returnTo);
      } else {
        toast({
          title: "Invalid Password",
          description: "The password you entered is incorrect.",
          variant: "destructive",
        });
        setIsLoading(false);
      }
    }, 1000);
  };

  const handleQRPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!verificationCode.trim()) {
      toast({
        title: "Code Required",
        description: "Please enter the verification code you received after payment.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Check if the code exists and is not used
      const { data: codeData, error: fetchError } = await supabase
        .from('premium_codes')
        .select('*')
        .eq('code', verificationCode.trim().toUpperCase())
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!codeData) {
        toast({
          title: "Invalid Code",
          description: "The verification code you entered is not valid.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      if (codeData.is_used) {
        toast({
          title: "Code Already Used",
          description: "This verification code has already been used.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // Mark the code as used
      const { error: updateError } = await supabase
        .from('premium_codes')
        .update({ is_used: true, used_at: new Date().toISOString() })
        .eq('id', codeData.id);

      if (updateError) throw updateError;

      toast({
        title: "Payment Verified!",
        description: "Thank you for your purchase. Premium features are now unlocked.",
      });
      navigate(returnTo);
    } catch (error) {
      console.error('Verification error:', error);
      toast({
        title: "Verification Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-3 sm:p-6">
      <div className="max-w-5xl mx-auto">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/")}
          className="mb-4 sm:mb-6 gap-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Unlock Premium Features</h1>
          <p className="text-sm sm:text-base text-muted-foreground px-2">
            Get access to all premium features with a one-time payment or use an access code
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 sm:gap-6 items-center">
          {/* QR Code Section */}
          <Card variant="glass" className="p-4 sm:p-6 lg:p-8 h-full">
            <div className="flex flex-col items-center text-center h-full justify-center">
              <div className="p-3 sm:p-4 rounded-full bg-primary/10 mb-3 sm:mb-4">
                <QrCode className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>
              <h2 className="text-lg sm:text-xl font-semibold mb-2">Pay with QR Code</h2>
              <p className="text-muted-foreground mb-4 sm:mb-6 text-xs sm:text-sm">
                Scan the QR code below to complete your payment
              </p>
              
              {/* QR Code */}
              <img 
                src="https://raw.githubusercontent.com/wewales/skill/70b7e01aace015cb6a8989aaebff10fa42d535d7/qr.jpg"
                alt="Payment QR Code"
                className="w-36 h-36 sm:w-48 sm:h-48 rounded-xl mb-4 sm:mb-6 object-cover"
              />

              <p className="text-xl sm:text-2xl font-bold text-primary mb-3 sm:mb-4">$9.99</p>
              
              <form onSubmit={handleQRPayment} className="w-full space-y-3 sm:space-y-4">
                <div className="space-y-2 text-left">
                  <Label htmlFor="verificationCode" className="text-sm">Verification Code</Label>
                  <Input
                    id="verificationCode"
                    type="text"
                    placeholder="Enter code received after payment"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="w-full text-sm"
                  />
                </div>
                <Button 
                  type="submit"
                  variant="premium" 
                  className="w-full text-sm sm:text-base"
                  disabled={isLoading || !verificationCode.trim()}
                >
                  {isLoading ? "Verifying..." : "Verify Payment"}
                </Button>
              </form>
            </div>
          </Card>

          {/* OR Divider */}
          <div className="flex lg:flex-col items-center gap-3 sm:gap-4 py-2 sm:py-4">
            <div className="flex-1 lg:flex-none lg:h-24 h-px w-full lg:w-px bg-border" />
            <span className="text-muted-foreground font-medium px-3 sm:px-4 py-1.5 sm:py-2 bg-muted rounded-full text-xs sm:text-sm whitespace-nowrap">
              OR
            </span>
            <div className="flex-1 lg:flex-none lg:h-24 h-px w-full lg:w-px bg-border" />
          </div>

          {/* Password Section */}
          <Card variant="glass" className="p-4 sm:p-6 lg:p-8 h-full">
            <div className="flex flex-col items-center text-center h-full justify-center">
              <div className="p-3 sm:p-4 rounded-full bg-primary/10 mb-3 sm:mb-4">
                <Lock className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>
              <h2 className="text-lg sm:text-xl font-semibold mb-2">Use Access Code</h2>
              <p className="text-muted-foreground mb-4 sm:mb-6 text-xs sm:text-sm">
                Enter your access code to unlock premium features
              </p>

              <form onSubmit={handlePasswordSubmit} className="w-full space-y-3 sm:space-y-4">
                <div className="space-y-2 text-left">
                  <Label htmlFor="password" className="text-sm">Access Code</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your access code"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-sm"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  variant="hero" 
                  className="w-full text-sm sm:text-base"
                  disabled={isLoading || !password}
                >
                  {isLoading ? "Verifying..." : "Unlock Premium"}
                </Button>
              </form>

              <p className="text-[10px] sm:text-xs text-muted-foreground mt-4 sm:mt-6">
                Don't have an access code? Purchase via QR code or contact support.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
