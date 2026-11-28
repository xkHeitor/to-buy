import { describe, expect, it } from "vitest";
import { createItemInput, inviteMemberInput } from "./inputs";

describe("inviteMemberInput", () => {
  it("should normalize the email when it has capitals and spaces", () => {
    const parsed = inviteMemberInput.parse({ email: " Ela@Example.com ", role: "editor" });

    expect(parsed.email).toBe("ela@example.com");
  });

  it("should reject the owner role when inviting a member", () => {
    expect(() => inviteMemberInput.parse({ email: "a@b.com", role: "owner" })).toThrow();
  });

  it("should reject an invalid email", () => {
    expect(() => inviteMemberInput.parse({ email: "nope", role: "viewer" })).toThrow();
  });
});

describe("createItemInput", () => {
  it("should default the quantity to 1 when it is omitted", () => {
    const parsed = createItemInput.parse({ name: "Leite", emoji: "🥛", categoryId: "c1" });

    expect(parsed.quantity).toBe(1);
  });
});
