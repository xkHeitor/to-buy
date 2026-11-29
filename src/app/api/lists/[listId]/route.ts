import { NextResponse } from "next/server";
import { adminDb } from "@/data/firebase/admin";
import { verifyApiUser } from "@/features/auth/server/verify-api-user";

export async function DELETE(request: Request, context: { params: Promise<{ listId: string }> }) {
  let stage = "verify-user";
  try {
    const user = await verifyApiUser(request);
    const { listId } = await context.params;
    stage = "load-list-and-membership";
    const db = adminDb();
    const listRef = db.collection("lists").doc(listId);
    const [list, membership] = await Promise.all([
      listRef.get(),
      listRef.collection("members").doc(user.uid).get(),
    ]);
    if (!list.exists) return NextResponse.json({ error: "not-found" }, { status: 404 });
    if (!membership.exists || membership.data()?.role !== "owner") {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    stage = "load-invitations";
    const invitations = await db.collection("invitations").where("listId", "==", listId).get();

    stage = "recursive-delete-list";
    await db.recursiveDelete(listRef);

    stage = "delete-invitations";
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
    console.error("Failed to delete list", {
      stage,
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorMessage: error instanceof Error ? error.message : String(error),
      errorCode: typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : undefined,
    });
    return NextResponse.json({ error: "internal-error" }, { status: 500 });
  }
}
