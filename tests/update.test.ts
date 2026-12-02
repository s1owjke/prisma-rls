import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { describe, expect, test } from "vitest";

import { AuthorizationError } from "../src";
import { executeAndRollback, resolveDb } from "./utils";

describe("model updating", () => {
  describe("single key", () => {
    describe("update", () => {
      test("if update is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.update({ where: { id: 1 }, data: { published: false } });
          await expect(post).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if update is allowed it allows to update", async () => {
        const db = await resolveDb({ Post: { update: true } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.update({ where: { id: 1 }, data: { published: false } });
          await expect(post).resolves.toMatchObject({ id: 1, published: false });
        });
      });

      test("if update is where and record matches it allows to update", async () => {
        const db = await resolveDb({ Post: { update: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.update({ where: { id: 2 }, data: { published: true } });
          await expect(post).resolves.toMatchObject({ id: 2, published: true });
        });
      });

      test("if update is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Post: { update: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.update({ where: { id: 1 }, data: { published: false } });
          await expect(post).rejects.toThrowError(PrismaClientKnownRequestError);
        });
      });
    });

    describe("update many", () => {
      test("if update is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const posts = tx.post.updateMany({ where: { categoryId: 1 }, data: { published: { set: false } } });
          await expect(posts).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if update is allowed it allows to update", async () => {
        const db = await resolveDb({ Post: { update: true } });

        await executeAndRollback(db, async (tx) => {
          const posts = tx.post.updateMany({ where: { categoryId: 1 }, data: { published: false } });
          await expect(posts).resolves.toMatchObject({ count: 2 });
        });
      });

      test("if update is where it allows to update only records that match the filter", async () => {
        const db = await resolveDb({ Post: { update: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const posts = tx.post.updateMany({ where: { categoryId: 1 }, data: { published: true } });
          await expect(posts).resolves.toMatchObject({ count: 1 });
        });
      });
    });

    describe("upsert", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb({ Post: { update: true } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.upsert({
            where: { id: 1 },
            create: { title: "New post", categoryId: 1 },
            update: { published: false },
          });
          await expect(post).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if update is denied it throws an error", async () => {
        const db = await resolveDb({ Post: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.upsert({
            where: { id: 1 },
            create: { title: "New post", categoryId: 1 },
            update: { published: false },
          });
          await expect(post).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create and update are allowed it updates existing record", async () => {
        const db = await resolveDb({ Post: { create: true, update: true } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.upsert({
            where: { id: 1 },
            create: { title: "New post", categoryId: 1 },
            update: { published: false },
          });
          await expect(post).resolves.toMatchObject({ id: 1, published: false });
        });
      });

      test("if create and update are allowed it creates new record", async () => {
        const db = await resolveDb({ Post: { create: true, update: true } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.upsert({
            where: { id: 99 },
            create: { title: "New post", categoryId: 1 },
            update: { published: false },
          });
          await expect(post).resolves.toMatchObject({ title: "New post", categoryId: 1 });
        });
      });

      test("if update is where and record matches it updates existing record", async () => {
        const db = await resolveDb({ Post: { create: true, update: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.upsert({
            where: { id: 2 },
            create: { title: "New post", categoryId: 1 },
            update: { title: "Updated tech today" },
          });
          await expect(post).resolves.toMatchObject({ id: 2, title: "Updated tech today" });
        });
      });

      test("if update is where and record does not exist it creates new record", async () => {
        const db = await resolveDb({ Post: { create: true, update: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.upsert({
            where: { id: 99 },
            create: { title: "New post", categoryId: 1 },
            update: { published: false },
          });
          await expect(post).resolves.toMatchObject({ title: "New post", categoryId: 1 });
        });
      });

      test("if update is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Post: { create: true, update: { published: false } } });

        await executeAndRollback(db, async (tx) => {
          const post = tx.post.upsert({
            where: { id: 1 },
            create: { id: 1, title: "New post", categoryId: 1 },
            update: { published: false },
          });
          await expect(post).rejects.toThrowError(PrismaClientKnownRequestError);
        });
      });
    });
  });

  describe("composite key", () => {
    describe("update", () => {
      test("if update is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.update({ where: { tenantId_userId: { tenantId: 1, userId: 1 } }, data: { role: "owner" } });
          await expect(membership).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if update is allowed it allows to update", async () => {
        const db = await resolveDb({ Membership: { update: true } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.update({ where: { tenantId_userId: { tenantId: 1, userId: 1 } }, data: { role: "owner" } });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1, role: "owner" });
        });
      });

      test("if update is where and record matches it allows to update", async () => {
        const db = await resolveDb({ Membership: { update: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.update({ where: { tenantId_userId: { tenantId: 1, userId: 2 } }, data: { role: "owner" } });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 2, role: "owner" });
        });
      });

      test("if update is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Membership: { update: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.update({ where: { tenantId_userId: { tenantId: 1, userId: 1 } }, data: { role: "owner" } });
          await expect(membership).rejects.toThrowError(PrismaClientKnownRequestError);
        });
      });
    });

    describe("update many", () => {
      test("if update is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.updateMany({ where: { tenantId: 1 }, data: { role: "owner" } });
          await expect(memberships).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if update is allowed it allows to update", async () => {
        const db = await resolveDb({ Membership: { update: true } });

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.updateMany({ where: { tenantId: 1 }, data: { role: "owner" } });
          await expect(memberships).resolves.toMatchObject({ count: 2 });
        });
      });

      test("if update is where it allows to update only records that match the filter", async () => {
        const db = await resolveDb({ Membership: { update: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.updateMany({ where: { tenantId: 1 }, data: { role: "owner" } });
          await expect(memberships).resolves.toMatchObject({ count: 1 });
        });
      });
    });

    describe("upsert", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb({ Membership: { update: true } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.upsert({
            where: { tenantId_userId: { tenantId: 1, userId: 1 } },
            create: { tenantId: 1, userId: 1, role: "member" },
            update: { role: "owner" },
          });
          await expect(membership).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if update is denied it throws an error", async () => {
        const db = await resolveDb({ Membership: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.upsert({
            where: { tenantId_userId: { tenantId: 1, userId: 1 } },
            create: { tenantId: 1, userId: 1, role: "member" },
            update: { role: "owner" },
          });
          await expect(membership).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create and update are allowed it updates existing record", async () => {
        const db = await resolveDb({ Membership: { create: true, update: true } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.upsert({
            where: { tenantId_userId: { tenantId: 1, userId: 1 } },
            create: { tenantId: 1, userId: 1, role: "member" },
            update: { role: "owner" },
          });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1, role: "owner" });
        });
      });

      test("if create and update are allowed it creates new record", async () => {
        const db = await resolveDb({ Membership: { create: true, update: true } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.upsert({
            where: { tenantId_userId: { tenantId: 1, userId: 3 } },
            create: { tenantId: 1, userId: 3, role: "member" },
            update: { role: "owner" },
          });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 3, role: "member" });
        });
      });

      test("if update is where and record matches it updates existing record", async () => {
        const db = await resolveDb({ Membership: { create: true, update: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.upsert({
            where: { tenantId_userId: { tenantId: 1, userId: 2 } },
            create: { tenantId: 1, userId: 2, role: "member" },
            update: { role: "owner" },
          });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 2, role: "owner" });
        });
      });

      test("if update is where and record does not exist it creates new record", async () => {
        const db = await resolveDb({ Membership: { create: true, update: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.upsert({
            where: { tenantId_userId: { tenantId: 1, userId: 3 } },
            create: { tenantId: 1, userId: 3, role: "member" },
            update: { role: "owner" },
          });
          await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 3, role: "member" });
        });
      });

      test("if update is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Membership: { create: true, update: { role: { not: { equals: "admin" } } } } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.upsert({
            where: { tenantId_userId: { tenantId: 1, userId: 1 } },
            create: { tenantId: 1, userId: 1, role: "member" },
            update: { role: "owner" },
          });
          await expect(membership).rejects.toThrowError(PrismaClientKnownRequestError);
        });
      });
    });
  });
});
