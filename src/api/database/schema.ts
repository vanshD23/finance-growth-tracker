import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").default("Jane"),
  age: integer("age").default(25),
  retirementAge: integer("retirement_age").default(30),
  targetAmount: real("target_amount").default(1000000),
  currency: text("currency").default("$"),
  currentNetWorth: real("current_net_worth").default(0),
});

export const transactions = sqliteTable("transactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type").notNull(), // 'income' | 'expense'
  category: text("category").notNull(),
  amount: real("amount").notNull(),
  date: text("date").notNull(),
  notes: text("notes"),
  hustleId: integer("hustle_id"),
  createdAt: text("created_at").default(new Date().toISOString()),
});

export const sideHustles = sqliteTable("side_hustles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  status: text("status").default("active"), // 'active' | 'paused' | 'idea' | 'completed'
  platform: text("platform"),
  targetMonthly: real("target_monthly").default(0),
  notes: text("notes"),
  startDate: text("start_date"),
  color: text("color").default("#B5637A"),
});

export const investments = sqliteTable("investments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'stocks' | 'crypto' | 'sip' | 'real_estate' | 'fd' | 'other'
  amountInvested: real("amount_invested").default(0),
  currentValue: real("current_value").default(0),
  units: real("units"),
  platform: text("platform"),
  date: text("date").notNull(),
  notes: text("notes"),
});

export const socialAccounts = sqliteTable("social_accounts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  platform: text("platform").notNull(), // 'instagram' | 'youtube' | 'twitter' | 'tiktok' | 'linkedin'
  handle: text("handle").notNull(),
  followers: integer("followers").default(0),
  following: integer("following").default(0),
  posts: integer("posts").default(0),
  avgLikes: real("avg_likes").default(0),
  avgViews: real("avg_views").default(0),
  profileUrl: text("profile_url"),
});

export const socialSnapshots = sqliteTable("social_snapshots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  accountId: integer("account_id").notNull(),
  date: text("date").notNull(),
  followers: integer("followers").default(0),
  engagementRate: real("engagement_rate").default(0),
  views: real("views").default(0),
  likes: real("likes").default(0),
});

export const goals = sqliteTable("goals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  targetAmount: real("target_amount").default(0),
  currentAmount: real("current_amount").default(0),
  deadline: text("deadline"),
  status: text("status").default("in_progress"), // 'in_progress' | 'completed' | 'paused'
  category: text("category").default("financial"), // 'financial' | 'business' | 'personal' | 'social'
  color: text("color").default("#B5637A"),
  notes: text("notes"),
});

export const contentPosts = sqliteTable("content_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  platform: text("platform").notNull(),
  title: text("title").notNull(),
  caption: text("caption"),
  scheduledDate: text("scheduled_date").notNull(),
  status: text("status").default("planned"), // 'planned' | 'drafted' | 'published' | 'cancelled'
  type: text("type").default("post"), // 'post' | 'reel' | 'story' | 'video' | 'thread'
  notes: text("notes"),
  views: integer("views").default(0),
  likes: integer("likes").default(0),
});

export const calendarEvents = sqliteTable("calendar_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  date: text("date").notNull(),
  type: text("type").default("personal"), // 'personal' | 'business' | 'financial' | 'content'
  notes: text("notes"),
  completed: integer("completed").default(0),
});
