import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Zap, Heart, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface UserStats {
  decisions_made: number;
  decisions_this_week: number;
  energy_level: number;
  energy_yesterday: number;
  wellness_score: number;
  money_saved: number;
}

const defaultStats: UserStats = {
  decisions_made: 0,
  decisions_this_week: 0,
  energy_level: 50,
  energy_yesterday: 50,
  wellness_score: 50,
  money_saved: 0,
};

export function StatsOverview() {
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching stats:', error);
        setLoading(false);
        return;
      }

      if (data) {
        setStats({
          decisions_made: data.decisions_made,
          decisions_this_week: data.decisions_this_week,
          energy_level: data.energy_level,
          energy_yesterday: data.energy_yesterday,
          wellness_score: data.wellness_score,
          money_saved: Number(data.money_saved),
        });
      } else {
        // Create initial stats for new user
        const { error: insertError } = await supabase
          .from('user_stats')
          .insert({ user_id: user.id });

        if (insertError) {
          console.error('Error creating stats:', insertError);
        }
      }

      setLoading(false);
    };

    fetchStats();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchStats();
    });

    return () => subscription.unsubscribe();
  }, []);

  const getWellnessLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Needs Attention";
  };

  const getEnergyChange = () => {
    const diff = stats.energy_level - stats.energy_yesterday;
    if (diff > 0) return `+${diff}% from yesterday`;
    if (diff < 0) return `${diff}% from yesterday`;
    return "Same as yesterday";
  };

  const displayStats = [
    {
      title: "Decisions Made",
      value: stats.decisions_made.toString(),
      change: `+${stats.decisions_this_week} this week`,
      icon: TrendingUp,
      color: "text-primary"
    },
    {
      title: "Energy Level",
      value: `${stats.energy_level}%`,
      change: getEnergyChange(),
      icon: Zap,
      color: "text-warning"
    },
    {
      title: "Wellness Score",
      value: stats.wellness_score.toString(),
      change: getWellnessLabel(stats.wellness_score),
      icon: Heart,
      color: "text-wellness"
    },
    {
      title: "Money Saved",
      value: `$${stats.money_saved.toFixed(0)}`,
      change: "This month",
      icon: DollarSign,
      color: "text-success"
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
        {[...Array(4)].map((_, index) => (
          <Card key={index} variant="glass" className="animate-pulse">
            <CardContent className="p-3 sm:p-4">
              <div className="h-16 bg-muted/50 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
      {displayStats.map((stat, index) => (
        <Card key={index} variant="glass" className="transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground truncate">{stat.title}</p>
                <p className="text-lg sm:text-2xl font-bold">{stat.value}</p>
                <Badge variant="outline" className="mt-1 text-[10px] sm:text-xs max-w-full truncate">
                  {stat.change}
                </Badge>
              </div>
              <stat.icon className={`h-6 w-6 sm:h-8 sm:w-8 flex-shrink-0 ${stat.color}`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
