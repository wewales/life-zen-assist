
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Play,
  CheckCircle2,
  Clock,
  Crown,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PREMIUM_STORAGE_KEY = "lifeAssistantPremiumUntil";

type PremiumNavigationState = {
  returnTo?: string;
};

export default function PremiumUnlock() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const navigationState = location.state as PremiumNavigationState | null;
  const returnTo = navigationState?.returnTo || "/";

  const [adsCompleted, setAdsCompleted] = useState(0);
  const [isPlayingAd, setIsPlayingAd] = useState(false);
  const [playingAdNumber, setPlayingAdNumber] = useState(0);
  const [adSecondsLeft, setAdSecondsLeft] = useState(10);

  const adIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (adIntervalRef.current !== null) {
        window.clearInterval(adIntervalRef.current);
      }
    };
  }, []);

  const handleWatchAd = () => {
    if (isPlayingAd || adsCompleted >= 2) return;

    const nextAd = adsCompleted + 1;

    setPlayingAdNumber(nextAd);
    setAdSecondsLeft(10);
    setIsPlayingAd(true);

    const startTime = Date.now();

    adIntervalRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, 10 - elapsed);

      setAdSecondsLeft(remaining);

      if (remaining <= 0) {
        if (adIntervalRef.current !== null) {
          window.clearInterval(adIntervalRef.current);
          adIntervalRef.current = null;
        }

        setAdsCompleted(nextAd);
        setIsPlayingAd(false);

        if (nextAd === 2) {
          const expiry = Date.now() + 2 * 60 * 1000;

          localStorage.setItem(
            PREMIUM_STORAGE_KEY,
            String(expiry)
          );

          toast({
            title: "Premium Unlocked!",
            description: "Your 2-minute demo access has started.",
          });

          navigate(returnTo);
        } else {
          toast({
            title: "First demo completed!",
            description: "Complete one more demo slot to unlock Premium.",
          });
        }
      }
    }, 250);
  };

  return (
    <div className="min-h-screen bg-background p-3 sm:p-6">
      <div className="max-w-3xl mx-auto">

        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4 mb-4">
            <Crown className="h-8 w-8 text-primary" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Unlock Premium Features
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground">
            Complete two rewarded demo slots to unlock temporary Premium access.
          </p>
        </div>

        <Card
          variant="glass"
          className="p-5 sm:p-8 max-w-xl mx-auto"
        >
          <div className="flex flex-col items-center text-center">

            <div className="rounded-full bg-primary/10 p-4 mb-4">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>

            <h2 className="text-xl font-semibold mb-2">
              Watch Ads to Unlock
            </h2>

            <p className="text-sm text-muted-foreground mb-6">
              Complete both demo slots to activate 2 minutes of Premium access.
            </p>

            <div className="w-full rounded-xl border border-primary/20 bg-primary/5 p-4 mb-5">

              <div className="flex justify-between items-center mb-3 text-sm">
                <span className="font-medium">
                  Ad progress
                </span>

                <span className="font-bold text-primary">
                  {adsCompleted}/2
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${adsCompleted * 50}%`,
                  }}
                />
              </div>
            </div>

            <div className="w-full space-y-3 mb-6">

              {[1, 2].map((adNumber) => {
                const completed = adsCompleted >= adNumber;

                const currentlyPlaying =
                  isPlayingAd && playingAdNumber === adNumber;

                return (
                  <div
                    key={adNumber}
                    className="rounded-xl border border-border p-4 flex items-center gap-3 text-left"
                  >
                    <div className="h-11 w-11 shrink-0 rounded-full bg-primary/10 flex items-center justify-center">
                      {completed ? (
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                      ) : (
                        <Play className="h-5 w-5 text-primary" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">
                        Demo Ad {adNumber}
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
              <div className="mt-5 w-full rounded-xl bg-primary/10 p-4">
                <p className="text-sm font-semibold text-primary">
                  Premium access activated!
                </p>

                <p className="text-xs text-muted-foreground mt-1">
                  Your 2-minute session has started.
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>2 minutes of temporary access</span>
            </div>

            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              Demo mode: these are placeholders, not real advertisements.
              Real ad rewards must be verified by an ad provider before
              production use.
            </p>

          </div>
        </Card>

      </div>
    </div>
  );
}
