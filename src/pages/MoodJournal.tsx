import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Smile, Meh, Frown, Heart, Calendar, TrendingUp, ArrowLeft } from "lucide-react";

interface MoodEntry {
  id: string;
  date: string;
  mood: 'happy' | 'neutral' | 'sad';
  note: string;
  tags: string[];
}

export default function MoodJournal() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<MoodEntry[]>([
    {
      id: "1",
      date: "2024-01-15",
      mood: "happy",
      note: "Had a great day at work, completed my project and got positive feedback!",
      tags: ["work", "achievement", "productive"]
    },
    {
      id: "2", 
      date: "2024-01-14",
      mood: "neutral",
      note: "Regular day, nothing special happened. Felt okay overall.",
      tags: ["routine", "calm"]
    }
  ]);
  
  const [currentNote, setCurrentNote] = useState("");
  const [selectedMood, setSelectedMood] = useState<'happy' | 'neutral' | 'sad' | null>(null);

  const addEntry = () => {
    if (selectedMood && currentNote.trim()) {
      const newEntry: MoodEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        mood: selectedMood,
        note: currentNote,
        tags: []
      };
      setEntries([newEntry, ...entries]);
      setCurrentNote("");
      setSelectedMood(null);
    }
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'happy': return <Smile className="h-5 w-5 text-green-500" />;
      case 'neutral': return <Meh className="h-5 w-5 text-yellow-500" />;
      case 'sad': return <Frown className="h-5 w-5 text-red-500" />;
      default: return null;
    }
  };

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'happy': return 'bg-green-100 text-green-800';
      case 'neutral': return 'bg-yellow-100 text-yellow-800';
      case 'sad': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const moodCounts = entries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)} 
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold mb-2">Mood Journal</h1>
          <p className="text-muted-foreground">Track your daily emotions and reflect on your mental wellbeing</p>
        </div>

        {/* Mood Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Entries</p>
                  <p className="text-2xl font-bold">{entries.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Smile className="h-4 w-4 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Happy Days</p>
                  <p className="text-2xl font-bold">{moodCounts.happy || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Meh className="h-4 w-4 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Neutral Days</p>
                  <p className="text-2xl font-bold">{moodCounts.neutral || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Mood Trend</p>
                  <p className="text-2xl font-bold">
                    {entries.length > 0 && entries[0].mood === 'happy' ? '↗️' : 
                     entries.length > 0 && entries[0].mood === 'sad' ? '↘️' : '→'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add New Entry */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              How are you feeling today?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              {[
                { mood: 'happy', icon: Smile, label: 'Happy', color: 'text-green-500' },
                { mood: 'neutral', icon: Meh, label: 'Neutral', color: 'text-yellow-500' },
                { mood: 'sad', icon: Frown, label: 'Sad', color: 'text-red-500' }
              ].map(({ mood, icon: Icon, label, color }) => (
                <Button
                  key={mood}
                  variant={selectedMood === mood ? "default" : "outline"}
                  onClick={() => setSelectedMood(mood as any)}
                  className="flex items-center gap-2"
                >
                  <Icon className={`h-4 w-4 ${selectedMood === mood ? '' : color}`} />
                  {label}
                </Button>
              ))}
            </div>
            
            <Textarea
              placeholder="What's on your mind? Describe your day, feelings, or any thoughts you want to remember..."
              value={currentNote}
              onChange={(e) => setCurrentNote(e.target.value)}
              rows={4}
            />
            
            <Button onClick={addEntry} disabled={!selectedMood || !currentNote.trim()}>
              Save Entry
            </Button>
          </CardContent>
        </Card>

        {/* Entries History */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Your Journal Entries</h3>
          {entries.map((entry) => (
            <Card key={entry.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getMoodIcon(entry.mood)}
                    <span className="font-medium">{new Date(entry.date).toLocaleDateString()}</span>
                    <Badge className={getMoodColor(entry.mood)}>
                      {entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)}
                    </Badge>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed">{entry.note}</p>
                {entry.tags.length > 0 && (
                  <div className="flex gap-2 mt-3">
                    {entry.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">#{tag}</Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}