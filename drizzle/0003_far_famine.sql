CREATE TABLE `sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`campaign_id` integer NOT NULL,
	`title` text NOT NULL,
	`subtitle` text,
	`session_date` text,
	`content` text NOT NULL,
	`hidden_content` text,
	`cover_image` text,
	`image_alt` text,
	`image_focal_x` integer,
	`image_focal_y` integer,
	`image_artist` text,
	`image_artist_url` text,
	`published` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text,
	`published_at` text,
	FOREIGN KEY (`campaign_id`) REFERENCES `campaigns`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `campaigns` ADD `status` text DEFAULT 'active' NOT NULL;