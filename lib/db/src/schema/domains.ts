import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const domainsTable = pgTable("domains", {
  id: serial("id").primaryKey(),
  domainName: text("domain_name").notNull().unique(),
  clientId: integer("client_id"),
  registrar: text("registrar").notNull(),
  expiryDate: text("expiry_date").notNull(),
  status: text("status").notNull().default("active"),
  hostingProvider: text("hosting_provider"),
  hostingExpiryDate: text("hosting_expiry_date"),
  sslExpiry: text("ssl_expiry"),
  sslStatus: text("ssl_status").notNull().default("valid"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDomainSchema = createInsertSchema(domainsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDomain = z.infer<typeof insertDomainSchema>;
export type Domain = typeof domainsTable.$inferSelect;
