import { Header } from "@/components/Header";
import { WelcomeHero } from "@/components/WelcomeHero";
import { StatsOverview } from "@/components/StatsOverview";
import { FeatureCard } from "@/components/FeatureCard";
import { useNavigate } from "react-router-dom";
import { 
  Brain, 
  Users, 
  Zap, 
  DollarSign, 
  Home, 
  MessageSquare,
  Sparkles,
  Calendar,
  Heart,
  Target,
  BookOpen,
  CheckSquare,
  Clock,
  Utensils,
  Dumbbell,
  Car,
  Briefcase,
  Shield
} from "lucide-react";

const features = [
  {
    title: "Decision Fatigue Helper",
    description: "AI suggests what to eat, wear, or do next based on your habits, mood, and schedule. Never waste mental energy on small choices again.",
    icon: Brain,
    isPremium: false,
    path: "/decision-helper"
  },
  {
    title: "Micro-Social Fixer",
    description: "AI reminds you to follow up with friends and family, plus suggests personalized messages that strengthen relationships.",
    icon: Users,
    isPremium: true,
    path: "/social-fixer"
  },
  {
    title: "Energy & Mood Optimizer",
    description: "Tracks sleep, activity, and light exposure to suggest real-time micro-adjustments for peak energy and focus.",
    icon: Zap,
    isPremium: false,
    path: "/energy-optimizer"
  },
  {
    title: "Hidden Expense Finder",
    description: "Scans your expenses to detect forgotten subscriptions, wasted money, and smart savings opportunities.",
    icon: DollarSign,
    isPremium: true,
    path: "/expense-finder"
  },
  {
    title: "Home Chaos Resolver",
    description: "Track items at home with photos and notes. Never lose your keys, chargers, or important documents again.",
    icon: Home,
    isPremium: false,
    path: "/home-tracker"
  },
  {
    title: "Micro-Conflict Resolver",
    description: "AI suggests calm, effective responses to texts and conversations to reduce daily stress and improve relationships.",
    icon: MessageSquare,
    isPremium: true,
    path: "/conflict-resolver"
  },
  {
    title: "Habit Tracker",
    description: "Build positive habits with daily tracking, streak counters, and progress visualization to transform your routine.",
    icon: Target,
    isPremium: false,
    path: "/habit-tracker"
  },
  {
    title: "Mood Journal",
    description: "Track your daily emotions and mental wellbeing with reflective journaling and mood analytics.",
    icon: BookOpen,
    isPremium: false,
    path: "/mood-journal"
  },
  {
    title: "Task Planner",
    description: "Organize your daily tasks with priority levels, categories, and completion tracking for maximum productivity.",
    icon: CheckSquare,
    isPremium: false,
    path: "/task-planner"
  },
  {
    title: "Time Block Scheduler",
    description: "Plan your day with time blocking, track actual vs planned time, and optimize your schedule for better productivity.",
    icon: Clock,
    isPremium: true,
    path: "/time-scheduler"
  },
  {
    title: "Meal Prep Planner",
    description: "Plan weekly meals, generate shopping lists, track nutrition, and reduce food waste with smart meal planning.",
    icon: Utensils,
    isPremium: false,
    path: "/meal-planner"
  },
  {
    title: "Fitness Tracker",
    description: "Log workouts, track progress, set fitness goals, and maintain a consistent exercise routine with guided plans.",
    icon: Dumbbell,
    isPremium: false,
    path: "/fitness-tracker"
  },
  {
    title: "Commute Optimizer",
    description: "Track commute times, find optimal routes, and plan departures to reduce travel stress and save time.",
    icon: Car,
    isPremium: true,
    path: "/commute-optimizer"
  },
  {
    title: "Work-Life Balance",
    description: "Monitor work hours, track overtime, set boundaries, and maintain healthy work-life separation.",
    icon: Briefcase,
    isPremium: false,
    path: "/work-life-balance"
  },
  {
    title: "Digital Wellness",
    description: "Track screen time, monitor app usage, set digital boundaries, and reduce phone addiction for better mental health.",
    icon: Shield,
    isPremium: true,
    path: "/digital-wellness"
  }
];

const Index = () => {
  const navigate = useNavigate();

  const handleFeatureClick = (feature: typeof features[0]) => {
    navigate(feature.path);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <WelcomeHero />
        
        <StatsOverview />
        
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 mb-4 sm:mb-6">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            <h2 className="text-xl sm:text-2xl font-bold">Your Life Tools</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                isPremium={feature.isPremium}
                isComingSoon={false}
                onClick={() => handleFeatureClick(feature)}
                targetPath={feature.path}
              />
            ))}
          </div>
        </div>
        
        <div className="text-center py-4 sm:py-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-wellness" />
            <p className="text-xs sm:text-sm text-muted-foreground">
              Life Assistant helps thousands of people optimize their daily routines
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
