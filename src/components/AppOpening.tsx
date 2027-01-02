import { useEffect, useState, type ReactNode } from "react";
import { Brain, Heart, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppOpening({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"opening" | "leaving" | "ready">("opening");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setPhase("leaving"), reducedMotion ? 0 : 450);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase !== "leaving") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setPhase("ready"), reducedMotion ? 0 : 150);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <>
      {/* Mount immediately so the dashboard and account data prepare during the intro. */}
      <div
        ref={(element) => element?.toggleAttribute("inert", phase !== "ready")}
        aria-hidden={phase !== "ready" ? true : undefined}
      >
        {children}
      </div>
      {phase !== "ready" && (
    <div className={`app-opening ${phase === "leaving" ? "app-opening-leaving" : ""}`}>
      <div className="app-opening-content">
        <div className="app-opening-universe" aria-hidden="true">
          <div className="app-opening-ring" />
          <div className="app-opening-ring app-opening-ring-inner" />
          <div className="app-opening-core"><span>LA</span><Sparkles className="h-4 w-4" /></div>
          <div className="app-opening-satellite app-opening-satellite-mind"><Brain /></div>
          <div className="app-opening-satellite app-opening-satellite-heart"><Heart /></div>
          <div className="app-opening-satellite app-opening-satellite-goals"><Target /></div>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Your daily companion</p>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight">Life Assistant</h1>
        <p className="mt-3 text-sm text-muted-foreground">Small steps. More balance. A better day.</p>
        <div className="app-opening-track" aria-hidden="true"><span /></div>
        <p role="status" className="text-xs text-muted-foreground">Opening your life tools…</p>
        <Button variant="ghost" size="sm" className="mt-6 text-muted-foreground" onClick={() => setPhase("ready")}>Skip intro</Button>
      </div>
    </div>
      )}
    </>
  );
}