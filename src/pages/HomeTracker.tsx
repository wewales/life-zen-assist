import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Home, Plus, Search, MapPin, ArrowLeft, Camera } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface TrackedItem {
  id: string;
  name: string;
  location: string;
  description: string;
  dateAdded: string;
}

export default function HomeTracker() {
  const navigate = useNavigate();
  const [items, setItems] = useState<TrackedItem[]>([
    {
      id: "1",
      name: "Phone Charger",
      location: "Bedroom nightstand drawer",
      description: "White USB-C cable",
      dateAdded: "2024-01-15"
    },
    {
      id: "2", 
      name: "House Keys",
      location: "Kitchen counter key bowl",
      description: "Blue keychain with 3 keys",
      dateAdded: "2024-01-14"
    },
    {
      id: "3",
      name: "Laptop Cable",
      location: "Home office desk drawer",
      description: "MacBook Pro charger",
      dateAdded: "2024-01-13"
    }
  ]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", location: "", description: "" });

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addItem = () => {
    if (newItem.name && newItem.location) {
      const item: TrackedItem = {
        id: Date.now().toString(),
        ...newItem,
        dateAdded: new Date().toISOString().split('T')[0]
      };
      setItems([item, ...items]);
      setNewItem({ name: "", location: "", description: "" });
      setShowAddForm(false);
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
            <Home className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Home Chaos Resolver</h1>
          </div>
          <p className="text-muted-foreground">
            Track your belongings and never lose anything important again.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search items or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6 animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Add New Item
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Item name (e.g., Phone Charger)"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
              <Input
                placeholder="Location (e.g., Bedroom nightstand)"
                value={newItem.location}
                onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
              />
              <Input
                placeholder="Description (optional)"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              />
              <div className="flex gap-2">
                <Button onClick={addItem} disabled={!newItem.name || !newItem.location}>
                  Save Item
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className="hover:scale-105 transition-transform cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {new Date(item.dateAdded).toLocaleDateString()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-medium">{item.location}</p>
                </div>
                {item.description && (
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <Card className="text-center py-8">
            <CardContent>
              <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? "No items found matching your search." : "No items tracked yet. Add your first item!"}
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}