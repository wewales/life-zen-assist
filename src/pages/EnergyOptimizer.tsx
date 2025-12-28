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
    const suggestions: Record<number, string[]> = {
      1: [
        "Consider taking a 20-minute power nap to reset",
        "Drink a large glass of water immediately",
        "Step outside for fresh air and sunlight",
        "Eat a balanced snack with protein and complex carbs",
        "Do some gentle stretching to get blood flowing"
      ],
      2: [
        "Take a short walk around the block",
        "Have a healthy snack like nuts or fruit",
        "Try 5 minutes of deep breathing exercises",
        "Splash cold water on your face to refresh",
        "Listen to upbeat music to boost your mood"
      ],
      3: [
        "Do 10 jumping jacks to get your heart pumping",
        "Drink green tea for a gentle caffeine boost",
        "Take a 10-minute break from screens",
        "Have a light, protein-rich snack",
        "Practice the 4-7-8 breathing technique"
      ],
      4: [
        "Take a brisk 5-minute walk",
        "Stay hydrated with water or herbal tea",
        "Do some desk stretches or yoga poses",
        "Eat something with natural sugars like an apple",
        "Get some natural light exposure"
      ],
      5: [
        "Maintain steady energy with regular water intake",
        "Take short breaks every 30 minutes",
        "Do light physical activity to boost energy",
        "Have a balanced meal if it's been a while",
        "Consider a change of scenery for mental refresh"
      ],
      6: [
        "You're at a good baseline - maintain hydration",
        "Take breaks to sustain this energy level",
        "Light exercise can help maintain momentum",
        "Avoid heavy meals that might cause a dip",
        "Mix challenging and easy tasks to stay engaged"
      ],
      7: [
        "Great energy level - tackle important tasks now",
        "Stay hydrated to maintain this state",
        "Take strategic breaks to avoid burnout",
        "This is ideal for focused, creative work",
        "Consider scheduling complex tasks for this energy level"
      ],
      8: [
        "Excellent energy - focus on your top priorities",
        "Channel this into challenging projects",
        "Avoid caffeine to prevent later crashes",
        "This is peak time for decision-making",
        "Use this momentum for creative brainstorming"
      ],
      9: [
        "You're at peak performance - maximize productivity",
        "Take on your most difficult tasks now",
        "Be mindful not to overcommit while feeling great",
        "Skip the caffeine - you don't need it",
        "Consider a workout to channel excess energy"
      ],
      10: [
        "Maximum energy! Focus on high-impact work",
        "This is rare - use it for your biggest challenges",
        "Avoid stimulants to prevent overstimulation",
        "Channel energy into physical activity if needed",
        "Plan strategic rest to avoid a hard crash later"
      ]
    };
    
    return suggestions[energyLevel] || suggestions[5];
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