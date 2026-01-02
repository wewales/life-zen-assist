import { Button } from "@/components/ui/button";
import { Crown } from "lucide-react";
import { NotificationDropdown } from "./NotificationDropdown";
import { SettingsDialog } from "./SettingsDialog";
import { useNavigate } from "react-router-dom";

export function Header() {
  const navigate = useNavigate();
  
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 sm:h-16 items-center justify-between px-3 sm:px-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-gradient-hero flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs sm:text-sm">LA</span>
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-bold truncate">Life Assistant</h1>
            <p className="text-[10px] sm:text-xs text-muted-foreground hidden xs:block">Your daily companion</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 sm:gap-3">
          <NotificationDropdown />
          <SettingsDialog />
          
          <Button 
            variant="premium" 
            size="sm" 
            className="gap-1.5 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3 h-8 sm:h-9"
            onClick={() => navigate("/premium")}
          >
            <Crown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Upgrade to Premium</span>
            <span className="sm:hidden">Premium</span>
          </Button>
        </div>
      </div>
    </header>
  );
}