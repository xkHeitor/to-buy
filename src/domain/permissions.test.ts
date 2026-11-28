import { describe, expect, it } from "vitest";
import { can } from "./permissions";

describe("can", () => {
  it("should allow reading the list when the role is viewer", () => {
    expect(can("viewer", "content:read")).toBe(true);
  });

  it("should deny writing content when the role is viewer", () => {
    expect(can("viewer", "content:write")).toBe(false);
  });

  it("should allow writing content when the role is editor", () => {
    expect(can("editor", "content:write")).toBe(true);
  });

  it("should deny managing members when the role is editor", () => {
    expect(can("editor", "members:manage")).toBe(false);
  });

  it("should deny deleting the list when the role is editor", () => {
    expect(can("editor", "list:delete")).toBe(false);
  });

  it("should allow every action when the role is owner", () => {
    expect(can("owner", "content:write")).toBe(true);
    expect(can("owner", "members:manage")).toBe(true);
    expect(can("owner", "list:delete")).toBe(true);
  });
});
