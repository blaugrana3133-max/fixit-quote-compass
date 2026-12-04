import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Le fichier image est utilisé tel quel : aucun recadrage ni filtre appliqué au logo. */
export function Logo({ className }: { className?: string; inverted?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex shrink-0 items-center", className)} aria-label="RepairNow, accueil">
      <img
        src="/repairnow-logo.webp"
        alt="RepairNow — Don't replace, repair"
        className="h-auto w-[76px] object-contain transition-transform duration-200 group-hover:scale-[1.025] sm:w-[88px]"
        width={768}
        height={768}
        decoding="async"
      />
    </Link>
  );
}
