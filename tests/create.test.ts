import { describe, expect, test } from "vitest";

import { AuthorizationError } from "../src";
import { executeAndRollback, resolveDb } from "./utils";

describe("model creating", () => {
  describe("single key", () => {
    describe("create", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const user = tx.user.create({ data: { email: "shawn.hudson@test.local", name: "Shawn Hudson" } });
          await expect(user).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create is allowed it allows to create", async () => {
        const db = await resolveDb({ User: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const user = tx.user.create({ data: { email: "shawn.hudson@test.local", name: "Shawn Hudson" } });
          await expect(user).resolves.toMatchObject({ email: "shawn.hudson@test.local", name: "Shawn Hudson" });
        });
      });
    });

    describe("create many", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const users = tx.user.createMany({ data: { email: "shawn.hudson@test.local", name: "Shawn Hudson" } });
          await expect(users).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create is allowed it allows to create", async () => {
        const db = await resolveDb({ User: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const users = tx.user.createMany({ data: { email: "shawn.hudson@test.local", name: "Shawn Hudson" } });
          await expect(users).resolves.toMatchObject({ count: 1 });
        });
      });
    });

    describe("create many and return", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const users = tx.user.createManyAndReturn({ data: { email: "shawn.hudson@test.local", name: "Shawn Hudson" } });
          await expect(users).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create is allowed it allows to create", async () => {
        const db = await resolveDb({ User: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const users = tx.user.createManyAndReturn({ data: { email: "shawn.hudson@test.local", name: "Shawn Hudson" } });
          await expect(users).resolves.toMatchObject([{ email: "shawn.hudson@test.local", name: "Shawn Hudson" }]);
        });
      });
    });
  });

  describe("composite key", () => {
    describe("create", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.create({ data: { tenantId: 3, userId: 3, role: "member" } });
          await expect(membership).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create is allowed it allows to create", async () => {
        const db = await resolveDb({ Membership: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const membership = tx.membership.create({ data: { tenantId: 3, userId: 3, role: "member" } });
          await expect(membership).resolves.toMatchObject({ tenantId: 3, userId: 3, role: "member" });
        });
      });
    });

    describe("create many", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.createMany({ data: { tenantId: 3, userId: 3, role: "member" } });
          await expect(memberships).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create is allowed it allows to create", async () => {
        const db = await resolveDb({ Membership: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.createMany({ data: { tenantId: 3, userId: 3, role: "member" } });
          await expect(memberships).resolves.toMatchObject({ count: 1 });
        });
      });
    });

    describe("create many and return", () => {
      test("if create is denied it throws an error", async () => {
        const db = await resolveDb();

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.createManyAndReturn({ data: { tenantId: 3, userId: 3, role: "member" } });
          await expect(memberships).rejects.toThrowError(AuthorizationError);
        });
      });

      test("if create is allowed it allows to create", async () => {
        const db = await resolveDb({ Membership: { create: true } });

        await executeAndRollback(db, async (tx) => {
          const memberships = tx.membership.createManyAndReturn({ data: { tenantId: 3, userId: 3, role: "member" } });
          await expect(memberships).resolves.toMatchObject([{ tenantId: 3, userId: 3, role: "member" }]);
        });
      });
    });
  });
});
