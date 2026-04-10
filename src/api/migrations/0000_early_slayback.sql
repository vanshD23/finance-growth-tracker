CREATE TABLE `calendar_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`date` text NOT NULL,
	`type` text DEFAULT 'personal',
	`notes` text,
	`completed` integer DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `content_posts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform` text NOT NULL,
	`title` text NOT NULL,
	`caption` text,
	`scheduled_date` text NOT NULL,
	`status` text DEFAULT 'planned',
	`type` text DEFAULT 'post',
	`notes` text,
	`views` integer DEFAULT 0,
	`likes` integer DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `goals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`target_amount` real DEFAULT 0,
	`current_amount` real DEFAULT 0,
	`deadline` text,
	`status` text DEFAULT 'in_progress',
	`category` text DEFAULT 'financial',
	`color` text DEFAULT '#B5637A',
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `investments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`amount_invested` real DEFAULT 0,
	`current_value` real DEFAULT 0,
	`units` real,
	`platform` text,
	`date` text NOT NULL,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text DEFAULT 'Jane',
	`age` integer DEFAULT 25,
	`retirement_age` integer DEFAULT 30,
	`target_amount` real DEFAULT 1000000,
	`currency` text DEFAULT '
	`current_net_worth` real DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `side_hustles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`status` text DEFAULT 'active',
	`platform` text,
	`target_monthly` real DEFAULT 0,
	`notes` text,
	`start_date` text,
	`color` text DEFAULT '#B5637A'
);
--> statement-breakpoint
CREATE TABLE `social_accounts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform` text NOT NULL,
	`handle` text NOT NULL,
	`followers` integer DEFAULT 0,
	`following` integer DEFAULT 0,
	`posts` integer DEFAULT 0,
	`avg_likes` real DEFAULT 0,
	`avg_views` real DEFAULT 0,
	`profile_url` text
);
--> statement-breakpoint
CREATE TABLE `social_snapshots` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` integer NOT NULL,
	`date` text NOT NULL,
	`followers` integer DEFAULT 0,
	`engagement_rate` real DEFAULT 0,
	`views` real DEFAULT 0,
	`likes` real DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`category` text NOT NULL,
	`amount` real NOT NULL,
	`date` text NOT NULL,
	`notes` text,
	`hustle_id` integer,
	`created_at` text DEFAULT '2026-04-03T14:21:26.497Z'
);
,
	`current_net_worth` real DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `side_hustles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`status` text DEFAULT 'active',
	`platform` text,
	`target_monthly` real DEFAULT 0,
	`notes` text,
	`start_date` text,
	`color` text DEFAULT '#B5637A'
);
--> statement-breakpoint
CREATE TABLE `social_accounts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform` text NOT NULL,
	`handle` text NOT NULL,
	`followers` integer DEFAULT 0,
	`following` integer DEFAULT 0,
	`posts` integer DEFAULT 0,
	`avg_likes` real DEFAULT 0,
	`avg_views` real DEFAULT 0,
	`profile_url` text
);
--> statement-breakpoint
CREATE TABLE `social_snapshots` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` integer NOT NULL,
	`date` text NOT NULL,
	`followers` integer DEFAULT 0,
	`engagement_rate` real DEFAULT 0,
	`views` real DEFAULT 0,
	`likes` real DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`category` text NOT NULL,
	`amount` real NOT NULL,
	`date` text NOT NULL,
	`notes` text,
	`hustle_id` integer,
	`created_at` text DEFAULT '2026-04-03T14:21:26.497Z'
);
