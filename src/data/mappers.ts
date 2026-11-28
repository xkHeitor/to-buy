import type { Category, Invitation, Item, List, Member, User } from "@/domain/entities";
import {
  categoryDocSchema,
  invitationDocSchema,
  itemDocSchema,
  listDocSchema,
  memberDocSchema,
  userDocSchema,
} from "./schemas";

type DocData = Record<string, unknown>;

export interface Mapper<T> {
  fromData: (id: string, data: unknown) => T;
  toData: (entity: T) => DocData;
}

function docMapper<T extends object, K extends keyof T & string>(
  schema: { parse: (data: unknown) => Omit<T, K> },
  idKey: K,
): Mapper<T> {
  return {
    fromData: (id, data) => ({ ...schema.parse(data), [idKey]: id }) as T,
    toData: (entity) => Object.fromEntries(Object.entries(entity).filter(([key]) => key !== idKey)),
  };
}

export const userMapper = docMapper<User, "uid">(userDocSchema, "uid");
export const listMapper = docMapper<List, "id">(listDocSchema, "id");
export const categoryMapper = docMapper<Category, "id">(categoryDocSchema, "id");
export const itemMapper = docMapper<Item, "id">(itemDocSchema, "id");
export const memberMapper: Mapper<Member> = {
  fromData: (id, data) => ({ ...memberDocSchema.parse(data), uid: id }),
  toData: (member) => ({ ...member }),
};
export const invitationMapper = docMapper<Invitation, "id">(invitationDocSchema, "id");
