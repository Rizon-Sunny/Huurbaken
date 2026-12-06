import { describe, expect, it } from "vitest";
import { leadSchema, stepSchemas, type LeadInput } from "../src/lib/lead-schema";

const valid: LeadInput = {
  propertyType: "house",
  country: "NL",
  street: "Teststraat",
  houseNumber: "12",
  postalCode: "1234 AB",
  city: "Utrecht",
  units: "1",
  occupancy: "fully",
  monthlyRent: "1000-1500",
  timeframe: "asap",
  notes: "",
  name: "Test Eigenaar",
  email: "test.eigenaar@example.com",
  phone: "+31 6 12345678",
  contactPreference: "phone",
  consent: true,
  locale: "nl",
  startedAt: 1,
};

const messages = (input: Partial<LeadInput>) => {
  const r = leadSchema.safeParse({ ...valid, ...input });
  return r.success ? [] : r.error.issues.map((i) => `${String(i.path[0])}:${i.message}`);
};

describe("leadSchema", () => {
  it("accepts a complete valid lead", () => {
    expect(leadSchema.safeParse(valid).success).toBe(true);
  });

  it("returns translation keys (not English sentences) as error messages", () => {
    expect(messages({ email: "nope" })).toContain("email:email");
    expect(messages({ street: "" })).toContain("street:required");
    expect(messages({ consent: false })).toContain("consent:consent");
  });

  it("validates Dutch postcodes", () => {
    expect(messages({ postalCode: "1234AB" })).toEqual([]);
    expect(messages({ postalCode: "0123 AB" })).toContain("postalCode:postalNL");
    expect(messages({ postalCode: "12345" })).toContain("postalCode:postalNL");
  });

  it("validates German postcodes when the country is DE", () => {
    expect(messages({ country: "DE", postalCode: "40213" })).toEqual([]);
    expect(messages({ country: "DE", postalCode: "1234 AB" })).toContain("postalCode:postalDE");
  });

  it("requires a phone number only when phone is the preferred contact", () => {
    expect(messages({ contactPreference: "phone", phone: "" })).toContain("phone:phoneRequired");
    expect(messages({ contactPreference: "email", phone: "" })).toEqual([]);
    expect(messages({ contactPreference: "email", phone: "abc" })).toContain("phone:phone");
  });

  it("limits the number of units to a whole number between 1 and 999", () => {
    expect(messages({ units: "0" })).toContain("units:units");
    expect(messages({ units: "1.5" })).toContain("units:units");
    expect(messages({ units: "999" })).toEqual([]);
    expect(messages({ units: "1000" })).toContain("units:units");
  });

  it("rejects over-long notes", () => {
    expect(messages({ notes: "x".repeat(1001) })).toContain("notes:tooLong");
  });
});

describe("per-step schemas", () => {
  it("catch the postcode problem on step 1 even when later steps are empty", () => {
    // Regression guard: a single object-level refinement would be skipped here.
    const result = stepSchemas[0].safeParse({ ...valid, postalCode: "bad" });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.message)).toContain("postalNL");
  });

  it("pass for a valid lead at every step", () => {
    for (const schema of stepSchemas) {
      expect(schema.safeParse(valid).success).toBe(true);
    }
  });
});
