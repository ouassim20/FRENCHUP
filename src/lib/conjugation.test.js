import { conjugateVerb } from "./conjugation";

describe("client-side conjugation", () => {
  it("builds complete tables for a known verb", () => {
    const result = conjugateVerb("être");

    expect(result).not.toHaveProperty("error");
    expect(result.displayVerb).toBe("être");
    expect(result.groups).toHaveLength(5);
  });

  it("returns suggestions for an incomplete infinitive", () => {
    const result = conjugateVerb("parl");

    expect(result).toHaveProperty("error");
    expect(result.suggestions).toContain("parler");
  });
});
