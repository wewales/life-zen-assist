import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Car, Plus, Clock, MapPin, TrendingDown, Route, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CommuteRecord {
  id: string;
  route: string;
  startTime: string;
  endTime: string;
  duration: number;
  distance?: number;
  mode: 'car' | 'public' | 'bike' | 'walk';
  traffic: 'light' | 'moderate' | 'heavy';
  date: string;
}

interface Route {
  id: string;
  name: string;
  description: string;
  averageDuration: number;
  bestTime: string;
  mode: CommuteRecord['mode'];
}

const CommuteOptimizer = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState<CommuteRecord[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [newRecord, setNewRecord] = useState({
    route: '',
    startTime: '',
    endTime: '',
    distance: '',
    mode: 'car' as CommuteRecord['mode'],
    traffic: 'moderate' as CommuteRecord['traffic']
  });
  const [newRoute, setNewRoute] = useState({
    name: '',
    description: '',
    bestTime: '',
    mode: 'car' as Route['mode']
  });
  const { toast } = useToast();

  const commuteModes = ['car', 'public', 'bike', 'walk'];
  const trafficLevels = ['light', 'moderate', 'heavy'];

  const addRecord = () => {
    if (!newRecord.route || !newRecord.startTime || !newRecord.endTime) {
      toast({
        title: "Missing Information",
        description: "Please provide route name, start time, and end time.",
        variant: "destructive"
      });
      return;
    }

    const start = new Date(`2000-01-01T${newRecord.startTime}`);
    const end = new Date(`2000-01-01T${newRecord.endTime}`);
    const duration = (end.getTime() - start.getTime()) / (1000 * 60);

    if (duration <= 0) {
      toast({
        title: "Invalid Time",
        description: "End time must be after start time.",
        variant: "destructive"
      });
      return;
    }

    const record: CommuteRecord = {
      id: Date.now().toString(),
      route: newRecord.route,
      startTime: newRecord.startTime,
      endTime: newRecord.endTime,
      duration,
      distance: newRecord.distance ? parseFloat(newRecord.distance) : undefined,
      mode: newRecord.mode,
      traffic: newRecord.traffic,
      date: new Date().toISOString().split('T')[0]
    };

    setRecords([...records, record]);
    setNewRecord({ route: '', startTime: '', endTime: '', distance: '', mode: 'car', traffic: 'moderate' });
    
    toast({
      title: "Commute Recorded",
      description: "Your commute has been logged successfully."
    });
  };

  const addRoute = () => {
    if (!newRoute.name || !newRoute.bestTime) {
      toast({
        title: "Missing Information",
        description: "Please provide route name and best departure time.",
        variant: "destructive"
      });
      return;
    }

    const routeRecords = records.filter(r => r.route === newRoute.name);
    const averageDuration = routeRecords.length > 0 
      ? routeRecords.reduce((sum, r) => sum + r.duration, 0) / routeRecords.length 
      : 0;

    const route: Route = {
      id: Date.now().toString(),
      name: newRoute.name,
      description: newRoute.description,
      averageDuration,
      bestTime: newRoute.bestTime,
      mode: newRoute.mode
    };

    setRoutes([...routes, route]);
    setNewRoute({ name: '', description: '', bestTime: '', mode: 'car' });
    
    toast({
      title: "Route Added",
      description: "Your optimal route has been saved."
    });
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'car': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'public': return 'bg-green-100 text-green-800 border-green-200';
      case 'bike': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'walk': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTrafficColor = (traffic: string) => {
    switch (traffic) {
      case 'light': return 'bg-green-100 text-green-800 border-green-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'heavy': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const thisWeekRecords = records.filter(record => {
    const recordDate = new Date(record.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return recordDate >= weekAgo && recordDate <= now;
  });

  const averageCommute = thisWeekRecords.length > 0 
    ? thisWeekRecords.reduce((sum, r) => sum + r.duration, 0) / thisWeekRecords.length 
    : 0;

  const totalDistance = thisWeekRecords.reduce((sum, r) => sum + (r.distance || 0), 0);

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
            <Car className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Commute Optimizer</h1>
          </div>
          <p className="text-muted-foreground">
            Track commute times, optimize routes, and reduce travel stress
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Avg Commute</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(averageCommute)} min</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Route className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">This Week</span>
              </div>
              <p className="text-2xl font-bold mt-2">{thisWeekRecords.length} trips</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Distance</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(totalDistance)} km</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Saved Routes</span>
              </div>
              <p className="text-2xl font-bold mt-2">{routes.length}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Log Commute
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Route name"
                  value={newRecord.route}
                  onChange={(e) => setNewRecord({ ...newRecord, route: e.target.value })}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Start Time</label>
                    <Input
                      type="time"
                      value={newRecord.startTime}
                      onChange={(e) => setNewRecord({ ...newRecord, startTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">End Time</label>
                    <Input
                      type="time"
                      value={newRecord.endTime}
                      onChange={(e) => setNewRecord({ ...newRecord, endTime: e.target.value })}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Mode</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newRecord.mode}
                      onChange={(e) => setNewRecord({ ...newRecord, mode: e.target.value as CommuteRecord['mode'] })}
                    >
                      {commuteModes.map(mode => (
                        <option key={mode} value={mode}>{mode.charAt(0).toUpperCase() + mode.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Traffic</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newRecord.traffic}
                      onChange={(e) => setNewRecord({ ...newRecord, traffic: e.target.value as CommuteRecord['traffic'] })}
                    >
                      {trafficLevels.map(level => (
                        <option key={level} value={level}>{level.charAt(0).toUpperCase() + level.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <Input
                  type="number"
                  step="0.1"
                  placeholder="Distance (km, optional)"
                  value={newRecord.distance}
                  onChange={(e) => setNewRecord({ ...newRecord, distance: e.target.value })}
                />
                
                <Button onClick={addRecord} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Commute
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Route className="h-5 w-5" />
                  Save Optimal Route
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Route name"
                  value={newRoute.name}
                  onChange={(e) => setNewRoute({ ...newRoute, name: e.target.value })}
                />
                
                <Input
                  placeholder="Description"
                  value={newRoute.description}
                  onChange={(e) => setNewRoute({ ...newRoute, description: e.target.value })}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Best Departure Time</label>
                    <Input
                      type="time"
                      value={newRoute.bestTime}
                      onChange={(e) => setNewRoute({ ...newRoute, bestTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Mode</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newRoute.mode}
                      onChange={(e) => setNewRoute({ ...newRoute, mode: e.target.value as Route['mode'] })}
                    >
                      {commuteModes.map(mode => (
                        <option key={mode} value={mode}>{mode.charAt(0).toUpperCase() + mode.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <Button onClick={addRoute} className="w-full">
                  <Route className="h-4 w-4 mr-2" />
                  Save Route
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Commutes</CardTitle>
              </CardHeader>
              <CardContent>
                {records.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No commutes logged yet. Add your first commute to start tracking!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {records
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 5)
                      .map((record) => (
                      <div key={record.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-medium">{record.route}</h3>
                            <p className="text-sm text-muted-foreground">{record.date}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge className={getModeColor(record.mode)}>
                              {record.mode}
                            </Badge>
                            <Badge className={getTrafficColor(record.traffic)}>
                              {record.traffic}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{record.startTime} - {record.endTime}</span>
                          <span>{Math.round(record.duration)} min</span>
                          {record.distance && <span>{record.distance} km</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Optimal Routes</CardTitle>
              </CardHeader>
              <CardContent>
                {routes.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No optimal routes saved yet. Add your first route to get recommendations!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {routes.map((route) => (
                      <div key={route.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-medium">{route.name}</h3>
                            <p className="text-sm text-muted-foreground">{route.description}</p>
                          </div>
                          <Badge className={getModeColor(route.mode)}>
                            {route.mode}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-primary font-medium">Best time: {route.bestTime}</span>
                          {route.averageDuration > 0 && (
                            <span className="text-muted-foreground">
                              Avg: {Math.round(route.averageDuration)} min
                            </span>
                          )}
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

export default CommuteOptimizer;