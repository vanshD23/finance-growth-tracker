import { Hono } from "hono";
import { db } from "../database";
import { transactions } from "../database/schema";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export const transactionsRoutes = new Hono();

transactionsRoutes.get("/", async (c) => {
  const month = c.req.query("month");
  const type = c.req.query("type");
  
  let query = db(c.env.DB).select().from(transactions);
  const rows = await db(c.env.DB).select().from(transactions).orderBy(desc(transactions.date));
  
  let filtered = rows;
  if (month) filtered = filtered.filter(r => r.date.startsWith(month));
  if (type) filtered = filtered.filter(r => r.type === type);
  
  return c.json(filtered);
});

transactionsRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const inserted = await db(c.env.DB).insert(transactions).values({
    ...body,
    createdAt: new Date().toISOString(),
  }).returning();
  return c.json(inserted[0]);
});

transactionsRoutes.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const updated = await db(c.env.DB).update(transactions).set(body).where(eq(transactions.id, id)).returning();
  return c.json(updated[0]);
});

transactionsRoutes.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  await db(c.env.DB).delete(transactions).where(eq(transactions.id, id));
  return c.json({ success: true });
});

transactionsRoutes.get("/summary", async (c) => {
  const month = c.req.query("month") || new Date().toISOString().slice(0, 7);
  const rows = await db(c.env.DB).select().from(transactions);
  const monthRows = rows.filter(r => r.date.startsWith(month));
  
  const income = monthRows.filter(r => r.type === "income").reduce((s, r) => s + r.amount, 0);
  const expense = monthRows.filter(r => r.type === "expense").reduce((s, r) => s + r.amount, 0);
  
  const categoryBreakdown: Record<string, number> = {};
  monthRows.forEach(r => {
    categoryBreakdown[r.category] = (categoryBreakdown[r.category] || 0) + r.amount;
  });
  
  return c.json({ income, expense, savings: income - expense, categoryBreakdown, month });
});
