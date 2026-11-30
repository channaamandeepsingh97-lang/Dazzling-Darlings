import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import type { z } from "zod/v4";

export const newsletterTable = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  consentedAt: timestamp("consented_at", { withTimezone: true }).notNull().defaultNow(),
});
export const insertNewsletterSchema = createInsertSchema(newsletterTable).omit({ id: true, consentedAt: true });
export type InsertNewsletter = z.infer<typeof insertNewsletterSchema>;
