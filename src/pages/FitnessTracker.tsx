import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, Plus, Target, Calendar, TrendingUp, Timer, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Workout {
  id: string;
  name: string;
  type: 'cardio' | 'strength' | 'flexibility' | 'sports';
  duration: number;
  calories?: number;
  date: string;
  notes?: string;
}

interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
}

const FitnessTracker = () => {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newWorkout, setNewWorkout] = useState({
    name: '',
    type: 'cardio' as Workout['type'],
    duration: '',
    calories: '',
    notes: ''
  });
  const [newGoal, setNewGoal] = useState({
    title: '',
    target: '',
    unit: '',
    deadline: ''
  });
  const { toast } = useToast();

  const workoutTypes = ['cardio', 'strength', 'flexibility', 'sports'];

  const addWorkout = () => {
    if (!newWorkout.name || !newWorkout.duration) {
      toast({
        title: "Missing Information",
        description: "Please provide workout name and duration.",
        variant: "destructive"
      });
      return;
    }

    const workout: Workout = {
      id: Date.now().toString(),
      name: newWorkout.name,
      type: newWorkout.type,
      duration: parseInt(newWorkout.duration),
      calories: newWorkout.calories ? parseInt(newWorkout.calories) : undefined,
      date: new Date().toISOString().split('T')[0],
      notes: newWorkout.notes
    };

    setWorkouts([...workouts, workout]);
    setNewWorkout({ name: '', type: 'cardio', duration: '', calories: '', notes: '' });
    
    toast({
      title: "Workout Logged",
      description: "Your workout has been added to your fitness log."
    });
  };

  const addGoal = () => {
    if (!newGoal.title || !newGoal.target || !newGoal.unit) {
      toast({
        title: "Missing Information",
        description: "Please fill in all goal fields.",
        variant: "destructive"
      });
      return;
    }

    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title,
      target: parseInt(newGoal.target),
      current: 0,
      unit: newGoal.unit,
      deadline: newGoal.deadline
    };

    setGoals([...goals, goal]);
    setNewGoal({ title: '', target: '', unit: '', deadline: '' });
    
    toast({
      title: "Goal Added",
      description: "Your fitness goal has been set successfully."
    });
  };

  const updateGoalProgress = (goalId: string, progress: number) => {
    setGoals(goals.map(goal => 
      goal.id === goalId ? { ...goal, current: Math.min(goal.target, goal.current + progress) } : goal
    ));
  };

  const getWorkoutTypeColor = (type: string) => {
    switch (type) {
      case 'cardio': return 'bg-red-100 text-red-800 border-red-200';
      case 'strength': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'flexibility': return 'bg-green-100 text-green-800 border-green-200';
      case 'sports': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const thisWeekWorkouts = workouts.filter(workout => {
    const workoutDate = new Date(workout.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return workoutDate >= weekAgo && workoutDate <= now;
  });

  const totalMinutes = thisWeekWorkouts.reduce((sum, workout) => sum + workout.duration, 0);
  const totalCalories = thisWeekWorkouts.reduce((sum, workout) => sum + (workout.calories || 0), 0);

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
          <div className="flex items-center gap-3 mb-4">
            <Dumbbell className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Fitness Tracker</h1>
          </div>
          <p className="text-muted-foreground">
            Log workouts, track progress, and achieve your fitness goals
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">This Week</span>
              </div>
              <p className="text-2xl font-bold mt-2">{thisWeekWorkouts.length} workouts</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Timer className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Total Minutes</span>
              </div>
              <p className="text-2xl font-bold mt-2">{totalMinutes}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Calories Burned</span>
              </div>
              <p className="text-2xl font-bold mt-2">{totalCalories}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Active Goals</span>
              </div>
              <p className="text-2xl font-bold mt-2">{goals.length}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Log Workout
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Workout name"
                  value={newWorkout.name}
                  onChange={(e) => setNewWorkout({ ...newWorkout, name: e.target.value })}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Type</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newWorkout.type}
                      onChange={(e) => setNewWorkout({ ...newWorkout, type: e.target.value as Workout['type'] })}
                    >
                      {workoutTypes.map(type => (
                        <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <Input
                    type="number"
                    placeholder="Duration (minutes)"
                    value={newWorkout.duration}
                    onChange={(e) => setNewWorkout({ ...newWorkout, duration: e.target.value })}
                  />
                </div>
                
                <Input
                  type="number"
                  placeholder="Calories burned (optional)"
                  value={newWorkout.calories}
                  onChange={(e) => setNewWorkout({ ...newWorkout, calories: e.target.value })}
                />
                
                <Input
                  placeholder="Notes (optional)"
                  value={newWorkout.notes}
                  onChange={(e) => setNewWorkout({ ...newWorkout, notes: e.target.value })}
                />
                
                <Button onClick={addWorkout} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Workout
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Set Goal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Goal title"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="number"
                    placeholder="Target amount"
                    value={newGoal.target}
                    onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                  />
                  <Input
                    placeholder="Unit (e.g., workouts, lbs)"
                    value={newGoal.unit}
                    onChange={(e) => setNewGoal({ ...newGoal, unit: e.target.value })}
                  />
                </div>
                
                <Input
                  type="date"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                />
                
                <Button onClick={addGoal} className="w-full">
                  <Target className="h-4 w-4 mr-2" />
                  Set Goal
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Workouts</CardTitle>
              </CardHeader>
              <CardContent>
                {workouts.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No workouts logged yet. Add your first workout to get started!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {workouts
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 5)
                      .map((workout) => (
                      <div key={workout.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-medium">{workout.name}</h3>
                            <p className="text-sm text-muted-foreground">{workout.date}</p>
                          </div>
                          <Badge className={getWorkoutTypeColor(workout.type)}>
                            {workout.type}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{workout.duration} min</span>
                          {workout.calories && <span>{workout.calories} cal</span>}
                        </div>
                        {workout.notes && (
                          <p className="text-sm text-muted-foreground mt-2">{workout.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fitness Goals</CardTitle>
              </CardHeader>
              <CardContent>
                {goals.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No goals set yet. Set your first fitness goal to track progress!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {goals.map((goal) => {
                      const progress = (goal.current / goal.target) * 100;
                      return (
                        <div key={goal.id} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-medium">{goal.title}</h3>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateGoalProgress(goal.id, 1)}
                            >
                              +1
                            </Button>
                          </div>
                          <div className="mb-2">
                            <div className="flex justify-between text-sm mb-1">
                              <span>{goal.current} / {goal.target} {goal.unit}</span>
                              <span>{Math.round(progress)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-primary h-2 rounded-full transition-all"
                                style={{ width: `${Math.min(100, progress)}%` }}
                              ></div>
                            </div>
                          </div>
                          {goal.deadline && (
                            <p className="text-sm text-muted-foreground">
                              Deadline: {goal.deadline}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FitnessTracker;