import { z } from "zod";
import { normalizeEmail } from "@/domain/invitation";
import { emojiSchema, listColorSchema, memberRoleSchema, nameSchema } from "./schemas";

export const createListInput = z.object({
  name: nameSchema,
  emoji: emojiSchema,
  color: listColorSchema,
});

export const createCategoryInput = z.object({
  name: nameSchema,
  emoji: emojiSchema,
});

export const createItemInput = z.object({
  name: nameSchema,
  emoji: emojiSchema,
  categoryId: z.string().min(1),
  quantity: z.number().int().min(1).max(999).default(1),
});

export const inviteMemberInput = z.object({
  email: z.string().trim().pipe(z.email()).transform(normalizeEmail),
  role: memberRoleSchema,
});

export type CreateListInput = z.infer<typeof createListInput>;
export type CreateCategoryInput = z.infer<typeof createCategoryInput>;
export type CreateItemInput = z.infer<typeof createItemInput>;
export type InviteMemberInput = z.infer<typeof inviteMemberInput>;
