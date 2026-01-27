import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const campaigns = sqliteTable('content_campaigns', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  contentType: text('content_type').default('campaign').notNull(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  systemId: integer('system_id').references(() => system.id).notNull(),
  content: text('content').notNull(),
  hiddenContent: text('hidden_content'),
  published: integer('published', { mode: 'boolean' }).default(false).notNull(),
  createdAt: text('created_at')
    .default(sql`(CURRENT_TIMESTAMP)`)
    .notNull(),
  updatedAt: text('updated_at')
    .$onUpdate(() => new Date().toISOString()),
  publishedAt: text('published_at'),
  status: text('status').default('active').notNull(),
});

export const sessions = sqliteTable('content_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  contentType: text('content_type').default('session').notNull(),
  slug: text('slug').notNull().unique(),
  campaignId: integer('campaign_id').references(() => campaigns.id).notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  sessionDate: text('session_date'),
  content: text('content').notNull(),
  hiddenContent: text('hidden_content'),
  published: integer('published', { mode: 'boolean' }).default(false).notNull(),
  createdAt: text('created_at')
    .default(sql`(CURRENT_TIMESTAMP)`)
    .notNull(),
  updatedAt: text('updated_at')
    .$onUpdate(() => new Date().toISOString()),
  publishedAt: text('published_at'),
});

export const system = sqliteTable('content_system', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
});

export const contentAlias = sqliteTable('content_alias', {
  slug: text('slug').primaryKey(),
  contentId: integer('content_id').notNull(),
  contentType: text('content_type').notNull(),
});