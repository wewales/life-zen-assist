
import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare,
  Lightbulb,
  CheckCircle,
  ArrowLeft,
  Copy,
  RefreshCw,
  ShieldAlert,
  HeartHandshake,
  Target,
  Edit3,
  ClipboardCheck
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type Tone = "calm" | "assertive" | "empathetic" | "professional";

interface ResponseOption {
  title: string;
  description: string;
  message: string;
}

const tones: { value: Tone; label: string; description: string }[] = [
  { value: "calm", label: "Calm", description: "Peaceful and respectful" },
  { value: "assertive", label: "Assertive", description: "Clear boundaries" },
  { value: "empathetic", label: "Empathetic", description: "Understanding and kind" },
  { value: "professional", label: "Professional", description: "Polite and direct" }
];

const samples = [
  {
    category: "Friendship",
    situation: "My friend keeps cancelling our plans at the last minute."
  },
  {
    category: "Family",
    situation: "Someone in my family misunderstands what I say."
  },
  {
    category: "School",
    situation: "A classmate keeps interrupting me when I speak."
  },
  {
    category: "Communication",
    situation: "Someone has misunderstood a message I sent."
  },
  {
    category: "Shared responsibilities",
    situation: "I feel like I am doing more than my fair share of the work."
  }
];

function detectCategory(text: string) {
  const value = text.toLowerCase();

  if (/teacher|classmate|school|student|classroom|homework/.test(value)) return "School";
  if (/coworker|colleague|manager|workplace|office|employee/.test(value)) return "Work";
  if (/parent|mother|father|brother|sister|family|relative/.test(value)) return "Family";
  if (/friend|best friend|friendship/.test(value)) return "Friendship";
  if (/online|social media|group chat|message|texting/.test(value)) return "Online communication";
  if (/roommate|housemate|chores|dishes|cleaning/.test(value)) return "Shared responsibilities";

  return "Personal situation";
}

function detectSafetyConcern(text: string) {
  return /\b(threaten|threats|threatening|bully|bullying|harass|harassment|blackmail|unsafe|afraid|scared|violence|violent|hit me|hurt me|stalk|stalking|being followed|forced me)\b/i.test(text);
}

function createResponses(issue: string, tone: Tone): ResponseOption[] {
  const subject = issue.length > 145 ? issue.slice(0, 142).trim() + "..." : issue;

  const templates: Record<Tone, ResponseOption[]> = {
    calm: [
      {
        title: "Start a conversation",
        description: "A gentle way to open the discussion.",
        message: `Hey, I wanted to talk about something that's been on my mind. ${subject}. I don't want this to become a bigger issue. Could we talk about it calmly and understand each other?`
      },
      {
        title: "Find common ground",
        description: "Focus on understanding both sides.",
        message: `I think we may be seeing this situation differently. I'd like to understand your perspective, and I hope you can understand mine too. Can we work out a solution together?`
      },
      {
        title: "Suggest a fresh start",
        description: "Move the conversation towards a solution.",
        message: `I don't want this disagreement to affect things between us. Maybe we can discuss what happened, clear up the misunderstanding, and decide how to handle it better next time.`
      }
    ],
    assertive: [
      {
        title: "Set a clear boundary",
        description: "Explain what needs to change.",
        message: `I want to be clear about this: ${subject}. This situation is not working for me. I'd appreciate it if we could address it and agree on a fair way forward.`
      },
      {
        title: "Be direct",
        description: "Communicate your position clearly.",
        message: `I understand that we may disagree, but I also want my point of view to be heard. I'd like us to discuss this respectfully and take both perspectives seriously.`
      },
      {
        title: "Ask for a practical change",
        description: "Turn the disagreement into an action.",
        message: `I'd like us to make a specific change so this doesn't keep happening. Can we agree on what each of us will do differently from now on?`
      }
    ],
    empathetic: [
      {
        title: "Acknowledge their perspective",
        description: "Show that you are willing to listen.",
        message: `I understand that you may have your own reasons for what happened. I would like to understand your side better. Could we talk about it and share how we both feel?`
      },
      {
        title: "Explain without blaming",
        description: "Keep the conversation considerate.",
        message: `I value our relationship, so I wanted to be honest about something. ${subject}. I'm not trying to blame you. I just hope we can understand each other better.`
      },
      {
        title: "Work together",
        description: "Encourage cooperation.",
        message: `I think we both deserve to feel heard. Instead of arguing about who's right, could we talk about what would make this situation better for both of us?`
      }
    ],
    professional: [
      {
        title: "Request a discussion",
        description: "A structured and respectful approach.",
        message: `I'd like to discuss the following concern: ${subject}. I believe it would be helpful to clarify the situation and understand each other's expectations. Would you be available to discuss a solution?`
      },
      {
        title: "Clarify expectations",
        description: "Reduce future misunderstandings.",
        message: `I think there may be a misunderstanding regarding this situation. Could we clarify what happened and agree on expectations going forward?`
      },
      {
        title: "Propose next steps",
        description: "Keep the focus on resolution.",
        message: `I'd appreciate the opportunity to resolve this constructively. I suggest we identify the main issue, hear both perspectives, and agree on a practical next step.`
      }
    ]
  };

  return templates[tone];
}

export default function ConflictResolver() {
  const navigate = useNavigate();

  const [inputMessage, setInputMessage] = useState("");
  const [tone, setTone] = useState<Tone>("calm");
  const [responses, setResponses] = useState<ResponseOption[]>([]);
  const [selectedResponse, setSelectedResponse] = useState<number | null>(null);
  const [category, setCategory] = useState("");
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const safetyConcern = detectSafetyConcern(inputMessage);

  const analyzeMessage = () => {
    const issue = inputMessage.trim();

    if (!issue) {
      setError("Please describe the situation first.");
      return;
    }

    if (issue.length < 12) {
      setError("Please provide a little more detail so the suggestions are useful.");
      return;
    }

    setError("");
    setCategory(detectCategory(issue));
    setSelectedResponse(null);
    setCopied(false);
    setEditing(false);

    if (detectSafetyConcern(issue)) {
      setResponses([]);
      setHasAnalyzed(true);
      return;
    }

    setResponses(createResponses(issue, tone));
    setHasAnalyzed(true);
  };

  const regenerateResponses = () => {
    if (!inputMessage.trim()) return;

    setResponses(createResponses(inputMessage.trim(), tone));
    setSelectedResponse(null);
    setCopied(false);
    setEditing(false);
  };

  const changeTone = (newTone: Tone) => {
    setTone(newTone);

    if (hasAnalyzed && !detectSafetyConcern(inputMessage)) {
      setResponses(createResponses(inputMessage.trim(), newTone));
      setSelectedResponse(null);
      setCopied(false);
      setEditing(false);
    }
  };

  const copyResponse = async () => {
    if (selectedResponse === null || !responses[selectedResponse]) return;

    try {
      await navigator.clipboard.writeText(responses[selectedResponse].message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Clipboard access is unavailable. Select and copy the text manually.");
    }
  };

  const editSelectedResponse = () => {
    if (selectedResponse === null || !responses[selectedResponse]) return;

    setInputMessage(responses[selectedResponse].message);
    setHasAnalyzed(false);
    setEditing(true);
    setError("");
  };

  const loadSample = (situation: string) => {
    setInputMessage(situation);
    setResponses([]);
    setSelectedResponse(null);
    setHasAnalyzed(false);
    setError("");
    setEditing(false);
  };

  const reset = () => {
    setInputMessage("");
    setResponses([]);
    setSelectedResponse(null);
    setHasAnalyzed(false);
    setError("");
    setCopied(false);
    setEditing(false);
  };

  const selectedTone = tones.find((item) => item.value === tone);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-7">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="gap-2 mb-5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>

          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <div className="p-3 rounded-xl bg-primary/10">
              <MessageSquare className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                Micro-Conflict Resolver
              </h1>
              <p className="text-sm text-muted-foreground">
                Turn difficult conversations into constructive solutions.
              </p>
            </div>
            <Badge variant="premium">Premium</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  Describe the situation
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <Textarea
                  value={inputMessage}
                  onChange={(e) => {
                    setInputMessage(e.target.value);
                    setError("");
                  }}
                  placeholder="Explain what happened, who is involved, and what you would like to resolve..."
                  className="min-h-[150px] resize-y"
                  maxLength={1200}
                />

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Only share details you're comfortable sharing.</span>
                  <span>{inputMessage.length}/1200</span>
                </div>

                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                <div>
                  <p className="text-sm font-semibold mb-3">Choose your tone</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {tones.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => changeTone(item.value)}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          tone === item.value
                            ? "border-primary bg-primary/10 ring-1 ring-primary"
                            : "border-border hover:bg-muted/50"
                        }`}
                      >
                        <span className="block text-sm font-semibold">
                          {item.label}
                        </span>
                        <span className="block text-xs text-muted-foreground mt-1">
                          {item.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={analyzeMessage}
                    disabled={!inputMessage.trim()}
                    className="gap-2"
                  >
                    <Lightbulb className="h-4 w-4" />
                    Analyse Situation
                  </Button>

                  <Button
                    variant="outline"
                    onClick={regenerateResponses}
                    disabled={!hasAnalyzed || safetyConcern}
                    className="gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Regenerate
                  </Button>

                  <Button variant="ghost" onClick={reset}>
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>

            {hasAnalyzed && safetyConcern && (
              <Card className="border-destructive/40">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <ShieldAlert className="h-5 w-5" />
                    Your safety comes first
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p>
                    Your description may involve bullying, threats, harassment,
                    or an unsafe situation. This is more serious than an ordinary
                    disagreement.
                  </p>
                  <p>
                    You do not have to handle it alone. Consider speaking with
                    a trusted adult, family member, teacher, or appropriate
                    support person. If you are in immediate danger, move to a
                    safer place and contact local emergency help.
                  </p>
                  <p className="text-muted-foreground">
                    This tool will not recommend confronting someone who may
                    put you at risk.
                  </p>
                </CardContent>
              </Card>
            )}

            {hasAnalyzed && !safetyConcern && (
              <Card variant="elevated" className="animate-fade-in">
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="premium">Situation Analysis</Badge>
                    <Badge variant="outline">{category}</Badge>
                    <Badge variant="secondary">{tone} tone</Badge>
                  </div>
                  <CardTitle className="text-xl">
                    Your response options
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Choose the response that best reflects what you want to say.
                    You can edit it before using it.
                  </p>
                </CardHeader>

                <CardContent className="space-y-4">
                  {responses.map((response, index) => (
                    <button
                      key={`${tone}-${index}`}
                      type="button"
                      onClick={() => {
                        setSelectedResponse(index);
                        setCopied(false);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        selectedResponse === index
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:bg-muted/40"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary font-bold text-sm">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm mb-1">
                            {response.title}
                          </p>
                          <p className="text-xs text-muted-foreground mb-3">
                            {response.description}
                          </p>
                          <p className="text-sm leading-relaxed">
                            {response.message}
                          </p>
                        </div>
                        {selectedResponse === index && (
                          <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                        )}
                      </div>
                    </button>
                  ))}

                  {selectedResponse !== null && responses[selectedResponse] && (
                    <div className="pt-4 border-t space-y-3">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <ClipboardCheck className="h-4 w-4 text-primary" />
                        Selected response
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button onClick={copyResponse} className="gap-2">
                          {copied ? (
                            <>
                              <CheckCircle className="h-4 w-4" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              Copy Response
                            </>
                          )}
                        </Button>

                        <Button
                          variant="outline"
                          onClick={editSelectedResponse}
                          className="gap-2"
                        >
                          <Edit3 className="h-4 w-4" />
                          Edit Response
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {hasAnalyzed && !safetyConcern && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    A practical resolution plan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    ["Understand the issue", "Identify what specifically went wrong, rather than focusing on personal attacks."],
                    ["Listen to both sides", "Give everyone a chance to explain their perspective without interruption."],
                    ["Agree on one next step", "Choose a realistic action that can help prevent the same disagreement."],
                    ["Review the outcome", "Check whether the solution worked and discuss any remaining concerns."]
                  ].map(([title, description], index) => (
                    <div key={title} className="flex gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{title}</p>
                        <p className="text-sm text-muted-foreground">
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Try a sample situation</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Select one to fill the description box.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {samples.map((sample) => (
                  <button
                    key={sample.category}
                    type="button"
                    onClick={() => loadSample(sample.situation)}
                    className="w-full text-left p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <Badge variant="outline" className="mb-2">
                      {sample.category}
                    </Badge>
                    <p className="text-sm">{sample.situation}</p>
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <HeartHandshake className="h-5 w-5 text-primary" />
                  Conflict resolution tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold mb-1">Use specific examples</p>
                  <p className="text-muted-foreground">
                    Explain what happened instead of making general accusations.
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Avoid blame</p>
                  <p className="text-muted-foreground">
                    Use statements about your own perspective and needs.
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Listen carefully</p>
                  <p className="text-muted-foreground">
                    Understanding someone does not mean you must agree with them.
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Choose the right moment</p>
                  <p className="text-muted-foreground">
                    If emotions are high, take a break and return to the
                    conversation when it feels appropriate.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="rounded-xl border border-border p-4 text-xs text-muted-foreground space-y-2">
              <p className="font-semibold text-foreground">A note about this tool</p>
              <p>
                Suggestions are generated using built-in rules and templates.
                They are not generated by a connected AI service or a substitute
                for professional support.
              </p>
              <p>
                Avoid entering passwords, private identifying details, or
                information you would not want stored in your browser.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
