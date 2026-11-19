import type { ReactNode } from "react";

export function PageShell({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: ReactNode }) {
  return (
    <div>
      <section className="bg-gradient-night text-night-foreground">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 animate-rise">
          {eyebrow && <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>}
          <h1 className="text-3xl font-bold sm:text-5xl">{title}</h1>
          {intro && <p className="mt-4 max-w-2xl text-lg opacity-80">{intro}</p>}
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">{children}</div>
    </div>
  );
}
