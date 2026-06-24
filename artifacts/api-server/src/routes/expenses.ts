import { Router } from "express";
import { db } from "@workspace/db";
import { expensesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/expenses
router.get("/", async (_req, res) => {
  const expenses = await db.select().from(expensesTable).orderBy(sql`${expensesTable.date} DESC`);
  res.json(expenses);
});

// POST /api/expenses
router.post("/", async (req, res) => {
  const body = req.body;
  const [expense] = await db.insert(expensesTable).values({
    title: body.title,
    amount: String(body.amount),
    category: body.category,
    date: body.date,
    description: body.description ?? null,
    projectId: body.projectId ?? null,
  }).returning();
  res.status(201).json(expense);
});

// PATCH /api/expenses/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.amount !== undefined) updates.amount = String(body.amount);
  if (body.category !== undefined) updates.category = body.category;
  if (body.date !== undefined) updates.date = body.date;
  if (body.description !== undefined) updates.description = body.description;
  if (body.projectId !== undefined) updates.projectId = body.projectId;
  const [expense] = await db.update(expensesTable).set(updates).where(eq(expensesTable.id, id)).returning();
  if (!expense) { res.status(404).json({ error: "Not found" }); return; }
  res.json(expense);
});

// DELETE /api/expenses/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(expensesTable).where(eq(expensesTable.id, id));
  res.json({ success: true });
});

export default router;
