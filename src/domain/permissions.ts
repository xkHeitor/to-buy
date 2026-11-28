import type { Role } from "./entities";

export type Action = "content:read" | "content:write" | "members:manage" | "list:delete";

const permissionsByRole: Record<Role, readonly Action[]> = {
  viewer: ["content:read"],
  editor: ["content:read", "content:write"],
  owner: ["content:read", "content:write", "members:manage", "list:delete"],
};

export function can(role: Role, action: Action): boolean {
  return permissionsByRole[role].includes(action);
}
