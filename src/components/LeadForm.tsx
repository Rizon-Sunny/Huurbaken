"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { submitLead } from "@/actions/submit-lead";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import {
  COUNTRIES,
  OCCUPANCY,
  PROPERTY_TYPES,
  RENT_BANDS,
  STEP_FIELDS,
  TIMEFRAMES,
  stepSchemas,
  type LeadField,
  type LeadInput,
} from "@/lib/lead-schema";
import { AlertIcon, ArrowRightIcon, CheckIcon } from "./Icons";
import { Field } from "./form-fields";

const STEP_KEYS = ["property", "situation", "contact"] as const;

function readInitial(search: URLSearchParams) {
  const type = search.get("type") ?? "";
  const postal = (search.get("postal") ?? "").replace(/[^0-9A-Za-z ]/g, "").slice(0, 10);
  return {
    propertyType: (PROPERTY_TYPES as readonly string[]).includes(type)
      ? (type as (typeof PROPERTY_TYPES)[number])
      : undefined,
    postalCode: postal,
    country: /^\d{5}$/.test(postal) ? ("DE" as const) : ("NL" as const),
  };
}

export function LeadForm() {
  const t = useTranslations("form");
  const locale = useLocale() as "nl" | "en";
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const uid = useId();

  const [step, setStep] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [serverError, setServerError] = useState<"server" | "rateLimited" | null>(null);
  const [pending, startTransition] = useTransition();

  const startedAt = useRef(0);
  const interacted = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const initial = readInitial(search);
  const {
    register,
    getValues,
    setError,
    clearErrors,
    setFocus,
    control,
    formState: { errors },
  } = useForm<LeadInput>({
    defaultValues: {
      propertyType: initial.propertyType,
      country: initial.country,
      postalCode: initial.postalCode,
      street: "",
      houseNumber: "",
      city: "",
      units: "1",
      notes: "",
      name: "",
      email: "",
      phone: "",
      contactPreference: "phone",
      consent: false,
      website: "",
    },
  });

  const country = useWatch({ control, name: "country" });
  const contactPreference = useWatch({ control, name: "contactPreference" });

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Move focus to the new step heading (keyboard + screen reader users).
  useEffect(() => {
    if (interacted.current) headingRef.current?.focus();
  }, [step]);

  const errorText = (key?: string): string | undefined => {
    if (!key) return undefined;
    return t.has(`errors.${key}` as never) ? t(`errors.${key}` as never) : t("errors.required");
  };
  const err = (name: LeadField) => errorText(errors[name]?.message as string | undefined);

  /** Registers a field and clears its error as soon as the visitor edits it. */
  const reg = (name: LeadField) =>
    register(name as never, {
      onChange: () => {
        if (errors[name]) clearErrors(name as never);
      },
    });

  function validateStep(index: number): boolean {
    const names = STEP_FIELDS[index];
    clearErrors(names as never);
    const result = stepSchemas[index].safeParse(getValues());
    if (result.success) return true;

    const seen = new Set<string>();
    let first: LeadField | undefined;
    for (const issue of result.error.issues) {
      const name = issue.path[0] as LeadField;
      if (!names.includes(name) || seen.has(name)) continue;
      seen.add(name);
      setError(name as never, { type: "validate", message: issue.message });
      first ??= name;
    }
    setShowSummary(true);
    if (first) setFocus(first as never);
    return false;
  }

  function goNext() {
    if (!validateStep(step)) return;
    interacted.current = true;
    setShowSummary(false);
    setStep((s) => Math.min(s + 1, STEP_KEYS.length - 1));
  }

  function goBack() {
    interacted.current = true;
    setShowSummary(false);
    setServerError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < STEP_KEYS.length - 1) {
      goNext();
      return;
    }
    if (!validateStep(step)) return;

    setServerError(null);
    startTransition(async () => {
      const result = await submitLead({
        ...getValues(),
        locale,
        sourcePage: pathname,
        startedAt: startedAt.current,
      });

      if (result.ok) {
        router.push("/thank-you");
        return;
      }

      if (result.error === "validation" && result.fieldErrors) {
        let target: number = STEP_KEYS.length;
        for (const [name, message] of Object.entries(result.fieldErrors)) {
          setError(name as never, { type: "server", message });
          const idx = STEP_FIELDS.findIndex((fields) => fields.includes(name as LeadField));
          if (idx !== -1) target = Math.min(target, idx);
        }
        if (target < STEP_KEYS.length) {
          interacted.current = true;
          setStep(target);
          setShowSummary(true);
        }
        return;
      }
      setServerError(result.error === "rateLimited" ? "rateLimited" : "server");
    });
  }

  const isLast = step === STEP_KEYS.length - 1;
  const id = (name: string) => `${uid}-${name}`;

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={id("step-title")} className="card p-5 sm:p-8">
      {/* Progress */}
      <div className="mb-8">
        <ol aria-label={t("progress")} className="flex items-center gap-2 sm:gap-3">
          {STEP_KEYS.map((key, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li key={key} aria-current={current ? "step" : undefined} className="flex flex-1 items-center gap-2 sm:gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    done
                      ? "bg-success text-white"
                      : current
                        ? "bg-navy text-paper"
                        : "border-2 border-field bg-white text-mist"
                  }`}
                >
                  {done ? <CheckIcon className="h-5 w-5" /> : i + 1}
                </span>
                <span className={`hidden text-sm font-bold sm:block ${current ? "text-navy" : "text-mist"}`}>
                  {t(`steps.${key}`)}
                </span>
                {i < STEP_KEYS.length - 1 && (
                  <span aria-hidden="true" className={`h-0.5 flex-1 rounded ${done ? "bg-success" : "bg-line"}`} />
                )}
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-sm font-bold text-mist" aria-live="polite">
          {t("stepLabel", { current: step + 1, total: STEP_KEYS.length })}
        </p>
        <h2
          id={id("step-title")}
          ref={headingRef}
          tabIndex={-1}
          className="mt-1 text-2xl outline-none sm:text-3xl"
        >
          {t(`steps.${STEP_KEYS[step]}`)}
        </h2>
        <p className="mt-1 text-mist">{t(`stepIntro.${STEP_KEYS[step]}`)}</p>
      </div>

      {showSummary && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border-2 border-danger bg-white p-4 text-danger">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-semibold">{t("errors.summary")}</p>
        </div>
      )}

      {/* Step 1 – property */}
      {step === 0 && (
        <div className="grid gap-5 sm:grid-cols-6">
          <Field id={id("propertyType")} label={t("fields.propertyType.label")} error={err("propertyType")} className="sm:col-span-6">
            {(a) => (
              <select {...a} {...reg("propertyType")} className="field-input">
                <option value="">{t("fields.propertyType.placeholder")}</option>
                {PROPERTY_TYPES.map((v) => (
                  <option key={v} value={v}>
                    {t(`options.propertyType.${v}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field id={id("country")} label={t("fields.country.label")} error={err("country")} className="sm:col-span-3">
            {(a) => (
              <select {...a} {...reg("country")} className="field-input" autoComplete="country">
                {COUNTRIES.map((v) => (
                  <option key={v} value={v}>
                    {t(`options.country.${v}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field
            id={id("postalCode")}
            label={t("fields.postalCode.label")}
            hint={country === "DE" ? t("fields.postalCode.hintDE") : t("fields.postalCode.hintNL")}
            error={err("postalCode")}
            className="sm:col-span-3"
          >
            {(a) => <input {...a} {...reg("postalCode")} type="text" autoComplete="postal-code" className="field-input" />}
          </Field>

          <Field id={id("street")} label={t("fields.street.label")} error={err("street")} className="sm:col-span-4">
            {(a) => <input {...a} {...reg("street")} type="text" autoComplete="address-line1" className="field-input" />}
          </Field>

          <Field id={id("houseNumber")} label={t("fields.houseNumber.label")} error={err("houseNumber")} className="sm:col-span-2">
            {(a) => <input {...a} {...reg("houseNumber")} type="text" autoComplete="off" className="field-input" />}
          </Field>

          <Field id={id("city")} label={t("fields.city.label")} error={err("city")} className="sm:col-span-6">
            {(a) => <input {...a} {...reg("city")} type="text" autoComplete="address-level2" className="field-input" />}
          </Field>
        </div>
      )}

      {/* Step 2 – rental situation */}
      {step === 1 && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={id("units")} label={t("fields.units.label")} hint={t("fields.units.hint")} error={err("units")}>
            {(a) => <input {...a} {...reg("units")} type="text" inputMode="numeric" autoComplete="off" className="field-input" />}
          </Field>

          <Field id={id("occupancy")} label={t("fields.occupancy.label")} error={err("occupancy")}>
            {(a) => (
              <select {...a} {...reg("occupancy")} defaultValue="" className="field-input">
                <option value="">{t("fields.occupancy.placeholder")}</option>
                {OCCUPANCY.map((v) => (
                  <option key={v} value={v}>
                    {t(`options.occupancy.${v}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field id={id("monthlyRent")} label={t("fields.monthlyRent.label")} error={err("monthlyRent")}>
            {(a) => (
              <select {...a} {...reg("monthlyRent")} defaultValue="" className="field-input">
                <option value="">{t("fields.monthlyRent.placeholder")}</option>
                {RENT_BANDS.map((v) => (
                  <option key={v} value={v}>
                    {t(`options.rent.${v}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field id={id("timeframe")} label={t("fields.timeframe.label")} error={err("timeframe")}>
            {(a) => (
              <select {...a} {...reg("timeframe")} defaultValue="" className="field-input">
                <option value="">{t("fields.timeframe.placeholder")}</option>
                {TIMEFRAMES.map((v) => (
                  <option key={v} value={v}>
                    {t(`options.timeframe.${v}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field id={id("notes")} label={t("fields.notes.label")} error={err("notes")} className="sm:col-span-2">
            {(a) => (
              <textarea
                {...a}
                {...reg("notes")}
                rows={4}
                maxLength={1000}
                placeholder={t("fields.notes.placeholder")}
                className="field-input resize-y"
              />
            )}
          </Field>
        </div>
      )}

      {/* Step 3 – contact */}
      {step === 2 && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={id("name")} label={t("fields.name.label")} error={err("name")} className="sm:col-span-2">
            {(a) => <input {...a} {...reg("name")} type="text" autoComplete="name" className="field-input" />}
          </Field>

          <Field id={id("email")} label={t("fields.email.label")} error={err("email")}>
            {(a) => <input {...a} {...reg("email")} type="email" inputMode="email" autoComplete="email" className="field-input" />}
          </Field>

          <Field
            id={id("phone")}
            label={t("fields.phone.label")}
            hint={contactPreference === "phone" ? t("fields.phone.hintRequired") : t("fields.phone.hintOptional")}
            error={err("phone")}
          >
            {(a) => <input {...a} {...reg("phone")} type="tel" inputMode="tel" autoComplete="tel" className="field-input" />}
          </Field>

          <fieldset className="sm:col-span-2">
            <legend className="field-label">{t("fields.contactPreference.label")}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["phone", "email"] as const).map((v) => (
                <label
                  key={v}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-field bg-white px-4 py-3 font-semibold text-navy has-[:checked]:border-navy has-[:checked]:bg-paper has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-amber"
                >
                  <input {...reg("contactPreference")} type="radio" value={v} className="h-5 w-5 accent-navy" />
                  {t(`options.contactPreference.${v}`)}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                {...reg("consent")}
                id={id("consent")}
                type="checkbox"
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? id("consent-error") : undefined}
                className="mt-1 h-5 w-5 shrink-0 accent-navy"
              />
              <span className="text-[0.95rem]">
                {t.rich("consent", {
                  privacy: (chunks) => (
                    <Link href="/privacy" target="_blank" rel="noopener" className="font-semibold text-brick underline">
                      {chunks}
                    </Link>
                  ),
                })}
              </span>
            </label>
            {errors.consent && (
              <p id={id("consent-error")} className="field-error">
                {err("consent")}
              </p>
            )}
            <p className="field-hint">{t("privacyNote")}</p>
          </div>

          {/* Honeypot – invisible to people, irresistible to bots */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Website
              <input {...register("website")} type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
        </div>
      )}

      {serverError && (
        <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl border-2 border-danger bg-white p-4 text-danger">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-semibold">{t(`errors.${serverError}`)}</p>
        </div>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {step > 0 ? (
          <button type="button" onClick={goBack} disabled={pending} className="btn btn-ghost">
            {t("buttons.back")}
          </button>
        ) : (
          <span />
        )}
        <button type="submit" disabled={pending} aria-disabled={pending} className="btn btn-primary sm:min-w-52">
          {pending ? t("buttons.submitting") : isLast ? t("buttons.submit") : t("buttons.next")}
          {!pending && <ArrowRightIcon className="h-5 w-5" />}
        </button>
      </div>

      <p className="mt-6 border-t border-line pt-4 text-sm text-mist">{t("testNotice")}</p>
    </form>
  );
}
