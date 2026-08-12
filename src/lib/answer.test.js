import { isAnswerCorrect, normalizeAnswer } from "./answer";

describe("answer validation", () => {
  it("ignores surrounding whitespace and French casing", () => {
    expect(normalizeAnswer("  ÉCOLE ")).toBe("école");
  });

  it("accepts one of several valid answers", () => {
    expect(isAnswerCorrect(" Parlons ", ["parle", "parlons"])).toBe(true);
  });

  it("rejects a different answer", () => {
    expect(isAnswerCorrect("parlez", "parlons")).toBe(false);
  });
});
