import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Sparkles, ArrowRight, Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export function WelcomeHero() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        const fullName = session?.user?.user_metadata?.full_name;
        setUserName(fullName || null);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      const fullName = session?.user?.user_metadata?.full_name;
      setUserName(fullName || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const displayName = userName || "there";

  return (
    <Card variant="glass" className="mb-6 sm:mb-8 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-hero opacity-10" />
      <div className="relative p-4 sm:p-6 md:p-8">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <Badge variant="premium" className="text-xs">AI-Powered</Badge>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">{getGreeting()}, {displayName}!</h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-4">
              Ready to optimize your day? I've analyzed your patterns and have 3 suggestions to boost your productivity by 23%.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <Button variant="hero" size="default" className="gap-2 text-sm sm:text-base w-full sm:w-auto">
                Get Today's AI Insights
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="glass" size="default" className="gap-2 text-sm sm:text-base w-full sm:w-auto" onClick={() => navigate("/premium")}>
                <Crown className="h-4 w-4" />
                <span className="hidden xs:inline">Unlock Premium Features</span>
                <span className="xs:hidden">Premium</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}