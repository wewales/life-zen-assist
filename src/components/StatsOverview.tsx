import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Zap, Heart, DollarSign } from "lucide-react";

const stats = [
  {
    title: "Decisions Made",
    value: "47",
    change: "+12 this week",
    icon: TrendingUp,
    color: "text-primary"
  },
  {
    title: "Energy Level",
    value: "85%",
    change: "+5% from yesterday",
    icon: Zap,
    color: "text-warning"
  },
  {
    title: "Wellness Score",
    value: "92",
    change: "Excellent",
    icon: Heart,
    color: "text-wellness"
  },
  {
    title: "Money Saved",
    value: "$127",
    change: "This month",
    icon: DollarSign,
    color: "text-success"
  }
];

export function StatsOverview() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
      {stats.map((stat, index) => (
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