import { Link } from "@tanstack/react-router";
import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2", className)} aria-label="RepairNow, accueil">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-elegant transition-transform group-hover:rotate-12">
        <Wrench className="h-5 w-5" />
      </span>
      <span className={cn("font-display text-xl font-bold tracking-tight", inverted ? "text-night-foreground" : "text-foreground")}>
        Repair<span className="text-accent">Now</span>
      </span>
    </Link>
  );
}
