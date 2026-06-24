import { Router } from "express";
import { db } from "@workspace/db";
import { invoicesTable, expensesTable, clientsTable, activityLogTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

async function nextInvoiceNumber(): Promise<string> {
  const [last] = await db.select({ num: invoicesTable.invoiceNumber }).from(invoicesTable).orderBy(sql`${invoicesTable.id} DESC`).limit(1);
  const n = last ? parseInt(last.num.replace(/\D/g, "")) + 1 : 1001;
  return "INV-" + String(n).padStart(4, "0");
}

// GET /api/invoices
router.get("/", async (_req, res) => {
  const invoices = await db.select().from(invoicesTable).orderBy(sql`${invoicesTable.createdAt} DESC`);
  const enriched = await Promise.all(invoices.map(async (inv) => {
    const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, inv.clientId));
    return { ...inv, clientName: client?.companyName ?? null };
  }));
  res.json(enriched);
});

// POST /api/invoices
router.post("/", async (req, res) => {
  const body = req.body;
  const invoiceNumber = await nextInvoiceNumber();
  const [invoice] = await db.insert(invoicesTable).values({
    invoiceNumber,
    clientId: body.clientId,
    projectId: body.projectId ?? null,
    description: body.description ?? null,
    amount: String(body.amount),
    gstRate: String(body.gstRate ?? 18),
    gstAmount: String(body.gstAmount),
    totalAmount: String(body.totalAmount),
    status: body.status ?? "draft",
    dueDate: body.dueDate,
    notes: body.notes ?? null,
    items: body.items ?? [],
  }).returning();
  await db.insert(activityLogTable).values({ type: "invoice", description: `Invoice created: ${invoice.invoiceNumber}`, entityId: invoice.id });
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, invoice.clientId));
  res.status(201).json({ ...invoice, clientName: client?.companyName ?? null });
});

// GET /api/invoices/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!invoice) { res.status(404).json({ error: "Not found" }); return; }
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, invoice.clientId));
  res.json({ ...invoice, clientName: client?.companyName ?? null });
});

// PATCH /api/invoices/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.description !== undefined) updates.description = body.description;
  if (body.amount !== undefined) updates.amount = String(body.amount);
  if (body.gstRate !== undefined) updates.gstRate = String(body.gstRate);
  if (body.gstAmount !== undefined) updates.gstAmount = String(body.gstAmount);
  if (body.totalAmount !== undefined) updates.totalAmount = String(body.totalAmount);
  if (body.status !== undefined) updates.status = body.status;
  if (body.dueDate !== undefined) updates.dueDate = body.dueDate;
  if (body.notes !== undefined) updates.notes = body.notes;
  if (body.items !== undefined) updates.items = body.items;
  const [invoice] = await db.update(invoicesTable).set(updates).where(eq(invoicesTable.id, id)).returning();
  if (!invoice) { res.status(404).json({ error: "Not found" }); return; }
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, invoice.clientId));
  res.json({ ...invoice, clientName: client?.companyName ?? null });
});

// DELETE /api/invoices/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(invoicesTable).where(eq(invoicesTable.id, id));
  res.json({ success: true });
});

// POST /api/invoices/:id/pay
router.post("/:id/pay", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body as { paidDate: string };
  const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!invoice) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(invoicesTable).set({ status: "paid", paidDate: body.paidDate }).where(eq(invoicesTable.id, id)).returning();
  // Update client total revenue
  await db.update(clientsTable).set({ totalRevenue: sql`total_revenue + ${parseFloat(invoice.totalAmount)}` }).where(eq(clientsTable.id, invoice.clientId));
  await db.insert(activityLogTable).values({ type: "payment", description: `Payment received for ${invoice.invoiceNumber}`, entityId: invoice.id });
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, updated.clientId));
  res.json({ ...updated, clientName: client?.companyName ?? null });
});

// GET /api/expenses
router.get("/expenses/list", async (_req, res) => {
  const expenses = await db.select().from(expensesTable).orderBy(sql`${expensesTable.date} DESC`);
  res.json(expenses);
});

// POST /api/expenses
router.post("/expenses/create", async (req, res) => {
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
router.patch("/expenses/:id", async (req, res) => {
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
router.delete("/expenses/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(expensesTable).where(eq(expensesTable.id, id));
  res.json({ success: true });
});

export default router;
