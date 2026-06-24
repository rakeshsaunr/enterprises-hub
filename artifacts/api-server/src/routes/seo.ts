import { Router } from "express";
import { db } from "@workspace/db";
import { seoProjectsTable, keywordsTable, backlinksTable, clientsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/seo-projects
router.get("/", async (_req, res) => {
  const projects = await db.select().from(seoProjectsTable).orderBy(sql`${seoProjectsTable.createdAt} DESC`);
  const enriched = await Promise.all(projects.map(async (p) => {
    const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, p.clientId));
    return { ...p, clientName: client?.companyName ?? null };
  }));
  res.json(enriched);
});

// POST /api/seo-projects
router.post("/", async (req, res) => {
  const body = req.body;
  const [project] = await db.insert(seoProjectsTable).values({
    clientId: body.clientId,
    websiteUrl: body.websiteUrl,
    status: body.status ?? "active",
    startDate: body.startDate,
    targetKeywords: body.targetKeywords ?? 0,
    rankedKeywords: body.rankedKeywords ?? 0,
    monthlyTraffic: body.monthlyTraffic ?? null,
    domainAuthority: body.domainAuthority ?? null,
  }).returning();
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, project.clientId));
  res.status(201).json({ ...project, clientName: client?.companyName ?? null });
});

// GET /api/seo-projects/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [project] = await db.select().from(seoProjectsTable).where(eq(seoProjectsTable.id, id));
  if (!project) { res.status(404).json({ error: "Not found" }); return; }
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, project.clientId));
  res.json({ ...project, clientName: client?.companyName ?? null });
});

// PATCH /api/seo-projects/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.websiteUrl !== undefined) updates.websiteUrl = body.websiteUrl;
  if (body.status !== undefined) updates.status = body.status;
  if (body.startDate !== undefined) updates.startDate = body.startDate;
  if (body.targetKeywords !== undefined) updates.targetKeywords = body.targetKeywords;
  if (body.rankedKeywords !== undefined) updates.rankedKeywords = body.rankedKeywords;
  if (body.monthlyTraffic !== undefined) updates.monthlyTraffic = body.monthlyTraffic;
  if (body.domainAuthority !== undefined) updates.domainAuthority = body.domainAuthority;
  const [project] = await db.update(seoProjectsTable).set(updates).where(eq(seoProjectsTable.id, id)).returning();
  if (!project) { res.status(404).json({ error: "Not found" }); return; }
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, project.clientId));
  res.json({ ...project, clientName: client?.companyName ?? null });
});

// DELETE /api/seo-projects/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(keywordsTable).where(eq(keywordsTable.seoProjectId, id));
  await db.delete(backlinksTable).where(eq(backlinksTable.seoProjectId, id));
  await db.delete(seoProjectsTable).where(eq(seoProjectsTable.id, id));
  res.json({ success: true });
});

// GET /api/seo-projects/:id/keywords
router.get("/:id/keywords", async (req, res) => {
  const id = parseInt(req.params.id);
  const keywords = await db.select().from(keywordsTable).where(eq(keywordsTable.seoProjectId, id));
  res.json(keywords);
});

// POST /api/seo-projects/:id/keywords
router.post("/:id/keywords", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const [keyword] = await db.insert(keywordsTable).values({
    seoProjectId: id,
    keyword: body.keyword,
    currentRank: body.currentRank ?? null,
    previousRank: body.previousRank ?? null,
    searchVolume: body.searchVolume ?? null,
    targetPage: body.targetPage ?? null,
  }).returning();
  res.status(201).json(keyword);
});

// GET /api/seo-projects/:id/backlinks
router.get("/:id/backlinks", async (req, res) => {
  const id = parseInt(req.params.id);
  const backlinks = await db.select().from(backlinksTable).where(eq(backlinksTable.seoProjectId, id));
  res.json(backlinks);
});

// POST /api/seo-projects/:id/backlinks
router.post("/:id/backlinks", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const [backlink] = await db.insert(backlinksTable).values({
    seoProjectId: id,
    sourceUrl: body.sourceUrl,
    targetUrl: body.targetUrl,
    domainAuthority: body.domainAuthority ?? null,
    status: body.status ?? "active",
  }).returning();
  res.status(201).json(backlink);
});

export default router;
