import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DollarSign, TrendingDown, AlertTriangle, CheckCircle, ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Subscription {
  id: string;
  name: string;
  amount: number;
  frequency: "monthly" | "yearly" | "weekly";
  category: string;
  lastCharged: string;
  status: "active" | "unused" | "excessive";
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  isRecurring: boolean;
}

export default function ExpenseFinder() {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([
    {
      id: "1",
      name: "Netflix",
      amount: 15.99,
      frequency: "monthly",
      category: "Entertainment",
      lastCharged: "2024-01-15",
      status: "active"
    },
    {
      id: "2",
      name: "Gym Membership",
      amount: 45.00,
      frequency: "monthly",
      category: "Health",
      lastCharged: "2023-11-15",
      status: "unused"
    },
    {
      id: "3",
      name: "Spotify Premium",
      amount: 9.99,
      frequency: "monthly",
      category: "Entertainment",
      lastCharged: "2024-01-12",
      status: "active"
    },
    {
      id: "4",
      name: "Adobe Creative Suite",
      amount: 52.99,
      frequency: "monthly",
      category: "Software",
      lastCharged: "2023-12-20",
      status: "excessive"
    }
  ]);

  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: "1",
      description: "Coffee Shop",
      amount: 4.50,
      date: "2024-01-15",
      category: "Food",
      isRecurring: true
    },
    {
      id: "2",
      description: "Uber Ride",
      amount: 12.30,
      date: "2024-01-14",
      category: "Transportation",
      isRecurring: false
    },
    {
      id: "3",
      description: "Lunch Delivery",
      amount: 18.50,
      date: "2024-01-14",
      category: "Food",
      isRecurring: true
    }
  ]);

  const [newSubscription, setNewSubscription] = useState({
    name: "",
    amount: "",
    frequency: "monthly" as const,
    category: ""
  });
  const [showAddForm, setShowAddForm] = useState(false);

  const totalMonthlySubscriptions = subscriptions.reduce((total, sub) => {
    const monthly = sub.frequency === "monthly" ? sub.amount : 
                   sub.frequency === "yearly" ? sub.amount / 12 : 
                   sub.amount * 4.33;
    return total + monthly;
  }, 0);

  const unusedSubscriptions = subscriptions.filter(sub => sub.status === "unused");
  const potentialSavings = unusedSubscriptions.reduce((total, sub) => {
    const monthly = sub.frequency === "monthly" ? sub.amount : 
                   sub.frequency === "yearly" ? sub.amount / 12 : 
                   sub.amount * 4.33;
    return total + monthly;
  }, 0);

  const addSubscription = () => {
    if (newSubscription.name && newSubscription.amount && newSubscription.category) {
      const subscription: Subscription = {
        id: Date.now().toString(),
        name: newSubscription.name,
        amount: parseFloat(newSubscription.amount),
        frequency: newSubscription.frequency,
        category: newSubscription.category,
        lastCharged: new Date().toISOString().split('T')[0],
        status: "active"
      };
      setSubscriptions([subscription, ...subscriptions]);
      setNewSubscription({ name: "", amount: "", frequency: "monthly", category: "" });
      setShowAddForm(false);
    }
  };

  const cancelSubscription = (id: string) => {
    setSubscriptions(subscriptions.filter(sub => sub.id !== id));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "text-green-500";
      case "unused": return "text-red-500";
      case "excessive": return "text-yellow-500";
      default: return "text-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <CheckCircle className="h-4 w-4" />;
      case "unused": return <AlertTriangle className="h-4 w-4" />;
      case "excessive": return <TrendingDown className="h-4 w-4" />;
      default: return null;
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
            <DollarSign className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Hidden Expense Finder</h1>
            <Badge variant="premium">Premium</Badge>
          </div>
          <p className="text-muted-foreground">
            Discover forgotten subscriptions and hidden expenses draining your budget.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="text-center">
            <CardContent className="p-6">
              <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Monthly Subscriptions</h3>
              <p className="text-2xl font-bold text-primary">${totalMonthlySubscriptions.toFixed(2)}</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Unused Services</h3>
              <p className="text-2xl font-bold text-red-500">{unusedSubscriptions.length}</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <TrendingDown className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Potential Savings</h3>
              <p className="text-2xl font-bold text-green-500">${potentialSavings.toFixed(2)}/mo</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <CheckCircle className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Active Services</h3>
              <p className="text-2xl font-bold text-primary">{subscriptions.filter(s => s.status === "active").length}</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Your Subscriptions</h2>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Subscription
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6 animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add New Subscription
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  placeholder="Service name"
                  value={newSubscription.name}
                  onChange={(e) => setNewSubscription({ ...newSubscription, name: e.target.value })}
                />
                <Input
                  placeholder="Amount"
                  type="number"
                  step="0.01"
                  value={newSubscription.amount}
                  onChange={(e) => setNewSubscription({ ...newSubscription, amount: e.target.value })}
                />
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={newSubscription.frequency}
                  onChange={(e) => setNewSubscription({ ...newSubscription, frequency: e.target.value as any })}
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="weekly">Weekly</option>
                </select>
                <Input
                  placeholder="Category"
                  value={newSubscription.category}
                  onChange={(e) => setNewSubscription({ ...newSubscription, category: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={addSubscription} disabled={!newSubscription.name || !newSubscription.amount || !newSubscription.category}>
                  Add Subscription
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {subscriptions.map((subscription) => (
            <Card key={subscription.id} variant={subscription.status === "unused" ? "elevated" : "default"}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{subscription.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{subscription.category}</Badge>
                      <div className={`flex items-center gap-1 text-xs ${getStatusColor(subscription.status)}`}>
                        {getStatusIcon(subscription.status)}
                        {subscription.status}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">${subscription.amount}</div>
                    <div className="text-xs text-muted-foreground">/{subscription.frequency}</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-3">
                  <div className="text-sm text-muted-foreground mb-1">Last charged: {new Date(subscription.lastCharged).toLocaleDateString()}</div>
                  {subscription.status === "unused" && (
                    <div className="text-sm text-red-500">⚠️ Not used in over 30 days</div>
                  )}
                  {subscription.status === "excessive" && (
                    <div className="text-sm text-yellow-500">💡 Consider cheaper alternatives</div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="gap-1"
                    onClick={() => cancelSubscription(subscription.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                    Cancel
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