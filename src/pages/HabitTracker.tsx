import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, CheckCircle, Target, Flame, Calendar, ArrowLeft } from "lucide-react";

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
  const [habits, setHabits] = useState<Habit[]>([
    { id: "1", name: "Drink 8 glasses of water", streak: 5, completedToday: false, target: 30, category: "Health" },
    { id: "2", name: "Read for 30 minutes", streak: 12, completedToday: true, target: 30, category: "Learning" },
    { id: "3", name: "Exercise for 45 minutes", streak: 3, completedToday: false, target: 30, category: "Fitness" },
  ]);
  const [newHabit, setNewHabit] = useState("");

  const addHabit = () => {
    if (newHabit.trim()) {
      const habit: Habit = {
        id: Date.now().toString(),
        name: newHabit,
        streak: 0,
        completedToday: false,
        target: 30,
        category: "Custom"
      };
      setHabits([...habits, habit]);
      setNewHabit("");
    }
  };

  const toggleHabit = (id: string) => {
    setHabits(habits.map(habit => 
      habit.id === id 
        ? { 
            ...habit, 
            completedToday: !habit.completedToday,
            streak: !habit.completedToday ? habit.streak + 1 : Math.max(0, habit.streak - 1)
          }
        : habit
    ));
  };

  const totalHabits = habits.length;
  const completedToday = habits.filter(h => h.completedToday).length;
  const completionRate = totalHabits > 0 ? (completedToday / totalHabits) * 100 : 0;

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
          {habits.map((habit) => (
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
          ))}
        </div>
      </main>
    </div>
  );
}