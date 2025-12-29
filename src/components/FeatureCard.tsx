import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  isPremium?: boolean;
  isComingSoon?: boolean;
  onClick?: () => void;
  className?: string;
  targetPath?: string;
}

export function FeatureCard({ 
  title, 
  description, 
  icon: Icon, 
  isPremium = false, 
  isComingSoon = false,
  onClick,
  className = "",
  targetPath
}: FeatureCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (isPremium && targetPath) {
      navigate("/premium", { state: { returnTo: targetPath } });
    } else if (onClick) {
      onClick();
    }
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPremium && targetPath) {
      navigate("/premium", { state: { returnTo: targetPath } });
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <Card 
      variant={isPremium ? "premium" : "elevated"} 
      className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] ${className}`}
      onClick={handleClick}
    >
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl transition-smooth ${
              isPremium 
                ? "bg-gradient-premium text-white" 
                : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
            }`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold">{title}</CardTitle>
              {isPremium && (
                <Badge variant="premium" className="mt-1">
                  Premium
                </Badge>
              )}
              {isComingSoon && (
                <Badge variant="warning" className="mt-1">
                  Coming Soon
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-muted-foreground leading-relaxed mb-4">
          {description}
        </p>
        <Button 
          variant={isPremium ? "premium" : "default"} 
          className="w-full"
          disabled={isComingSoon}
          onClick={handleButtonClick}
        >
          {isComingSoon ? "Coming Soon" : isPremium ? "Try Premium" : "Get Started"}
        </Button>
      </CardContent>
    </Card>
  );
}