import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { describe, expect, test } from "vitest";

import { AuthorizationError } from "../src";
import { executeAndRollback, resolveDb } from "./utils";

describe("model deletion", () => {
  describe("single key", () => {
    describe("delete", () => {
      test("if delete is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.delete({ where: { id: 1 } });
          await expect(post).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if delete is allowed it allows to delete", async () => {
        const db = await resolveDb({ Post: { delete: true } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.delete({ where: { id: 1 } });
          await expect(post).resolves.toMatchObject({ id: 1 });
        });
      });

      test("if delete is where and record matches it allows to delete", async () => {
        const db = await resolveDb({ Post: { delete: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.delete({ where: { id: 2 } });
          await expect(post).resolves.toMatchObject({ id: 2 });
        });
      });

      test("if delete is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Post: { delete: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.delete({ where: { id: 1 } });
          await expect(post).rejects.toThrowError(PrismaClientKnownRequestError);
        });
      });
    });

    describe("delete many", () => {
      test("if delete is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const posts = tx.post.deleteMany({ where: { categoryId: 1 } });
          await expect(posts).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if delete is allowed it allows to delete", async () => {
        const db = await resolveDb({ Post: { delete: true } });

        await executeAndRollback(db, async (tx) => {
          const posts = tx.post.deleteMany({ where: { categoryId: 1 } });
          await expect(posts).resolves.toMatchObject({ count: 2 });
        });
      });

      test("if delete is where it allows to delete only records that match the filter", async () => {
        const db = await resolveDb({ Post: { delete: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const posts = tx.post.deleteMany({ where: { categoryId: 1 } });
          await expect(posts).resolves.toMatchObject({ count: 1 });
        });
      });
    });
  });

  describe("composite key", () => {
    describe("delete", () => {
      test("if delete is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.delete({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
          await expect(membership).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if delete is allowed it allows to delete", async () => {
        const db = await resolveDb({ Membership: { delete: true } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.delete({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1 });
        });
      });

      test("if delete is where and record matches it allows to delete", async () => {
        const db = await resolveDb({ Membership: { delete: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.delete({ where: { tenantId_userId: { tenantId: 1, userId: 2 } } });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 2 });
        });
      });

      test("if delete is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Membership: { delete: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.delete({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
          await expect(membership).rejects.toThrowError(PrismaClientKnownRequestError);
        });
      });
    });

    describe("delete many", () => {
      test("if delete is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.deleteMany({ where: { tenantId: 1 } });
          await expect(memberships).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if delete is allowed it allows to delete", async () => {
        const db = await resolveDb({ Membership: { delete: true } });

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.deleteMany({ where: { tenantId: 1 } });
          await expect(memberships).resolves.toMatchObject({ count: 2 });
        });
      });

      test("if delete is where it allows to delete only records that match the filter", async () => {
        const db = await resolveDb({ Membership: { delete: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.deleteMany({ where: { tenantId: 1 } });
          await expect(memberships).resolves.toMatchObject({ count: 1 });
        });
      });
    });
  });
});
