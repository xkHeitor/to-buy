import { NextResponse } from "next/server";
import { adminDb } from "@/data/firebase/admin";
import { verifyApiUser } from "@/features/auth/server/verify-api-user";

export async function DELETE(request: Request, context: { params: Promise<{ listId: string }> }) {
  try {
    const user = await verifyApiUser(request);
    const { listId } = await context.params;
    const db = adminDb();
    const listRef = db.collection("lists").doc(listId);
    const [list, membership, invitations] = await Promise.all([
      listRef.get(),
      listRef.collection("members").doc(user.uid).get(),
      db.collection("invitations").where("listId", "==", listId).get(),
    ]);
    if (!list.exists) return NextResponse.json({ error: "not-found" }, { status: 404 });
    if (!membership.exists || membership.data()?.role !== "owner") {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    await db.recursiveDelete(listRef);
    for (let offset = 0; offset < invitations.docs.length; offset += 450) {
      const batch = db.batch();
      invitations.docs.slice(offset, offset + 450).forEach((invite) => batch.delete(invite.ref));
      await batch.commit();
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "unauthorized") {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    console.error("Failed to delete list", error);
    return NextResponse.json({ error: "internal-error" }, { status: 500 });
  }
}
