import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Plus, Clock, TrendingUp, AlertTriangle, Target, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WorkSession {
  id: string;
  startTime: string;
  endTime: string;
  duration: number;
  type: 'work' | 'break' | 'overtime';
  description?: string;
  date: string;
}

interface Boundary {
  id: string;
  title: string;
  description: string;
  type: 'time' | 'communication' | 'location' | 'device';
  enabled: boolean;
}

const WorkLifeBalance = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [boundaries, setBoundaries] = useState<Boundary[]>([
    {
      id: '1',
      title: "No work emails after 6 PM",
      description: "Avoid checking work emails outside business hours",
      type: 'communication',
      enabled: true
    },
    {
      id: '2',
      title: "8-hour work day limit",
      description: "Maximum 8 hours of work per day",
      type: 'time',
      enabled: true
    }
  ]);
  const [newSession, setNewSession] = useState({
    startTime: '',
    endTime: '',
    type: 'work' as WorkSession['type'],
    description: ''
  });
  const [newBoundary, setNewBoundary] = useState({
    title: '',
    description: '',
    type: 'time' as Boundary['type']
  });
  const { toast } = useToast();

  const sessionTypes = ['work', 'break', 'overtime'];
  const boundaryTypes = ['time', 'communication', 'location', 'device'];

  const addSession = () => {
    if (!newSession.startTime || !newSession.endTime) {
      toast({
        title: "Missing Information",
        description: "Please provide start and end time.",
        variant: "destructive"
      });
      return;
    }

    const start = new Date(`2000-01-01T${newSession.startTime}`);
    const end = new Date(`2000-01-01T${newSession.endTime}`);
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

    if (duration <= 0) {
      toast({
        title: "Invalid Time",
        description: "End time must be after start time.",
        variant: "destructive"
      });
      return;
    }

    const session: WorkSession = {
      id: Date.now().toString(),
      startTime: newSession.startTime,
      endTime: newSession.endTime,
      duration,
      type: newSession.type,
      description: newSession.description,
      date: new Date().toISOString().split('T')[0]
    };

    setSessions([...sessions, session]);
    setNewSession({ startTime: '', endTime: '', type: 'work', description: '' });
    
    toast({
      title: "Session Logged",
      description: "Your work session has been recorded."
    });
  };

  const addBoundary = () => {
    if (!newBoundary.title || !newBoundary.description) {
      toast({
        title: "Missing Information",
        description: "Please provide title and description for the boundary.",
        variant: "destructive"
      });
      return;
    }

    const boundary: Boundary = {
      id: Date.now().toString(),
      title: newBoundary.title,
      description: newBoundary.description,
      type: newBoundary.type,
      enabled: true
    };

    setBoundaries([...boundaries, boundary]);
    setNewBoundary({ title: '', description: '', type: 'time' });
    
    toast({
      title: "Boundary Set",
      description: "Your work-life boundary has been established."
    });
  };

  const toggleBoundary = (id: string) => {
    setBoundaries(boundaries.map(boundary => 
      boundary.id === id ? { ...boundary, enabled: !boundary.enabled } : boundary
    ));
  };

  const getSessionTypeColor = (type: string) => {
    switch (type) {
      case 'work': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'break': return 'bg-green-100 text-green-800 border-green-200';
      case 'overtime': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getBoundaryTypeColor = (type: string) => {
    switch (type) {
      case 'time': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'communication': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'location': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'device': return 'bg-pink-100 text-pink-800 border-pink-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const thisWeekSessions = sessions.filter(session => {
    const sessionDate = new Date(session.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return sessionDate >= weekAgo && sessionDate <= now;
  });

  const totalWorkHours = thisWeekSessions
    .filter(s => s.type === 'work')
    .reduce((sum, s) => sum + s.duration, 0);

  const overtimeHours = thisWeekSessions
    .filter(s => s.type === 'overtime')
    .reduce((sum, s) => sum + s.duration, 0);

  const averageWorkDay = totalWorkHours / 7;
  const activeBoundaries = boundaries.filter(b => b.enabled).length;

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
            <Briefcase className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Work-Life Balance</h1>
          </div>
          <p className="text-muted-foreground">
            Monitor work hours, set boundaries, and maintain healthy work-life separation
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">This Week</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(totalWorkHours)}h</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Daily Average</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(averageWorkDay * 10) / 10}h</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Overtime</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(overtimeHours)}h</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Active Boundaries</span>
              </div>
              <p className="text-2xl font-bold mt-2">{activeBoundaries}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Log Work Session
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Start Time</label>
                    <Input
                      type="time"
                      value={newSession.startTime}
                      onChange={(e) => setNewSession({ ...newSession, startTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">End Time</label>
                    <Input
                      type="time"
                      value={newSession.endTime}
                      onChange={(e) => setNewSession({ ...newSession, endTime: e.target.value })}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Type</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={newSession.type}
                    onChange={(e) => setNewSession({ ...newSession, type: e.target.value as WorkSession['type'] })}
                  >
                    {sessionTypes.map(type => (
                      <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                    ))}
                  </select>
                </div>
                
                <Input
                  placeholder="Description (optional)"
                  value={newSession.description}
                  onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                />
                
                <Button onClick={addSession} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Session
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Set Boundary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Boundary title"
                  value={newBoundary.title}
                  onChange={(e) => setNewBoundary({ ...newBoundary, title: e.target.value })}
                />
                
                <Input
                  placeholder="Description"
                  value={newBoundary.description}
                  onChange={(e) => setNewBoundary({ ...newBoundary, description: e.target.value })}
                />
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Type</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={newBoundary.type}
                    onChange={(e) => setNewBoundary({ ...newBoundary, type: e.target.value as Boundary['type'] })}
                  >
                    {boundaryTypes.map(type => (
                      <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                    ))}
                  </select>
                </div>
                
                <Button onClick={addBoundary} className="w-full">
                  <Target className="h-4 w-4 mr-2" />
                  Set Boundary
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                {sessions.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No work sessions logged yet. Start tracking your work hours!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {sessions
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 5)
                      .map((session) => (
                      <div key={session.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">
                                {session.startTime} - {session.endTime}
                              </span>
                              <Badge className={getSessionTypeColor(session.type)}>
                                {session.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{session.date}</p>
                          </div>
                          <span className="text-sm font-medium">
                            {Math.round(session.duration * 10) / 10}h
                          </span>
                        </div>
                        {session.description && (
                          <p className="text-sm text-muted-foreground">{session.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Work-Life Boundaries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {boundaries.map((boundary) => (
                    <div key={boundary.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium">{boundary.title}</h3>
                            <Badge className={getBoundaryTypeColor(boundary.type)}>
                              {boundary.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{boundary.description}</p>
                        </div>
                        <Button
                          size="sm"
                          variant={boundary.enabled ? "default" : "outline"}
                          onClick={() => toggleBoundary(boundary.id)}
                        >
                          {boundary.enabled ? "Enabled" : "Disabled"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default WorkLifeBalance;