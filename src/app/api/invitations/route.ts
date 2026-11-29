import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "@/data/firebase/admin";
import { verifyApiUser } from "@/features/auth/server/verify-api-user";

const invitationSchema = z.object({
  listId: z.string().min(1),
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  role: z.enum(["editor", "viewer"]),
});

export async function POST(request: Request) {
  try {
    const user = await verifyApiUser(request);
    if (!user.email || user.email_verified !== true) {
      return NextResponse.json({ error: "verified-email-required" }, { status: 403 });
    }
    const parsed = invitationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "invalid-request" }, { status: 400 });
    const { listId, email, role } = parsed.data;
    if (email === user.email.toLowerCase()) {
      return NextResponse.json({ error: "cannot-invite-yourself" }, { status: 400 });
    }

    const db = adminDb();
    const listRef = db.collection("lists").doc(listId);
    const [list, membership] = await Promise.all([
      listRef.get(),
      listRef.collection("members").doc(user.uid).get(),
    ]);
    if (!list.exists || !membership.exists || membership.data()?.role !== "owner") {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const existingMembers = await listRef.collection("members").get();
    const alreadyMember = existingMembers.docs.some(
      (entry) => String(entry.data().email ?? "").trim().toLowerCase() === email,
    );
    if (alreadyMember) return NextResponse.json({ error: "already-member" }, { status: 409 });

    const listData = list.data() ?? {};
    const invitationId = createHash("sha256").update(listId + ":" + email).digest("hex");
    const invitationRef = db.collection("invitations").doc(invitationId);
    const token = randomUUID();
    const now = Date.now();
    const expiresAt = Timestamp.fromDate(new Date(now + 7 * 24 * 60 * 60 * 1000));
    const pendingInvitationsQuery = db.collection("invitations").where("listId", "==", listId);
    const created = await db.runTransaction(async (transaction) => {
      const [existingPending, existing] = await Promise.all([
        transaction.get(pendingInvitationsQuery),
        transaction.get(invitationRef),
      ]);
      const existingData = existing.data();
      const pendingInvitation = existingPending.docs.find((entry) => {
        const data = entry.data();
        return data.inviteeEmail === email
          && data.status === "pending"
          && data.expiresAt instanceof Timestamp
          && data.expiresAt.toMillis() > now;
      });
      const deterministicPending = existing.exists
        && existingData?.status === "pending"
        && existingData.expiresAt instanceof Timestamp
        && existingData.expiresAt.toMillis() > now;

      if (pendingInvitation) {
        return {
          created: false,
          id: pendingInvitation.id,
          token: String(pendingInvitation.data().token ?? ""),
        };
      }
      if (deterministicPending) {
        return {
          created: false,
          id: invitationRef.id,
          token: String(existingData?.token ?? ""),
        };
      }

      transaction.set(invitationRef, {
        listId,
        listName: String(listData.name ?? "Lista compartilhada"),
        listEmoji: String(listData.emoji ?? "🛒"),
        inviteeEmail: email,
        role,
        invitedBy: user.uid,
        inviterName: user.name ?? user.email,
        inviterEmail: user.email,
        status: "pending",
        token,
        expiresAt,
        createdAt: Timestamp.now(),
      });
      return { created: true, id: invitationRef.id, token };
    });

    if (!created.token) {
      return NextResponse.json({ error: "invitation-link-unavailable" }, { status: 409 });
    }

    return NextResponse.json({
      id: created.id,
      token: created.token,
      inviteUrl: `/invitations?invitationId=${created.id}&token=${created.token}`,
      existing: !created.created,
    }, { status: created.created ? 201 : 200 });
  } catch (error) {
    if (error instanceof Error && error.message === "unauthorized") {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    console.error("Failed to create invitation", error);
    return NextResponse.json({ error: "internal-error" }, { status: 500 });
  }
}
