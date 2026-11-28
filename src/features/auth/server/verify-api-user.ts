import "server-only";
import { adminAuth } from "@/data/firebase/admin";

export async function verifyApiUser(request: Request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) throw new Error("unauthorized");
  return adminAuth().verifyIdToken(token, true);
}
