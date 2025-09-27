import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shield, Plus, Smartphone, Clock, TrendingDown, Target, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ScreenTimeEntry {
  id: string;
  app: string;
  duration: number;
  category: 'social' | 'productivity' | 'entertainment' | 'utility' | 'games';
  date: string;
}

interface DigitalGoal {
  id: string;
  title: string;
  type: 'limit' | 'reduce' | 'eliminate';
  target: number;
  current: number;
  unit: 'minutes' | 'hours' | 'times';
  deadline?: string;
}

interface DigitalBreak {
  id: string;
  startTime: string;
  endTime: string;
  duration: number;
  type: 'phone_free' | 'app_break' | 'device_free';
  date: string;
}

const DigitalWellness = () => {
  const navigate = useNavigate();
  const [screenTimeEntries, setScreenTimeEntries] = useState<ScreenTimeEntry[]>([]);
  const [digitalGoals, setDigitalGoals] = useState<DigitalGoal[]>([]);
  const [digitalBreaks, setDigitalBreaks] = useState<DigitalBreak[]>([]);
  const [newEntry, setNewEntry] = useState({
    app: '',
    duration: '',
    category: 'social' as ScreenTimeEntry['category']
  });
  const [newGoal, setNewGoal] = useState({
    title: '',
    type: 'limit' as DigitalGoal['type'],
    target: '',
    unit: 'minutes' as DigitalGoal['unit'],
    deadline: ''
  });
  const [newBreak, setNewBreak] = useState({
    startTime: '',
    endTime: '',
    type: 'phone_free' as DigitalBreak['type']
  });
  const { toast } = useToast();

  const categories = ['social', 'productivity', 'entertainment', 'utility', 'games'];
  const goalTypes = ['limit', 'reduce', 'eliminate'];
  const units = ['minutes', 'hours', 'times'];
  const breakTypes = ['phone_free', 'app_break', 'device_free'];

  const addScreenTimeEntry = () => {
    if (!newEntry.app || !newEntry.duration) {
      toast({
        title: "Missing Information",
        description: "Please provide app name and duration.",
        variant: "destructive"
      });
      return;
    }

    const entry: ScreenTimeEntry = {
      id: Date.now().toString(),
      app: newEntry.app,
      duration: parseInt(newEntry.duration),
      category: newEntry.category,
      date: new Date().toISOString().split('T')[0]
    };

    setScreenTimeEntries([...screenTimeEntries, entry]);
    setNewEntry({ app: '', duration: '', category: 'social' });
    
    toast({
      title: "Screen Time Logged",
      description: "Your app usage has been recorded."
    });
  };

  const addDigitalGoal = () => {
    if (!newGoal.title || !newGoal.target) {
      toast({
        title: "Missing Information",
        description: "Please provide goal title and target.",
        variant: "destructive"
      });
      return;
    }

    const goal: DigitalGoal = {
      id: Date.now().toString(),
      title: newGoal.title,
      type: newGoal.type,
      target: parseInt(newGoal.target),
      current: 0,
      unit: newGoal.unit,
      deadline: newGoal.deadline
    };

    setDigitalGoals([...digitalGoals, goal]);
    setNewGoal({ title: '', type: 'limit', target: '', unit: 'minutes', deadline: '' });
    
    toast({
      title: "Digital Goal Set",
      description: "Your digital wellness goal has been created."
    });
  };

  const addDigitalBreak = () => {
    if (!newBreak.startTime || !newBreak.endTime) {
      toast({
        title: "Missing Information",
        description: "Please provide start and end time for the break.",
        variant: "destructive"
      });
      return;
    }

    const start = new Date(`2000-01-01T${newBreak.startTime}`);
    const end = new Date(`2000-01-01T${newBreak.endTime}`);
    const duration = (end.getTime() - start.getTime()) / (1000 * 60);

    if (duration <= 0) {
      toast({
        title: "Invalid Time",
        description: "End time must be after start time.",
        variant: "destructive"
      });
      return;
    }

    const breakEntry: DigitalBreak = {
      id: Date.now().toString(),
      startTime: newBreak.startTime,
      endTime: newBreak.endTime,
      duration,
      type: newBreak.type,
      date: new Date().toISOString().split('T')[0]
    };

    setDigitalBreaks([...digitalBreaks, breakEntry]);
    setNewBreak({ startTime: '', endTime: '', type: 'phone_free' });
    
    toast({
      title: "Digital Break Logged",
      description: "Your device-free time has been recorded."
    });
  };

  const updateGoalProgress = (goalId: string, progress: number) => {
    setDigitalGoals(digitalGoals.map(goal => 
      goal.id === goalId ? { ...goal, current: Math.min(goal.target, goal.current + progress) } : goal
    ));
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'social': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'productivity': return 'bg-green-100 text-green-800 border-green-200';
      case 'entertainment': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'utility': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'games': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getBreakTypeColor = (type: string) => {
    switch (type) {
      case 'phone_free': return 'bg-green-100 text-green-800 border-green-200';
      case 'app_break': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'device_free': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const todayScreenTime = screenTimeEntries
    .filter(entry => entry.date === new Date().toISOString().split('T')[0])
    .reduce((sum, entry) => sum + entry.duration, 0);

  const weeklyBreaks = digitalBreaks.filter(breakEntry => {
    const breakDate = new Date(breakEntry.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return breakDate >= weekAgo && breakDate <= now;
  });

  const totalBreakTime = weeklyBreaks.reduce((sum, breakEntry) => sum + breakEntry.duration, 0);
  const activeGoals = digitalGoals.length;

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
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Digital Wellness</h1>
          </div>
          <p className="text-muted-foreground">
            Track screen time, monitor app usage, and maintain healthy digital habits
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Today's Screen Time</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(todayScreenTime)} min</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Break Time</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(totalBreakTime)} min</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Weekly Breaks</span>
              </div>
              <p className="text-2xl font-bold mt-2">{weeklyBreaks.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Active Goals</span>
              </div>
              <p className="text-2xl font-bold mt-2">{activeGoals}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Log Screen Time
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="App name"
                  value={newEntry.app}
                  onChange={(e) => setNewEntry({ ...newEntry, app: e.target.value })}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="number"
                    placeholder="Duration (minutes)"
                    value={newEntry.duration}
                    onChange={(e) => setNewEntry({ ...newEntry, duration: e.target.value })}
                  />
                  <div>
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newEntry.category}
                      onChange={(e) => setNewEntry({ ...newEntry, category: e.target.value as ScreenTimeEntry['category'] })}
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>{category.charAt(0).toUpperCase() + category.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <Button onClick={addScreenTimeEntry} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Screen Time
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Set Digital Goal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Goal title"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Type</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newGoal.type}
                      onChange={(e) => setNewGoal({ ...newGoal, type: e.target.value as DigitalGoal['type'] })}
                    >
                      {goalTypes.map(type => (
                        <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <Input
                    type="number"
                    placeholder="Target amount"
                    value={newGoal.target}
                    onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Unit</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newGoal.unit}
                      onChange={(e) => setNewGoal({ ...newGoal, unit: e.target.value as DigitalGoal['unit'] })}
                    >
                      {units.map(unit => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>
                  <Input
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                  />
                </div>
                
                <Button onClick={addDigitalGoal} className="w-full">
                  <Target className="h-4 w-4 mr-2" />
                  Set Goal
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Log Digital Break
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Start Time</label>
                    <Input
                      type="time"
                      value={newBreak.startTime}
                      onChange={(e) => setNewBreak({ ...newBreak, startTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">End Time</label>
                    <Input
                      type="time"
                      value={newBreak.endTime}
                      onChange={(e) => setNewBreak({ ...newBreak, endTime: e.target.value })}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Break Type</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={newBreak.type}
                    onChange={(e) => setNewBreak({ ...newBreak, type: e.target.value as DigitalBreak['type'] })}
                  >
                    {breakTypes.map(type => (
                      <option key={type} value={type}>
                        {type.replace('_', ' ').split(' ').map(word => 
                          word.charAt(0).toUpperCase() + word.slice(1)
                        ).join(' ')}
                      </option>
                    ))}
                  </select>
                </div>
                
                <Button onClick={addDigitalBreak} className="w-full">
                  <Shield className="h-4 w-4 mr-2" />
                  Log Break
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Today's App Usage</CardTitle>
              </CardHeader>
              <CardContent>
                {screenTimeEntries.filter(entry => entry.date === new Date().toISOString().split('T')[0]).length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No screen time logged today. Start tracking your digital usage!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {screenTimeEntries
                      .filter(entry => entry.date === new Date().toISOString().split('T')[0])
                      .sort((a, b) => b.duration - a.duration)
                      .map((entry) => (
                      <div key={entry.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium">{entry.app}</h3>
                            <Badge className={getCategoryColor(entry.category)}>
                              {entry.category}
                            </Badge>
                          </div>
                          <span className="text-lg font-semibold">{entry.duration} min</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Digital Goals</CardTitle>
              </CardHeader>
              <CardContent>
                {digitalGoals.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No digital goals set yet. Create your first goal to improve your digital wellness!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {digitalGoals.map((goal) => {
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
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Badge variant="outline">{goal.type}</Badge>
                            {goal.deadline && <span>Due: {goal.deadline}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Digital Breaks</CardTitle>
              </CardHeader>
              <CardContent>
                {digitalBreaks.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No digital breaks logged yet. Take your first device-free break!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {digitalBreaks
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 5)
                      .map((breakEntry) => (
                      <div key={breakEntry.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">
                                {breakEntry.startTime} - {breakEntry.endTime}
                              </span>
                              <Badge className={getBreakTypeColor(breakEntry.type)}>
                                {breakEntry.type.replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{breakEntry.date}</p>
                          </div>
                          <span className="text-sm font-medium">{Math.round(breakEntry.duration)} min</span>
                        </div>
                      </div>
                    ))}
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

export default DigitalWellness;