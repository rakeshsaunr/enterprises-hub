import { Router } from "express";
import { db } from "@workspace/db";
import { tasksTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/tasks
router.get("/", async (req, res) => {
  const projectId = req.query.projectId ? parseInt(req.query.projectId as string) : undefined;
  let tasks;
  if (projectId) {
    tasks = await db.select().from(tasksTable).where(eq(tasksTable.projectId, projectId)).orderBy(sql`${tasksTable.createdAt} DESC`);
  } else {
    tasks = await db.select().from(tasksTable).orderBy(sql`${tasksTable.createdAt} DESC`);
  }
  res.json(tasks);
});

// POST /api/tasks
router.post("/", async (req, res) => {
  const body = req.body;
  const [task] = await db.insert(tasksTable).values({
    title: body.title,
    description: body.description ?? null,
    projectId: body.projectId,
    assignedTo: body.assignedTo ?? null,
    status: body.status ?? "todo",
    priority: body.priority ?? "medium",
    dueDate: body.dueDate ?? null,
    estimatedHours: body.estimatedHours ? String(body.estimatedHours) : null,
  }).returning();
  res.status(201).json(task);
});

// GET /api/tasks/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, id));
  if (!task) { res.status(404).json({ error: "Not found" }); return; }
  res.json(task);
});

// PATCH /api/tasks/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.assignedTo !== undefined) updates.assignedTo = body.assignedTo;
  if (body.status !== undefined) updates.status = body.status;
  if (body.priority !== undefined) updates.priority = body.priority;
  if (body.dueDate !== undefined) updates.dueDate = body.dueDate;
  if (body.estimatedHours !== undefined) updates.estimatedHours = body.estimatedHours ? String(body.estimatedHours) : null;
  const [task] = await db.update(tasksTable).set(updates).where(eq(tasksTable.id, id)).returning();
  if (!task) { res.status(404).json({ error: "Not found" }); return; }
  res.json(task);
});

// DELETE /api/tasks/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(tasksTable).where(eq(tasksTable.id, id));
  res.json({ success: true });
});

export default router;
