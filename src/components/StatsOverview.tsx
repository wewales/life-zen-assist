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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, index) => (
        <Card key={index} variant="glass" className="transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
                <Badge variant="outline" className="mt-1 text-xs">
                  {stat.change}
                </Badge>
              </div>
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}