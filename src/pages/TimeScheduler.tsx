import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Clock, Plus, Edit, Trash2, Timer, Target, TrendingUp, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TimeBlock {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  actualDuration?: number;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
}

const TimeScheduler = () => {
  const navigate = useNavigate();
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [newBlock, setNewBlock] = useState({
    title: '',
    startTime: '',
    endTime: '',
    priority: 'medium' as TimeBlock['priority']
  });
  const { toast } = useToast();

  const addTimeBlock = () => {
    if (!newBlock.title || !newBlock.startTime || !newBlock.endTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to create a time block.",
        variant: "destructive"
      });
      return;
    }

    const block: TimeBlock = {
      id: Date.now().toString(),
      title: newBlock.title,
      startTime: newBlock.startTime,
      endTime: newBlock.endTime,
      priority: newBlock.priority,
      completed: false
    };

    setBlocks([...blocks, block]);
    setNewBlock({ title: '', startTime: '', endTime: '', priority: 'medium' });
    
    toast({
      title: "Time Block Added",
      description: "Your time block has been scheduled successfully."
    });
  };

  const toggleComplete = (id: string) => {
    setBlocks(blocks.map(block => 
      block.id === id ? { ...block, completed: !block.completed } : block
    ));
  };

  const deleteBlock = (id: string) => {
    setBlocks(blocks.filter(block => block.id !== id));
    toast({
      title: "Time Block Removed",
      description: "The time block has been deleted from your schedule."
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const completedBlocks = blocks.filter(block => block.completed).length;
  const totalPlannedTime = blocks.reduce((total, block) => {
    const start = new Date(`2000-01-01T${block.startTime}`);
    const end = new Date(`2000-01-01T${block.endTime}`);
    return total + (end.getTime() - start.getTime()) / (1000 * 60);
  }, 0);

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
            <Clock className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Time Block Scheduler</h1>
          </div>
          <p className="text-muted-foreground">
            Plan your day with time blocking and track your productivity
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Timer className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Total Planned</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(totalPlannedTime)} min</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Completed</span>
              </div>
              <p className="text-2xl font-bold mt-2">{completedBlocks}/{blocks.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Completion Rate</span>
              </div>
              <p className="text-2xl font-bold mt-2">
                {blocks.length > 0 ? Math.round((completedBlocks / blocks.length) * 100) : 0}%
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add Time Block
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Task or activity title"
                value={newBlock.title}
                onChange={(e) => setNewBlock({ ...newBlock, title: e.target.value })}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Start Time</label>
                  <Input
                    type="time"
                    value={newBlock.startTime}
                    onChange={(e) => setNewBlock({ ...newBlock, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">End Time</label>
                  <Input
                    type="time"
                    value={newBlock.endTime}
                    onChange={(e) => setNewBlock({ ...newBlock, endTime: e.target.value })}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Priority</label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={newBlock.priority}
                  onChange={(e) => setNewBlock({ ...newBlock, priority: e.target.value as TimeBlock['priority'] })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              
              <Button onClick={addTimeBlock} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Time Block
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Today's Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              {blocks.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No time blocks scheduled. Add your first one to get started!
                </p>
              ) : (
                <div className="space-y-3">
                  {blocks
                    .sort((a, b) => a.startTime.localeCompare(b.startTime))
                    .map((block) => (
                    <div
                      key={block.id}
                      className={`p-4 border rounded-lg transition-all ${
                        block.completed ? 'bg-green-50 border-green-200' : 'bg-card'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className={`font-medium ${block.completed ? 'line-through text-muted-foreground' : ''}`}>
                              {block.title}
                            </h3>
                            <Badge className={getPriorityColor(block.priority)}>
                              {block.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {block.startTime} - {block.endTime}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={block.completed ? "default" : "outline"}
                            onClick={() => toggleComplete(block.id)}
                          >
                            {block.completed ? "Completed" : "Complete"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteBlock(block.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default TimeScheduler;