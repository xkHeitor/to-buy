import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("should join class names when multiple values are given", () => {
    expect(cn("p-2", "text-sm")).toBe("p-2 text-sm");
  });

  it("should keep the last conflicting Tailwind class when classes clash", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("should ignore falsy values when conditions are false", () => {
    expect(cn("p-2", false, undefined, null)).toBe("p-2");
  });
});
