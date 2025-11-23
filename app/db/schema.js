import { pgTable, uuid, varchar, integer, jsonb, timestamp, text } from 'drizzle-orm/pg-core';

export const workspaces = pgTable('workspaces', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  icon: varchar('icon', { length: 10 }).default('📁'),
  order: integer('order').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const statuses = pgTable('statuses', {
  id: uuid('id').defaultRandom().primaryKey(),
  label: varchar('label', { length: 50 }).notNull(),
  color: jsonb('color').notNull(), // Stores { bg, text, border }
  order: integer('order').default(0),
  workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }),
});

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  start: timestamp('start').notNull(),
  end: timestamp('end').notNull(),
  status: uuid('status_id').references(() => statuses.id, { onDelete: 'set null' }),
  description: text('description'),
  workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }).notNull(),
  order: integer('order').default(0),
  dependencies: jsonb('dependencies').default([]), // Array of task IDs
  createdAt: timestamp('created_at').defaultNow(),
});
