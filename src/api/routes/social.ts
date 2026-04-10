import { Hono } from "hono";
import { db } from "../database";
import { socialAccounts, socialSnapshots } from "../database/schema";
import { eq } from "drizzle-orm";

export const socialRoutes = new Hono();

socialRoutes.get("/", async (c) => {
  const rows = await db(c.env.DB).select().from(socialAccounts);
  return c.json(rows);
});

socialRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(socialAccounts).values(body).returning();
  return c.json(inserted[0]);
});

socialRoutes.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const updated = await db(c.env.DB).update(socialAccounts).set(body).where(eq(socialAccounts.id, id)).returning();
  return c.json(updated[0]);
});

socialRoutes.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  await db(c.env.DB).delete(socialAccounts).where(eq(socialAccounts.id, id));
  return c.json({ success: true });
});

// Snapshots
socialRoutes.get("/:id/snapshots", async (c) => {
  const id = parseInt(c.req.param("id"));
  const rows = await db(c.env.DB).select().from(socialSnapshots).where(eq(socialSnapshots.accountId, id));
  return c.json(rows);
});

socialRoutes.post("/:id/snapshots", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(socialSnapshots).values({
    ...body,
    accountId: id,
    date: body.date || new Date().toISOString().slice(0, 10),
  }).returning();
  return c.json(inserted[0]);
});
