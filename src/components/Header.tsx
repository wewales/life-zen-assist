import { Button } from "@/components/ui/button";
import { Crown } from "lucide-react";
import { NotificationDropdown } from "./NotificationDropdown";
import { SettingsDialog } from "./SettingsDialog";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-hero flex items-center justify-center">
            <span className="text-white font-bold text-sm">LA</span>
          </div>
          <div>
            <h1 className="text-xl font-bold">Life Assistant</h1>
            <p className="text-xs text-muted-foreground">Your daily companion</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <NotificationDropdown />
          <SettingsDialog />
          
          <Button variant="premium" size="sm" className="gap-2">
            <Crown className="h-4 w-4" />
            Upgrade to Premium
          </Button>
        </div>
      </div>
    </header>
  );
}