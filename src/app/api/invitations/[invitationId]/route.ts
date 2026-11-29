import { NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "@/data/firebase/admin";
import { verifyApiUser } from "@/features/auth/server/verify-api-user";

const actionSchema = z.object({
  action: z.enum(["accept", "decline"]),
  token: z.string().min(1),
});

export async function PATCH(request: Request, context: { params: Promise<{ invitationId: string }> }) {
  try {
    const user = await verifyApiUser(request);
    if (!user.email || user.email_verified !== true) {
      return NextResponse.json({ error: "verified-email-required" }, { status: 403 });
    }
    const parsed = actionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "invalid-request" }, { status: 400 });

    const { invitationId } = await context.params;
    const db = adminDb();
    const invitationRef = db.collection("invitations").doc(invitationId);
    const invitation = await invitationRef.get();
    const data = invitation.data();
    if (!data || data.status !== "pending" || data.token !== parsed.data.token) {
      return NextResponse.json({ error: "invitation-not-found" }, { status: 404 });
    }
    if (data.inviteeEmail !== user.email.toLowerCase()) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    if (!(data.expiresAt instanceof Timestamp) || data.expiresAt.toMillis() <= Date.now()) {
      await invitationRef.update({ status: "expired" });
      return NextResponse.json({ error: "invitation-expired" }, { status: 410 });
    }

    const batch = db.batch();
    if (parsed.data.action === "accept") {
      const listRef = db.collection("lists").doc(data.listId);
      if (!(await listRef.get()).exists) {
        return NextResponse.json({ error: "list-not-found" }, { status: 410 });
      }
      const memberRef = listRef.collection("members").doc(user.uid);
      const existingMember = await memberRef.get();
      if (!existingMember.exists) {
        batch.set(memberRef, {
          uid: user.uid,
          role: data.role,
          invitedBy: data.invitedBy,
          joinedAt: Timestamp.now(),
          displayName: user.name ?? user.email,
          email: user.email,
        });
      }
    }
    batch.update(invitationRef, { status: parsed.data.action === "accept" ? "accepted" : "declined" });
    await batch.commit();
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "unauthorized") {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    console.error("Failed to process invitation", error);
    return NextResponse.json({ error: "internal-error" }, { status: 500 });
  }
}
