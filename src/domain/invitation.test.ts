import { describe, expect, it } from "vitest";
import { canAcceptInvitation, isInvitationExpired, normalizeEmail } from "./invitation";
import type { Invitation } from "./entities";

const now = new Date("2026-01-10T12:00:00Z");

function makeInvitation(overrides: Partial<Invitation> = {}): Invitation {
  return {
    id: "inv1",
    listId: "list1",
    inviteeEmail: "ela@example.com",
    role: "editor",
    invitedBy: "uid-owner",
    status: "pending",
    token: "token",
    expiresAt: new Date("2026-01-17T12:00:00Z"),
    createdAt: new Date("2026-01-10T11:00:00Z"),
    ...overrides,
  };
}

describe("normalizeEmail", () => {
  it("should lowercase and trim the email when it has spaces and capitals", () => {
    expect(normalizeEmail("  Ela@Example.COM ")).toBe("ela@example.com");
  });
});

describe("isInvitationExpired", () => {
  it("should return true when expiresAt is in the past", () => {
    const invitation = makeInvitation({ expiresAt: new Date("2026-01-09T00:00:00Z") });
    expect(isInvitationExpired(invitation, now)).toBe(true);
  });

  it("should return false when expiresAt is in the future", () => {
    expect(isInvitationExpired(makeInvitation(), now)).toBe(false);
  });
});

describe("canAcceptInvitation", () => {
  it("should accept when the email matches and the invitation is pending and valid", () => {
    expect(canAcceptInvitation(makeInvitation(), "ela@example.com", now)).toBe(true);
  });

  it("should ignore email case when comparing the invitee", () => {
    expect(canAcceptInvitation(makeInvitation(), "ELA@example.com", now)).toBe(true);
  });

  it("should reject when the email belongs to someone else", () => {
    expect(canAcceptInvitation(makeInvitation(), "outro@example.com", now)).toBe(false);
  });

  it("should reject when the invitation was already accepted (single use)", () => {
    const invitation = makeInvitation({ status: "accepted" });
    expect(canAcceptInvitation(invitation, "ela@example.com", now)).toBe(false);
  });

  it("should reject when the invitation is expired", () => {
    const invitation = makeInvitation({ expiresAt: new Date("2026-01-09T00:00:00Z") });
    expect(canAcceptInvitation(invitation, "ela@example.com", now)).toBe(false);
  });
});
