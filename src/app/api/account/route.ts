import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/data/firebase/admin";
import type { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { verifyApiUser } from "@/features/auth/server/verify-api-user";

async function deleteQueryInBatches(docs: QueryDocumentSnapshot[]) {
  for (let offset = 0; offset < docs.length; offset += 450) {
    const batch = adminDb().batch();
    docs.slice(offset, offset + 450).forEach((entry) => batch.delete(entry.ref));
    await batch.commit();
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await verifyApiUser(request);
    const db = adminDb();
    const memberships = await db.collectionGroup("members").where("uid", "==", user.uid).get();

    for (const membership of memberships.docs) {
      const listRef = membership.ref.parent.parent;
      if (!listRef) continue;
      const [list, others] = await Promise.all([listRef.get(), listRef.collection("members").get()]);
      if (!list.exists) continue;
      const isOwner = membership.data().role === "owner";
      const remaining = others.docs.filter((entry) => entry.id !== user.uid);
      if (isOwner && remaining.length === 0) {
        const invites = await db.collection("invitations").where("listId", "==", listRef.id).get();
        await db.recursiveDelete(listRef);
        await deleteQueryInBatches(invites.docs);
        continue;
      }
      if (isOwner && remaining.length > 0) {
        const successor = remaining.sort((a, b) => {
          const aTime = a.data().joinedAt?.toMillis?.() ?? 0;
          const bTime = b.data().joinedAt?.toMillis?.() ?? 0;
          return aTime - bTime;
        })[0];
        const batch = db.batch();
        batch.update(listRef, { ownerId: successor.id, updatedAt: new Date() });
        batch.update(successor.ref, { role: "owner" });
        batch.delete(membership.ref);
        await batch.commit();
      } else {
        await membership.ref.delete();
      }
    }

    const [received, created] = await Promise.all([
      user.email ? db.collection("invitations").where("inviteeEmail", "==", user.email.toLowerCase()).get() : Promise.resolve(null),
      db.collection("invitations").where("invitedBy", "==", user.uid).get(),
    ]);
    const invitationRefs = new Map([...(received?.docs ?? []), ...created.docs].map((entry) => [entry.id, entry]));\n    await deleteQueryInBatches([...invitationRefs.values()]);
    await db.collection("users").doc(user.uid).delete();
    await adminAuth().deleteUser(user.uid);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "unauthorized") {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    console.error("Failed to delete account", error);
    return NextResponse.json({ error: "internal-error" }, { status: 500 });
  }
}
