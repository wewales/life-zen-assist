
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Zap,
  Moon,
  Sun,
  Activity,
  ArrowLeft,
  TrendingUp,
  Brain,
  History,
  CheckCircle2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface EnergyCheckIn {
  id: string;
  energyLevel: number;
  mood: string;
  context: string;
  date: string;
  timestamp: string;
}

const STORAGE_KEY = "energyMoodHistory";

const moodOptions = [
  {
    value: "energetic",
    label: "Energetic",
    emoji: "⚡",
    color: "bg-green-500",
    description: "Feeling active and ready",
  },
  {
    value: "focused",
    label: "Focused",
    emoji: "🎯",
    color: "bg-blue-500",
    description: "Ready to concentrate",
  },
  {
    value: "tired",
    label: "Tired",
    emoji: "😴",
    color: "bg-yellow-500",
    description: "Could use some rest",
  },
  {
    value: "stressed",
    label: "Stressed",
    emoji: "😣",
    color: "bg-red-500",
    description: "A lot on your mind",
  },
  {
    value: "calm",
    label: "Calm",
    emoji: "🌿",
    color: "bg-purple-500",
    description: "Feeling peaceful",
  },
];

function loadHistory(): EnergyCheckIn[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is EnergyCheckIn =>
        item &&
        typeof item.id === "string" &&
        typeof item.energyLevel === "number" &&
        typeof item.mood === "string" &&
        typeof item.timestamp === "string"
    );
  } catch {
    return [];
  }
}

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getRecommendations(
  energy: number,
  mood: string,
  context: string
): string[] {
  const suggestions: string[] = [];

  if (energy <= 3) {
    suggestions.push(
      "Choose one small, manageable task instead of trying to do everything.",
      "Consider taking a proper break and giving yourself time to rest.",
      "Have some water and check whether you need a meal or a change of environment."
    );
  } else if (energy <= 6) {
    suggestions.push(
      "Start with a task that feels achievable and build momentum gradually.",
      "Take short breaks between activities rather than pushing continuously.",
      "If you have been sitting for a while, consider moving around gently."
    );
  } else {
    suggestions.push(
      "Choose one important task and give it your attention.",
      "Use your current energy thoughtfully instead of filling every minute.",
      "Remember to take breaks even when you feel productive."
    );
  }

  if (mood === "stressed") {
    suggestions.unshift(
      "Pause for a moment and take a few slow, comfortable breaths.",
      "Write down the next small step instead of thinking about everything at once."
    );
  } else if (mood === "tired") {
    suggestions.unshift(
      "Keep your plans flexible and allow yourself time to recharge."
    );
  } else if (mood === "focused") {
    suggestions.unshift(
      "Try working on one task without switching between several activities."
    );
  } else if (mood === "energetic") {
    suggestions.unshift(
      "Use your enthusiasm on something meaningful, while keeping your schedule realistic."
    );
  } else if (mood === "calm") {
    suggestions.unshift(
      "Maintain a comfortable pace and make space for activities you enjoy."
    );
  }

  if (context.trim()) {
    suggestions.push(
      "Your recent activity note has been saved. You can use it to reflect on what affects your energy and mood."
    );
  }

  return [...new Set(suggestions)].slice(0, 5);
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function EnergyOptimizer() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [energyLevel, setEnergyLevel] = useState(7);
  const [currentMood, setCurrentMood] = useState("focused");
  const [context, setContext] = useState("");
  const [history, setHistory] = useState<EnergyCheckIn[]>(loadHistory);
  const [showHistory, setShowHistory] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      toast({
        title: "Unable to save check-ins",
        description: "Your browser storage may be full or unavailable.",
        variant: "destructive",
      });
    }
  }, [history, toast]);

  const recommendations = useMemo(
    () => getRecommendations(energyLevel, currentMood, context),
    [energyLevel, currentMood, context]
  );

  const lastSevenDays = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;

    return history.filter((entry) => {
      const timestamp = new Date(entry.timestamp).getTime();

      return !Number.isNaN(timestamp) && timestamp >= cutoff;
    });
  }, [history]);

  const averageEnergy = useMemo(() => {
    if (!lastSevenDays.length) return null;

    const total = lastSevenDays.reduce(
      (sum, entry) => sum + entry.energyLevel,
      0
    );

    return (total / lastSevenDays.length).toFixed(1);
  }, [lastSevenDays]);

  const mostCommonMood = useMemo(() => {
    if (!lastSevenDays.length) return null;

    const counts: Record<string, number> = {};

    lastSevenDays.forEach((entry) => {
      counts[entry.mood] = (counts[entry.mood] || 0) + 1;
    });

    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }, [lastSevenDays]);

  const selectedMood =
    moodOptions.find((mood) => mood.value === currentMood) ||
    moodOptions[1];

  const saveCheckIn = () => {
    const now = new Date();

    const newEntry: EnergyCheckIn = {
      id: createId(),
      energyLevel,
      mood: currentMood,
      context: context.trim(),
      date: now.toISOString(),
      timestamp: now.toISOString(),
    };

    setHistory((previous) => [newEntry, ...previous].slice(0, 100));

    setContext("");

    toast({
      title: "Check-in saved!",
      description:
        "Your energy and mood have been added to your activity history.",
    });
  };

  const deleteHistory = () => {
    if (
      !window.confirm(
        "Clear all saved energy and mood check-ins? Home Chaos Resolver will no longer be able to use these records."
      )
    ) {
      return;
    }

    setHistory([]);

    toast({
      title: "History cleared",
      description: "Your saved check-ins have been removed.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>

          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-xl bg-primary/10 p-3">
              <Zap className="h-8 w-8 text-primary" />
            </div>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Energy & Mood Optimizer
              </h1>

              <p className="text-sm text-muted-foreground">
                Understand your energy, reflect on your mood, and plan your day.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                How is your energy?
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Select the level that best describes how you feel right now.
              </p>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="text-center">
                <div className="text-5xl font-bold text-primary mb-2">
                  {energyLevel}/10
                </div>

                <Progress value={energyLevel * 10} className="w-full" />

                <p className="text-xs text-muted-foreground mt-2">
                  1 = Very low · 10 = Very high
                </p>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }, (_, index) => index + 1).map(
                  (level) => (
                    <Button
                      key={level}
                      variant={energyLevel === level ? "default" : "outline"}
                      onClick={() => setEnergyLevel(level)}
                      className="h-10"
                      size="sm"
                    >
                      {level}
                    </Button>
                  )
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-5 w-5 text-primary" />
                How is your mood?
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Choose the option that feels closest to your current mood.
              </p>
            </CardHeader>

            <CardContent>
              <div className="space-y-2">
                {moodOptions.map((mood) => (
                  <Button
                    key={mood.value}
                    variant={
                      currentMood === mood.value ? "default" : "outline"
                    }
                    className="h-auto w-full justify-start gap-3 py-3"
                    onClick={() => setCurrentMood(mood.value)}
                  >
                    <span className="text-lg">{mood.emoji}</span>

                    <span className="flex-1 text-left">
                      <span className="block font-medium">
                        {mood.label}
                      </span>
                      <span className="block text-xs opacity-75">
                        {mood.description}
                      </span>
                    </span>

                    <span
                      className={`h-3 w-3 rounded-full ${mood.color}`}
                    />
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              Add some context
            </CardTitle>

            <p className="text-sm text-muted-foreground">
              What have you been doing recently? This is optional, but it can
              help Life Assistant understand your activity history.
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            <Textarea
              value={context}
              onChange={(event) => setContext(event.target.value)}
              placeholder="Example: I was studying at my desk, cooking in the kitchen, or relaxing in my bedroom..."
              rows={3}
              maxLength={500}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {context.length}/500 characters
              </p>

              <Button onClick={saveCheckIn} className="gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Save Check-in
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="premium">Personalized</Badge>
              <CardTitle>Recommendations for right now</CardTitle>
            </div>

            <p className="text-sm text-muted-foreground">
              Based on your selected energy level and mood.
            </p>
          </CardHeader>

          <CardContent className="space-y-3">
            {recommendations.map((suggestion, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-lg bg-muted/50 p-3"
              >
                <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p className="text-sm">{suggestion}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardContent className="p-6 text-center">
              <History className="mx-auto mb-2 h-7 w-7 text-primary" />

              <h3 className="font-semibold">Total Check-ins</h3>

              <p className="mt-1 text-3xl font-bold text-primary">
                {history.length}
              </p>

              <p className="text-xs text-muted-foreground">
                Saved in this browser
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Activity className="mx-auto mb-2 h-7 w-7 text-primary" />

              <h3 className="font-semibold">Average Energy</h3>

              <p className="mt-1 text-3xl font-bold text-primary">
                {averageEnergy === null ? "—" : `${averageEnergy}/10`}
              </p>

              <p className="text-xs text-muted-foreground">
                Last 7 days
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Sparkles className="mx-auto mb-2 h-7 w-7 text-primary" />

              <h3 className="font-semibold">Common Mood</h3>

              <p className="mt-1 text-2xl font-bold text-primary capitalize">
                {mostCommonMood || "—"}
              </p>

              <p className="text-xs text-muted-foreground">
                Last 7 days
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                Check-in History
              </CardTitle>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHistory((previous) => !previous)}
                >
                  {showHistory ? "Hide History" : "Show History"}
                </Button>

                {history.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={deleteHistory}
                    className="gap-1 text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          {showHistory && (
            <CardContent>
              {history.length > 0 ? (
                <div className="space-y-3">
                  {history.slice(0, 10).map((entry) => {
                    const mood = moodOptions.find(
                      (option) => option.value === entry.mood
                    );

                    return (
                      <div
                        key={entry.id}
                        className="rounded-lg border p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">
                              {mood?.emoji || "📊"}
                            </span>

                            <div>
                              <p className="font-semibold capitalize">
                                {mood?.label || entry.mood}
                              </p>

                              <p className="text-xs text-muted-foreground">
                                {formatDate(entry.timestamp)}
                              </p>
                            </div>
                          </div>

                          <Badge variant="outline">
                            Energy: {entry.energyLevel}/10
                          </Badge>
                        </div>

                        {entry.context && (
                          <p className="mt-3 text-sm text-muted-foreground">
                            {entry.context}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  {history.length > 10 && (
                    <p className="text-center text-xs text-muted-foreground">
                      Showing the 10 most recent check-ins out of{" "}
                      {history.length}.
                    </p>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <Moon className="mx-auto mb-3 h-9 w-9 text-muted-foreground" />

                  <h3 className="font-semibold">
                    No check-ins saved yet
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Save your first check-in to start building your history.
                  </p>
                </div>
              )}
            </CardContent>
          )}
        </Card>

        <div className="mt-6 rounded-lg bg-muted/40 p-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Your check-ins are stored in this browser. They are personal
            reflections, not medical assessments. Activity notes you choose
            to enter may also be analysed by Home Chaos Resolver as possible
            clues. The app does not use GPS or track activity outside the app.
          </p>
        </div>
      </main>
    </div>
  );
}
