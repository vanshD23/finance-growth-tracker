import { Hono } from "hono";
import { db } from "../database";
import { eq } from "drizzle-orm";
import { transactions, investments, sideHustles, goals, settings, socialAccounts } from "../database/schema";

export const dashboardRoutes = new Hono();

dashboardRoutes.get("/summary", async (c) => {
  const [
    settingsRows,
    txRows,
    investRows,
    hustleRows,
    goalRows,
    socialRows,
  ] = await Promise.all([
    db(c.env.DB).select().from(settings).limit(1),
    db(c.env.DB).select().from(transactions),
    db(c.env.DB).select().from(investments),
    db(c.env.DB).select().from(sideHustles),
    db(c.env.DB).select().from(goals),
    db(c.env.DB).select().from(socialAccounts),
  ]);

  let s: any = settingsRows[0] || {};
  // Auto-migrate from INR to USD defaults
  if (s.id && (s.currency === "₹" || (s.targetAmount && s.targetAmount >= 10000000))) {
    const updates: any = {};
    if (s.currency === "₹") updates.currency = "$";
    if (s.targetAmount && s.targetAmount >= 10000000) updates.targetAmount = 1000000;
    if (Object.keys(updates).length > 0) {
      const updated = await db(c.env.DB)
        .update(settings)
        .set(updates)
        .where(eq(settings.id, s.id))
        .returning();
      s = updated[0];
    }
  }
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const monthTx = txRows.filter(r => r.date.startsWith(currentMonth));
  const monthIncome = monthTx.filter(r => r.type === "income").reduce((sum, r) => sum + r.amount, 0);
  const monthExpense = monthTx.filter(r => r.type === "expense").reduce((sum, r) => sum + r.amount, 0);
  
  const totalInvested = investRows.reduce((s, r) => s + (r.amountInvested || 0), 0);
  const totalCurrentInvest = investRows.reduce((s, r) => s + (r.currentValue || 0), 0);
  
  const activeHustles = hustleRows.filter(r => r.status === "active").length;
  const ideaHustles = hustleRows.filter(r => r.status === "idea").length;
  
  const totalFollowers = socialRows.reduce((s, r) => s + (r.followers || 0), 0);
  
  // Build last 6 months income/expense chart
  const last6: { month: string; income: number; expense: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const m = d.toISOString().slice(0, 7);
    const mTx = txRows.filter(r => r.date.startsWith(m));
    last6.push({
      month: m,
      income: mTx.filter(r => r.type === "income").reduce((s, r) => s + r.amount, 0),
      expense: mTx.filter(r => r.type === "expense").reduce((s, r) => s + r.amount, 0),
    });
  }

  return c.json({
    settings: s,
    monthIncome,
    monthExpense,
    monthSavings: monthIncome - monthExpense,
    totalInvested,
    totalCurrentInvest,
    investGain: totalCurrentInvest - totalInvested,
    activeHustles,
    ideaHustles,
    totalFollowers,
    completedGoals: goalRows.filter(r => r.status === "completed").length,
    totalGoals: goalRows.length,
    last6MonthsChart: last6,
    socialAccounts: socialRows,
  });
});
