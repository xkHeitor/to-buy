export type Role = "owner" | "editor" | "viewer";
export type InvitationStatus = "pending" | "accepted" | "declined";

export interface User {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  createdAt: Date;
}

export interface List {
  id: string;
  name: string;
  emoji: string;
  color: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  order: number;
  createdAt: Date;
}

export interface Item {
  id: string;
  name: string;
  emoji: string;
  categoryId: string;
  quantity: number;
  checked: boolean;
  createdBy: string;
  createdAt: Date;
}

export interface Member {
  uid: string;
  role: Role;
  invitedBy: string;
  joinedAt: Date;
}

export interface Invitation {
  id: string;
  listId: string;
  inviteeEmail: string;
  role: Exclude<Role, "owner">;
  invitedBy: string;
  status: InvitationStatus;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}
