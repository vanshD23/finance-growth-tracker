import { Hono } from "hono";
import { db } from "../database";
import { sideHustles, transactions } from "../database/schema";
import { eq } from "drizzle-orm";

export const sideHustlesRoutes = new Hono();

sideHustlesRoutes.get("/", async (c) => {
  const rows = await db(c.env.DB).select().from(sideHustles);
  return c.json(rows);
});

sideHustlesRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(sideHustles).values(body).returning();
  return c.json(inserted[0]);
});

sideHustlesRoutes.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const updated = await db(c.env.DB).update(sideHustles).set(body).where(eq(sideHustles.id, id)).returning();
  return c.json(updated[0]);
});

sideHustlesRoutes.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  await db(c.env.DB).delete(sideHustles).where(eq(sideHustles.id, id));
  return c.json({ success: true });
});

sideHustlesRoutes.get("/:id/earnings", async (c) => {
  const id = parseInt(c.req.param("id"));
  const rows = await db(c.env.DB).select().from(transactions).where(eq(transactions.hustleId, id));
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const byMonth: Record<string, number> = {};
  rows.forEach(r => {
    const month = r.date.slice(0, 7);
    byMonth[month] = (byMonth[month] || 0) + r.amount;
  });
  return c.json({ total, byMonth, transactions: rows });
});
