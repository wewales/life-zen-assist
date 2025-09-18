import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Users, MessageCircle, Heart, ArrowLeft, Send, Plus, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Contact {
  id: string;
  name: string;
  relationship: string;
  lastContact: string;
  priority: "high" | "medium" | "low";
  suggestedMessage?: string;
}

export default function SocialFixer() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<Contact[]>([
    {
      id: "1",
      name: "Mom",
      relationship: "Family",
      lastContact: "2024-01-10",
      priority: "high",
      suggestedMessage: "Hi Mom! Just thinking of you. How's the garden coming along this winter? 🌱"
    },
    {
      id: "2",
      name: "Sarah",
      relationship: "Best Friend",
      lastContact: "2024-01-08",
      priority: "high",
      suggestedMessage: "Hey Sarah! I saw that article about sustainable fashion and thought of you. Coffee soon? ☕"
    },
    {
      id: "3",
      name: "Alex (Coworker)",
      relationship: "Work",
      lastContact: "2024-01-05",
      priority: "medium",
      suggestedMessage: "Hi Alex! Hope your presentation went well yesterday. Let me know if you need any follow-up help!"
    },
    {
      id: "4",
      name: "Uncle Jim",
      relationship: "Family",
      lastContact: "2023-12-25",
      priority: "medium",
      suggestedMessage: "Hi Uncle Jim! Thanks again for the great advice during the holidays. How's retirement treating you?"
    }
  ]);

  const [newContact, setNewContact] = useState({ name: "", relationship: "" });
  const [showAddForm, setShowAddForm] = useState(false);

  const addContact = () => {
    if (newContact.name && newContact.relationship) {
      const contact: Contact = {
        id: Date.now().toString(),
        ...newContact,
        lastContact: new Date().toISOString().split('T')[0],
        priority: "medium"
      };
      setContacts([contact, ...contacts]);
      setNewContact({ name: "", relationship: "" });
      setShowAddForm(false);
    }
  };

  const markAsContacted = (id: string) => {
    setContacts(contacts.map(contact => 
      contact.id === id 
        ? { ...contact, lastContact: new Date().toISOString().split('T')[0] }
        : contact
    ));
  };

  const getDaysAgo = (dateString: string) => {
    const days = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "text-red-500";
      case "medium": return "text-yellow-500";
      case "low": return "text-green-500";
      default: return "text-gray-500";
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
            <Users className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Micro-Social Fixer</h1>
            <Badge variant="premium">Premium</Badge>
          </div>
          <p className="text-muted-foreground">
            Never let important relationships slip through the cracks. AI-powered relationship maintenance.
          </p>
        </div>

        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{contacts.filter(c => getDaysAgo(c.lastContact) > 7).length}</div>
              <div className="text-sm text-muted-foreground">Need Follow-up</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{contacts.length}</div>
              <div className="text-sm text-muted-foreground">Total Contacts</div>
            </div>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Contact
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6 animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add New Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Contact name"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
              />
              <Input
                placeholder="Relationship (e.g., Friend, Family, Coworker)"
                value={newContact.relationship}
                onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
              />
              <div className="flex gap-2">
                <Button onClick={addContact} disabled={!newContact.name || !newContact.relationship}>
                  Add Contact
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {contacts.map((contact) => {
            const daysAgo = getDaysAgo(contact.lastContact);
            return (
              <Card key={contact.id} variant={daysAgo > 7 ? "elevated" : "default"} className="transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{contact.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{contact.relationship}</Badge>
                        <div className={`flex items-center gap-1 text-xs ${getPriorityColor(contact.priority)}`}>
                          <Heart className="h-3 w-3" />
                          {contact.priority}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {daysAgo === 0 ? "Today" : `${daysAgo}d ago`}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {contact.suggestedMessage && (
                    <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="premium" className="text-xs">AI Suggestion</Badge>
                      </div>
                      <p className="text-sm">{contact.suggestedMessage}</p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => markAsContacted(contact.id)}
                    >
                      <Send className="h-3 w-3" />
                      Mark as Contacted
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2">
                      <MessageCircle className="h-3 w-3" />
                      Generate New Message
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {contacts.length === 0 && (
          <Card className="text-center py-8">
            <CardContent>
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No contacts added yet. Add your first contact to start maintaining relationships!
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}