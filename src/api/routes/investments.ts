import { Hono } from "hono";
import { db } from "../database";
import { investments } from "../database/schema";
import { eq } from "drizzle-orm";

export const investmentsRoutes = new Hono();

investmentsRoutes.get("/", async (c) => {
  const rows = await db(c.env.DB).select().from(investments);
  return c.json(rows);
});

investmentsRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(investments).values(body).returning();
  return c.json(inserted[0]);
});

investmentsRoutes.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const updated = await db(c.env.DB).update(investments).set(body).where(eq(investments.id, id)).returning();
  return c.json(updated[0]);
});

investmentsRoutes.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  await db(c.env.DB).delete(investments).where(eq(investments.id, id));
  return c.json({ success: true });
});

investmentsRoutes.get("/summary", async (c) => {
  const rows = await db(c.env.DB).select().from(investments);
  const totalInvested = rows.reduce((s, r) => s + (r.amountInvested || 0), 0);
  const totalCurrent = rows.reduce((s, r) => s + (r.currentValue || 0), 0);
  const gain = totalCurrent - totalInvested;
  const gainPercent = totalInvested > 0 ? (gain / totalInvested) * 100 : 0;
  
  const byType: Record<string, { invested: number; current: number }> = {};
  rows.forEach(r => {
    if (!byType[r.type]) byType[r.type] = { invested: 0, current: 0 };
    byType[r.type].invested += r.amountInvested || 0;
    byType[r.type].current += r.currentValue || 0;
  });
  
  return c.json({ totalInvested, totalCurrent, gain, gainPercent, byType });
});
