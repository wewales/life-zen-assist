import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Utensils, Plus, ShoppingCart, Calendar, ChefHat, Apple, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Meal {
  id: string;
  name: string;
  day: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients: string[];
  calories?: number;
  prepTime?: number;
}

const MealPlanner = () => {
  const navigate = useNavigate();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [newMeal, setNewMeal] = useState({
    name: '',
    day: '',
    mealType: 'breakfast' as Meal['mealType'],
    ingredients: '',
    calories: '',
    prepTime: ''
  });
  const { toast } = useToast();

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  const addMeal = () => {
    if (!newMeal.name || !newMeal.day) {
      toast({
        title: "Missing Information",
        description: "Please provide meal name and day.",
        variant: "destructive"
      });
      return;
    }

    const meal: Meal = {
      id: Date.now().toString(),
      name: newMeal.name,
      day: newMeal.day,
      mealType: newMeal.mealType,
      ingredients: newMeal.ingredients.split(',').map(i => i.trim()).filter(i => i),
      calories: newMeal.calories ? parseInt(newMeal.calories) : undefined,
      prepTime: newMeal.prepTime ? parseInt(newMeal.prepTime) : undefined
    };

    setMeals([...meals, meal]);
    setNewMeal({ name: '', day: '', mealType: 'breakfast', ingredients: '', calories: '', prepTime: '' });
    
    toast({
      title: "Meal Added",
      description: "Your meal has been added to the weekly plan."
    });
  };

  const getShoppingList = () => {
    const allIngredients = meals.flatMap(meal => meal.ingredients);
    return [...new Set(allIngredients)];
  };

  const handleGenerateShoppingList = () => {
    const list = getShoppingList();
    toast({
      title: "Shopping List Generated",
      description: `Found ${list.length} unique ingredients for your weekly meals.`
    });
  };

  const getMealTypeColor = (type: string) => {
    switch (type) {
      case 'breakfast': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'lunch': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'dinner': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'snack': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const totalMeals = meals.length;
  const averageCalories = meals.filter(m => m.calories).reduce((sum, m) => sum + (m.calories || 0), 0) / Math.max(1, meals.filter(m => m.calories).length);
  const shoppingList = getShoppingList();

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
            <Utensils className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Meal Prep Planner</h1>
          </div>
          <p className="text-muted-foreground">
            Plan your weekly meals, track nutrition, and generate shopping lists
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <ChefHat className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Total Meals</span>
              </div>
              <p className="text-2xl font-bold mt-2">{totalMeals}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Apple className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Avg Calories</span>
              </div>
              <p className="text-2xl font-bold mt-2">{Math.round(averageCalories) || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Ingredients</span>
              </div>
              <p className="text-2xl font-bold mt-2">{shoppingList.length}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add Meal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Meal name"
                value={newMeal.name}
                onChange={(e) => setNewMeal({ ...newMeal, name: e.target.value })}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Day</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={newMeal.day}
                    onChange={(e) => setNewMeal({ ...newMeal, day: e.target.value })}
                  >
                    <option value="">Select day</option>
                    {daysOfWeek.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Meal Type</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={newMeal.mealType}
                    onChange={(e) => setNewMeal({ ...newMeal, mealType: e.target.value as Meal['mealType'] })}
                  >
                    {mealTypes.map(type => (
                      <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <Input
                placeholder="Ingredients (comma separated)"
                value={newMeal.ingredients}
                onChange={(e) => setNewMeal({ ...newMeal, ingredients: e.target.value })}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="number"
                  placeholder="Calories (optional)"
                  value={newMeal.calories}
                  onChange={(e) => setNewMeal({ ...newMeal, calories: e.target.value })}
                />
                <Input
                  type="number"
                  placeholder="Prep time (min)"
                  value={newMeal.prepTime}
                  onChange={(e) => setNewMeal({ ...newMeal, prepTime: e.target.value })}
                />
              </div>
              
              <Button onClick={addMeal} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Meal
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Weekly Meal Plan</span>
                <Button size="sm" onClick={handleGenerateShoppingList}>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Shopping List
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {meals.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No meals planned yet. Add your first meal to get started!
                </p>
              ) : (
                <div className="space-y-4">
                  {daysOfWeek.map(day => {
                    const dayMeals = meals.filter(meal => meal.day === day);
                    if (dayMeals.length === 0) return null;
                    
                    return (
                      <div key={day} className="border rounded-lg p-4">
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {day}
                        </h3>
                        <div className="space-y-2">
                          {dayMeals.map(meal => (
                            <div key={meal.id} className="flex items-center justify-between p-3 bg-muted rounded-md">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium">{meal.name}</span>
                                  <Badge className={getMealTypeColor(meal.mealType)}>
                                    {meal.mealType}
                                  </Badge>
                                </div>
                                {meal.calories && (
                                  <p className="text-sm text-muted-foreground">
                                    {meal.calories} cal
                                    {meal.prepTime && ` • ${meal.prepTime} min`}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default MealPlanner;