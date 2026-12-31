
import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Brain, Search, MapPin, Clock, Sparkles, ArrowLeft,
  History, AlertCircle, Package, RefreshCw
} from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ActivityRecord {
  source: string;
  text: string;
  date: string;
  explicitLocation: string;
}

interface Prediction {
  location: string;
  score: number;
  reasons: string[];
  directMatch: boolean;
}

const excludedKeys = /auth|token|password|credential|billing|payment|session|secret/i;
const relevantKeys = /decision|energy|mood|activity|context|history|home|tracker|expense|social|conflict|routine|note/i;

const roomPatterns: [RegExp, string][] = [
  [/\bbedroom\b|\bbed\b|\bsleeping room\b/i, "Bedroom"],
  [/\bkitchen\b|\bcooking area\b/i, "Kitchen"],
  [/\bliving room\b|\bsofa\b|\bcouch\b|\btv room\b/i, "Living room"],
  [/\bstudy room\b|\bstudy area\b|\bworkspace\b|\bdesk\b|\boffice\b/i, "Study room / workspace"],
  [/\bbathroom\b|\bwashroom\b|\bshower\b/i, "Bathroom"],
  [/\bgarage\b/i, "Garage"],
  [/\bgarden\b|\byard\b|\boutside\b|\boutdoors\b/i, "Outside / garden"],
  [/\bhallway\b|\bcorridor\b|\bentrance\b/i, "Hallway / entrance"],
  [/\bcar\b|\bvehicle\b/i, "Car"]
];

const activityPatterns: [RegExp, string][] = [
  [/\bhomework\b|\bstudy\b|\bstudying\b|\bassignment\b|\breading\b/i, "Study room / workspace"],
  [/\bcook\b|\bcooking\b|\bmeal\b|\beat\b|\bfood\b|\bsnack\b/i, "Kitchen"],
  [/\bsleep\b|\bsleeping\b|\bnap\b|\brest\b|\bbed\b/i, "Bedroom / resting area"],
  [/\bfootball\b|\bplay outside\b|\bplaying outside\b|\bwalk\b|\bgarden\b|\brunning\b/i, "Outside / garden"],
  [/\bwatch tv\b|\btelevision\b|\bmovie\b|\bcouch\b|\bsofa\b/i, "Living room"],
  [/\bshower\b|\bbrush teeth\b|\bwash up\b/i, "Bathroom"]
];

const itemAliases: Record<string, string[]> = {
  charger: ["charger", "charging cable", "usb cable", "power adapter"],
  keys: ["keys", "keychain", "house key"],
  phone: ["phone", "mobile", "smartphone"],
  wallet: ["wallet", "purse"],
  headphones: ["headphones", "earphones", "earbuds"],
  glasses: ["glasses", "spectacles"],
  laptop: ["laptop", "notebook computer"],
  bag: ["bag", "backpack", "schoolbag"]
};

function getAliases(query: string) {
  const normalized = query.toLowerCase().trim();
  const aliases = itemAliases[normalized] || [normalized];
  return aliases.filter(Boolean);
}

function getSourceName(key: string) {
  if (key.toLowerCase().includes("decision")) return "Decision Helper";
  if (key.toLowerCase().includes("energy") || key.toLowerCase().includes("mood")) {
    return "Energy & Mood Optimizer";
  }
  if (key.toLowerCase().includes("context") || key.toLowerCase().includes("activity")) {
    return "Activity history";
  }
  return key.replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ");
}

function collectRecords(): ActivityRecord[] {
  const records: ActivityRecord[] = [];

  const walk = (
    value: unknown,
    source: string,
    inheritedDate = ""
  ) => {
    if (Array.isArray(value)) {
      value.forEach(item => walk(item, source, inheritedDate));
      return;
    }

    if (value && typeof value === "object") {
      const object = value as Record<string, unknown>;

      const dateEntry = Object.entries(object).find(
        ([key, entry]) =>
          /date|timestamp|createdat|updatedat/i.test(key) &&
          typeof entry === "string" &&
          !Number.isNaN(new Date(entry).getTime())
      );

      const date = dateEntry
        ? String(dateEntry[1])
        : inheritedDate;

      const textParts: string[] = [];
      let explicitLocation = "";

      Object.entries(object).forEach(([key, entry]) => {
        if (
          typeof entry === "string" ||
          typeof entry === "number" ||
          typeof entry === "boolean"
        ) {
          if (!/^(id|date|timestamp|createdat|updatedat)$/i.test(key)) {
            textParts.push(`${key}: ${entry}`);
          }

          if (
            /location|room|place|where|environment|lastknown/i.test(key) &&
            typeof entry === "string"
          ) {
            explicitLocation = entry;
          }
        }
      });

      if (textParts.length) {
        records.push({
          source: getSourceName(source),
          text: textParts.join(" | "),
          date,
          explicitLocation
        });
      }

      Object.entries(object).forEach(([key, entry]) => {
        if (entry && typeof entry === "object") {
          walk(entry, source, date);
        }
      });

      return;
    }

    if (typeof value === "string" && value.length > 3) {
      records.push({
        source: getSourceName(source),
        text: value,
        date: inheritedDate,
        explicitLocation: ""
      });
    }
  };

  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key || excludedKeys.test(key) || !relevantKeys.test(key)) continue;

      const raw = localStorage.getItem(key);
      if (!raw) continue;

      try {
        walk(JSON.parse(raw), key);
      } catch {
        walk(raw, key);
      }
    }
  } catch {
    return records;
  }

  return records;
}

function findLocations(text: string, explicitLocation: string) {
  const locations: string[] = [];

  if (explicitLocation.trim()) {
    locations.push(explicitLocation.trim());
  }

  roomPatterns.forEach(([pattern, location]) => {
    if (pattern.test(text) && !locations.includes(location)) {
      locations.push(location);
    }
  });

  return locations;
}

function getAgeHours(date: string) {
  if (!date) return 72;

  const parsed = new Date(date).getTime();
  if (Number.isNaN(parsed)) return 72;

  return Math.max(0, (Date.now() - parsed) / 3600000);
}

function analyzeActivity(query: string, records: ActivityRecord[]) {
  const aliases = getAliases(query);
  const predictions = new Map<string, Prediction>();
  const evidence: {
    source: string;
    text: string;
    date: string;
    directMatch: boolean;
  }[] = [];

  const addPrediction = (
    location: string,
    score: number,
    reason: string,
    directMatch: boolean
  ) => {
    const key = location.toLowerCase();
    const existing = predictions.get(key) || {
      location,
      score: 0,
      reasons: [],
      directMatch: false
    };

    existing.score += score;
    existing.directMatch = existing.directMatch || directMatch;

    if (!existing.reasons.includes(reason)) {
      existing.reasons.push(reason);
    }

    predictions.set(key, existing);
  };

  records.forEach(record => {
    const text = record.text.toLowerCase();
    const matchedAlias = aliases.find(alias => text.includes(alias));
    const directMatch = Boolean(matchedAlias);
    const ageHours = getAgeHours(record.date);
    const recency = Math.max(0.5, 8 / (1 + ageHours / 24));

    const locations = findLocations(record.text, record.explicitLocation);

    if (directMatch) {
      evidence.push({
        source: record.source,
        text: record.text.slice(0, 220),
        date: record.date,
        directMatch: true
      });

      locations.forEach(location => {
        addPrediction(
          location,
          12 + recency,
          `Your ${record.source} history mentioned "${matchedAlias}" and this location.`,
          true
        );
      });
    } else {
      const hints = activityPatterns
        .filter(([pattern]) => pattern.test(record.text))
        .map(([, location]) => location);

      hints.forEach(location => {
        addPrediction(
          location,
          1 + recency * 0.25,
          `A recent activity in ${record.source} may relate to this area.`,
          false
        );
      });

      locations.forEach(location => {
        addPrediction(
          location,
          0.5 + recency * 0.15,
          `This location appeared in your ${record.source} history.`,
          false
        );
      });

      const energyMatch = record.text.match(/energy(?:level)?\s*[:=]\s*(\d+)/i);
      if (energyMatch) {
        const level = Number(energyMatch[1]);

        if (level <= 2) {
          addPrediction(
            "Resting area (very uncertain)",
            0.7,
            "A low-energy check-in is a weak clue about your activity, not your actual location.",
            false
          );
        } else if (level >= 9) {
          addPrediction(
            "Workspace or active area (very uncertain)",
            0.7,
            "A high-energy check-in is a weak activity clue, not proof of a location.",
            false
          );
        }
      }
    }
  });

  const ranked = Array.from(predictions.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return {
    ranked,
    evidence: evidence.slice(0, 8),
    directMatches: evidence.length
  };
}

export default function HomeTracker() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [result, setResult] = useState<ReturnType<typeof analyzeActivity> | null>(null);

  const analyze = () => {
    if (!query.trim()) return;

    const savedRecords = collectRecords();
    setRecords(savedRecords);
    setResult(analyzeActivity(query.trim(), savedRecords));
    setSearched(true);
  };

  const reset = () => {
    setQuery("");
    setResult(null);
    setSearched(false);
    setRecords([]);
  };

  const directMatchCount = result?.directMatches || 0;

  const confidenceLabel = (prediction: Prediction, index: number) => {
    if (prediction.directMatch && index === 0) return "Direct clue";
    if (prediction.directMatch) return "Related clue";
    return "Weak possibility";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto max-w-5xl px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-3">
            <Brain className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Home Chaos Resolver
            </h1>
            <p className="text-sm text-muted-foreground">
              Search your activity history for clues about missing belongings.
            </p>
          </div>
        </div>

        <Card className="mb-6 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              What are you trying to find?
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              You do not need to register the item first. Just enter its name.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                value={query}
                onChange={event => setQuery(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Enter") analyze();
                }}
                placeholder="e.g. Phone charger, keys, headphones..."
                className="flex-1"
              />
              <Button
                onClick={analyze}
                disabled={!query.trim()}
                className="gap-2"
              >
                <Search className="h-4 w-4" />
                Analyze my activity
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {["Charger", "Keys", "Phone", "Wallet", "Headphones"].map(item => (
                <Button
                  key={item}
                  size="sm"
                  variant="outline"
                  onClick={() => setQuery(item)}
                >
                  {item}
                </Button>
              ))}
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3">
              <History className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                Analysis uses relevant activity saved by Life Assistant in this
                browser. It does not use GPS, phone movement or other apps.
              </p>
            </div>
          </CardContent>
        </Card>

        {searched && result && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Analysis for "{query}"
                </h2>
                <p className="text-sm text-muted-foreground">
                  Reviewed {records.length} saved activity records.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={reset} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                New search
              </Button>
            </div>

            {result.ranked.length > 0 ? (
              <div className="grid gap-4">
                {result.ranked.map((prediction, index) => (
                  <Card key={prediction.location}>
                    <CardContent className="p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="rounded-lg bg-primary/10 p-2">
                            <MapPin className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              {index === 0 ? "Top suggestion" : `Possibility ${index + 1}`}
                            </p>
                            <h3 className="text-lg font-semibold">
                              {prediction.location}
                            </h3>
                          </div>
                        </div>
                        <Badge variant={prediction.directMatch ? "default" : "outline"}>
                          {confidenceLabel(prediction, index)}
                        </Badge>
                      </div>

                      <div className="mt-4 space-y-2">
                        {prediction.reasons.map((reason, reasonIndex) => (
                          <p
                            key={reasonIndex}
                            className="text-sm text-muted-foreground"
                          >
                            • {reason}
                          </p>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-10 text-center">
                  <AlertCircle className="mx-auto mb-3 h-9 w-9 text-muted-foreground" />
                  <h3 className="font-semibold">Not enough useful clues yet</h3>
                  <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
                    I couldn't connect this item to a recorded location or
                    activity. Keep using Life Assistant and save relevant
                    entries. The item does not need to be registered here.
                  </p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <History className="h-5 w-5" />
                  Evidence found
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {result.evidence.length ? (
                  result.evidence.map((entry, index) => (
                    <div key={index} className="rounded-lg border p-3">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium">{entry.source}</p>
                        <Badge variant="outline">Item mentioned</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {entry.text}
                      </p>
                      {entry.date && (
                        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {new Date(entry.date).toLocaleString()}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No direct mention of this item was found. Suggestions are
                    based only on general activity clues.
                  </p>
                )}
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground">
              These are estimates based on saved information, not verified
              locations. Energy and mood alone cannot tell the app which room
              someone was in.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
