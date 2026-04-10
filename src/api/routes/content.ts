import { Hono } from "hono";
import { db } from "../database";
import { contentPosts } from "../database/schema";
import { eq } from "drizzle-orm";

export const contentRoutes = new Hono();

contentRoutes.get("/", async (c) => {
  const rows = await db(c.env.DB).select().from(contentPosts);
  return c.json(rows);
});

contentRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(contentPosts).values(body).returning();
  return c.json(inserted[0]);
});

contentRoutes.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const updated = await db(c.env.DB).update(contentPosts).set(body).where(eq(contentPosts.id, id)).returning();
  return c.json(updated[0]);
});

contentRoutes.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  await db(c.env.DB).delete(contentPosts).where(eq(contentPosts.id, id));
  return c.json({ success: true });
});
