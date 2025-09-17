import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Utensils, Shirt, Calendar, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const suggestions = {
  food: [
    "Mediterranean bowl with quinoa, chickpeas, and avocado",
    "Green smoothie with spinach, banana, and protein powder",
    "Grilled chicken salad with mixed greens",
    "Vegetarian wrap with hummus and fresh vegetables"
  ],
  clothing: [
    "Business casual: Navy blazer with khakis",
    "Casual comfort: Jeans with a soft cotton tee",
    "Professional: Dress shirt with tailored pants",
    "Weekend vibes: Hoodie with comfortable joggers"
  ],
  activity: [
    "Take a 15-minute walk outside for fresh air",
    "Do 5 minutes of stretching at your desk",
    "Call a friend you haven't spoken to in a while",
    "Organize one small area of your workspace"
  ]
};

export default function DecisionHelper() {
  const navigate = useNavigate();
  const [currentSuggestion, setCurrentSuggestion] = useState<string>("");
  const [category, setCategory] = useState<keyof typeof suggestions | null>(null);

  const getSuggestion = (type: keyof typeof suggestions) => {
    const options = suggestions[type];
    const randomSuggestion = options[Math.floor(Math.random() * options.length)];
    setCurrentSuggestion(randomSuggestion);
    setCategory(type);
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
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Decision Fatigue Helper</h1>
          </div>
          <p className="text-muted-foreground">
            Let AI make the small decisions so you can focus on what matters most.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="cursor-pointer hover:scale-105 transition-transform" onClick={() => getSuggestion('food')}>
            <CardHeader className="text-center">
              <Utensils className="h-12 w-12 text-primary mx-auto mb-2" />
              <CardTitle>What to Eat</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Get personalized meal suggestions based on your preferences and health goals.
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:scale-105 transition-transform" onClick={() => getSuggestion('clothing')}>
            <CardHeader className="text-center">
              <Shirt className="h-12 w-12 text-primary mx-auto mb-2" />
              <CardTitle>What to Wear</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Choose outfits that match your schedule, weather, and style preferences.
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:scale-105 transition-transform" onClick={() => getSuggestion('activity')}>
            <CardHeader className="text-center">
              <Calendar className="h-12 w-12 text-primary mx-auto mb-2" />
              <CardTitle>What to Do Next</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Get suggestions for productive activities that boost your energy and mood.
              </p>
            </CardContent>
          </Card>
        </div>

        {currentSuggestion && (
          <Card variant="elevated" className="animate-fade-in">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge variant="premium">AI Suggestion</Badge>
                <h3 className="text-lg font-semibold capitalize">
                  {category} Recommendation
                </h3>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-lg mb-4">{currentSuggestion}</p>
              <div className="flex gap-2">
                <Button onClick={() => getSuggestion(category!)}>
                  Get Another Suggestion
                </Button>
                <Button variant="outline">
                  Save This Choice
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}