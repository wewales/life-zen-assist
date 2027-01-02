
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Plus,
  CheckCircle,
  Target,
  Flame,
  Calendar,
  ArrowLeft,
  Loader2,
  Trash2,
  Pencil,
  X,
  Save,
  Trophy,
  TrendingUp,
  Circle,
  Sparkles
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Habit {
  id: string;
  name: string;
  streak: number;
  completedToday: boolean;
  target: number;
  category: string;
  completionDates: string[];
}

const categories = [
  "Health",
  "Learning",
  "Fitness",
  "Productivity",
  "Personal",
  "Mindfulness",
  "Custom"
];

function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(dateString: string, amount: number) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  return getLocalDate(date);
}

function calculateStreak(completionDates: string[]) {
  const dates = new Set(completionDates);
  const today = getLocalDate();

  let currentDate = dates.has(today) ? today : shiftDate(today, -1);
  let streak = 0;

  while (dates.has(currentDate)) {
    streak++;
    currentDate = shiftDate(currentDate, -1);
  }

  return streak;
}

function getLastSevenDays() {
  const today = getLocalDate();

  return Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(today, index - 6);
    const [year, month, day] = date.split("-").map(Number);

    return {
      date,
      label: new Date(year, month - 1, day).toLocaleDateString("en", {
        weekday: "short"
      })
    };
  });
}

export default function HabitTracker() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [newCategory, setNewCategory] = useState("Personal");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const today = getLocalDate();

  const fetchHabits = useCallback(async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setUserId(null);
        setHabits([]);
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data: habitsData, error: habitsError } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (habitsError) throw habitsError;

      const { data: completionsData, error: completionsError } = await supabase
        .from("habit_completions")
        .select("habit_id, completed_date")
        .eq("user_id", user.id);

      if (completionsError) throw completionsError;

      const completionsByHabit: Record<string, string[]> = {};

      (completionsData || []).forEach((completion) => {
        if (!completionsByHabit[completion.habit_id]) {
          completionsByHabit[completion.habit_id] = [];
        }

        completionsByHabit[completion.habit_id].push(
          completion.completed_date
        );
      });

      const processedHabits: Habit[] = (habitsData || []).map((habit) => {
        const dates = completionsByHabit[habit.id] || [];

        return {
          id: habit.id,
          name: habit.name,
          target: habit.target || 30,
          category: habit.category || "Custom",
          completionDates: dates,
          completedToday: dates.includes(getLocalDate()),
          streak: calculateStreak(dates)
        };
      });

      setHabits(processedHabits);
    } catch (error) {
      console.error("Habit tracker error:", error);
      toast({
        title: "Couldn't load habits",
        description: "Please check your connection and try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHabits();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchHabits();
    });

    return () => subscription.unsubscribe();
  }, [fetchHabits]);

  const addHabit = async () => {
    const name = newHabit.trim();

    if (!name) {
      toast({
        title: "Enter a habit name",
        description: "Give your new habit a name first."
      });
      return;
    }

    if (!userId) {
      toast({
        title: "Please sign in",
        description: "You need to sign in to save habits.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase.from("habits").insert({
        user_id: userId,
        name,
        target: 30,
        category: newCategory
      });

      if (error) throw error;

      setNewHabit("");

      toast({
        title: "Habit created",
        description: `${name} has been added to your tracker.`
      });

      await fetchHabits();
    } catch (error) {
      console.error(error);
      toast({
        title: "Couldn't add habit",
        description: "Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleHabit = async (id: string) => {
    if (!userId || busyIds.includes(id)) return;

    const habit = habits.find((item) => item.id === id);
    if (!habit) return;

    setBusyIds((previous) => [...previous, id]);

    try {
      if (habit.completedToday) {
        const { error } = await supabase
          .from("habit_completions")
          .delete()
          .eq("habit_id", id)
          .eq("user_id", userId)
          .eq("completed_date", today);

        if (error) throw error;

        toast({
          title: "Completion removed",
          description: "Today's completion has been undone."
        });
      } else {
        const { error } = await supabase
          .from("habit_completions")
          .insert({
            habit_id: id,
            user_id: userId,
            completed_date: today
          });

        if (error) throw error;

        toast({
          title: "Habit completed!",
          description: `Great progress on ${habit.name}.`
        });
      }

      await fetchHabits();
    } catch (error) {
      console.error(error);
      toast({
        title: "Couldn't update habit",
        description: "Please try again.",
        variant: "destructive"
      });
    } finally {
      setBusyIds((previous) => previous.filter((item) => item !== id));
    }
  };

  const deleteHabit = async (id: string) => {
    if (!userId) return;

    const habit = habits.find((item) => item.id === id);
    if (!habit) return;

    if (!window.confirm(`Delete "${habit.name}" and its completion history?`)) {
      return;
    }

    try {
      const { error: completionError } = await supabase
        .from("habit_completions")
        .delete()
        .eq("habit_id", id)
        .eq("user_id", userId);

      if (completionError) throw completionError;

      const { error: habitError } = await supabase
        .from("habits")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (habitError) throw habitError;

      setHabits((previous) => previous.filter((item) => item.id !== id));

      toast({
        title: "Habit deleted",
        description: "The habit and its history have been removed."
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Couldn't delete habit",
        description: "Please try again.",
        variant: "destructive"
      });
    }
  };

  const startEditing = (habit: Habit) => {
    setEditingId(habit.id);
    setEditingName(habit.name);
  };

  const saveEdit = async (id: string) => {
    const name = editingName.trim();

    if (!name || !userId) return;

    try {
      const { error } = await supabase
        .from("habits")
        .update({ name })
        .eq("id", id)
        .eq("user_id", userId);

      if (error) throw error;

      setHabits((previous) =>
        previous.map((habit) =>
          habit.id === id ? { ...habit, name } : habit
        )
      );

      setEditingId(null);
      setEditingName("");

      toast({
        title: "Habit updated",
        description: "Your changes have been saved."
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Couldn't update habit",
        description: "Please try again.",
        variant: "destructive"
      });
    }
  };

  const totalHabits = habits.length;
  const completedToday = habits.filter((habit) => habit.completedToday).length;
  const completionRate = totalHabits
    ? (completedToday / totalHabits) * 100
    : 0;

  const bestStreak = Math.max(0, ...habits.map((habit) => habit.streak));

  const lastSevenDays = getLastSevenDays();

  const weeklyActivity = lastSevenDays.map((day) => ({
    ...day,
    count: habits.filter((habit) =>
      habit.completionDates.includes(day.date)
    ).length
  }));

  const weeklyTotal = weeklyActivity.reduce((sum, day) => sum + day.count, 0);
  const weeklyPossible = totalHabits * 7;
  const weeklyRate = weeklyPossible
    ? Math.round((weeklyTotal / weeklyPossible) * 100)
    : 0;

  const encouragement =
    completionRate === 100 && totalHabits > 0
      ? "Perfect day! You've completed every habit."
      : completionRate >= 70
      ? "You're making excellent progress. Keep going!"
      : completionRate > 0
      ? "Good start. Every small step counts."
      : totalHabits > 0
      ? "Choose one small habit and get started."
      : "Create your first habit and start building consistency.";

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-xl bg-primary/10">
              <Target className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Habit Tracker</h1>
              <p className="text-muted-foreground">
                Build consistency. Track progress. Celebrate every step.
              </p>
            </div>
          </div>
        </div>

        {!userId ? (
          <Card>
            <CardContent className="p-8 text-center space-y-3">
              <Target className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-xl font-semibold">Sign in to track habits</h2>
              <p className="text-muted-foreground">
                Your habits and progress are saved to your account.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="mb-6 overflow-hidden">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      <span className="font-semibold">Your daily momentum</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {encouragement}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-3xl font-bold tabular-nums">
                      {Math.round(completionRate)}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Today's completion
                    </p>
                  </div>
                </div>
                <Progress value={completionRate} className="h-2 mt-4" />
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <Target className="h-5 w-5 text-primary mb-2" />
                  <p className="text-sm text-muted-foreground">Completed today</p>
                  <p className="text-2xl font-bold">
                    {completedToday}/{totalHabits}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <Flame className="h-5 w-5 text-orange-500 mb-2" />
                  <p className="text-sm text-muted-foreground">Best active streak</p>
                  <p className="text-2xl font-bold">{bestStreak} days</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <Calendar className="h-5 w-5 text-green-500 mb-2" />
                  <p className="text-sm text-muted-foreground">Weekly progress</p>
                  <p className="text-2xl font-bold">{weeklyRate}%</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <Trophy className="h-5 w-5 text-primary mb-2" />
                  <p className="text-sm text-muted-foreground">Total habits</p>
                  <p className="text-2xl font-bold">{totalHabits}</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Last seven days
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Completed habits per day
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-2 items-end h-32">
                    {weeklyActivity.map((day) => {
                      const height = totalHabits
                        ? Math.max(5, (day.count / totalHabits) * 100)
                        : 5;

                      return (
                        <div
                          key={day.date}
                          className="flex flex-col items-center justify-end h-full gap-2"
                        >
                          <span className="text-xs font-semibold">
                            {day.count}
                          </span>
                          <div className="w-full flex-1 flex items-end">
                            <div
                              className="w-full rounded-t-md bg-primary/80 transition-all"
                              style={{ height: `${height}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {day.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    {weeklyTotal} total completions recorded this week.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Weekly summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-3xl font-bold">{weeklyTotal}</p>
                    <p className="text-sm text-muted-foreground">
                      Habit completions
                    </p>
                  </div>
                  <Progress value={weeklyRate} className="h-2" />
                  <p className="text-sm text-muted-foreground">
                    {weeklyRate}% of your possible weekly check-ins completed.
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create a new habit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-3">
                  <Input
                    placeholder="e.g. Read, practise coding, organise desk..."
                    value={newHabit}
                    maxLength={80}
                    onChange={(event) => setNewHabit(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") addHabit();
                    }}
                  />

                  <select
                    value={newCategory}
                    onChange={(event) => setNewCategory(event.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  <Button onClick={addHabit} disabled={saving}>
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    Add Habit
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">Your habits</h2>
                <p className="text-sm text-muted-foreground">
                  Mark each habit complete when you finish it.
                </p>
              </div>
              <Badge variant="outline">{totalHabits} habits</Badge>
            </div>

            {habits.length === 0 ? (
              <Card>
                <CardContent className="p-10 text-center">
                  <Circle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <h3 className="font-semibold text-lg">No habits yet</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Add your first habit above to begin tracking your progress.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {habits.map((habit) => {
                  const progress = Math.min(
                    100,
                    (habit.streak / habit.target) * 100
                  );

                  const isBusy = busyIds.includes(habit.id);
                  const isEditing = editingId === habit.id;

                  return (
                    <Card key={habit.id}>
                      <CardContent className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="flex-1 min-w-0">
                            {isEditing ? (
                              <div className="flex gap-2 mb-3">
                                <Input
                                  value={editingName}
                                  maxLength={80}
                                  onChange={(event) =>
                                    setEditingName(event.target.value)
                                  }
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") saveEdit(habit.id);
                                    if (event.key === "Escape") setEditingId(null);
                                  }}
                                  autoFocus
                                />
                                <Button
                                  size="icon"
                                  onClick={() => saveEdit(habit.id)}
                                  disabled={!editingName.trim()}
                                >
                                  <Save className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setEditingId(null)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <h3 className="font-semibold text-lg">
                                  {habit.name}
                                </h3>
                                <Badge variant="outline">
                                  {habit.category}
                                </Badge>
                                {habit.streak > 0 && (
                                  <Badge variant="secondary">
                                    <Flame className="h-3 w-3 mr-1" />
                                    {habit.streak} day streak
                                  </Badge>
                                )}
                              </div>
                            )}

                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                              <span>Streak goal: {habit.target} days</span>
                              <span>
                                {habit.streak}/{habit.target}
                              </span>
                            </div>

                            <Progress value={progress} className="h-2" />

                            <p className="text-xs text-muted-foreground mt-2">
                              {habit.completedToday
                                ? "Completed today. Great work!"
                                : "Not completed today yet."}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              size="sm"
                              variant={habit.completedToday ? "default" : "outline"}
                              onClick={() => toggleHabit(habit.id)}
                              disabled={isBusy}
                            >
                              {isBusy ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              ) : (
                                <CheckCircle className="h-4 w-4 mr-2" />
                              )}
                              {habit.completedToday ? "Done" : "Complete"}
                            </Button>

                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => startEditing(habit)}
                              title="Edit habit"
                              disabled={isEditing}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>

                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteHabit(habit.id)}
                              title="Delete habit"
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            <p className="text-xs text-muted-foreground text-center mt-8">
              Progress is based on the completion records saved to your account.
              A missed day does not erase your past achievements.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
