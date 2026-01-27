PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_mmf_images` (
	`id` text PRIMARY KEY NOT NULL,
	`file_id` integer NOT NULL,
	`thumbnail_url` text,
	`standard_url` text,
	`is_primary` integer DEFAULT false,
	FOREIGN KEY (`file_id`) REFERENCES `mmf_files`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_mmf_images`("id", "file_id", "thumbnail_url", "standard_url", "is_primary") SELECT "id", "file_id", "thumbnail_url", "standard_url", "is_primary" FROM `mmf_images`;--> statement-breakpoint
DROP TABLE `mmf_images`;--> statement-breakpoint
ALTER TABLE `__new_mmf_images` RENAME TO `mmf_images`;--> statement-breakpoint
PRAGMA foreign_keys=ON;