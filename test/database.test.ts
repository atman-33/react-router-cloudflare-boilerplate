import { env } from "cloudflare:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { beforeEach, describe, expect, it } from "vitest";
import { guestBook, schema } from "../database/schema";

/**
 * Exercises Drizzle against the real D1 binding, on a database built from the
 * migrations in drizzle/. A failure here means the schema and the migrations
 * have drifted apart — the exact class of bug that went unnoticed until the
 * foreign keys were fixed in migration 0002.
 */
describe("guestBook table", () => {
  const db = drizzle(env.DB, { schema });

  beforeEach(async () => {
    await db.delete(guestBook);
  });

  it("round-trips a row", async () => {
    await db
      .insert(guestBook)
      .values({ email: "ada@example.com", name: "Ada" });

    const rows = await db
      .select()
      .from(guestBook)
      .where(eq(guestBook.email, "ada@example.com"));

    expect(rows).toHaveLength(1);
    expect(rows[0]?.name).toBe("Ada");
    // id is AUTOINCREMENT, so the database assigns it.
    expect(rows[0]?.id).toBeTypeOf("number");
  });

  it("rejects a duplicate email", async () => {
    await db
      .insert(guestBook)
      .values({ email: "ada@example.com", name: "Ada" });

    await expect(
      db.insert(guestBook).values({ email: "ada@example.com", name: "Grace" })
    ).rejects.toThrow();
  });
});
