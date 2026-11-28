import type { FirestoreDataConverter } from "firebase/firestore";
import type { Mapper } from "./mappers";
import {
  categoryMapper,
  invitationMapper,
  itemMapper,
  listMapper,
  memberMapper,
  userMapper,
} from "./mappers";
import type { Category, Invitation, Item, List, Member, User } from "@/domain/entities";

// Client-SDK converters built on the SDK-agnostic mappers.
function converter<T>(mapper: Mapper<T>): FirestoreDataConverter<T> {
  return {
    toFirestore: (entity) => mapper.toData(entity as T),
    fromFirestore: (snapshot, options) => mapper.fromData(snapshot.id, snapshot.data(options)),
  };
}

export const userConverter: FirestoreDataConverter<User> = converter(userMapper);
export const listConverter: FirestoreDataConverter<List> = converter(listMapper);
export const categoryConverter: FirestoreDataConverter<Category> = converter(categoryMapper);
export const itemConverter: FirestoreDataConverter<Item> = converter(itemMapper);
export const memberConverter: FirestoreDataConverter<Member> = converter(memberMapper);
export const invitationConverter: FirestoreDataConverter<Invitation> = converter(invitationMapper);
