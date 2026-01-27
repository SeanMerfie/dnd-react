CREATE TABLE `oauth_tokens` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`provider` text NOT NULL,
	`access_token` text NOT NULL,
	`token_type` text DEFAULT 'Bearer',
	`expires_at` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
ALTER TABLE `content_sessions` ADD `slug` text NOT NULL DEFAULT '';--> statement-breakpoint
CREATE UNIQUE INDEX `content_sessions_slug_unique` ON `content_sessions` (`slug`);