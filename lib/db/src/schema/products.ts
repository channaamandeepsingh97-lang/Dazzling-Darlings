import { pgTable, serial, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import type { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  handle: text("handle").notNull().unique(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  price: integer("price").notNull(),
  finish: text("finish").notNull(),
  description: text("description").notNull(),
  collections: text("collections").array().notNull(),
  imageKind: text("image_kind").notNull(),
  isSample: boolean("is_sample").notNull().default(true),
  images: jsonb("images").$type<{
    id: string; avif: string; webp: string; alt: string;
    width: number; height: number; label: string;
  }[]>().notNull().default([]),
});
export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
