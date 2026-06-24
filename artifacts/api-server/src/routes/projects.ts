import { Router } from "express";
import { db } from "@workspace/db";
import { projectsTable, tasksTable, clientsTable, activityLogTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/projects
router.get("/", async (_req, res) => {
  const projects = await db.select().from(projectsTable).orderBy(sql`${projectsTable.createdAt} DESC`);
  // Enrich with client name
  const enriched = await Promise.all(projects.map(async (p) => {
    const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, p.clientId));
    return { ...p, clientName: client?.companyName ?? null };
  }));
  res.json(enriched);
});

// POST /api/projects
router.post("/", async (req, res) => {
  const body = req.body;
  const [project] = await db.insert(projectsTable).values({
    name: body.name,
    description: body.description ?? null,
    clientId: body.clientId,
    status: body.status ?? "planning",
    priority: body.priority ?? "medium",
    startDate: body.startDate,
    endDate: body.endDate ?? null,
    budget: body.budget ? String(body.budget) : null,
    progress: body.progress ?? 0,
    teamMembers: body.teamMembers ?? [],
    serviceType: body.serviceType ?? null,
  }).returning();
  await db.update(clientsTable).set({ totalProjects: sql`total_projects + 1` }).where(eq(clientsTable.id, body.clientId));
  await db.insert(activityLogTable).values({ type: "project", description: `New project created: ${project.name}`, entityId: project.id });
  res.status(201).json({ ...project, clientName: null });
});

// GET /api/projects/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) { res.status(404).json({ error: "Not found" }); return; }
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, project.clientId));
  res.json({ ...project, clientName: client?.companyName ?? null });
});

// PATCH /api/projects/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.description !== undefined) updates.description = body.description;
  if (body.status !== undefined) updates.status = body.status;
  if (body.priority !== undefined) updates.priority = body.priority;
  if (body.startDate !== undefined) updates.startDate = body.startDate;
  if (body.endDate !== undefined) updates.endDate = body.endDate;
  if (body.budget !== undefined) updates.budget = body.budget ? String(body.budget) : null;
  if (body.progress !== undefined) updates.progress = body.progress;
  if (body.teamMembers !== undefined) updates.teamMembers = body.teamMembers;
  if (body.serviceType !== undefined) updates.serviceType = body.serviceType;
  const [project] = await db.update(projectsTable).set(updates).where(eq(projectsTable.id, id)).returning();
  if (!project) { res.status(404).json({ error: "Not found" }); return; }
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, project.clientId));
  res.json({ ...project, clientName: client?.companyName ?? null });
});

// DELETE /api/projects/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(tasksTable).where(eq(tasksTable.projectId, id));
  await db.delete(projectsTable).where(eq(projectsTable.id, id));
  res.json({ success: true });
});

export default router;
