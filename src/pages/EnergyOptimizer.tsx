import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Zap, Moon, Sun, Activity, Coffee, ArrowLeft, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function EnergyOptimizer() {
  const navigate = useNavigate();
  const [energyLevel, setEnergyLevel] = useState(7);
  const [currentMood, setCurrentMood] = useState("focused");

  const moodOptions = [
    { value: "energetic", label: "Energetic", color: "bg-green-500" },
    { value: "focused", label: "Focused", color: "bg-blue-500" },
    { value: "tired", label: "Tired", color: "bg-yellow-500" },
    { value: "stressed", label: "Stressed", color: "bg-red-500" },
    { value: "calm", label: "Calm", color: "bg-purple-500" }
  ];

  const getCurrentSuggestions = () => {
    if (energyLevel < 5) {
      return [
        "Take a 5-minute walk outside for natural light",
        "Drink a glass of water - you might be dehydrated",
        "Do 10 deep breathing exercises",
        "Have a healthy snack with protein",
        "Try a power nap of 15-20 minutes if possible"
      ];
    } else if (energyLevel > 8) {
      return [
        "Channel this energy into your most important task",
        "Consider a short workout to maintain momentum",
        "Take on challenging projects while alert",
        "Avoid caffeine to prevent energy crash later",
        "Use this peak time for creative brainstorming"
      ];
    } else {
      return [
        "Perfect energy level for focused work",
        "Take short breaks every 45 minutes",
        "Stay hydrated throughout the day",
        "Maintain current activity level",
        "Balance complex and simple tasks throughout your day"
      ];
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
          
          <div className="flex items-center gap-3 mb-2">
            <Zap className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Energy & Mood Optimizer</h1>
          </div>
          <p className="text-muted-foreground">
            Track and optimize your energy levels throughout the day.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Current Energy Level
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">{energyLevel}/10</div>
                  <Progress value={energyLevel * 10} className="w-full" />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {[1,2,3,4,5,6,7,8,9,10].map((level) => (
                    <Button
                      key={level}
                      variant={energyLevel === level ? "default" : "outline"}
                      size="sm"
                      onClick={() => setEnergyLevel(level)}
                      className="w-10 h-10"
                    >
                      {level}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-5 w-5" />
                Current Mood
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-2">
                {moodOptions.map((mood) => (
                  <Button
                    key={mood.value}
                    variant={currentMood === mood.value ? "default" : "outline"}
                    className="justify-start gap-3"
                    onClick={() => setCurrentMood(mood.value)}
                  >
                    <div className={`w-3 h-3 rounded-full ${mood.color}`} />
                    {mood.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="premium">AI Insights</Badge>
              <CardTitle>Personalized Recommendations</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getCurrentSuggestions().map((suggestion, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-sm">{suggestion}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="text-center">
            <CardContent className="p-6">
              <Moon className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Sleep Quality</h3>
              <p className="text-2xl font-bold text-primary">7.5h</p>
              <p className="text-sm text-muted-foreground">Average this week</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Coffee className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Caffeine Today</h3>
              <p className="text-2xl font-bold text-primary">2</p>
              <p className="text-sm text-muted-foreground">Cups of coffee</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Activity className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Activity Score</h3>
              <p className="text-2xl font-bold text-primary">85%</p>
              <p className="text-sm text-muted-foreground">Above average</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}