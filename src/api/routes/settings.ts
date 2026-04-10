import { Hono } from "hono";
import { db } from "../database";
import { settings } from "../database/schema";
import { eq } from "drizzle-orm";

export const settingsRoutes = new Hono();

settingsRoutes.get("/", async (c) => {
  const rows = await db(c.env.DB).select().from(settings).limit(1);
  if (rows.length === 0) {
    const inserted = await db(c.env.DB).insert(settings).values({}).returning();
    return c.json(inserted[0]);
  }
  const row = rows[0];
  // Auto-migrate from INR to USD defaults
  if (row.currency === "₹" || (row.targetAmount && row.targetAmount >= 10000000)) {
    const updates: any = {};
    if (row.currency === "₹") updates.currency = "$";
    if (row.targetAmount && row.targetAmount >= 10000000) updates.targetAmount = 1000000;
    if (Object.keys(updates).length > 0) {
      const updated = await db(c.env.DB)
        .update(settings)
        .set(updates)
        .where(eq(settings.id, row.id))
        .returning();
      return c.json(updated[0]);
    }
  }
  return c.json(row);
});

settingsRoutes.put("/", async (c) => {
  const body = await c.req.json();
  const rows = await db(c.env.DB).select().from(settings).limit(1);
  if (rows.length === 0) {
    const inserted = await db(c.env.DB).insert(settings).values(body).returning();
    return c.json(inserted[0]);
  }
  const updated = await db(c.env.DB)
    .update(settings)
    .set(body)
    .where(eq(settings.id, rows[0].id))
    .returning();
  return c.json(updated[0]);
});
