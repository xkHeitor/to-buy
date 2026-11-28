import { z } from "zod";

export const roleSchema = z.enum(["owner", "editor", "viewer"]);
export const memberRoleSchema = z.enum(["editor", "viewer"]);
export const listColorSchema = z.enum(["pink", "mint", "lavender", "yellow"]);
export const invitationStatusSchema = z.enum(["pending", "accepted", "declined"]);

type TimestampLike = { toDate: () => Date };

function isTimestampLike(value: unknown): value is TimestampLike {
  return typeof value === "object" && value !== null && "toDate" in value;
}

// Firestore Timestamps (client and admin SDKs) are mapped to Date at the boundary.
const timestamp = z.custom<TimestampLike>(isTimestampLike).transform((value) => value.toDate());

export const nameSchema = z.string().trim().min(1).max(60);
export const emojiSchema = z.string().trim().min(1).max(16);

export const userDocSchema = z.object({
  displayName: z.string(),
  email: z.string(),
  photoURL: z.string().nullable(),
  createdAt: timestamp,
});

export const listDocSchema = z.object({
  name: nameSchema,
  emoji: emojiSchema,
  color: listColorSchema,
  ownerId: z.string(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const categoryDocSchema = z.object({
  name: nameSchema,
  emoji: emojiSchema,
  order: z.number().int(),
  createdAt: timestamp,
});

export const itemDocSchema = z.object({
  name: nameSchema,
  emoji: emojiSchema,
  categoryId: z.string(),
  quantity: z.number().int().min(1).max(999),
  checked: z.boolean(),
  createdBy: z.string(),
  createdAt: timestamp,
});

export const memberDocSchema = z.object({
  // uid is also stored in the document so "my lists" can be found with a collection-group query.
  uid: z.string(),
  role: roleSchema,
  invitedBy: z.string(),
  joinedAt: timestamp,
});

export const invitationDocSchema = z.object({
  listId: z.string(),
  inviteeEmail: z.string(),
  role: memberRoleSchema,
  invitedBy: z.string(),
  status: invitationStatusSchema,
  token: z.string(),
  expiresAt: timestamp,
  createdAt: timestamp,
});
