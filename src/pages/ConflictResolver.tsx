import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Lightbulb, CheckCircle, ArrowLeft, Send, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ConflictScenario {
  id: string;
  situation: string;
  suggestedResponses: string[];
  tone: "calm" | "assertive" | "empathetic" | "professional";
  category: string;
}

export default function ConflictResolver() {
  const navigate = useNavigate();
  const [inputMessage, setInputMessage] = useState("");
  const [currentScenario, setCurrentScenario] = useState<ConflictScenario | null>(null);
  const [selectedResponse, setSelectedResponse] = useState<string>("");

  const sampleScenarios: ConflictScenario[] = [
    {
      id: "1",
      situation: "Your roommate keeps leaving dishes in the sink",
      suggestedResponses: [
        "Hey! I noticed the dishes have been piling up. Could we work out a system that works for both of us?",
        "I've been doing most of the dishes lately and I'm feeling a bit overwhelmed. Can we chat about sharing the load?",
        "Would you be open to discussing our kitchen cleanup routine? I'd love to find a solution we're both happy with."
      ],
      tone: "calm",
      category: "Living Situation"
    },
    {
      id: "2",
      situation: "A coworker takes credit for your ideas in meetings",
      suggestedResponses: [
        "I'd like to discuss the project we worked on together. I feel my contributions weren't fully acknowledged in the meeting.",
        "Could we set up some time to talk? I want to make sure we're on the same page about our collaborative work.",
        "I noticed some confusion about who worked on what in today's meeting. Should we clarify our roles going forward?"
      ],
      tone: "professional",
      category: "Workplace"
    }
  ];

  const analyzeMessage = () => {
    if (!inputMessage.trim()) return;

    // Simulate AI analysis - in real app this would call an AI service
    const responses = [
      "I understand you're frustrated, and I want to work together to fix this. Can we find a time to talk it through?",
      "I hear what you're saying. Let me think about this from your perspective and get back to you with some ideas.",
      "This seems important to you, and I want to make sure I understand correctly. Could you help me see your point of view?",
      "I appreciate you bringing this up. Let's figure out a solution that works for both of us."
    ];

    const scenario: ConflictScenario = {
      id: Date.now().toString(),
      situation: inputMessage,
      suggestedResponses: responses,
      tone: "empathetic",
      category: "Personal"
    };

    setCurrentScenario(scenario);
  };

  const loadSampleScenario = (scenario: ConflictScenario) => {
    setCurrentScenario(scenario);
    setInputMessage(scenario.situation);
  };

  const getToneColor = (tone: string) => {
    switch (tone) {
      case "calm": return "bg-blue-100 text-blue-800";
      case "assertive": return "bg-orange-100 text-orange-800";
      case "empathetic": return "bg-purple-100 text-purple-800";
      case "professional": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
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
            <MessageSquare className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Micro-Conflict Resolver</h1>
            <Badge variant="premium">Premium</Badge>
          </div>
          <p className="text-muted-foreground">
            Get AI-powered suggestions for calm, effective responses to daily conflicts and difficult conversations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Describe Your Situation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Describe the conflict or difficult conversation you're facing. For example: 'My friend always cancels plans last minute and I'm getting frustrated...'"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="min-h-[120px]"
                />
                <div className="flex gap-2">
                  <Button 
                    onClick={analyzeMessage} 
                    disabled={!inputMessage.trim()}
                    className="gap-2"
                  >
                    <Lightbulb className="h-4 w-4" />
                    Get AI Suggestions
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => analyzeMessage()}
                    disabled={!currentScenario}
                    className="gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Generate New Responses
                  </Button>
                </div>
              </CardContent>
            </Card>

            {currentScenario && (
              <Card variant="elevated" className="animate-fade-in">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="premium">AI Suggestions</Badge>
                    <Badge className={getToneColor(currentScenario.tone)}>
                      {currentScenario.tone} tone
                    </Badge>
                  </div>
                  <CardTitle>Recommended Responses</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentScenario.suggestedResponses.map((response, index) => (
                    <div 
                      key={index}
                      className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:bg-muted/50 ${
                        selectedResponse === response ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                      onClick={() => setSelectedResponse(response)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="text-sm font-medium text-primary">Option {index + 1}</div>
                        <div className="flex-1">
                          <p className="text-sm">{response}</p>
                        </div>
                        {selectedResponse === response && (
                          <CheckCircle className="h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {selectedResponse && (
                    <div className="pt-4 border-t">
                      <div className="flex gap-2">
                        <Button className="gap-2">
                          <Send className="h-4 w-4" />
                          Use This Response
                        </Button>
                        <Button variant="outline">
                          Copy to Clipboard
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sample Scenarios</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {sampleScenarios.map((scenario) => (
                  <div 
                    key={scenario.id}
                    className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => loadSampleScenario(scenario)}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">{scenario.category}</Badge>
                      <Badge className={`text-xs ${getToneColor(scenario.tone)}`}>
                        {scenario.tone}
                      </Badge>
                    </div>
                    <p className="text-sm">{scenario.situation}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Quick Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Use "I" statements to express your feelings without blame</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Acknowledge the other person's perspective first</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Focus on solutions rather than problems</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Take time to cool down before responding if emotions are high</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}