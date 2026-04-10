import { Hono } from "hono";
import { db } from "../database";
import { goals } from "../database/schema";
import { eq } from "drizzle-orm";

export const goalsRoutes = new Hono();

goalsRoutes.get("/", async (c) => {
  const rows = await db(c.env.DB).select().from(goals);
  return c.json(rows);
});

goalsRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(goals).values(body).returning();
  return c.json(inserted[0]);
});

goalsRoutes.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const updated = await db(c.env.DB).update(goals).set(body).where(eq(goals.id, id)).returning();
  return c.json(updated[0]);
});

goalsRoutes.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  await db(c.env.DB).delete(goals).where(eq(goals.id, id));
  return c.json({ success: true });
});
