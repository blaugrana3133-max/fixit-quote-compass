import type { ReactNode } from "react";

export function PageShell({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="min-w-0">
      <section className="relative isolate overflow-hidden bg-gradient-night text-night-foreground">
        <div className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full border-[42px] border-primary/10" />
        <div className="pointer-events-none absolute -bottom-28 left-[12%] size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24 animate-rise">
          {eyebrow && <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>}
          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">{intro}</p>}
        </div>
      </section>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">{children}</div>
    </div>
  );
}
