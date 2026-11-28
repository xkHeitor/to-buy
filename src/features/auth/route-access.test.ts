import { describe, expect, it } from "vitest";
import { decideRedirect } from "./route-access";

describe("decideRedirect", () => {
  it("should redirect to the login page when a protected route is opened without a session", () => {
    expect(decideRedirect("/lists", false)).toBe("/");
    expect(decideRedirect("/lists/abc", false)).toBe("/");
    expect(decideRedirect("/account", false)).toBe("/");
    expect(decideRedirect("/invitations", false)).toBe("/");
  });

  it("should allow protected routes when the user has a session", () => {
    expect(decideRedirect("/lists", true)).toBeNull();
    expect(decideRedirect("/account", true)).toBeNull();
  });

  it("should redirect to /lists when the login page is opened with a session", () => {
    expect(decideRedirect("/", true)).toBe("/lists");
  });

  it("should allow the login page when the user has no session", () => {
    expect(decideRedirect("/", false)).toBeNull();
  });

  it("should not treat similar prefixes as protected when the segment differs", () => {
    expect(decideRedirect("/listsfoo", false)).toBeNull();
  });
});
