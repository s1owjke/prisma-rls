import { describe, expect, test } from "vitest";

import { ReferentialIntegrityError } from "../src";
import { executeAndRollback, resolveDb } from "./utils";

describe("model nested reading", () => {
  describe("single key", () => {
    describe("2nd level required belongs to", () => {
      const options = { checkRequiredBelongsTo: true };
      const select = { id: true, category: { select: { id: true } } };

      test("if read is denied it throws an error", async () => {
        const db = await resolveDb({ Post: { read: true } }, options);
        const posts = db.post.findMany({ select });
        await expect(posts).rejects.toThrowError(ReferentialIntegrityError);
      });

      test("if read is allowed it returns all relations", async () => {
        const db = await resolveDb({ Category: { read: true }, Post: { read: true } }, options);
        const posts = db.post.findMany({ select });
        await expect(posts).resolves.toMatchObject([
          { id: 1, category: { id: 1 } },
          { id: 2, category: { id: 1 } },
          { id: 3, category: { id: 2 } },
        ]);
      });

      test("if read is where it throws an error if some items are not allowed by policy", async () => {
        const db = await resolveDb({ Category: { read: { name: { not: { equals: "Second" } } } }, Post: { read: true } }, options);
        const posts = db.post.findMany({ select });
        await expect(posts).rejects.toThrowError(ReferentialIntegrityError);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Category: { read: { name: { not: { equals: "Fourth" } } } }, Post: { read: true } }, options);
        const posts = db.post.findMany({ select });
        await expect(posts).resolves.toMatchObject([
          { id: 1, category: { id: 1 } },
          { id: 2, category: { id: 1 } },
          { id: 3, category: { id: 2 } },
        ]);
      });

      test("if not all key fields are selected it throws an error", async () => {
        const db = await resolveDb({ Category: { read: { id: 1 } }, Post: { read: true } }, options);
        const posts = db.post.findMany({ select: { id: true, category: { select: { name: true } } } });
        await expect(posts).rejects.toThrowError("You must select a primary key or other unique field");
      });

      test("if key field is omitted it throws an error", async () => {
        const db = await resolveDb({ Category: { read: { id: 1 } }, Post: { read: true } }, options);
        const posts = db.post.findMany({ select: { id: true, category: { omit: { id: true } } } });
        await expect(posts).rejects.toThrowError("You must select a primary key or other unique field");
      });
    });

    describe("2nd level has many", () => {
      const select = { id: true, posts: { select: { id: true } } };

      test("if read is denied it returns empty relations", async () => {
        const db = await resolveDb({ User: { read: true } });
        const users = db.user.findMany({ select });
        await expect(users).resolves.toMatchObject([
          { id: 1, posts: [] },
          { id: 2, posts: [] },
          { id: 3, posts: [] },
        ]);
      });

      test("if read is allowed it returns all relations", async () => {
        const db = await resolveDb({ User: { read: true }, Post: { read: true } });
        const users = db.user.findMany({ select });
        await expect(users).resolves.toMatchObject([
          { id: 1, posts: [{ id: 1 }, { id: 2 }] },
          { id: 2, posts: [{ id: 3 }] },
          { id: 3, posts: [] },
        ]);
      });

      test("if read is where it returns filtered relations", async () => {
        const db = await resolveDb({ User: { read: true }, Post: { read: { published: true } } });
        const users = db.user.findMany({ select });
        await expect(users).resolves.toMatchObject([
          { id: 1, posts: [{ id: 1 }] },
          { id: 2, posts: [{ id: 3 }] },
          { id: 3, posts: [] },
        ]);
      });
    });
  });

  describe("composite key", () => {
    describe("2nd level required belongs to", () => {
      const options = { checkRequiredBelongsTo: true };
      const select = { id: true, membership: { select: { tenantId: true, userId: true } } };

      test("if read is denied it throws an error", async () => {
        const db = await resolveDb({ Assignment: { read: true } }, options);
        const assignments = db.assignment.findMany({ select });
        await expect(assignments).rejects.toThrowError(ReferentialIntegrityError);
      });

      test("if read is allowed it returns all relations", async () => {
        const db = await resolveDb({ Assignment: { read: true }, Membership: { read: true } }, options);
        const assignments = db.assignment.findMany({ select });
        await expect(assignments).resolves.toMatchObject([
          { id: 1, membership: { tenantId: 1, userId: 1 } },
          { id: 2, membership: { tenantId: 1, userId: 2 } },
          { id: 3, membership: { tenantId: 2, userId: 1 } },
        ]);
      });

      test("if read is where it throws an error if some items are not allowed by policy", async () => {
        const db = await resolveDb({ Assignment: { read: true }, Membership: { read: { role: { not: { equals: "admin" } } } } }, options);
        const assignments = db.assignment.findMany({ select });
        await expect(assignments).rejects.toThrowError(ReferentialIntegrityError);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Assignment: { read: { tenantId: 1 } }, Membership: { read: { tenantId: 1 } } }, options);
        const assignments = db.assignment.findMany({ select });
        await expect(assignments).resolves.toMatchObject([
          { id: 1, membership: { tenantId: 1, userId: 1 } },
          { id: 2, membership: { tenantId: 1, userId: 2 } },
        ]);
      });

      test("if read is where it compares the whole key, not each field separately", async () => {
        const db = await resolveDb({ Assignment: { read: { tenantId: 1 } }, Membership: { read: { userId: 1 } } }, options);
        const assignments = db.assignment.findMany({ select });
        await expect(assignments).rejects.toThrowError(ReferentialIntegrityError);
      });

      test("if multiple records reference the same composite key it deduplicates keys", async () => {
        const db = await resolveDb({ Assignment: { read: { tenantId: 1 }, create: true }, Membership: { read: { tenantId: 1 } } }, options);

        await executeAndRollback(db, async (tx) => {
          await tx.assignment.create({ data: { title: "Planning", tenantId: 1, userId: 1 } });
          const assignments = tx.assignment.findMany({ select });
          await expect(assignments).resolves.toMatchObject([
            { id: 1, membership: { tenantId: 1, userId: 1 } },
            { id: 2, membership: { tenantId: 1, userId: 2 } },
            { membership: { tenantId: 1, userId: 1 } },
          ]);
        });
      });

      test("if not all key fields are selected it throws an error", async () => {
        const db = await resolveDb({ Assignment: { read: true }, Membership: { read: { tenantId: 1 } } }, options);
        const assignments = db.assignment.findMany({ select: { id: true, membership: { select: { tenantId: true } } } });
        await expect(assignments).rejects.toThrowError("You must select a primary key or other unique field");
      });

      test("if key field is omitted it throws an error", async () => {
        const db = await resolveDb({ Assignment: { read: true }, Membership: { read: { tenantId: 1 } } }, options);
        const assignments = db.assignment.findMany({ select: { id: true, membership: { omit: { userId: true } } } });
        await expect(assignments).rejects.toThrowError("You must select a primary key or other unique field");
      });
    });

    describe("2nd level has many", () => {
      const select = { id: true, memberships: { select: { tenantId: true, userId: true } } };

      test("if read is denied it returns empty relations", async () => {
        const db = await resolveDb({ User: { read: true } });
        const users = db.user.findMany({ select });
        await expect(users).resolves.toMatchObject([
          { id: 1, memberships: [] },
          { id: 2, memberships: [] },
          { id: 3, memberships: [] },
        ]);
      });

      test("if read is allowed it returns all relations", async () => {
        const db = await resolveDb({ User: { read: true }, Membership: { read: true } });
        const users = db.user.findMany({ select });
        await expect(users).resolves.toMatchObject([
          {
            id: 1,
            memberships: [
              { tenantId: 1, userId: 1 },
              { tenantId: 2, userId: 1 },
            ],
          },
          { id: 2, memberships: [{ tenantId: 1, userId: 2 }] },
          { id: 3, memberships: [] },
        ]);
      });

      test("if read is where it returns filtered relations", async () => {
        const db = await resolveDb({ User: { read: true }, Membership: { read: { role: { not: { equals: "admin" } } } } });
        const users = db.user.findMany({ select });
        await expect(users).resolves.toMatchObject([
          { id: 1, memberships: [{ tenantId: 2, userId: 1 }] },
          { id: 2, memberships: [{ tenantId: 1, userId: 2 }] },
          { id: 3, memberships: [] },
        ]);
      });
    });
  });
});
