import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const seoProjectsTable = pgTable("seo_projects", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  websiteUrl: text("website_url").notNull(),
  status: text("status").notNull().default("active"),
  startDate: text("start_date").notNull(),
  targetKeywords: integer("target_keywords").notNull().default(0),
  rankedKeywords: integer("ranked_keywords").notNull().default(0),
  monthlyTraffic: integer("monthly_traffic"),
  domainAuthority: integer("domain_authority"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const keywordsTable = pgTable("keywords", {
  id: serial("id").primaryKey(),
  seoProjectId: integer("seo_project_id").notNull(),
  keyword: text("keyword").notNull(),
  currentRank: integer("current_rank"),
  previousRank: integer("previous_rank"),
  searchVolume: integer("search_volume"),
  targetPage: text("target_page"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const backlinksTable = pgTable("backlinks", {
  id: serial("id").primaryKey(),
  seoProjectId: integer("seo_project_id").notNull(),
  sourceUrl: text("source_url").notNull(),
  targetUrl: text("target_url").notNull(),
  domainAuthority: integer("domain_authority"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSeoProjectSchema = createInsertSchema(seoProjectsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSeoProject = z.infer<typeof insertSeoProjectSchema>;
export type SeoProject = typeof seoProjectsTable.$inferSelect;

export const insertKeywordSchema = createInsertSchema(keywordsTable).omit({ id: true, createdAt: true });
export type InsertKeyword = z.infer<typeof insertKeywordSchema>;
export type Keyword = typeof keywordsTable.$inferSelect;

export const insertBacklinkSchema = createInsertSchema(backlinksTable).omit({ id: true, createdAt: true });
export type InsertBacklink = z.infer<typeof insertBacklinkSchema>;
export type Backlink = typeof backlinksTable.$inferSelect;
