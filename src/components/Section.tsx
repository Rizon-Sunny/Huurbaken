import type { ReactNode } from "react";

type SectionProps = {
  children: ReactNode;
  id?: string;
  tone?: "paper" | "deep" | "white" | "navy";
  className?: string;
  labelledBy?: string;
};

const TONES = {
  paper: "bg-paper",
  deep: "bg-paper-deep",
  white: "bg-white",
  navy: "bg-navy text-paper on-dark",
} as const;

export function Section({ children, id, tone = "paper", className = "", labelledBy }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${TONES[tone]} py-16 sm:py-20 lg:py-24 ${className}`}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  id?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 id={id} className="text-3xl sm:text-4xl">
        {title}
      </h2>
      {intro && <p className="mt-4 text-lg text-mist">{intro}</p>}
    </div>
  );
}
