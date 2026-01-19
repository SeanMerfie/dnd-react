CREATE TABLE `system` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `system_name_unique` ON `system` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `system_slug_unique` ON `system` (`slug`);--> statement-breakpoint
ALTER TABLE `campaigns` ADD `system_id` integer NOT NULL REFERENCES system(id);--> statement-breakpoint
ALTER TABLE `tags` ADD `slug` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `tags_slug_unique` ON `tags` (`slug`);