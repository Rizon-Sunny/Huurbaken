"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import { ArrowRightIcon } from "./Icons";

type Labels = {
  title: string;
  subtitle: string;
  typeLabel: string;
  typePlaceholder: string;
  postalLabel: string;
  postalPlaceholder: string;
  submit: string;
  note: string;
};

/** Hero card: two quick answers, then hands over (prefilled) to the full 3-step form. */
export function QuickStart({
  labels,
  options,
}: {
  labels: Labels;
  options: Array<{ value: string; label: string }>;
}) {
  const uid = useId();
  const router = useRouter();
  const [type, setType] = useState("");
  const [postal, setPostal] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const query: Record<string, string> = {};
    if (type) query.type = type;
    if (postal.trim()) query.postal = postal.trim();
    router.push({ pathname: "/sell", query });
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-8" aria-labelledby={`${uid}-title`}>
      <h2 id={`${uid}-title`} className="text-2xl sm:text-[1.7rem]">
        {labels.title}
      </h2>
      <p className="mt-2 text-mist">{labels.subtitle}</p>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor={`${uid}-type`} className="field-label">
            {labels.typeLabel}
          </label>
          <select
            id={`${uid}-type`}
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="field-input"
          >
            <option value="">{labels.typePlaceholder}</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${uid}-postal`} className="field-label">
            {labels.postalLabel}
          </label>
          <input
            id={`${uid}-postal`}
            type="text"
            value={postal}
            onChange={(e) => setPostal(e.target.value)}
            placeholder={labels.postalPlaceholder}
            autoComplete="postal-code"
            maxLength={10}
            className="field-input"
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary mt-7 w-full">
        {labels.submit}
        <ArrowRightIcon className="h-5 w-5" />
      </button>
      <p className="mt-4 text-center text-sm font-semibold text-mist">{labels.note}</p>
    </form>
  );
}
