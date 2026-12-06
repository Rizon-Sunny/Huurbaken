import type { ReactNode } from "react";

/** Compact hero used on inner pages. */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-paper-deep py-14 sm:py-20">
      <div className="container-page relative">
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-[3.5rem]">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-mist sm:text-xl">{intro}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 200"
        className="pointer-events-none absolute -bottom-6 right-0 hidden h-56 w-auto text-navy/[0.06] md:block"
      >
        <path fill="currentColor" d="M0 200V120l40-34 40 34v80zM100 200V90l50-44 50 44v110zM220 200v-85l36-30 36 30v85zM312 200V70l44-38 44 38v130z" />
      </svg>
    </section>
  );
}
