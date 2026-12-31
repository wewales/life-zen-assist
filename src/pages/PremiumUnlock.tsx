
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Mail, Play, Send, ShieldCheck, CheckCircle2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const PREMIUM_STORAGE_KEY = "lifeAssistantPremiumUntil";

type PremiumNavigationState = {
  returnTo?: string;
  verification?: { email: string; code: string };
};

export default function PremiumUnlock() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const navigationState = location.state as PremiumNavigationState | null;
  const verification = navigationState?.verification;

  const [email, setEmail] = useState(verification?.email || "");
  const otpCode = verification?.code || "";
  const otpSent = Boolean(verification?.email);
  const [isLoading, setIsLoading] = useState(false);

  const returnTo = navigationState?.returnTo || "/";

  const [adsCompleted, setAdsCompleted] = useState(0);
  const [isPlayingAd, setIsPlayingAd] = useState(false);
  const [playingAdNumber, setPlayingAdNumber] = useState(0);
  const [adSecondsLeft, setAdSecondsLeft] = useState(10);
  const [premiumSecondsLeft, setPremiumSecondsLeft] = useState(0);

  const updateVerification = (next?: PremiumNavigationState["verification"]) => {
    navigate(
      { pathname: location.pathname, search: location.search },
      {
        replace: true,
        state: { ...navigationState, verification: next },
      }
    );
  };

  useEffect(() => {
    const updateCountdown = () => {
      const expiry = Number(localStorage.getItem(PREMIUM_STORAGE_KEY) || 0);
      const remaining = Math.max(0, Math.ceil((expiry - Date.now()) / 1000));
      setPremiumSecondsLeft(remaining);

      if (expiry && remaining <= 0) {
        localStorage.removeItem(PREMIUM_STORAGE_KEY);
      }
    };

    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const handleWatchAd = () => {
    if (isPlayingAd || adsCompleted >= 2) return;

    const nextAd = adsCompleted + 1;
    setPlayingAdNumber(nextAd);
    setAdSecondsLeft(10);
    setIsPlayingAd(true);

    const startTime = Date.now();

    const interval = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, 10 - elapsed);
      setAdSecondsLeft(remaining);

      if (remaining <= 0) {
        window.clearInterval(interval);

        const completed = nextAd;
        setAdsCompleted(completed);
        setIsPlayingAd(false);

        if (completed === 2) {
          const expiry = Date.now() + 2 * 60 * 1000;
          localStorage.setItem(PREMIUM_STORAGE_KEY, String(expiry));

          toast({
            title: "Premium Unlocked!",
            description: "Your 2-minute demo access has started.",
          });

          navigate(returnTo);
        } else {
          toast({
            title: "First ad completed!",
            description: "One more demo ad to unlock Premium.",
          });
        }
      }
    }, 250);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !email.includes("@")) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        updateVerification({ email: email.trim(), code: "" });
        toast({
          title: "Code Sent!",
          description: "Check your email for the 6-digit code.",
        });
      } else {
        let description = "Could not send the code. Please try again.";

        if (data.error === "payment_verification_unavailable") {
          description =
            "Sanima Bank payment confirmation is not connected yet. No code can be sent until your payment is verified.";
        }

        if (data.error === "email_send_failed") {
          description =
            "The email service could not send your code. Please contact the app owner.";

          if (data.details) {
            try {
              const providerError = JSON.parse(data.details);
              if (typeof providerError.message === "string") {
                description = providerError.message;
              }
            } catch {
              // Keep the readable fallback.
            }
          }
        }

        toast({
          title: "Failed to Send",
          description,
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otpCode.trim()) {
      toast({
        title: "Code Required",
        description: "Please enter the code from your email.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: verification?.email || email.trim(),
          code: otpCode.trim(),
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast({
          title: "Premium Unlocked!",
          description: "You now have access to all premium features.",
        });
        navigate(returnTo);
      } else {
        const msgs: Record<string, string> = {
          payment_verification_unavailable:
            "Payment confirmation is not connected yet. This code cannot unlock premium without verified payment.",
          invalid_code: "The code you entered is not valid.",
          already_used: "This code has already been used.",
          expired: "This code has expired. Please request a new one.",
        };

        toast({
          title: "Verification Failed",
          description: msgs[data.error] || "Please try again.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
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
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Unlock Premium Features
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground px-2">
            Choose verified payment or rewarded ads to unlock your selected feature.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 sm:gap-6 items-center">
          <Card variant="glass" className="p-4 sm:p-6 lg:p-8 h-full">
            <div className="flex flex-col items-center text-center h-full justify-center">
              <div className="p-3 sm:p-4 rounded-full bg-primary/10 mb-3 sm:mb-4">
                <Mail className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>

              <h2 className="text-lg sm:text-xl font-semibold mb-2">
                {otpSent ? "Enter Your Code" : "Pay & Get Code via Email"}
              </h2>

              <p className="text-muted-foreground mb-4 sm:mb-6 text-xs sm:text-sm">
                {otpSent
                  ? "We've sent a 6-digit code to your email"
                  : "A code can be sent only after your Sanima Bank payment is confirmed. Scanning the QR alone does not unlock verification."}
              </p>

              {!otpSent && (
                <img
                  src="https://raw.githubusercontent.com/wewales/skill/70b7e01aace015cb6a8989aaebff10fa42d535d7/qr.jpg"
                  alt="Payment QR Code"
                  className="w-36 h-36 sm:w-48 sm:h-48 rounded-xl mb-4 sm:mb-6 object-cover"
                />
              )}

              {!otpSent && (
                <p className="text-xl sm:text-2xl font-bold text-primary mb-3 sm:mb-4">
                  $2.99
                </p>
              )}

              <p role="status" className="text-sm text-muted-foreground mb-4">
                Payment confirmation is not connected yet. Please do not pay through this page until it is ready. Email code sending and verification are disabled.
              </p>

              {!otpSent ? (
                <form
                  onSubmit={handleSendOtp}
                  className="w-full space-y-3 sm:space-y-4"
                >
                  <div className="space-y-2 text-left">
                    <Label htmlFor="email" className="text-sm">
                      Your Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter email to receive code"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-sm"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="premium"
                    className="w-full text-sm sm:text-base gap-2"
                    disabled
                  >
                    <Send className="h-4 w-4" />
                    Awaiting Verified Payment
                  </Button>
                </form>
              ) : (
                <form
                  onSubmit={handleVerifyOtp}
                  className="w-full space-y-3 sm:space-y-4"
                >
                  <div className="space-y-2 text-left">
                    <Label htmlFor="otpCode" className="text-sm">
                      6-Digit Code
                    </Label>
                    <Input
                      id="otpCode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      autoFocus
                      placeholder="Enter the code from your email"
                      value={otpCode}
                      onChange={(e) =>
                        updateVerification({
                          email: verification!.email,
                          code: e.target.value.replace(/\D/g, "").slice(0, 6),
                        })
                      }
                      className="w-full text-sm text-center tracking-[0.3em] text-lg font-mono"
                      maxLength={6}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="premium"
                    className="w-full text-sm sm:text-base gap-2"
                    disabled
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {isLoading ? "Verifying..." : "Verify Code"}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full text-xs"
                    onClick={() => updateVerification()}
                  >
                    Use a different email
                  </Button>
                </form>
              )}
            </div>
          </Card>

          <div className="flex lg:flex-col items-center gap-3 sm:gap-4 py-2 sm:py-4">
            <div className="flex-1 lg:flex-none lg:h-24 h-px w-full lg:w-px bg-border" />
            <span className="text-muted-foreground font-medium px-3 sm:px-4 py-1.5 sm:py-2 bg-muted rounded-full text-xs sm:text-sm whitespace-nowrap">
              OR
            </span>
            <div className="flex-1 lg:flex-none lg:h-24 h-px w-full lg:w-px bg-border" />
          </div>

          <Card variant="glass" className="p-4 sm:p-6 lg:p-8 h-full">
            <div className="flex flex-col items-center text-center h-full justify-center">
              <div className="p-3 sm:p-4 rounded-full bg-primary/10 mb-3 sm:mb-4">
                <Play className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>

              <h2 className="text-lg sm:text-xl font-semibold mb-2">
                Watch Ads to Unlock
              </h2>

              <p className="text-muted-foreground mb-4 text-sm">
                Complete two demo ad slots to unlock 2 minutes of Premium access.
              </p>

              <div className="w-full rounded-xl border border-primary/20 bg-primary/5 p-4 mb-4">
                <div className="flex justify-between items-center mb-2 text-sm">
                  <span className="font-medium">Ad progress</span>
                  <span className="font-bold text-primary">
                    {adsCompleted}/2
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${adsCompleted * 50}%` }}
                  />
                </div>
              </div>

              <div className="w-full space-y-3 mb-4">
                {[1, 2].map((adNumber) => {
                  const completed = adsCompleted >= adNumber;
                  const currentlyPlaying =
                    isPlayingAd && playingAdNumber === adNumber;

                  return (
                    <div
                      key={adNumber}
                      className="rounded-xl border border-border p-3 flex items-center gap-3 text-left"
                    >
                      <div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center">
                        {completed ? (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        ) : (
                          <Play className="h-5 w-5 text-primary" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">
                          {`Demo Ad ${adNumber}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {completed
                            ? "Completed"
                            : currentlyPlaying
                              ? `Demo running · ${adSecondsLeft}s`
                              : "Placeholder · 10 seconds"}
                        </p>
                      </div>

                      {completed && (
                        <span className="text-xs font-semibold text-primary">
                          Done
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <Button
                variant="hero"
                className="w-full gap-2"
                onClick={handleWatchAd}
                disabled={isPlayingAd || adsCompleted >= 2}
              >
                <Play className="h-4 w-4" />
                {isPlayingAd
                  ? `Demo playing · ${adSecondsLeft}s`
                  : adsCompleted === 2
                    ? "Premium Unlocked"
                    : `Start Demo Ad ${adsCompleted + 1}`}
              </Button>

              {adsCompleted === 2 && (
                <div className="mt-4 w-full rounded-xl bg-primary/10 p-3">
                  <p className="text-sm font-semibold text-primary">
                    Premium access activated!
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Your 2-minute session has started.
                  </p>
                </div>
              )}

              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>2 minutes of temporary access</span>
              </div>

              <p className="text-xs text-muted-foreground mt-3">
                Demo mode: these are placeholders, not real advertisements. Real ad rewards must be verified when an ad provider is connected.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
