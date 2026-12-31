
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign, TrendingDown, AlertTriangle, CheckCircle,
  ArrowLeft, Plus, Trash2, Pencil, Sparkles, Search,
  Wallet, CalendarDays, RefreshCw, Lightbulb, X, Save
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type Frequency = "monthly" | "yearly" | "weekly";
type Status = "active" | "unused" | "excessive";

interface Subscription {
  id: string;
  name: string;
  amount: number;
  frequency: Frequency;
  category: string;
  lastCharged: string;
  status: Status;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  isRecurring: boolean;
}

const today = () => new Date().toISOString().slice(0, 10);
const monthKey = today().slice(0, 7);

const initialSubscriptions: Subscription[] = [
  { id: "1", name: "Netflix", amount: 15.99, frequency: "monthly", category: "Entertainment", lastCharged: today(), status: "active" },
  { id: "2", name: "Gym Membership", amount: 45, frequency: "monthly", category: "Health", lastCharged: today(), status: "unused" },
  { id: "3", name: "Spotify Premium", amount: 9.99, frequency: "monthly", category: "Entertainment", lastCharged: today(), status: "active" },
  { id: "4", name: "Adobe Creative Suite", amount: 52.99, frequency: "monthly", category: "Software", lastCharged: today(), status: "excessive" }
];

const initialExpenses: Expense[] = [
  { id: "1", description: "Coffee Shop", amount: 4.5, date: today(), category: "Food", isRecurring: false },
  { id: "2", description: "Transport", amount: 12.3, date: today(), category: "Transportation", isRecurring: false },
  { id: "3", description: "Lunch", amount: 18.5, date: today(), category: "Food", isRecurring: false }
];

const readStorage = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : fallback;
  } catch {
    return fallback;
  }
};

const categories = [
  "Food", "Transportation", "Shopping", "Entertainment",
  "Health", "Housing", "Education", "Travel",
  "Software", "Utilities", "Other"
];

export default function ExpenseFinder() {
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState<Subscription[]>(
    () => readStorage("expenseFinderSubscriptions", initialSubscriptions)
  );
  const [expenses, setExpenses] = useState<Expense[]>(
    () => readStorage("expenseFinderExpenses", initialExpenses)
  );
  const [currency, setCurrency] = useState(
    () => readStorage("expenseFinderCurrency", "USD")
  );

  const [showSubscriptionForm, setShowSubscriptionForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [subscriptionForm, setSubscriptionForm] = useState({
    name: "",
    amount: "",
    frequency: "monthly" as Frequency,
    category: "Entertainment",
    status: "active" as Status
  });

  const [expenseForm, setExpenseForm] = useState({
    description: "",
    amount: "",
    date: today(),
    category: "Food",
    isRecurring: false
  });

  useEffect(() => {
    localStorage.setItem("expenseFinderSubscriptions", JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem("expenseFinderExpenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("expenseFinderCurrency", JSON.stringify(currency));
  }, [currency]);

  const money = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2
    }).format(amount);

  const monthlyEquivalent = (sub: Subscription) => {
    if (sub.frequency === "yearly") return sub.amount / 12;
    if (sub.frequency === "weekly") return sub.amount * 52 / 12;
    return sub.amount;
  };

  const monthlySubscriptionTotal = subscriptions.reduce(
    (sum, sub) => sum + monthlyEquivalent(sub), 0
  );

  const unusedSubscriptions = subscriptions.filter(s => s.status === "unused");

  const potentialSavings = unusedSubscriptions.reduce(
    (sum, sub) => sum + monthlyEquivalent(sub), 0
  );

  const currentMonthExpenses = expenses.filter(
    expense => expense.date.slice(0, 7) === monthKey
  );

  const monthlySpending = currentMonthExpenses.reduce(
    (sum, expense) => sum + expense.amount, 0
  );

  const recurringMonthlyExpenses = expenses
    .filter(expense => expense.isRecurring)
    .reduce((sum, expense) => sum + expense.amount, 0);

  const totalMonthlyCommitments = monthlySubscriptionTotal + recurringMonthlyExpenses;

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};

    currentMonthExpenses.forEach(expense => {
      totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
    });

    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [currentMonthExpenses]);

  const topCategory = categoryTotals[0];

  const averageExpense = currentMonthExpenses.length
    ? monthlySpending / currentMonthExpenses.length
    : 0;

  const filteredExpenses = expenses
    .filter(expense => {
      const matchesSearch =
        expense.description.toLowerCase().includes(search.toLowerCase()) ||
        expense.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || expense.category === categoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const insights = useMemo(() => {
    const results: { title: string; description: string; type: string }[] = [];

    if (topCategory) {
      const percentage = monthlySpending
        ? Math.round((topCategory[1] / monthlySpending) * 100)
        : 0;

      results.push({
        title: `${topCategory[0]} is your top category`,
        description: `${percentage}% of your recorded spending this month is in ${topCategory[0]}.`,
        type: "info"
      });
    }

    if (unusedSubscriptions.length > 0) {
      results.push({
        title: "Possible subscription waste detected",
        description: `You marked ${unusedSubscriptions.length} subscription(s) as unused. Reviewing them could save ${money(potentialSavings)} per month.`,
        type: "warning"
      });
    }

    if (averageExpense > 0) {
      results.push({
        title: "Your average recorded expense",
        description: `Your average expense this month is ${money(averageExpense)} across ${currentMonthExpenses.length} entries.`,
        type: "info"
      });
    }

    if (recurringMonthlyExpenses > 0) {
      results.push({
        title: "Recurring expenses identified",
        description: `Your recorded recurring expenses total ${money(recurringMonthlyExpenses)}. Make sure these are still necessary.`,
        type: "info"
      });
    }

    if (!results.length) {
      results.push({
        title: "Your insights are getting ready",
        description: "Add some expenses and subscriptions. Your spending patterns will appear here.",
        type: "info"
      });
    }

    return results;
  }, [
    topCategory, monthlySpending, unusedSubscriptions.length,
    potentialSavings, averageExpense, currentMonthExpenses.length,
    recurringMonthlyExpenses, currency
  ]);

  const resetSubscriptionForm = () => {
    setSubscriptionForm({
      name: "",
      amount: "",
      frequency: "monthly",
      category: "Entertainment",
      status: "active"
    });
    setEditingSubscription(null);
    setShowSubscriptionForm(false);
  };

  const saveSubscription = () => {
    const amount = Number(subscriptionForm.amount);

    if (!subscriptionForm.name.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    if (editingSubscription) {
      setSubscriptions(previous => previous.map(sub =>
        sub.id === editingSubscription
          ? {
              ...sub,
              ...subscriptionForm,
              name: subscriptionForm.name.trim(),
              amount
            }
          : sub
      ));
    } else {
      setSubscriptions(previous => [{
        id: crypto.randomUUID(),
        ...subscriptionForm,
        name: subscriptionForm.name.trim(),
        amount,
        lastCharged: today()
      }, ...previous]);
    }

    resetSubscriptionForm();
  };

  const startEditingSubscription = (sub: Subscription) => {
    setSubscriptionForm({
      name: sub.name,
      amount: String(sub.amount),
      frequency: sub.frequency,
      category: sub.category,
      status: sub.status
    });
    setEditingSubscription(sub.id);
    setShowSubscriptionForm(true);
    setShowExpenseForm(false);
  };

  const deleteSubscription = (id: string) => {
    setSubscriptions(previous => previous.filter(sub => sub.id !== id));
  };

  const addExpense = () => {
    const amount = Number(expenseForm.amount);

    if (!expenseForm.description.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    setExpenses(previous => [{
      id: crypto.randomUUID(),
      ...expenseForm,
      description: expenseForm.description.trim(),
      amount
    }, ...previous]);

    setExpenseForm({
      description: "",
      amount: "",
      date: today(),
      category: "Food",
      isRecurring: false
    });

    setShowExpenseForm(false);
  };

  const deleteExpense = (id: string) => {
    setExpenses(previous => previous.filter(expense => expense.id !== id));
  };

  const getStatusColor = (status: Status) => {
    if (status === "active") return "text-green-500";
    if (status === "unused") return "text-red-500";
    return "text-yellow-500";
  };

  const getStatusIcon = (status: Status) => {
    if (status === "active") return <CheckCircle className="h-4 w-4" />;
    if (status === "unused") return <AlertTriangle className="h-4 w-4" />;
    return <TrendingDown className="h-4 w-4" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Button variant="ghost" onClick={() => navigate("/")} className="gap-2 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>

            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-primary/10">
                <Wallet className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">Smart Expense Finder</h1>
              <Badge variant="premium">Premium</Badge>
            </div>

            <p className="text-muted-foreground">
              Understand your spending, identify waste, and discover smarter ways to manage expenses.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Currency</span>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="USD">USD ($)</option>
              <option value="NPR">NPR (रु)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
              <option value="AUD">AUD ($)</option>
              <option value="JPY">JPY (¥)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-5">
              <DollarSign className="h-7 w-7 text-primary mb-3" />
              <p className="text-sm text-muted-foreground">Spending this month</p>
              <p className="text-2xl font-bold mt-1">{money(monthlySpending)}</p>
              <p className="text-xs text-muted-foreground mt-2">From recorded expenses</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <RefreshCw className="h-7 w-7 text-primary mb-3" />
              <p className="text-sm text-muted-foreground">Monthly subscriptions</p>
              <p className="text-2xl font-bold mt-1">{money(monthlySubscriptionTotal)}</p>
              <p className="text-xs text-muted-foreground mt-2">Normalized monthly cost</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <TrendingDown className="h-7 w-7 text-green-500 mb-3" />
              <p className="text-sm text-muted-foreground">Potential savings</p>
              <p className="text-2xl font-bold text-green-500 mt-1">{money(potentialSavings)}</p>
              <p className="text-xs text-muted-foreground mt-2">From subscriptions marked unused</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <CalendarDays className="h-7 w-7 text-primary mb-3" />
              <p className="text-sm text-muted-foreground">Monthly commitments</p>
              <p className="text-2xl font-bold mt-1">{money(totalMonthlyCommitments)}</p>
              <p className="text-xs text-muted-foreground mt-2">Subscriptions + recurring expenses</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Smart Spending Insights
              <Badge variant="outline">Automatic analysis</Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Personalized observations generated from your recorded financial activity.
            </p>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {insights.map((insight, index) => (
              <div key={index} className="rounded-xl border p-4 flex gap-3">
                <div className="shrink-0 mt-1">
                  {insight.type === "warning"
                    ? <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    : <Lightbulb className="h-5 w-5 text-primary" />}
                </div>
                <div>
                  <p className="font-semibold text-sm">{insight.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
          <div className="px-6 pb-4 text-xs text-muted-foreground">
            These are locally generated insights, not professional financial advice or live AI analysis.
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-semibold">Spending by Category</h2>
                <p className="text-sm text-muted-foreground">This month's recorded expenses</p>
              </div>
            </div>

            <Card>
              <CardContent className="p-5 space-y-5">
                {categoryTotals.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-5 text-center">
                    Add expenses to see your category breakdown.
                  </p>
                ) : categoryTotals.map(([category, amount]) => {
                  const percentage = monthlySpending
                    ? amount / monthlySpending * 100
                    : 0;

                  return (
                    <div key={category}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium">{category}</span>
                        <span className="text-muted-foreground">
                          {money(amount)} · {Math.round(percentage)}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-semibold">Expense Activity</h2>
                <p className="text-sm text-muted-foreground">Your latest recorded transactions</p>
              </div>
              <Button onClick={() => {
                setShowExpenseForm(!showExpenseForm);
                setShowSubscriptionForm(false);
              }} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Expense
              </Button>
            </div>

            {showExpenseForm && (
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    New Expense
                    <Button size="icon" variant="ghost" onClick={() => setShowExpenseForm(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    placeholder="What did you spend on?"
                    value={expenseForm.description}
                    onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Amount"
                      value={expenseForm.amount}
                      onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    />
                    <Input
                      type="date"
                      value={expenseForm.date}
                      onChange={e => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    />
                  </div>
                  <select
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    value={expenseForm.category}
                    onChange={e => setExpenseForm({ ...expenseForm, category: e.target.value })}
                  >
                    {categories.map(category => <option key={category}>{category}</option>)}
                  </select>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={expenseForm.isRecurring}
                      onChange={e => setExpenseForm({ ...expenseForm, isRecurring: e.target.checked })}
                    />
                    This is a recurring expense
                  </label>
                  <Button
                    className="w-full"
                    onClick={addExpense}
                    disabled={!expenseForm.description.trim() || !expenseForm.amount || Number(expenseForm.amount) <= 0}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Save Expense
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="p-4">
                <div className="flex gap-2 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      className="pl-9"
                      placeholder="Search expenses..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="max-w-36 h-10 rounded-md border border-input bg-background px-2 text-sm"
                  >
                    <option value="All">All categories</option>
                    {categories.map(category => <option key={category}>{category}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  {filteredExpenses.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No matching expenses found.
                    </p>
                  ) : filteredExpenses.map(expense => (
                    <div key={expense.id} className="flex items-center gap-3 py-3 border-b last:border-0">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <DollarSign className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{expense.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {expense.category} · {new Date(`${expense.date}T00:00:00`).toLocaleDateString()}
                          {expense.isRecurring ? " · Recurring" : ""}
                        </p>
                      </div>
                      <p className="font-semibold text-sm whitespace-nowrap">
                        {money(expense.amount)}
                      </p>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteExpense(expense.id)}
                        aria-label="Delete expense"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        </div>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-semibold">Subscription Manager</h2>
              <p className="text-sm text-muted-foreground">
                Track recurring payments and identify services you may not need.
              </p>
            </div>
            <Button onClick={() => {
              if (showSubscriptionForm) {
                resetSubscriptionForm();
              } else {
                setShowSubscriptionForm(true);
                setShowExpenseForm(false);
              }
            }} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Subscription
            </Button>
          </div>

          {showSubscriptionForm && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>
                  {editingSubscription ? "Edit Subscription" : "Add New Subscription"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="Service name"
                    value={subscriptionForm.name}
                    onChange={e => setSubscriptionForm({ ...subscriptionForm, name: e.target.value })}
                  />
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Amount"
                    value={subscriptionForm.amount}
                    onChange={e => setSubscriptionForm({ ...subscriptionForm, amount: e.target.value })}
                  />
                  <select
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={subscriptionForm.frequency}
                    onChange={e => setSubscriptionForm({ ...subscriptionForm, frequency: e.target.value as Frequency })}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                  <select
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={subscriptionForm.category}
                    onChange={e => setSubscriptionForm({ ...subscriptionForm, category: e.target.value })}
                  >
                    {categories.map(category => <option key={category}>{category}</option>)}
                  </select>
                  <select
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm sm:col-span-2"
                    value={subscriptionForm.status}
                    onChange={e => setSubscriptionForm({ ...subscriptionForm, status: e.target.value as Status })}
                  >
                    <option value="active">Active / Used</option>
                    <option value="unused">Unused / Review</option>
                    <option value="excessive">Expensive / Review</option>
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={saveSubscription}
                    disabled={!subscriptionForm.name.trim() || !subscriptionForm.amount || Number(subscriptionForm.amount) <= 0}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {editingSubscription ? "Save Changes" : "Add Subscription"}
                  </Button>
                  <Button variant="outline" onClick={resetSubscriptionForm}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {subscriptions.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center">
                <RefreshCw className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium">No subscriptions yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Add your subscriptions to start tracking recurring costs.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subscriptions.map(subscription => (
                <Card
                  key={subscription.id}
                  className={subscription.status === "unused" ? "border-red-500/30" : ""}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <CardTitle className="text-lg">{subscription.name}</CardTitle>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <Badge variant="outline">{subscription.category}</Badge>
                          <span className={`flex items-center gap-1 text-xs ${getStatusColor(subscription.status)}`}>
                            {getStatusIcon(subscription.status)}
                            {subscription.status}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold">{money(subscription.amount)}</p>
                        <p className="text-xs text-muted-foreground">/{subscription.frequency}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-3">
                      Last charged: {new Date(`${subscription.lastCharged}T00:00:00`).toLocaleDateString()}
                    </p>
                    {subscription.status === "unused" && (
                      <p className="text-sm text-red-500 mb-3">
                        Potential monthly savings: {money(monthlyEquivalent(subscription))}
                      </p>
                    )}
                    {subscription.status === "excessive" && (
                      <p className="text-sm text-yellow-500 mb-3">
                        Marked for a cost review.
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={() => startEditingSubscription(subscription)}
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="gap-1"
                        onClick={() => deleteSubscription(subscription.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 rounded-xl border bg-muted/30 p-4 text-xs text-muted-foreground">
          <p className="font-semibold mb-1">Your data and privacy</p>
          Expense records are saved in this browser on this device using local storage. They are not automatically synced across devices or accounts. Only enter information you are comfortable storing on this device.
        </div>
      </main>
    </div>
  );
}
