import { describe, expect, it } from "vitest";
import { itemMapper, listMapper, memberMapper } from "./mappers";

const fakeTimestamp = (iso: string) => ({ toDate: () => new Date(iso) });

describe("listMapper", () => {
  const data = {
    name: "Mercado",
    emoji: "🛒",
    color: "mint",
    ownerId: "u1",
    createdAt: fakeTimestamp("2026-01-01T00:00:00Z"),
    updatedAt: fakeTimestamp("2026-01-02T00:00:00Z"),
  };

  it("should map timestamps to Date and add the id when data is valid", () => {
    const list = listMapper.fromData("l1", data);

    expect(list.id).toBe("l1");
    expect(list.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
  });

  it("should throw when the color is not in the palette", () => {
    expect(() => listMapper.fromData("l1", { ...data, color: "red" })).toThrow();
  });

  it("should not write the id into the document when serializing", () => {
    const list = listMapper.fromData("l1", data);

    expect(listMapper.toData(list)).not.toHaveProperty("id");
  });
});

describe("itemMapper", () => {
  it("should throw when the quantity is zero", () => {
    const data = {
      name: "Leite",
      emoji: "🥛",
      categoryId: "c1",
      quantity: 0,
      checked: false,
      createdBy: "u1",
      createdAt: fakeTimestamp("2026-01-01T00:00:00Z"),
    };

    expect(() => itemMapper.fromData("i1", data)).toThrow();
  });
});

describe("memberMapper", () => {
  it("should use uid as the identifier key when mapping a member", () => {
    const member = memberMapper.fromData("u2", {
      uid: "u2",
      role: "viewer",
      invitedBy: "u1",
      joinedAt: fakeTimestamp("2026-01-01T00:00:00Z"),
    });

    expect(member.uid).toBe("u2");
    expect(member.role).toBe("viewer");
  });
});
