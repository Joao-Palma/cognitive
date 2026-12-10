import { describe, expect, it } from "vitest";
import { topicRanges } from "../format";

describe("topicRanges", () => {
  it("junta ordens seguidas em intervalos", () => {
    expect(topicRanges([1, 2, 3, 5, 7, 8])).toBe("1–3, 5, 7–8");
  });
  it("ignora a ordem de entrada e repetidos", () => {
    expect(topicRanges([4, 2, 3, 3])).toBe("2–4");
  });
  it("lista vazia", () => {
    expect(topicRanges([])).toBe("");
  });
});
