import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const campaigns = sqliteTable('campaigns', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  systemid: integer('system_id').references(() => system.id).notNull(),
  content: text('content').notNull(),
  hiddenContent: text('hidden_content'),
  coverImage: text('cover_image'),
  imageAlt: text('image_alt'),
  imageFocalX: integer('image_focal_x'), 
  imageFocalY: integer('image_focal_y'), 
  imageArtist: text('image_artist'),
  imageArtistUrl: text('image_artist_url'),
  published: integer('published', { mode: 'boolean' }).default(false).notNull(),
  createdAt: text('created_at')
    .default(sql`(CURRENT_TIMESTAMP)`)
    .notNull(),
  updatedAt: text('updated_at')
    .$onUpdate(() => new Date().toISOString()), 
  publishedAt: text('published_at'), 
});

export const tags = sqliteTable('tags', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tag: text('tag').notNull().unique(),
  slug: text('slug').notNull().unique(),
});

export const system = sqliteTable('system', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
});

export const contentTags = sqliteTable('content_tags', {
  contentId: integer('content_id').notNull(),
  contentType: text('content_type').notNull(),
  tagId: integer('tag_id').references(() => tags.id).notNull(),
}, (table) => [
    primaryKey({ columns: [table.contentId, table.contentType, table.tagId] }),
]);

export const contentAlias = sqliteTable('content_alias', {
  slug: text('slug').primaryKey(),
  contentId: integer('content_id').notNull(),
  contentType: text('content_type').notNull(),
});