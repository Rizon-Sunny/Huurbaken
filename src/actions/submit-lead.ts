"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { sendLeadNotification } from "@/lib/email";
import { leadSchema, type LeadField, type SubmitResult } from "@/lib/lead-schema";
import { siteConfig } from "@/lib/site";
import { getSupabaseAdmin } from "@/lib/supabase";

const MIN_FILL_MS = 2500; // a human cannot complete three steps faster than this
const IP_LIMIT = { windowMinutes: 15, max: 5 };
const EMAIL_LIMIT = { windowMinutes: 60, max: 3 };

// Dev-only fallback when Supabase isn't configured (never used in production).
const devHits = new Map<string, number[]>();

/**
 * Owner lead submission.
 *  1. validate (zod, same schema as the client)
 *  2. silently drop bots (honeypot / impossibly fast submit)
 *  3. rate-limit by hashed IP and by email
 *  4. store in Supabase  → 5. notify the team by email (best effort)
 */
export async function submitLead(input: unknown): Promise<SubmitResult> {
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<LeadField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as LeadField | undefined;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "validation", fieldErrors };
  }
  const lead = parsed.data;

  // Bots: pretend success so they learn nothing.
  if (lead.website || Date.now() - lead.startedAt < MIN_FILL_MS) {
    return { ok: true };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
  const ipHash = createHash("sha256")
    .update(`${process.env.IP_HASH_SALT ?? "huurbaken"}:${ip}`)
    .digest("hex")
    .slice(0, 32);
  const email = lead.email.toLowerCase();

  const supabase = getSupabaseAdmin();

  if (!supabase) {
    if (process.env.NODE_ENV === "production") {
      console.error("[lead] Supabase is not configured – refusing to accept leads in production.");
      return { ok: false, error: "server" };
    }
    // Local development: keep the repo runnable without any keys.
    const now = Date.now();
    const hits = (devHits.get(ipHash) ?? []).filter((t) => now - t < IP_LIMIT.windowMinutes * 60_000);
    if (hits.length >= IP_LIMIT.max) return { ok: false, error: "rateLimited" };
    devHits.set(ipHash, [...hits, now]);
    console.info("[lead] (dev, not stored)", { ...lead, email: "***", phone: "***", name: "***" });
    return { ok: true };
  }

  try {
    const since = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
    const [byIp, byEmail] = await Promise.all([
      supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .eq("ip_hash", ipHash)
        .gte("created_at", since(IP_LIMIT.windowMinutes)),
      supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .ilike("email", email)
        .gte("created_at", since(EMAIL_LIMIT.windowMinutes)),
    ]);
    if ((byIp.count ?? 0) >= IP_LIMIT.max || (byEmail.count ?? 0) >= EMAIL_LIMIT.max) {
      return { ok: false, error: "rateLimited" };
    }

    const { data, error } = await supabase
      .from("leads")
      .insert({
        locale: lead.locale,
        property_type: lead.propertyType,
        country: lead.country,
        street: lead.street,
        house_number: lead.houseNumber,
        postal_code: lead.postalCode.toUpperCase(),
        city: lead.city,
        units: Number(lead.units),
        occupancy: lead.occupancy,
        monthly_rent_band: lead.monthlyRent,
        timeframe: lead.timeframe,
        notes: lead.notes || null,
        name: lead.name,
        email,
        phone: lead.phone || null,
        contact_preference: lead.contactPreference,
        consent_given_at: new Date().toISOString(),
        consent_version: siteConfig.consentVersion,
        source_page: lead.sourcePage ?? null,
        ip_hash: ipHash,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[lead] insert failed:", error.message);
      return { ok: false, error: "server" };
    }

    // Best effort – never fail the visitor because of an email hiccup.
    await sendLeadNotification(lead, data?.id);
    return { ok: true };
  } catch (err) {
    console.error("[lead] unexpected failure:", err);
    return { ok: false, error: "server" };
  }
}
