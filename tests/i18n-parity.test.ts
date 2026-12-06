import { describe, expect, it } from "vitest";
import en from "../messages/en.json";
import nl from "../messages/nl.json";
import { routing } from "../src/i18n/routing";

/** Flattens nested messages (objects + arrays) to `a.b.0.c` → string. */
function flatten(value: unknown, prefix = ""): Record<string, string> {
  if (typeof value === "string") return { [prefix]: value };
  if (Array.isArray(value)) {
    return value.reduce<Record<string, string>>(
      (acc, v, i) => ({ ...acc, ...flatten(v, prefix ? `${prefix}.${i}` : String(i)) }),
      {},
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).reduce<Record<string, string>>(
      (acc, [k, v]) => ({ ...acc, ...flatten(v, prefix ? `${prefix}.${k}` : k) }),
      {},
    );
  }
  return {};
}

const enFlat = flatten(en);
const nlFlat = flatten(nl);

/** ICU placeholders `{name}` and rich-text tags `<tag>` used in a message. */
const tokens = (s: string) =>
  [...s.matchAll(/\{(\w+)\}|<\/?(\w+)>/g)].map((m) => m[1] ?? `<${m[2]}>`).sort();

describe("NL / EN translation parity", () => {
  it("has exactly the same keys in both languages", () => {
    const missingInNl = Object.keys(enFlat).filter((k) => !(k in nlFlat));
    const missingInEn = Object.keys(nlFlat).filter((k) => !(k in enFlat));
    expect({ missingInNl, missingInEn }).toEqual({ missingInNl: [], missingInEn: [] });
  });

  it("has no empty translations", () => {
    const empty = [...Object.entries(enFlat), ...Object.entries(nlFlat)]
      .filter(([, v]) => v.trim() === "")
      .map(([k]) => k);
    // `list: []` arrays flatten to nothing, so empty strings are real mistakes
    expect(empty).toEqual([]);
  });

  it("uses identical placeholders and tags in both languages", () => {
    const mismatched = Object.keys(enFlat)
      .filter((k) => k in nlFlat)
      .filter((k) => JSON.stringify(tokens(enFlat[k])) !== JSON.stringify(tokens(nlFlat[k])));
    expect(mismatched).toEqual([]);
  });

  it("does not leave Dutch copy identical to English where it should differ", () => {
    // Guards against a forgotten translation (copy-paste of the English string).
    const allowedSame = new Set([
      "nav.languages.nl",
      "nav.languages.en",
      "footer.fictional.__never__",
    ]);
    const suspicious = Object.keys(enFlat).filter(
      (k) =>
        k in nlFlat &&
        enFlat[k] === nlFlat[k] &&
        enFlat[k].length > 24 &&
        !allowedSame.has(k) &&
        !/example|HRB|DE0|\+49|Musterstra/.test(enFlat[k]),
    );
    expect(suspicious).toEqual([]);
  });
});

describe("routing", () => {
  it("defines a path for every locale on every page", () => {
    for (const [route, paths] of Object.entries(routing.pathnames)) {
      if (typeof paths === "string") continue;
      for (const locale of routing.locales) {
        expect(paths[locale], `${route} (${locale})`).toBeTruthy();
      }
    }
  });

  it("defaults to Dutch", () => {
    expect(routing.defaultLocale).toBe("nl");
  });
});
