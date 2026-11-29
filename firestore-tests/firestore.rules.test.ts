import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { readFileSync } from "node:fs";
import {
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const LIST = "list1";
const now = Timestamp.now();

let env: RulesTestEnvironment;

const listData = {
  name: "Mercado",
  emoji: "🛒",
  color: "mint",
  ownerId: "owner",
  createdAt: now,
  updatedAt: now,
};
const itemData = {
  name: "Leite",
  emoji: "🥛",
  categoryId: "c1",
  quantity: 1,
  checked: false,
  createdBy: "owner",
  createdAt: now,
};
const categoryData = { name: "Geladeira", emoji: "🧊", order: 0, createdAt: now };
const member = (uid: string, role: string) => ({ uid, role, invitedBy: "owner", joinedAt: now });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-to-buy",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "lists", LIST), listData);
    await setDoc(doc(db, "lists", LIST, "members", "owner"), member("owner", "owner"));
    await setDoc(doc(db, "lists", LIST, "members", "editor"), member("editor", "editor"));
    await setDoc(doc(db, "lists", LIST, "members", "viewer"), member("viewer", "viewer"));
    await setDoc(doc(db, "lists", LIST, "items", "i1"), itemData);
    await setDoc(doc(db, "lists", LIST, "categories", "c1"), categoryData);
    await setDoc(doc(db, "invitations", "inv1"), {
      listId: LIST,
      inviteeEmail: "ela@example.com",
      role: "editor",
      invitedBy: "owner",
      status: "pending",
      token: "t",
      expiresAt: now,
      createdAt: now,
    });
  });
});

const dbOf = (uid: string, token: Record<string, unknown> = {}) =>
  env.authenticatedContext(uid, token).firestore();

describe("reading", () => {
  it("should deny reading a list when the user is not a member", async () => {
    await assertFails(getDoc(doc(dbOf("stranger"), "lists", LIST)));
  });

  it("should deny reading items when the user is not a member", async () => {
    await assertFails(getDoc(doc(dbOf("stranger"), "lists", LIST, "items", "i1")));
  });

  it("should allow a viewer to read items when the user is a member", async () => {
    await assertSucceeds(getDoc(doc(dbOf("viewer"), "lists", LIST, "items", "i1")));
  });

  it("should deny unauthenticated reads when there is no session", async () => {
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), "lists", LIST)));
  });

  it("should allow finding my own memberships when querying members by uid", async () => {
    const q = query(collectionGroup(dbOf("editor"), "members"), where("uid", "==", "editor"));
    await assertSucceeds(getDocs(q));
  });

  it("should deny querying someone else's memberships when the uid differs", async () => {
    const q = query(collectionGroup(dbOf("editor"), "members"), where("uid", "==", "owner"));
    await assertFails(getDocs(q));
  });
});

describe("items and categories", () => {
  it("should deny a viewer from checking an item when the role is read-only", async () => {
    await assertFails(
      updateDoc(doc(dbOf("viewer"), "lists", LIST, "items", "i1"), { checked: true }),
    );
  });

  it("should deny a viewer from creating an item when the role is read-only", async () => {
    await assertFails(setDoc(doc(dbOf("viewer"), "lists", LIST, "items", "i2"), itemData));
  });

  it("should allow an editor to check an item when the role can write", async () => {
    await assertSucceeds(
      updateDoc(doc(dbOf("editor"), "lists", LIST, "items", "i1"), { checked: true }),
    );
  });

  it("should deny changing an item's creator or creation timestamp", async () => {
    const ref = doc(dbOf("editor"), "lists", LIST, "items", "i1");
    await assertFails(updateDoc(ref, { createdBy: "editor" }));
    await assertFails(updateDoc(ref, { createdAt: Timestamp.fromMillis(now.toMillis() + 1000) }));
  });

  it("should deny changing a category's creation timestamp", async () => {
    const ref = doc(dbOf("editor"), "lists", LIST, "categories", "c1");
    await assertFails(updateDoc(ref, { createdAt: Timestamp.fromMillis(now.toMillis() + 1000) }));
  });

  it("should allow an editor to create and delete categories when the role can write", async () => {
    const db = dbOf("editor");
    await assertSucceeds(setDoc(doc(db, "lists", LIST, "categories", "c2"), categoryData));
    await assertSucceeds(deleteDoc(doc(db, "lists", LIST, "categories", "c2")));
  });

  it("should deny an item with an invalid quantity when the value is out of range", async () => {
    const ref = doc(dbOf("editor"), "lists", LIST, "items", "i2");
    await assertFails(setDoc(ref, { ...itemData, quantity: 0 }));
  });

  it("should deny an item with unexpected fields when the schema is strict", async () => {
    const ref = doc(dbOf("editor"), "lists", LIST, "items", "i2");
    await assertFails(setDoc(ref, { ...itemData, extra: "x" }));
  });

  it("should deny creating an item on behalf of another user", async () => {
    const ref = doc(dbOf("editor"), "lists", LIST, "items", "i3");
    await assertFails(setDoc(ref, { ...itemData, createdBy: "owner" }));
  });
});

describe("lists", () => {
  it("should allow creating a list with its owner membership when done in one batch", async () => {
    const db = dbOf("newowner");
    const batch = writeBatch(db);
    batch.set(doc(db, "lists", "l2"), { ...listData, ownerId: "newowner" });
    batch.set(doc(db, "lists", "l2", "members", "newowner"), member("newowner", "owner"));
    await assertSucceeds(batch.commit());
  });

  it("should allow creating a list with its default category in the same batch", async () => {
    const db = dbOf("newowner", { email: "New.Owner@Example.com" });
    const batch = writeBatch(db);
    batch.set(doc(db, "lists", "l3"), { ...listData, ownerId: "newowner" });
    batch.set(doc(db, "lists", "l3", "members", "newowner"), {
      ...member("newowner", "owner"),
      displayName: "New Owner",
      email: "new.owner@example.com",
    });
    batch.set(doc(db, "lists", "l3", "categories", "general"), categoryData);
    await assertSucceeds(batch.commit());
  });

  it("should allow every color supported by the list creator", async () => {
    const colors = [
      "mint", "pink", "lavender", "yellow", "peach", "coral",
      "blue", "sky", "green", "teal", "lilac", "gray",
    ];

    for (const color of colors) {
      const uid = `owner-${color}`;
      const db = dbOf(uid);
      const batch = writeBatch(db);
      batch.set(doc(db, "lists", `list-${color}`), {
        ...listData,
        color,
        ownerId: uid,
      });
      batch.set(
        doc(db, "lists", `list-${color}`, "members", uid),
        member(uid, "owner"),
      );
      await assertSucceeds(batch.commit());
    }
  });

  it("should deny creating a list with an unsupported color", async () => {
    const db = dbOf("newowner");
    const batch = writeBatch(db);
    batch.set(doc(db, "lists", "invalid-color"), {
      ...listData,
      color: "ultraviolet",
      ownerId: "newowner",
    });
    batch.set(
      doc(db, "lists", "invalid-color", "members", "newowner"),
      member("newowner", "owner"),
    );
    await assertFails(batch.commit());
  });

  it("should deny creating a list without its owner membership", async () => {
    await assertFails(
      setDoc(doc(dbOf("newowner"), "lists", "l2"), { ...listData, ownerId: "newowner" }),
    );
  });

  it("should deny creating a list owned by someone else when ownerId differs", async () => {
    await assertFails(setDoc(doc(dbOf("stranger"), "lists", "l2"), listData));
  });

  it("should deny self-granting owner membership when the list already exists", async () => {
    await assertFails(
      setDoc(
        doc(dbOf("stranger"), "lists", LIST, "members", "stranger"),
        member("stranger", "owner"),
      ),
    );
  });

  it("should allow the owner to rename the list when updating the name", async () => {
    await assertSucceeds(updateDoc(doc(dbOf("owner"), "lists", LIST), { name: "Casa" }));
  });

  it("should deny an editor from renaming the list when the role is not owner", async () => {
    await assertFails(updateDoc(doc(dbOf("editor"), "lists", LIST), { name: "Casa" }));
  });

  it("should deny deleting the list from the client when even the owner asks", async () => {
    await assertFails(deleteDoc(doc(dbOf("owner"), "lists", LIST)));
  });
});

describe("members", () => {
  it(
    "should allow the owner to change a member role when the target is not the owner",
    async () => {
      await assertSucceeds(
        updateDoc(doc(dbOf("owner"), "lists", LIST, "members", "viewer"), { role: "editor" }),
      );
    },
  );

  it("should deny an editor from changing roles when the role cannot manage members", async () => {
    await assertFails(
      updateDoc(doc(dbOf("editor"), "lists", LIST, "members", "viewer"), { role: "editor" }),
    );
  });

  it("should deny promoting a member to owner when updating the role", async () => {
    await assertFails(
      updateDoc(doc(dbOf("owner"), "lists", LIST, "members", "viewer"), { role: "owner" }),
    );
  });

  it("should allow the owner to remove a member when the target is not the owner", async () => {
    await assertSucceeds(deleteDoc(doc(dbOf("owner"), "lists", LIST, "members", "viewer")));
  });

  it(
    "should deny an editor from removing a member when the role cannot manage members",
    async () => {
      await assertFails(deleteDoc(doc(dbOf("editor"), "lists", LIST, "members", "viewer")));
    },
  );

  it("should deny the owner from removing themselves when they own the list", async () => {
    await assertFails(deleteDoc(doc(dbOf("owner"), "lists", LIST, "members", "owner")));
  });
});

describe("invitations", () => {
  const verified = { email: "Ela@Example.com", email_verified: true };

  it(
    "should allow the invitee to read the invitation when the verified email matches",
    async () => {
      await assertSucceeds(getDoc(doc(dbOf("ela", verified), "invitations", "inv1")));
    },
  );

  it("should deny reading the invitation when the email is not verified", async () => {
    await assertFails(
      getDoc(doc(dbOf("ela", { email: "ela@example.com" }), "invitations", "inv1")),
    );
  });

  it("should deny reading the invitation when the user is someone else", async () => {
    const token = { email: "outro@example.com", email_verified: true };
    await assertFails(getDoc(doc(dbOf("outro", token), "invitations", "inv1")));
  });

  it("should allow the list owner to read the invitation when they sent it", async () => {
    await assertSucceeds(getDoc(doc(dbOf("owner"), "invitations", "inv1")));
  });

  it(
    "should deny the client from accepting an invitation when writes are server-only",
    async () => {
      await assertFails(
        updateDoc(doc(dbOf("ela", verified), "invitations", "inv1"), { status: "accepted" }),
      );
    },
  );

  it(
    "should deny the owner from creating invitations on the client when tokens are server-made",
    async () => {
      await assertFails(setDoc(doc(dbOf("owner"), "invitations", "inv2"), { listId: LIST }));
    },
  );
});

describe("users", () => {
  it("should allow creating and reading my own profile when the uid and email match", async () => {
    const ref = doc(dbOf("owner", { email: "a@b.com" }), "users", "owner");
    await assertSucceeds(
      setDoc(ref, { displayName: "A", email: "a@b.com", photoURL: null, createdAt: now }),
    );
    await assertSucceeds(getDoc(ref));
  });

  it("should deny deleting my own profile", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "users", "owner"), {
        displayName: "A", email: "a@b.com", photoURL: null, createdAt: now,
      });
    });
    await assertFails(deleteDoc(doc(dbOf("owner"), "users", "owner")));
  });

  it("should deny changing the email or creation timestamp in my profile", async () => {
    const ref = doc(dbOf("owner", { email: "a@b.com" }), "users", "owner");
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "users", "owner"), {
        displayName: "A", email: "a@b.com", photoURL: null, createdAt: now,
      });
    });
    await assertFails(updateDoc(ref, { email: "other@example.com" }));
    await assertFails(updateDoc(ref, { createdAt: Timestamp.fromMillis(now.toMillis() + 1000) }));
  });

  it("should deny reading someone else's profile when the uid differs", async () => {
    await assertFails(getDoc(doc(dbOf("owner"), "users", "editor")));
  });
});
