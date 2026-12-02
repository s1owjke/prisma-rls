import { describe, expect, test } from "vitest";

import { generateImpossibleWhere } from "../src/utils";
import { executeAndRollback, resolveDb } from "./utils";

describe("edge cases", () => {
  test("if undefined is passed in nested operation it handles gracefully", async () => {
    const db = await resolveDb({ Post: { update: { id: 1 } } });

    await executeAndRollback(db, async (tx) => {
      const post = tx.post.update({ where: { id: 1 }, data: { published: false, comments: undefined } });
      await expect(post).resolves.toMatchObject({ id: 1 });
    });
  });

  test("if logical operator is passed in findUnique where it handles gracefully", async () => {
    const db = await resolveDb({ User: { read: { id: { not: { equals: 3 } } } } });
    const user = db.user.findUnique({ where: { id: 1, OR: [{ name: "John Doe" }] } });
    await expect(user).resolves.toMatchObject({ id: 1 });
  });

  test("if model key field is an enum generateImpossibleWhere returns empty in filter", () => {
    const where = generateImpossibleWhere(
      {
        role: {
          kind: "enum",
          name: "role",
          isRequired: true,
          isList: false,
          isUnique: false,
          isId: true,
          type: "Role",
        },
      },
      ["role"],
    );
    expect(where).toEqual({ role: { in: [] } });
  });
});
