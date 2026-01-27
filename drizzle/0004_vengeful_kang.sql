ALTER TABLE `campaigns` RENAME TO `content_campaigns`;--> statement-breakpoint
ALTER TABLE `sessions` RENAME TO `content_sessions`;--> statement-breakpoint
ALTER TABLE `system` RENAME TO `content_system`;--> statement-breakpoint
CREATE TABLE `media_images` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`content_id` integer NOT NULL,
	`content_type` text NOT NULL,
	`image_size` text NOT NULL,
	`image_path` text NOT NULL,
	`image_focal_x` integer,
	`image_focal_y` integer,
	`image_artist` text,
	`image_artist_url` text
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_content_campaigns` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`content_type` text DEFAULT 'campaign' NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`subtitle` text,
	`system_id` integer NOT NULL,
	`content` text NOT NULL,
	`hidden_content` text,
	`published` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text,
	`published_at` text,
	`status` text DEFAULT 'active' NOT NULL,
	FOREIGN KEY (`system_id`) REFERENCES `content_system`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_content_campaigns`("id", "content_type", "slug", "title", "subtitle", "system_id", "content", "hidden_content", "published", "created_at", "updated_at", "published_at", "status") SELECT "id", 'campaign', "slug", "title", "subtitle", "system_id", "content", "hidden_content", "published", "created_at", "updated_at", "published_at", "status" FROM `content_campaigns`;--> statement-breakpoint
DROP TABLE `content_campaigns`;--> statement-breakpoint
ALTER TABLE `__new_content_campaigns` RENAME TO `content_campaigns`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `content_campaigns_slug_unique` ON `content_campaigns` (`slug`);--> statement-breakpoint
CREATE TABLE `__new_content_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`content_type` text DEFAULT 'session' NOT NULL,
	`campaign_id` integer NOT NULL,
	`title` text NOT NULL,
	`subtitle` text,
	`session_date` text,
	`content` text NOT NULL,
	`hidden_content` text,
	`published` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text,
	`published_at` text,
	FOREIGN KEY (`campaign_id`) REFERENCES `content_campaigns`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_content_sessions`("id", "content_type", "campaign_id", "title", "subtitle", "session_date", "content", "hidden_content", "published", "created_at", "updated_at", "published_at") SELECT "id", 'session', "campaign_id", "title", "subtitle", "session_date", "content", "hidden_content", "published", "created_at", "updated_at", "published_at" FROM `content_sessions`;--> statement-breakpoint
DROP TABLE `content_sessions`;--> statement-breakpoint
ALTER TABLE `__new_content_sessions` RENAME TO `content_sessions`;--> statement-breakpoint
DROP INDEX `system_name_unique`;--> statement-breakpoint
DROP INDEX `system_slug_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `content_system_name_unique` ON `content_system` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `content_system_slug_unique` ON `content_system` (`slug`);