import { ChevronDownIcon } from "./Icons";

export type FaqItem = { q: string; a: string };

/** Native <details> accordion – accessible by default, works without JS. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)]">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-display text-lg font-semibold text-navy marker:hidden hover:bg-paper/60 sm:px-7 [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <ChevronDownIcon className="h-5 w-5 shrink-0 text-brick transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-5 pb-6 pt-0 text-slate sm:px-7">
            <p className="max-w-3xl">{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
