import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import DecisionHelper from "./pages/DecisionHelper";
import HomeTracker from "./pages/HomeTracker";
import EnergyOptimizer from "./pages/EnergyOptimizer";
import SocialFixer from "./pages/SocialFixer";
import ExpenseFinder from "./pages/ExpenseFinder";
import ConflictResolver from "./pages/ConflictResolver";
import HabitTracker from "./pages/HabitTracker";
import MoodJournal from "./pages/MoodJournal";
import TaskPlanner from "./pages/TaskPlanner";
import TimeScheduler from "./pages/TimeScheduler";
import MealPlanner from "./pages/MealPlanner";
import FitnessTracker from "./pages/FitnessTracker";
import CommuteOptimizer from "./pages/CommuteOptimizer";
import WorkLifeBalance from "./pages/WorkLifeBalance";
import DigitalWellness from "./pages/DigitalWellness";
import PremiumUnlock from "./pages/PremiumUnlock";
import { AppOpening } from "./components/AppOpening";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppOpening>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/decision-helper" element={<DecisionHelper />} />
          <Route path="/home-tracker" element={<HomeTracker />} />
          <Route path="/energy-optimizer" element={<EnergyOptimizer />} />
          <Route path="/social-fixer" element={<SocialFixer />} />
          <Route path="/expense-finder" element={<ExpenseFinder />} />
          <Route path="/conflict-resolver" element={<ConflictResolver />} />
          <Route path="/habit-tracker" element={<HabitTracker />} />
          <Route path="/mood-journal" element={<MoodJournal />} />
          <Route path="/task-planner" element={<TaskPlanner />} />
          <Route path="/time-scheduler" element={<TimeScheduler />} />
          <Route path="/meal-planner" element={<MealPlanner />} />
          <Route path="/fitness-tracker" element={<FitnessTracker />} />
          <Route path="/commute-optimizer" element={<CommuteOptimizer />} />
          <Route path="/work-life-balance" element={<WorkLifeBalance />} />
          <Route path="/digital-wellness" element={<DigitalWellness />} />
          <Route path="/premium" element={<PremiumUnlock />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      </AppOpening>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
