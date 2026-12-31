
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Utensils,
  Shirt,
  Calendar,
  ArrowLeft,
  Sparkles,
  Scale,
  History,
  Trash2,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type Category = "food" | "clothing" | "activity";

type Factor = "affordability" | "time" | "usefulness" | "enjoyment";

type Ratings = Record<Factor, number>;

type Weights = Record<Factor, number>;

type SavedDecision = {
  id: string;
  optionA: string;
  optionB: string;
  winner: string;
  explanation: string;
  date: string;
};

const suggestions: Record<Category, string[]> = {
  food: [
    "Try a balanced rice bowl with vegetables and protein.",
    "Prepare a vegetable wrap with hummus.",
    "Make a simple homemade sandwich with fresh ingredients.",
    "Try a bowl of soup with bread.",
    "Prepare a fruit and yogurt bowl.",
    "Make a quick vegetable stir-fry.",
  ],
  clothing: [
    "Try a neat casual outfit with comfortable trousers and a simple shirt.",
    "Choose a smart casual outfit for a polished appearance.",
    "Wear comfortable layers if the weather is changing.",
    "Choose an outfit that suits your plans and the occasion.",
    "Try a simple neutral-coloured outfit.",
  ],
  activity: [
    "Organise your workspace and clear your desk.",
    "Take a short break and get some fresh air.",
    "Spend 20 minutes learning something new.",
    "Write down your three most important tasks.",
    "Read a few pages of a book.",
    "Finish one small task you've been postponing.",
  ],
};

const factors: { key: Factor; label: string; description: string }[] = [
  {
    key: "affordability",
    label: "Affordability",
    description: "How budget-friendly is it?",
  },
  {
    key: "time",
    label: "Time efficiency",
    description: "How well does it fit your available time?",
  },
  {
    key: "usefulness",
    label: "Usefulness",
    description: "How beneficial is this option?",
  },
  {
    key: "enjoyment",
    label: "Enjoyment",
    description: "How much would you enjoy it?",
  },
];

const defaultRatings: Ratings = {
  affordability: 3,
  time: 3,
  usefulness: 3,
  enjoyment: 3,
};

const defaultWeights: Weights = {
  affordability: 2,
  time: 2,
  usefulness: 3,
  enjoyment: 2,
};

const HISTORY_KEY = "decisionHelperHistory";

function getStoredHistory(): SavedDecision[] {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function calculateScore(ratings: Ratings, weights: Weights) {
  let total = 0;
  let maximum = 0;

  factors.forEach(({ key }) => {
    total += ratings[key] * weights[key];
    maximum += 5 * weights[key];
  });

  return maximum === 0 ? 0 : Math.round((total / maximum) * 100);
}

export default function DecisionHelper() {
  const navigate = useNavigate();

  const [category, setCategory] = useState<Category | null>(null);
  const [currentSuggestion, setCurrentSuggestion] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");

  const [ratingsA, setRatingsA] = useState<Ratings>(defaultRatings);
  const [ratingsB, setRatingsB] = useState<Ratings>(defaultRatings);
  const [weights, setWeights] = useState<Weights>(defaultWeights);

  const [result, setResult] = useState<{
    winner: string;
    scoreA: number;
    scoreB: number;
    explanation: string;
  } | null>(null);

  const [history, setHistory] = useState<SavedDecision[]>(getStoredHistory);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Saving may be unavailable in private browsing.
    }
  }, [history]);

  const getSuggestion = (type: Category) => {
    const options = suggestions[type];
    const available = options.filter((item) => item !== currentSuggestion);
    const selected =
      available[Math.floor(Math.random() * available.length)] || options[0];

    setCurrentSuggestion(selected);
    setCategory(type);
  };

  const updateRating = (
    option: "A" | "B",
    factor: Factor,
    value: number
  ) => {
    if (option === "A") {
      setRatingsA((previous) => ({
        ...previous,
        [factor]: value,
      }));
    } else {
      setRatingsB((previous) => ({
        ...previous,
        [factor]: value,
      }));
    }

    setResult(null);
  };

  const updateWeight = (factor: Factor, value: number) => {
    setWeights((previous) => ({
      ...previous,
      [factor]: value,
    }));

    setResult(null);
  };

  const analyseDecision = () => {
    if (!optionA.trim() || !optionB.trim()) return;

    const scoreA = calculateScore(ratingsA, weights);
    const scoreB = calculateScore(ratingsB, weights);

    let winner = "It's a tie";
    let explanation =
      "Both options have similar overall scores. Consider which one feels more suitable for your current situation.";

    if (scoreA > scoreB) {
      winner = optionA.trim();
      explanation = `${optionA.trim()} scores higher based on the priorities you selected. It appears to be the stronger choice according to your ratings.`;
    } else if (scoreB > scoreA) {
      winner = optionB.trim();
      explanation = `${optionB.trim()} scores higher based on the priorities you selected. It appears to be the stronger choice according to your ratings.`;
    }

    setResult({
      winner,
      scoreA,
      scoreB,
      explanation,
    });
  };

  const saveDecision = () => {
    if (!result) return;

    const newDecision: SavedDecision = {
      id: `${Date.now()}-${Math.random()}`,
      optionA: optionA.trim(),
      optionB: optionB.trim(),
      winner: result.winner,
      explanation: result.explanation,
      date: new Date().toLocaleDateString(),
    };

    setHistory((previous) => [newDecision, ...previous].slice(0, 20));
  };

  const deleteDecision = (id: string) => {
    setHistory((previous) => previous.filter((item) => item.id !== id));
  };

  const resetComparison = () => {
    setOptionA("");
    setOptionB("");
    setRatingsA(defaultRatings);
    setRatingsB(defaultRatings);
    setWeights(defaultWeights);
    setResult(null);
  };

  const renderRatingInputs = (
    option: "A" | "B",
    ratings: Ratings
  ) => (
    <div className="space-y-4">
      {factors.map((factor) => (
        <div key={factor.key} className="space-y-2">
          <div className="flex justify-between gap-2">
            <span className="text-sm font-medium">{factor.label}</span>
            <span className="text-sm text-muted-foreground">
              {ratings[factor.key]}/5
            </span>
          </div>

          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={ratings[factor.key]}
            onChange={(event) =>
              updateRating(
                option,
                factor.key,
                Number(event.target.value)
              )
            }
            className="w-full accent-primary cursor-pointer"
          />

          <p className="text-xs text-muted-foreground">
            {factor.description}
          </p>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto max-w-6xl px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-5 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-xl bg-primary/10 p-3">
              <Brain className="h-7 w-7 text-primary" />
            </div>

            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Decision Helper
              </h1>
              <p className="text-sm text-muted-foreground">
                Make clearer decisions with structured comparisons.
              </p>
            </div>
          </div>

          <p className="text-muted-foreground mt-3">
            Compare your options, identify what matters most, and get a
            recommendation based on your priorities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-10">
          <Card
            className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
            onClick={() => getSuggestion("food")}
          >
            <CardHeader className="text-center">
              <Utensils className="mx-auto mb-2 h-10 w-10 text-primary" />
              <CardTitle>What to Eat</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-sm text-muted-foreground">
                Get a simple food idea when you cannot decide what to eat.
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
            onClick={() => getSuggestion("clothing")}
          >
            <CardHeader className="text-center">
              <Shirt className="mx-auto mb-2 h-10 w-10 text-primary" />
              <CardTitle>What to Wear</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-sm text-muted-foreground">
                Get outfit inspiration for your plans and occasion.
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
            onClick={() => getSuggestion("activity")}
          >
            <CardHeader className="text-center">
              <Calendar className="mx-auto mb-2 h-10 w-10 text-primary" />
              <CardTitle>What to Do Next</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-sm text-muted-foreground">
                Find a useful activity when you are unsure what to do.
              </p>
            </CardContent>
          </Card>
        </div>

        {currentSuggestion && (
          <Card className="mb-10 border-primary/30">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">
                  Your {category} suggestion
                </CardTitle>
                <Badge variant="secondary">Quick idea</Badge>
              </div>
            </CardHeader>

            <CardContent>
              <p className="mb-5 text-lg font-medium">
                {currentSuggestion}
              </p>

              <Button
                onClick={() => category && getSuggestion(category)}
                variant="outline"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Get Another Suggestion
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-3">
            <Scale className="h-6 w-6 text-primary" />
          </div>

          <div>
            <h2 className="text-2xl font-bold">Compare Two Options</h2>
            <p className="text-sm text-muted-foreground">
              Give each option a rating and let the scoring system compare them.
            </p>
          </div>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Your choices</CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="option-a">
                  Option A
                </label>

                <input
                  id="option-a"
                  value={optionA}
                  onChange={(event) => {
                    setOptionA(event.target.value);
                    setResult(null);
                  }}
                  placeholder="Example: Study at home"
                  className="w-full rounded-lg border border-input bg-background px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="option-b">
                  Option B
                </label>

                <input
                  id="option-b"
                  value={optionB}
                  onChange={(event) => {
                    setOptionB(event.target.value);
                    setResult(null);
                  }}
                  placeholder="Example: Study at a library"
                  className="w-full rounded-lg border border-input bg-background px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mb-5">
          <h2 className="text-xl font-bold">Rate your options</h2>
          <p className="text-sm text-muted-foreground">
            Use 1 for a low rating and 5 for a high rating.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>{optionA.trim() || "Option A"}</CardTitle>
            </CardHeader>
            <CardContent>
              {renderRatingInputs("A", ratingsA)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{optionB.trim() || "Option B"}</CardTitle>
            </CardHeader>
            <CardContent>
              {renderRatingInputs("B", ratingsB)}
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>What matters most to you?</CardTitle>
            <p className="text-sm text-muted-foreground">
              Increase a priority's importance to give it more influence on
              the final result.
            </p>
          </CardHeader>

          <CardContent className="grid gap-5 sm:grid-cols-2">
            {factors.map((factor) => (
              <div key={factor.key} className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">
                    {factor.label}
                  </span>
                  <Badge variant="secondary">
                    Priority: {weights[factor.key]}/5
                  </Badge>
                </div>

                <input
                  type="range"
                  min="1"
                  max="5"
                  value={weights[factor.key]}
                  onChange={(event) =>
                    updateWeight(
                      factor.key,
                      Number(event.target.value)
                    )
                  }
                  className="w-full cursor-pointer accent-primary"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3 mb-8">
          <Button
            onClick={analyseDecision}
            disabled={!optionA.trim() || !optionB.trim()}
            className="gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Analyse My Decision
          </Button>

          <Button variant="outline" onClick={resetComparison}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
        </div>

        {result && (
          <Card className="mb-10 border-primary/40">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                <CardTitle>Decision Analysis</CardTitle>
                <Badge variant="secondary">Results</Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="rounded-xl bg-primary/10 p-5">
                <p className="mb-2 text-sm text-muted-foreground">
                  Recommended option
                </p>

                <h3 className="text-2xl font-bold">
                  {result.winner}
                </h3>

                <p className="mt-3 text-sm leading-relaxed">
                  {result.explanation}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">
                    {optionA}
                  </p>
                  <p className="mt-1 text-3xl font-bold">
                    {result.scoreA}%
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Weighted score
                  </p>
                </div>

                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">
                    {optionB}
                  </p>
                  <p className="mt-1 text-3xl font-bold">
                    {result.scoreB}%
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Weighted score
                  </p>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <p className="mb-2 font-semibold">How the result works</p>
                <p className="text-sm text-muted-foreground">
                  Each rating is multiplied by the importance you assigned
                  to that factor. The scores are then converted into
                  percentages. A higher score means that option better
                  matches your selected priorities.
                </p>
              </div>

              <Button onClick={saveDecision} className="gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Save This Decision
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="mb-5 flex items-center gap-3">
          <History className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-xl font-bold">Decision History</h2>
            <p className="text-sm text-muted-foreground">
              Your saved comparisons on this device.
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center">
              <History className="mx-auto mb-3 h-9 w-9 text-muted-foreground" />
              <p className="font-medium">No saved decisions yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your saved comparisons will appear here.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <Card key={item.id}>
                <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {item.optionA} vs. {item.optionB}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Recommendation: {item.winner}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Saved {item.date}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete saved decision"
                    onClick={() => deleteDecision(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Decision Helper uses a weighted scoring system and built-in
          suggestions. It does not connect to an external AI model.
          Use the results as guidance, not as a substitute for your own
          judgement.
        </p>
      </main>
    </div>
  );
}
