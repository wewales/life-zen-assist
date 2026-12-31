
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Users,
  MessageCircle,
  Heart,
  ArrowLeft,
  Send,
  Plus,
  Clock,
  Search,
  Copy,
  Pencil,
  Trash2,
  CheckCircle2,
  Sparkles,
  X,
  CalendarDays,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface Contact {
  id: string;
  name: string;
  relationship: string;
  lastContact: string;
  followUpDays: number;
  priority: "high" | "medium" | "low";
  context: string;
}

type ContactForm = {
  name: string;
  relationship: string;
  lastContact: string;
  followUpDays: string;
  priority: "high" | "medium" | "low";
  context: string;
};

const STORAGE_KEY = "microSocialContacts";

const emptyForm: ContactForm = {
  name: "",
  relationship: "",
  lastContact: "",
  followUpDays: "14",
  priority: "medium",
  context: "",
};

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDaysAgo(dateString: string): number | null {
  if (!dateString) return null;

  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.max(
    0,
    Math.floor((today.getTime() - date.getTime()) / 86400000)
  );
}

function getFollowUpStatus(contact: Contact) {
  const days = getDaysAgo(contact.lastContact);

  if (days === null) {
    return {
      label: "Add last-contact date",
      due: false,
      unknown: true,
    };
  }

  if (days >= contact.followUpDays) {
    return {
      label: "Follow-up due",
      due: true,
      unknown: false,
    };
  }

  return {
    label: "On track",
    due: false,
    unknown: false,
  };
}

function generateMessage(contact: Contact) {
  const firstName = contact.name.trim().split(/\s+/)[0];
  const relationship = contact.relationship.toLowerCase();
  const context = contact.context.trim();

  let opening = `Hi ${firstName}!`;

  if (
    relationship.includes("friend") ||
    relationship.includes("best friend")
  ) {
    opening = `Hey ${firstName}!`;
  }

  if (
    relationship.includes("family") ||
    relationship.includes("parent") ||
    relationship.includes("sibling")
  ) {
    opening = `Hi ${firstName}!`;
  }

  if (
    relationship.includes("work") ||
    relationship.includes("colleague") ||
    relationship.includes("coworker")
  ) {
    opening = `Hi ${firstName},`;
  }

  if (context) {
    return `${opening} I was thinking about ${context}. How have things been going? It would be nice to catch up when you're free.`;
  }

  if (relationship.includes("work") || relationship.includes("coworker")) {
    return `${opening} Hope everything has been going well. Just wanted to check in and see how things are on your side.`;
  }

  if (
    relationship.includes("family") ||
    relationship.includes("parent") ||
    relationship.includes("sibling")
  ) {
    return `${opening} Just wanted to check in and see how you've been. Hope everything is going well!`;
  }

  return `${opening} It's been a little while! How have you been? It would be nice to catch up when you're free.`;
}

export default function SocialFixer() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];

      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];

      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.relationship === "string"
      );
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "due" | "ontrack">("all");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [visibleDrafts, setVisibleDrafts] = useState<string[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    } catch {
      toast({
        title: "Couldn't save contacts",
        description: "Your browser storage may be full or unavailable.",
        variant: "destructive",
      });
    }
  }, [contacts, toast]);

  const dueCount = contacts.filter(
    (contact) => getFollowUpStatus(contact).due
  ).length;

  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const query = search.toLowerCase();

      const matchesSearch =
        contact.name.toLowerCase().includes(query) ||
        contact.relationship.toLowerCase().includes(query) ||
        contact.context.toLowerCase().includes(query);

      const status = getFollowUpStatus(contact);

      const matchesFilter =
        filter === "all" ||
        (filter === "due" && status.due) ||
        (filter === "ontrack" && !status.due);

      return matchesSearch && matchesFilter;
    });
  }, [contacts, search, filter]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (contact: Contact) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name,
      relationship: contact.relationship,
      lastContact: contact.lastContact,
      followUpDays: String(contact.followUpDays),
      priority: contact.priority,
      context: contact.context,
    });
    setShowForm(true);
  };

  const saveContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = form.name.trim();
    const relationship = form.relationship.trim();

    if (!name || !relationship) return;

    const followUpDays = Math.min(
      365,
      Math.max(1, Number(form.followUpDays) || 14)
    );

    if (editingId) {
      setContacts((previous) =>
        previous.map((contact) =>
          contact.id === editingId
            ? {
                ...contact,
                name,
                relationship,
                lastContact: form.lastContact,
                followUpDays,
                priority: form.priority,
                context: form.context.trim(),
              }
            : contact
        )
      );

      toast({
        title: "Contact updated",
        description: `${name}'s details have been saved.`,
      });
    } else {
      const newContact: Contact = {
        id: crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString(),
        name,
        relationship,
        lastContact: form.lastContact,
        followUpDays,
        priority: form.priority,
        context: form.context.trim(),
      };

      setContacts((previous) => [newContact, ...previous]);

      toast({
        title: "Contact added",
        description: `${name} has been added to your contacts.`,
      });
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteContact = (id: string) => {
    const contact = contacts.find((item) => item.id === id);
    if (!contact) return;

    if (!window.confirm(`Remove ${contact.name} from your contacts?`)) {
      return;
    }

    setContacts((previous) => previous.filter((item) => item.id !== id));

    setDrafts((previous) => {
      const updated = { ...previous };
      delete updated[id];
      return updated;
    });

    setVisibleDrafts((previous) => previous.filter((item) => item !== id));

    toast({
      title: "Contact removed",
      description: `${contact.name} was removed.`,
    });
  };

  const markAsContacted = (id: string) => {
    setContacts((previous) =>
      previous.map((contact) =>
        contact.id === id
          ? { ...contact, lastContact: getToday() }
          : contact
      )
    );

    toast({
      title: "Contact activity updated",
      description: "The last-contact date is now today.",
    });
  };

  const handleGenerateMessage = (contact: Contact) => {
    setDrafts((previous) => ({
      ...previous,
      [contact.id]: generateMessage(contact),
    }));

    setVisibleDrafts((previous) =>
      previous.includes(contact.id)
        ? previous
        : [...previous, contact.id]
    );
  };

  const updateDraft = (id: string, value: string) => {
    setDrafts((previous) => ({
      ...previous,
      [id]: value,
    }));
  };

  const copyMessage = async (id: string) => {
    const message = drafts[id];

    if (!message) return;

    try {
      await navigator.clipboard.writeText(message);

      toast({
        title: "Message copied",
        description: "You can now paste and edit it in your messaging app.",
      });
    } catch {
      toast({
        title: "Copy unavailable",
        description: "Select the message text and copy it manually.",
        variant: "destructive",
      });
    }
  };

  const getPriorityColor = (priority: Contact["priority"]) => {
    if (priority === "high") return "text-red-500";
    if (priority === "medium") return "text-yellow-500";
    return "text-green-500";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-7">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="gap-2 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>

          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-xl bg-primary/10 p-3">
              <Users className="h-7 w-7 text-primary" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Micro-Social Fixer
                </h1>
                <Badge variant="premium">Premium</Badge>
              </div>

              <p className="text-sm text-muted-foreground mt-1">
                Keep meaningful connections from slipping through the cracks.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-7">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Users className="h-4 w-4" />
                Total contacts
              </div>
              <p className="text-3xl font-bold mt-2">{contacts.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Clock className="h-4 w-4" />
                Follow-ups due
              </div>
              <p className="text-3xl font-bold mt-2 text-primary">
                {dueCount}
              </p>
            </CardContent>
          </Card>

          <Card className="col-span-2 sm:col-span-1">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <CheckCircle2 className="h-4 w-4" />
                Up to date
              </div>
              <p className="text-3xl font-bold mt-2">
                {contacts.length - dueCount}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-between mb-5">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search contacts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <Button onClick={openAddForm} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Contact
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            size="sm"
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
          >
            All contacts
          </Button>

          <Button
            size="sm"
            variant={filter === "due" ? "default" : "outline"}
            onClick={() => setFilter("due")}
          >
            Needs follow-up
          </Button>

          <Button
            size="sm"
            variant={filter === "ontrack" ? "default" : "outline"}
            onClick={() => setFilter("ontrack")}
          >
            Not due
          </Button>
        </div>

        {showForm && (
          <Card className="mb-7 border-primary/30 animate-fade-in">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" />
                  {editingId ? "Edit Contact" : "Add New Contact"}
                </CardTitle>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowForm(false)}
                  aria-label="Close form"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={saveContact} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Contact name
                    </label>
                    <Input
                      placeholder="e.g. Alex"
                      value={form.name}
                      onChange={(event) =>
                        setForm({ ...form, name: event.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Relationship
                    </label>
                    <Input
                      placeholder="e.g. Friend, Family, Colleague"
                      value={form.relationship}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          relationship: event.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Last time you connected
                    </label>
                    <Input
                      type="date"
                      value={form.lastContact}
                      max={getToday()}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          lastContact: event.target.value,
                        })
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave blank if you don't know the date.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Follow-up interval (days)
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="365"
                      value={form.followUpDays}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          followUpDays: event.target.value,
                        })
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      A personal reminder interval, not a rule.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Importance
                    </label>
                    <select
                      value={form.priority}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          priority: event.target.value as Contact["priority"],
                        })
                      }
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Context to help personalize messages (optional)
                  </label>
                  <Textarea
                    placeholder="Example: They recently started a new course, or we talked about football last time..."
                    value={form.context}
                    onChange={(event) =>
                      setForm({ ...form, context: event.target.value })
                    }
                    rows={3}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button type="submit">
                    {editingId ? "Save Changes" : "Add Contact"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {filteredContacts.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredContacts.map((contact) => {
              const daysAgo = getDaysAgo(contact.lastContact);
              const status = getFollowUpStatus(contact);
              const showDraft = visibleDrafts.includes(contact.id);

              return (
                <Card
                  key={contact.id}
                  className={`transition-all duration-300 ${
                    status.due ? "border-primary/40" : ""
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <CardTitle className="text-lg break-words">
                          {contact.name}
                        </CardTitle>

                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <Badge variant="outline">
                            {contact.relationship}
                          </Badge>

                          <span
                            className={`flex items-center gap-1 text-xs font-medium ${getPriorityColor(
                              contact.priority
                            )}`}
                          >
                            <Heart className="h-3 w-3" />
                            {contact.priority} priority
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditForm(contact)}
                          aria-label={`Edit ${contact.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteContact(contact.id)}
                          aria-label={`Delete ${contact.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays className="h-4 w-4" />
                        {daysAgo === null
                          ? "No date recorded"
                          : daysAgo === 0
                            ? "Connected today"
                            : `${daysAgo} days since last contact`}
                      </div>

                      <Badge
                        variant={status.due ? "destructive" : "outline"}
                      >
                        {status.label}
                      </Badge>
                    </div>

                    {contact.context && (
                      <div className="rounded-lg bg-muted/50 p-3 mb-4">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">
                          PERSONAL CONTEXT
                        </p>
                        <p className="text-sm">{contact.context}</p>
                      </div>
                    )}

                    {showDraft && (
                      <div className="rounded-lg border border-primary/20 p-3 mb-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-primary" />
                          <span className="text-sm font-semibold">
                            Personalized message draft
                          </span>
                        </div>

                        <Textarea
                          value={drafts[contact.id] || ""}
                          onChange={(event) =>
                            updateDraft(contact.id, event.target.value)
                          }
                          rows={4}
                          placeholder="Your message draft..."
                        />

                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2"
                          onClick={() => copyMessage(contact.id)}
                        >
                          <Copy className="h-3 w-3" />
                          Copy Message
                        </Button>

                        <p className="text-xs text-muted-foreground">
                          Review and personalize this draft before sending it
                          yourself.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="gap-2"
                        onClick={() => handleGenerateMessage(contact)}
                      >
                        <MessageCircle className="h-3 w-3" />
                        {showDraft ? "Regenerate Draft" : "Generate Message"}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => markAsContacted(contact.id)}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Mark Connected
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="rounded-full bg-primary/10 p-4 w-fit mx-auto mb-4">
                {contacts.length === 0 ? (
                  <Users className="h-9 w-9 text-primary" />
                ) : (
                  <Search className="h-9 w-9 text-primary" />
                )}
              </div>

              <h3 className="font-semibold text-lg mb-2">
                {contacts.length === 0
                  ? "Start with someone important"
                  : "No matching contacts"}
              </h3>

              <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-5">
                {contacts.length === 0
                  ? "Add a contact to keep track of conversations, follow-ups and thoughtful messages."
                  : "Try another search or change your filter."}
              </p>

              {contacts.length === 0 && (
                <Button onClick={openAddForm} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Your First Contact
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        <div className="mt-7 text-xs text-muted-foreground text-center">
          Your contacts are saved in this browser on this device. Message drafts
          are suggestions, not automatically sent messages.
        </div>
      </main>
    </div>
  );
}
