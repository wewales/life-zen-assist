
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Brain, Utensils, Shirt, Calendar, ArrowLeft, Sparkles,
  Scale, Clock, Heart, Trash2, Save, History, RefreshCw,
  CheckCircle2, Lightbulb, Target
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type Category = "food" | "clothing" | "activity";
type Factor = "cost" | "time" | "usefulness" | "enjoyment";

interface Decision {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  winner: string;
  scoreA: number;
  scoreB: number;
  explanation: string;
  date: string;
}

const factorLabels: Record<Factor, string> = {
  cost: "Affordability",
  time: "Time efficiency",
  usefulness: "Usefulness",
  enjoyment: "Personal enjoyment"
};

const factorDescriptions: Record<Factor, string> = {
  cost: "How affordable is this option?",
  time: "How well does it fit your available time?",
  usefulness: "How helpful is this option?",
  enjoyment: "How much would you enjoy it?"
};

const suggestions: Record<Category, { title: string; description: string; options: string[] }> = {
  food: {
    title: "What should I eat?",
    description: "Choose something practical, enjoyable and suitable for your preferences.",
    options: [
      "Make a quick sandwich or wrap with ingredients you have.",
      "Prepare a rice bowl with vegetables and your preferred protein.",
      "Try a simple homemade pasta dish.",
      "Have a fruit and yogurt bowl with something filling alongside it.",
      "Prepare a warm soup with bread.",
      "Choose a familiar meal from a nearby place."
    ]
  },
  clothing: {
    title: "What should I wear?",
    description: "Choose an outfit based on your plans, weather and comfort preferences.",
    options: [
      "Casual: a comfortable T-shirt and jeans.",
      "Smart casual: a shirt with chinos.",
      "Relaxed: a hoodie with comfortable trousers.",
      "Formal: a neat shirt with tailored trousers.",
      "Outdoor: comfortable layers suited to the weather.",
      "Simple: a coordinated outfit in neutral colours."
    ]
  },
  activity: {
    title: "What should I do next?",
    description: "Find a useful activity that fits your available time and energy.",
    options: [
      "Spend 15 minutes organizing your workspace.",
      "Complete one small unfinished task.",
      "Read something interesting for 15 minutes.",
      "Take a short break away from screens.",
      "Learn something new through a short tutorial.",
      "Plan tomorrow's most important tasks."
    ]
  }
};

const defaultRatings: Record<Factor, number> = {
  cost: 3,
  time: 3,
  usefulness: 3,
  enjoyment: 3
};

const defaultWeights: Record<Factor, number> = {
  cost: 3,
  time: 3,
  usefulness: 3,
  enjoyment: 3
};

const readHistory = (): Decision[] => {
  try {
    return JSON.parse(localStorage.getItem("decisionHelperHistory") || "[]");
  } catch {
    return [];
  }
};

export default function DecisionHelper() {
  const navigate = useNavigate();

  const [question, setQuestion] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");

  const [ratingsA, setRatingsA] = useState(defaultRatings);
  const [ratingsB, setRatingsB] = useState(defaultRatings);
  const [weights, setWeights] = useState(defaultWeights);

  const [resultVisible, setResultVisible] = useState(false);
  const [history, setHistory] = useState<Decision[]>(readHistory);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [currentSuggestion, setCurrentSuggestion] = useState("");
  const [suggestionHistory, setSuggestionHistory] = useState<string[]>([]);
  const [availableTime, setAvailableTime] = useState("15");
  const [energyLevel, setEnergyLevel] = useState("medium");

  useEffect(() => {
    localStorage.setItem("decisionHelperHistory", JSON.stringify(history));
  }, [history]);

  const factors: Factor[] = ["cost", "time", "usefulness", "enjoyment"];

  const scoreA = useMemo(() => {
    const totalWeight = factors.reduce((sum, factor) => sum + weights[factor], 0);
    if (!totalWeight) return 0;

    return factors.reduce(
      (sum, factor) => sum + ratingsA[factor] * weights[factor],
      0
    ) / totalWeight;
  }, [ratingsA, weights]);

  const scoreB = useMemo(() => {
    const totalWeight = factors.reduce((sum, factor) => sum + weights[factor], 0);
    if (!totalWeight) return 0;

    return factors.reduce(
      (sum, factor) => sum + ratingsB[factor] * weights[factor],
      0
    ) / totalWeight;
  }, [ratingsB, weights]);

  const winner = scoreA > scoreB + 0.05
    ? optionA
    : scoreB > scoreA + 0.05
      ? optionB
      : "It's a close call";

  const explanation = useMemo(() => {
    const differences = factors.map(factor => ({
      factor,
      difference: (ratingsA[factor] - ratingsB[factor]) * weights[factor]
    }));

    const strongest = differences
      .filter(item => Math.abs(item.difference) > 0)
      .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference))
      .slice(0, 2);

    if (strongest.length === 0) {
      return "Both options have identical ratings. Your personal preference can be the deciding factor.";
    }

    return strongest.map(item => {
      const preferred = item.difference > 0 ? optionA : optionB;
      return `${preferred} scores better on ${factorLabels[item.factor].toLowerCase()}.`;
    }).join(" ");
  }, [ratingsA, ratingsB, weights, optionA, optionB]);

  const compareOptions = () => {
    if (!question.trim() || !optionA.trim() || !optionB.trim()) return;

    setResultVisible(true);
  };

  const saveDecision = () => {
    const decision: Decision = {
      id: crypto.randomUUID(),
      question: question.trim(),
      optionA: optionA.trim(),
      optionB: optionB.trim(),
      winner,
      scoreA: Number(scoreA.toFixed(2)),
      scoreB: Number(scoreB.toFixed(2)),
      explanation,
      date: new Date().toISOString()
    };

    setHistory(previous => [decision, ...previous].slice(0, 50));
  };

  const resetComparison = () => {
    setQuestion("");
    setOptionA("");
    setOptionB("");
    setRatingsA(defaultRatings);
    setRatingsB(defaultRatings);
    setWeights(defaultWeights);
    setResultVisible(false);
  };

  const removeDecision = (id: string) => {
    setHistory(previous => previous.filter(item => item.id !== id));
  };

  const generateSuggestion = (category: Category) => {
    const options = suggestions[category].options;
    const available = options.filter(item => !suggestionHistory.includes(item));
    const pool = available.length ? available : options;
    const suggestion = pool[Math.floor(Math.random() * pool.length)];

    setActiveCategory(category);
    setCurrentSuggestion(suggestion);
    setSuggestionHistory(previous => [...previous, suggestion]);
  };

  const energyFilteredSuggestions = (category: Category) => {
    const options = suggestions[category].options;

    if (category !== "activity") return options;

    if (energyLevel === "low") {
      return [
        "Take a short screen break.",
        "Listen to something relaxing.",
        "Organize one small item on your desk.",
        "Read a few pages of something interesting."
      ];
    }

    if (energyLevel === "high") {
      return [
        "Work on an important unfinished project.",
        "Learn a new skill through a tutorial.",
        "Complete a focused 25-minute work session.",
        "Plan and organize your upcoming week."
      ];
    }

    return options;
  };

  const getContextSuggestion = () => {
    const options = energyFilteredSuggestions("activity");
    const filtered = options.filter(item => !suggestionHistory.includes(item));
    const pool = filtered.length ? filtered : options;
    const suggestion = pool[Math.floor(Math.random() * pool.length)];

    setActiveCategory("activity");
    setCurrentSuggestion(suggestion);
    setSuggestionHistory(previous => [...previous, suggestion]);
  };

  const ratingControl = (
    label: string,
    value: number,
    onChange: (value: number) => void,
    description: string
  ) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center gap-2">
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <Badge variant="outline">{value}/5</Badge>
      </div>
      <input
        type="range"
        min="1"
        max="5"
        step="1"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-primary cursor-pointer"
        aria-label={label}
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Low</span>
        <span>High</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="gap-2 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-primary/10">
              <Brain className="h-8 w-8 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Smart Decision Helper
                </h1>
                <Badge variant="premium">Premium</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Make clearer decisions with structured comparisons and personalized priorities.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {([
            { id: "food" as Category, icon: Utensils, title: "What to Eat", description: "Find a meal idea that fits your preferences." },
            { id: "clothing" as Category, icon: Shirt, title: "What to Wear", description: "Choose an outfit for your plans." },
            { id: "activity" as Category, icon: Calendar, title: "What to Do Next", description: "Find a useful next activity." }
          ]).map(item => (
            <Card
              key={item.id}
              className={`cursor-pointer transition-all hover:border-primary/50 hover:-translate-y-1 ${activeCategory === item.id ? "border-primary bg-primary/5" : ""}`}
              onClick={() => generateSuggestion(item.id)}
            >
              <CardHeader className="text-center">
                <item.icon className="h-10 w-10 text-primary mx-auto mb-2" />
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground text-center">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {activeCategory && currentSuggestion && (
          <Card className="mb-8 border-primary/30 animate-fade-in">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">
                    {suggestions[activeCategory].title}
                  </CardTitle>
                </div>
                <Badge variant="outline">Smart suggestion</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {suggestions[activeCategory].description}
              </p>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-5">
                <p className="text-lg font-semibold">{currentSuggestion}</p>
              </div>
              {activeCategory === "activity" && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium block mb-2">
                      Available time
                    </label>
                    <select
                      value={availableTime}
                      onChange={e => setAvailableTime(e.target.value)}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="5">5 minutes</option>
                      <option value="15">15 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-2">
                      Current energy
                    </label>
                    <select
                      value={energyLevel}
                      onChange={e => setEnergyLevel(e.target.value)}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <Button
                    variant="outline"
                    className="sm:col-span-2 gap-2"
                    onClick={getContextSuggestion}
                  >
                    <RefreshCw className="h-4 w-4" />
                    Find another activity for my situation
                  </Button>
                </div>
              )}
              {activeCategory !== "activity" && (
                <Button
                  variant="outline"
                  className="mt-4 gap-2"
                  onClick={() => generateSuggestion(activeCategory)}
                >
                  <RefreshCw className="h-4 w-4" />
                  Another suggestion
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <Scale className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-bold">Compare Two Choices</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Give each option a score, decide what matters most, and see which choice fits your priorities.
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>What decision are you making?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="text-sm font-medium block mb-2">
                Your decision
              </label>
              <Input
                placeholder="e.g. Which laptop should I choose?"
                value={question}
                onChange={e => {
                  setQuestion(e.target.value);
                  setResultVisible(false);
                }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">
                  Option A
                </label>
                <Input
                  placeholder="First option"
                  value={optionA}
                  onChange={e => {
                    setOptionA(e.target.value);
                    setResultVisible(false);
                  }}
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">
                  Option B
                </label>
                <Input
                  placeholder="Second option"
                  value={optionB}
                  onChange={e => {
                    setOptionB(e.target.value);
                    setResultVisible(false);
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold">Set Your Priorities</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Higher importance means that factor has more influence on the result.
          </p>
        </div>

        <Card className="mb-8">
          <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {factors.map(factor => (
              <div key={factor} className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium text-sm">{factorLabels[factor]}</span>
                  <Badge variant="outline">{weights[factor]}/5 importance</Badge>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={weights[factor]}
                  onChange={e => {
                    setWeights({ ...weights, [factor]: Number(e.target.value) });
                    setResultVisible(false);
                  }}
                  className="w-full accent-primary"
                  aria-label={`${factorLabels[factor]} importance`}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {([
            { name: optionA || "Option A", ratings: ratingsA, setter: setRatingsA, color: "text-primary" },
            { name: optionB || "Option B", ratings: ratingsB, setter: setRatingsB, color: "text-primary" }
          ]).map((option, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <span className="truncate">{option.name}</span>
                  <Badge variant="outline">{index === 0 ? "A" : "B"}</Badge>
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Rate this option from 1 (low) to 5 (high).
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {factors.map(factor => (
                  <div key={factor}>
                    {ratingControl(
                      factorLabels[factor],
                      option.ratings[factor],
                      value => {
                        option.setter({ ...option.ratings, [factor]: value });
                        setResultVisible(false);
                      },
                      factorDescriptions[factor]
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <Button
          className="w-full gap-2 mb-8"
          size="lg"
          onClick={compareOptions}
          disabled={!question.trim() || !optionA.trim() || !optionB.trim()}
        >
          <Sparkles className="h-5 w-5" />
          Analyze My Decision
        </Button>

        {resultVisible && (
          <Card className="mb-8 border-primary/30 animate-fade-in">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                <CardTitle>Your Decision Analysis</CardTitle>
              </div>
              <p className="text-sm text-muted-foreground">{question}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-5">
                <Badge variant="premium" className="mb-3">
                  {winner === "It's a close call" ? "Close decision" : "Highest weighted score"}
                </Badge>
                <h3 className="text-2xl font-bold mb-2">{winner}</h3>
                <p className="text-sm text-muted-foreground">{explanation}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[{ name: optionA, score: scoreA }, { name: optionB, score: scoreB }].map((option, index) => (
                  <div key={index} className="rounded-xl border p-4">
                    <p className="text-sm text-muted-foreground truncate">{option.name}</p>
                    <p className="text-3xl font-bold mt-1">
                      {option.score.toFixed(2)}
                      <span className="text-sm text-muted-foreground font-normal"> / 5</span>
                    </p>
                    <div className="h-2 bg-muted rounded-full mt-3 overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${option.score * 20}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-semibold mb-3">Factor-by-factor comparison</h3>
                <div className="space-y-3">
                  {factors.map(factor => (
                    <div key={factor} className="flex items-center gap-3 text-sm">
                      <span className="w-32 shrink-0 text-muted-foreground">
                        {factorLabels[factor]}
                      </span>
                      <span className="font-medium">{ratingsA[factor]}</span>
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden flex">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${ratingsA[factor] * 10}%` }}
                        />
                      </div>
                      <span className="font-medium">{ratingsB[factor]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                This recommendation is based on your ratings and chosen priorities. It is a decision aid, not an objective guarantee. Review the factors before making important decisions.
              </p>

              <div className="flex flex-wrap gap-2">
                <Button onClick={saveDecision} className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Decision
                </Button>
                <Button variant="outline" onClick={resetComparison}>
                  Start Another Decision
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <section className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <History className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Decision History</h2>
            <Badge variant="outline">{history.length}</Badge>
          </div>

          {history.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center">
                <Lightbulb className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium">No saved decisions yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Your saved comparisons will appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {history.map(decision => (
                <Card key={decision.id}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{decision.question}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {decision.optionA} vs. {decision.optionB}
                      </p>
                      <p className="text-sm text-primary font-medium mt-2">
                        Result: {decision.winner}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(decision.date).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeDecision(decision.id)}
                      aria-label="Delete saved decision"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 rounded-xl border bg-muted/30 p-4 text-xs text-muted-foreground">
          <p className="font-semibold mb-1">About Smart Decision Helper</p>
          This version uses a weighted scoring system and a built-in suggestion library. It does not send your decisions to an AI service. Your saved history stays in this browser on this device.
        </div>
      </main>
    </div>
  );
}
