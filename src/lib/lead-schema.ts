import { z } from "zod";

/**
 * Single source of truth for the owner lead form.
 * Used by the React form (per-step validation) AND the server action (authoritative validation).
 * Error "messages" are translation keys under `form.errors.*` – never user-facing English strings.
 */

export const PROPERTY_TYPES = ["house", "apartment", "building", "mixed", "other"] as const;
export const COUNTRIES = ["NL", "DE"] as const;
export const OCCUPANCY = ["fully", "partly"] as const;
export const RENT_BANDS = ["lt750", "750-1000", "1000-1500", "1500-2500", "2500-5000", "gt5000"] as const;
export const TIMEFRAMES = ["asap", "1-3m", "3-6m", "exploring"] as const;
export const CONTACT_PREFERENCES = ["phone", "email"] as const;
export const LOCALES = ["nl", "en"] as const;

const NL_POSTCODE = /^[1-9][0-9]{3}\s?[A-Za-z]{2}$/;
const DE_PLZ = /^[0-9]{5}$/;
const PHONE = /^\+?[0-9][0-9\s().\-/]{5,20}[0-9]$/;

/* ---------------- Step shapes ---------------- */

const propertyShape = {
  propertyType: z.enum(PROPERTY_TYPES, { error: "required" }),
  country: z.enum(COUNTRIES, { error: "required" }),
  street: z.string().trim().min(2, { error: "required" }).max(120, { error: "tooLong" }),
  houseNumber: z.string().trim().min(1, { error: "required" }).max(12, { error: "tooLong" }),
  postalCode: z.string().trim().min(1, { error: "required" }).max(10, { error: "tooLong" }),
  city: z.string().trim().min(2, { error: "required" }).max(80, { error: "tooLong" }),
};

const situationShape = {
  units: z.string().trim().regex(/^[1-9][0-9]{0,2}$/, { error: "units" }),
  occupancy: z.enum(OCCUPANCY, { error: "required" }),
  monthlyRent: z.enum(RENT_BANDS, { error: "required" }),
  timeframe: z.enum(TIMEFRAMES, { error: "required" }),
  notes: z.string().trim().max(1000, { error: "tooLong" }),
};

const contactShape = {
  name: z.string().trim().min(2, { error: "required" }).max(100, { error: "tooLong" }),
  email: z.string().trim().max(160, { error: "tooLong" }).pipe(z.email({ error: "email" })),
  phone: z.string().trim().max(30, { error: "tooLong" }),
  contactPreference: z.enum(CONTACT_PREFERENCES, { error: "required" }),
  consent: z.boolean().refine((v) => v === true, { error: "consent" }),
};

const metaShape = {
  locale: z.enum(LOCALES),
  sourcePage: z.string().max(200).optional(),
  website: z.string().max(200).optional(), // honeypot: must stay empty
  startedAt: z.number(), // ms timestamp when the form was first shown
};

/* ---------------- Cross-field rules ---------------- */

function refinePostal(
  v: { country: (typeof COUNTRIES)[number]; postalCode: string },
  ctx: z.RefinementCtx,
) {
  if (!v.postalCode) return;
  const ok = v.country === "NL" ? NL_POSTCODE.test(v.postalCode) : DE_PLZ.test(v.postalCode);
  if (!ok) {
    ctx.addIssue({
      code: "custom",
      path: ["postalCode"],
      message: v.country === "NL" ? "postalNL" : "postalDE",
    });
  }
}

function refineContact(
  v: { phone: string; contactPreference: (typeof CONTACT_PREFERENCES)[number] },
  ctx: z.RefinementCtx,
) {
  if (v.phone && !PHONE.test(v.phone)) {
    ctx.addIssue({ code: "custom", path: ["phone"], message: "phone" });
  }
  if (v.contactPreference === "phone" && !v.phone) {
    ctx.addIssue({ code: "custom", path: ["phone"], message: "phoneRequired" });
  }
}

/* ---------------- Schemas ---------------- */

export const propertySchema = z.object(propertyShape).superRefine(refinePostal);
export const situationSchema = z.object(situationShape);
export const contactSchema = z.object(contactShape).superRefine(refineContact);

/** Used by the form, step by step. */
export const stepSchemas = [propertySchema, situationSchema, contactSchema] as const;

/** Used by the server action for the final, authoritative check. */
export const leadSchema = z
  .object({ ...propertyShape, ...situationShape, ...contactShape, ...metaShape })
  .superRefine((v, ctx) => {
    refinePostal(v, ctx);
    refineContact(v, ctx);
  });

export type LeadInput = z.input<typeof leadSchema>;
export type LeadData = z.output<typeof leadSchema>;
export type LeadField = keyof LeadInput;

/** Fields belonging to each step (error focus + clearing). */
export const STEP_FIELDS: ReadonlyArray<ReadonlyArray<LeadField>> = [
  Object.keys(propertyShape) as LeadField[],
  Object.keys(situationShape) as LeadField[],
  Object.keys(contactShape) as LeadField[],
];

export type SubmitResult =
  | { ok: true }
  | {
      ok: false;
      error: "validation" | "rateLimited" | "server";
      fieldErrors?: Partial<Record<LeadField, string>>;
    };
