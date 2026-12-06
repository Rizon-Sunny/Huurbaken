import { Resend } from "resend";
import type { LeadData } from "./lead-schema";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Internal "new lead" alert. Best-effort: a failure here is logged but never blocks the visitor,
 * because the lead is already safely stored in the database.
 */
export async function sendLeadNotification(lead: LeadData, id?: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (!apiKey || !to) return false;

  const from = process.env.RESEND_FROM ?? "Huurbaken Leads <onboarding@resend.dev>";

  const rows: Array<[string, string]> = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phone || "—"],
    ["Preferred contact", lead.contactPreference],
    ["Language", lead.locale.toUpperCase()],
    ["Property type", lead.propertyType],
    ["Address", `${lead.street} ${lead.houseNumber}, ${lead.postalCode} ${lead.city} (${lead.country})`],
    ["Rental units", lead.units],
    ["Occupancy", lead.occupancy],
    ["Monthly rent band", lead.monthlyRent],
    ["Timeframe", lead.timeframe],
    ["Notes", lead.notes || "—"],
    ["Lead ID", id ?? "—"],
  ];

  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px">
  <h2 style="margin:0 0 12px;color:#0E2A3A">New owner lead — ${esc(lead.city)}</h2>
  <table style="border-collapse:collapse;width:100%">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#5B6B76;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;color:#1D2B36">${esc(String(v)).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>
  <p style="margin-top:16px;color:#5B6B76;font-size:13px">Huurbaken demo site — test data.</p>
</div>`;

  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: lead.email,
      subject: `New lead: ${lead.name} — ${lead.propertyType} in ${lead.city}`,
      html,
      text,
    });
    if (error) {
      console.error("[lead] notification email failed:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[lead] notification email threw:", err);
    return false;
  }
}
