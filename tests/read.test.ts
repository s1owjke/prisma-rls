import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { describe, expect, test } from "vitest";

import { resolveDb } from "./utils";

describe("model reading", () => {
  describe("single key", () => {
    describe("find unique", () => {
      test("if read is denied it returns null", async () => {
        const db = await resolveDb();
        const user = db.user.findUnique({ where: { id: 1 } });
        await expect(user).resolves.toEqual(null);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ User: { read: true } });
        const user = db.user.findUnique({ where: { id: 1 } });
        await expect(user).resolves.toMatchObject({ id: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findUnique({ where: { id: 2 } });
        await expect(user).resolves.toMatchObject({ id: 2 });
      });

      test("if read is where and record does not match it returns null", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findUnique({ where: { id: 1 } });
        await expect(user).resolves.toEqual(null);
      });

      test("if read is where with additional filter and record matches it returns record", async () => {
        const db = await resolveDb({ User: { read: { id: { not: { equals: 3 } } } } });
        const user = db.user.findUnique({ where: { id: 1, name: "John Doe" } });
        await expect(user).resolves.toMatchObject({ id: 1 });
      });

      test("if read is where with additional filter and record does not match it returns null", async () => {
        const db = await resolveDb({ User: { read: { id: { not: { equals: 3 } } } } });
        const user = db.user.findUnique({ where: { id: 1, name: "Zara Nightshade" } });
        await expect(user).resolves.toEqual(null);
      });

      test("if read is where with compound unique and record matches it returns record", async () => {
        const db = await resolveDb({ Post: { read: { published: true } } });
        const post = db.post.findUnique({ where: { title_categoryId: { title: "Quick bites", categoryId: 1 } } });
        await expect(post).resolves.toMatchObject({ id: 1 });
      });

      test("if read is where with compound unique and record does not match it returns null", async () => {
        const db = await resolveDb({ Post: { read: { published: true } } });
        const post = db.post.findUnique({ where: { title_categoryId: { title: "Tech today", categoryId: 1 } } });
        await expect(post).resolves.toEqual(null);
      });
    });

    describe("find unique or throw", () => {
      test("if read is denied it throws an error", async () => {
        const db = await resolveDb();
        const user = db.user.findUniqueOrThrow({ where: { id: 1 } });
        await expect(user).rejects.toThrowError(PrismaClientKnownRequestError);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ User: { read: true } });
        const user = db.user.findUniqueOrThrow({ where: { id: 1 } });
        await expect(user).resolves.toMatchObject({ id: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findUniqueOrThrow({ where: { id: 2 } });
        await expect(user).resolves.toMatchObject({ id: 2 });
      });

      test("if read is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findUniqueOrThrow({ where: { id: 1 } });
        await expect(user).rejects.toThrowError(PrismaClientKnownRequestError);
      });
    });

    describe("find first", () => {
      test("if read is denied it returns null", async () => {
        const db = await resolveDb();
        const user = db.user.findFirst({ where: { id: { equals: 1 } } });
        await expect(user).resolves.toEqual(null);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ User: { read: true } });
        const user = db.user.findFirst({ where: { id: { equals: 1 } } });
        await expect(user).resolves.toMatchObject({ id: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findFirst({ where: { id: { equals: 2 } } });
        await expect(user).resolves.toMatchObject({ id: 2 });
      });

      test("if read is where and record does not match it returns null", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findFirst({ where: { id: { equals: 1 } } });
        await expect(user).resolves.toEqual(null);
      });
    });

    describe("find first or throw", () => {
      test("if read is denied it throws an error", async () => {
        const db = await resolveDb();
        const user = db.user.findFirstOrThrow({ where: { id: { equals: 1 } } });
        await expect(user).rejects.toThrowError(PrismaClientKnownRequestError);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ User: { read: true } });
        const user = db.user.findFirstOrThrow({ where: { id: { equals: 1 } } });
        await expect(user).resolves.toMatchObject({ id: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findFirstOrThrow({ where: { id: { equals: 2 } } });
        await expect(user).resolves.toMatchObject({ id: 2 });
      });

      test("if read is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const user = db.user.findFirstOrThrow({ where: { id: { equals: 1 } } });
        await expect(user).rejects.toThrowError(PrismaClientKnownRequestError);
      });
    });

    describe("find many", () => {
      test("if read is denied it returns empty array", async () => {
        const db = await resolveDb();
        const users = db.user.findMany();
        await expect(users).resolves.toEqual([]);
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ User: { read: true } });
        const users = db.user.findMany();
        await expect(users).resolves.toMatchObject([{ id: 1 }, { id: 2 }, { id: 3 }]);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const users = db.user.findMany();
        await expect(users).resolves.toMatchObject([{ id: 2 }, { id: 3 }]);
      });
    });

    describe("aggregate", () => {
      test("if read is denied it returns empty result", async () => {
        const db = await resolveDb();
        const agg = db.post.aggregate({ _min: { id: true } });
        await expect(agg).resolves.toEqual({ _min: { id: null } });
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ Post: { read: true } });
        const agg = db.post.aggregate({ _min: { id: true } });
        await expect(agg).resolves.toEqual({ _min: { id: 1 } });
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Post: { read: { content: { not: { equals: "Easy 5-minute snack recipes" } } } } });
        const agg = db.post.aggregate({ _min: { id: true } });
        await expect(agg).resolves.toEqual({ _min: { id: 2 } });
      });
    });

    describe("count", () => {
      test("if read is denied it returns 0", async () => {
        const db = await resolveDb();
        const userCount = db.user.count();
        await expect(userCount).resolves.toEqual(0);
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ User: { read: true } });
        const userCount = db.user.count();
        await expect(userCount).resolves.toEqual(3);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ User: { read: { name: { not: { equals: "John Doe" } } } } });
        const userCount = db.user.count();
        await expect(userCount).resolves.toEqual(2);
      });
    });

    describe("group by", () => {
      test("if read is denied it returns empty array", async () => {
        const db = await resolveDb();
        const posts = db.post.groupBy({ by: "published", _count: true, orderBy: { published: "asc" } });
        await expect(posts).resolves.toEqual([]);
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ Post: { read: true } });
        const posts = db.post.groupBy({ by: "published", _count: true, orderBy: { published: "asc" } });
        await expect(posts).resolves.toEqual([
          { _count: 1, published: false },
          { _count: 2, published: true },
        ]);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Post: { read: { content: { not: { equals: "Easy 5-minute snack recipes" } } } } });
        const posts = db.post.groupBy({ by: "published", _count: true, orderBy: { published: "asc" } });
        await expect(posts).resolves.toEqual([
          { _count: 1, published: false },
          { _count: 1, published: true },
        ]);
      });
    });
  });

  describe("composite key", () => {
    describe("find unique", () => {
      test("if read is denied it returns null", async () => {
        const db = await resolveDb();
        const membership = db.membership.findUnique({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
        await expect(membership).resolves.toEqual(null);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const membership = db.membership.findUnique({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findUnique({ where: { tenantId_userId: { tenantId: 1, userId: 2 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 2 });
      });

      test("if read is where and record does not match it returns null", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findUnique({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
        await expect(membership).resolves.toEqual(null);
      });

      test("if read is where with additional filter and record matches it returns record", async () => {
        const db = await resolveDb({ Membership: { read: { tenantId: 1 } } });
        const membership = db.membership.findUnique({ where: { tenantId_userId: { tenantId: 1, userId: 1 }, role: "admin" } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1 });
      });

      test("if read is where with additional filter and record does not match it returns null", async () => {
        const db = await resolveDb({ Membership: { read: { tenantId: 1 } } });
        const membership = db.membership.findUnique({ where: { tenantId_userId: { tenantId: 1, userId: 1 }, role: "member" } });
        await expect(membership).resolves.toEqual(null);
      });
    });

    describe("find unique or throw", () => {
      test("if read is denied it throws an error", async () => {
        const db = await resolveDb();
        const membership = db.membership.findUniqueOrThrow({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
        await expect(membership).rejects.toThrowError(PrismaClientKnownRequestError);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const membership = db.membership.findUniqueOrThrow({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findUniqueOrThrow({ where: { tenantId_userId: { tenantId: 1, userId: 2 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 2 });
      });

      test("if read is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findUniqueOrThrow({ where: { tenantId_userId: { tenantId: 1, userId: 1 } } });
        await expect(membership).rejects.toThrowError(PrismaClientKnownRequestError);
      });
    });

    describe("find first", () => {
      test("if read is denied it returns null", async () => {
        const db = await resolveDb();
        const membership = db.membership.findFirst({ where: { tenantId: { equals: 1 }, userId: { equals: 1 } } });
        await expect(membership).resolves.toEqual(null);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const membership = db.membership.findFirst({ where: { tenantId: { equals: 1 }, userId: { equals: 1 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findFirst({ where: { tenantId: { equals: 1 }, userId: { equals: 2 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 2 });
      });

      test("if read is where and record does not match it returns null", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findFirst({ where: { tenantId: { equals: 1 }, userId: { equals: 1 } } });
        await expect(membership).resolves.toEqual(null);
      });
    });

    describe("find first or throw", () => {
      test("if read is denied it throws an error", async () => {
        const db = await resolveDb();
        const membership = db.membership.findFirstOrThrow({ where: { tenantId: { equals: 1 }, userId: { equals: 1 } } });
        await expect(membership).rejects.toThrowError(PrismaClientKnownRequestError);
      });

      test("if read is allowed it returns record", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const membership = db.membership.findFirstOrThrow({ where: { tenantId: { equals: 1 }, userId: { equals: 1 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 1 });
      });

      test("if read is where and record matches it returns record", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findFirstOrThrow({ where: { tenantId: { equals: 1 }, userId: { equals: 2 } } });
        await expect(membership).resolves.toMatchObject({ tenantId: 1, userId: 2 });
      });

      test("if read is where and record does not match it throws an error", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membership = db.membership.findFirstOrThrow({ where: { tenantId: { equals: 1 }, userId: { equals: 1 } } });
        await expect(membership).rejects.toThrowError(PrismaClientKnownRequestError);
      });
    });

    describe("find many", () => {
      test("if read is denied it returns empty array", async () => {
        const db = await resolveDb();
        const memberships = db.membership.findMany();
        await expect(memberships).resolves.toEqual([]);
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const memberships = db.membership.findMany();
        await expect(memberships).resolves.toMatchObject([
          { tenantId: 1, userId: 1 },
          { tenantId: 1, userId: 2 },
          { tenantId: 2, userId: 1 },
        ]);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const memberships = db.membership.findMany();
        await expect(memberships).resolves.toMatchObject([
          { tenantId: 1, userId: 2 },
          { tenantId: 2, userId: 1 },
        ]);
      });
    });

    describe("aggregate", () => {
      test("if read is denied it returns empty result", async () => {
        const db = await resolveDb();
        const agg = db.membership.aggregate({ _sum: { userId: true } });
        await expect(agg).resolves.toEqual({ _sum: { userId: null } });
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const agg = db.membership.aggregate({ _sum: { userId: true } });
        await expect(agg).resolves.toEqual({ _sum: { userId: 4 } });
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const agg = db.membership.aggregate({ _sum: { userId: true } });
        await expect(agg).resolves.toEqual({ _sum: { userId: 3 } });
      });
    });

    describe("count", () => {
      test("if read is denied it returns 0", async () => {
        const db = await resolveDb();
        const membershipCount = db.membership.count();
        await expect(membershipCount).resolves.toEqual(0);
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const membershipCount = db.membership.count();
        await expect(membershipCount).resolves.toEqual(3);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const membershipCount = db.membership.count();
        await expect(membershipCount).resolves.toEqual(2);
      });
    });

    describe("group by", () => {
      test("if read is denied it returns empty array", async () => {
        const db = await resolveDb();
        const memberships = db.membership.groupBy({ by: "tenantId", _count: true, orderBy: { tenantId: "asc" } });
        await expect(memberships).resolves.toEqual([]);
      });

      test("if read is allowed it returns all records", async () => {
        const db = await resolveDb({ Membership: { read: true } });
        const memberships = db.membership.groupBy({ by: "tenantId", _count: true, orderBy: { tenantId: "asc" } });
        await expect(memberships).resolves.toEqual([
          { _count: 2, tenantId: 1 },
          { _count: 1, tenantId: 2 },
        ]);
      });

      test("if read is where it returns filtered result", async () => {
        const db = await resolveDb({ Membership: { read: { role: { not: { equals: "admin" } } } } });
        const memberships = db.membership.groupBy({ by: "tenantId", _count: true, orderBy: { tenantId: "asc" } });
        await expect(memberships).resolves.toEqual([
          { _count: 1, tenantId: 1 },
          { _count: 1, tenantId: 2 },
        ]);
      });
    });
  });
});
