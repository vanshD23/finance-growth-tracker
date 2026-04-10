import { Hono } from "hono";
import { db } from "../database";
import { calendarEvents } from "../database/schema";
import { eq } from "drizzle-orm";

export const calendarRoutes = new Hono();

calendarRoutes.get("/", async (c) => {
  const rows = await db(c.env.DB).select().from(calendarEvents);
  return c.json(rows);
});

calendarRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(calendarEvents).values(body).returning();
  return c.json(inserted[0]);
});

calendarRoutes.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const updated = await db(c.env.DB).update(calendarEvents).set(body).where(eq(calendarEvents.id, id)).returning();
  return c.json(updated[0]);
});

calendarRoutes.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  await db(c.env.DB).delete(calendarEvents).where(eq(calendarEvents.id, id));
  return c.json({ success: true });
});
