import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, CheckCircle, Target, Flame, Calendar, ArrowLeft, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Habit {
  id: string;
  name: string;
  streak: number;
  completedToday: boolean;
  target: number;
  category: string;
}

export default function HabitTracker() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const calculateStreak = (completions: { completed_date: string }[]) => {
    if (completions.length === 0) return 0;

    // Sort completions by date descending
    const sortedDates = completions
      .map(c => c.completed_date)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let streak = 0;
    const today = new Date(getTodayDate());
    
    for (let i = 0; i < sortedDates.length; i++) {
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      const expectedDateStr = expectedDate.toISOString().split('T')[0];
      
      if (sortedDates[i] === expectedDateStr) {
        streak++;
      } else {
        // Check if yesterday was completed (streak continues)
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (i === 0 && sortedDates[0] === yesterdayStr) {
          // Today not completed but yesterday was - count from yesterday
          for (let j = 0; j < sortedDates.length; j++) {
            const checkDate = new Date(yesterday);
            checkDate.setDate(yesterday.getDate() - j);
            const checkDateStr = checkDate.toISOString().split('T')[0];
            
            if (sortedDates[j] === checkDateStr) {
              streak++;
            } else {
              break;
            }
          }
          break;
        } else {
          break;
        }
      }
    }
    
    return streak;
  };

  const fetchHabits = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      setLoading(false);
      return;
    }

    setUserId(user.id);
    const today = getTodayDate();

    // Fetch habits with their completions
    const { data: habitsData, error: habitsError } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user.id);

    if (habitsError) {
      console.error('Error fetching habits:', habitsError);
      setLoading(false);
      return;
    }

    if (!habitsData || habitsData.length === 0) {
      setHabits([]);
      setLoading(false);
      return;
    }

    // Fetch completions for all habits
    const { data: completionsData, error: completionsError } = await supabase
      .from('habit_completions')
      .select('habit_id, completed_date')
      .eq('user_id', user.id);

    if (completionsError) {
      console.error('Error fetching completions:', completionsError);
    }

    const completionsByHabit = (completionsData || []).reduce((acc, c) => {
      if (!acc[c.habit_id]) acc[c.habit_id] = [];
      acc[c.habit_id].push({ completed_date: c.completed_date });
      return acc;
    }, {} as Record<string, { completed_date: string }[]>);

    const processedHabits: Habit[] = habitsData.map(habit => {
      const habitCompletions = completionsByHabit[habit.id] || [];
      const completedToday = habitCompletions.some(c => c.completed_date === today);
      const streak = calculateStreak(habitCompletions);

      return {
        id: habit.id,
        name: habit.name,
        target: habit.target,
        category: habit.category,
        completedToday,
        streak,
      };
    });

    setHabits(processedHabits);
    setLoading(false);
  };

  useEffect(() => {
    fetchHabits();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchHabits();
    });

    return () => subscription.unsubscribe();
  }, []);

  const addHabit = async () => {
    if (!newHabit.trim() || !userId) {
      if (!userId) {
        toast({
          title: "Please sign in",
          description: "You need to be signed in to add habits",
          variant: "destructive",
        });
      }
      return;
    }

    const { data, error } = await supabase
      .from('habits')
      .insert({
        user_id: userId,
        name: newHabit.trim(),
        target: 30,
        category: 'Custom',
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding habit:', error);
      toast({
        title: "Error",
        description: "Failed to add habit",
        variant: "destructive",
      });
      return;
    }

    const habit: Habit = {
      id: data.id,
      name: data.name,
      streak: 0,
      completedToday: false,
      target: data.target,
      category: data.category,
    };

    setHabits([...habits, habit]);
    setNewHabit("");
    toast({
      title: "Habit added",
      description: "Your new habit has been created",
    });
  };

  const toggleHabit = async (id: string) => {
    if (!userId) return;

    const habit = habits.find(h => h.id === id);
    if (!habit) return;

    const today = getTodayDate();

    if (habit.completedToday) {
      // Remove today's completion
      const { error } = await supabase
        .from('habit_completions')
        .delete()
        .eq('habit_id', id)
        .eq('completed_date', today);

      if (error) {
        console.error('Error removing completion:', error);
        return;
      }
    } else {
      // Add today's completion
      const { error } = await supabase
        .from('habit_completions')
        .insert({
          habit_id: id,
          user_id: userId,
          completed_date: today,
        });

      if (error) {
        console.error('Error adding completion:', error);
        return;
      }
    }

    // Refetch to get accurate streak calculation
    await fetchHabits();
  };

  const totalHabits = habits.length;
  const completedToday = habits.filter(h => h.completedToday).length;
  const completionRate = totalHabits > 0 ? (completedToday / totalHabits) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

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
          <h1 className="text-3xl font-bold mb-2">Habit Tracker</h1>
          <p className="text-muted-foreground">Build positive habits and track your progress daily</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Daily Progress</p>
                  <p className="text-2xl font-bold">{completedToday}/{totalHabits}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-orange-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Best Streak</p>
                  <p className="text-2xl font-bold">{Math.max(...habits.map(h => h.streak), 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Completion Rate</p>
                  <p className="text-2xl font-bold">{completionRate.toFixed(0)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Habits</p>
                  <p className="text-2xl font-bold">{totalHabits}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add New Habit */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Habit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="Enter a new habit..."
                value={newHabit}
                onChange={(e) => setNewHabit(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addHabit()}
              />
              <Button onClick={addHabit}>Add Habit</Button>
            </div>
          </CardContent>
        </Card>

        {/* Habits List */}
        <div className="space-y-4">
          {habits.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                {userId ? "No habits yet. Add your first habit above!" : "Please sign in to track your habits."}
              </CardContent>
            </Card>
          ) : (
            habits.map((habit) => (
              <Card key={habit.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">{habit.name}</h3>
                        <Badge variant="outline">{habit.category}</Badge>
                        {habit.streak > 0 && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Flame className="h-3 w-3" />
                            {habit.streak} day streak
                          </Badge>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>Progress to {habit.target} days:</span>
                          <span>{habit.streak}/{habit.target}</span>
                        </div>
                        <Progress value={(habit.streak / habit.target) * 100} className="h-2" />
                      </div>
                    </div>
                    <Button
                      variant={habit.completedToday ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleHabit(habit.id)}
                      className="ml-4"
                    >
                      {habit.completedToday ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Done
                        </>
                      ) : (
                        "Mark Complete"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
