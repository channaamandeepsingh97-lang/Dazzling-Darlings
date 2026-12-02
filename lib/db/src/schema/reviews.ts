import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import type { z } from "zod/v4";
import { productsTable } from "./products";

export const reviewsTable = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productHandle: text("product_handle")
      .notNull()
      .references(() => productsTable.handle, { onDelete: "cascade" }),
    name: text("name").notNull(),
    city: text("city").notNull(),
    rating: integer("rating").notNull(),
    title: text("title").notNull(),
    reviewText: text("review_text").notNull(),
    consent: boolean("consent").notNull().default(false),
    status: text("status").notNull().default("pending"),
    verifiedOrderReference: text("verified_order_reference"),
    moderatedBy: text("moderated_by"),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("reviews_rating_range_check", sql`${table.rating} BETWEEN 1 AND 5`),
    check("reviews_status_check", sql`${table.status} IN ('pending', 'approved', 'rejected')`),
    index("reviews_status_created_at_idx").on(table.status, table.createdAt),
  ],
);

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({
  id: true,
  status: true,
  verifiedOrderReference: true,
  moderatedBy: true,
  moderatedAt: true,
  createdAt: true,
});
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviewsTable.$inferSelect;
