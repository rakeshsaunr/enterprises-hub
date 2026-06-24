import { Router } from "express";
import { db } from "@workspace/db";
import { ticketsTable, ticketRepliesTable, clientsTable, activityLogTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

async function enrichTicket(ticket: typeof ticketsTable.$inferSelect) {
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, ticket.clientId));
  return { ...ticket, clientName: client?.companyName ?? null };
}

// GET /api/tickets
router.get("/", async (_req, res) => {
  const tickets = await db.select().from(ticketsTable).orderBy(sql`${ticketsTable.createdAt} DESC`);
  const enriched = await Promise.all(tickets.map(enrichTicket));
  res.json(enriched);
});

// POST /api/tickets
router.post("/", async (req, res) => {
  const body = req.body;
  const [ticket] = await db.insert(ticketsTable).values({
    subject: body.subject,
    description: body.description ?? null,
    clientId: body.clientId,
    assignedTo: body.assignedTo ?? null,
    status: body.status ?? "open",
    priority: body.priority ?? "medium",
    category: body.category ?? null,
  }).returning();
  await db.insert(activityLogTable).values({ type: "ticket", description: `New ticket: ${ticket.subject}`, entityId: ticket.id });
  res.status(201).json(await enrichTicket(ticket));
});

// GET /api/tickets/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
  if (!ticket) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichTicket(ticket));
});

// PATCH /api/tickets/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.subject !== undefined) updates.subject = body.subject;
  if (body.description !== undefined) updates.description = body.description;
  if (body.assignedTo !== undefined) updates.assignedTo = body.assignedTo;
  if (body.status !== undefined) updates.status = body.status;
  if (body.priority !== undefined) updates.priority = body.priority;
  if (body.category !== undefined) updates.category = body.category;
  const [ticket] = await db.update(ticketsTable).set(updates).where(eq(ticketsTable.id, id)).returning();
  if (!ticket) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichTicket(ticket));
});

// DELETE /api/tickets/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(ticketRepliesTable).where(eq(ticketRepliesTable.ticketId, id));
  await db.delete(ticketsTable).where(eq(ticketsTable.id, id));
  res.json({ success: true });
});

// GET /api/tickets/:id/replies
router.get("/:id/replies", async (req, res) => {
  const id = parseInt(req.params.id);
  const replies = await db.select().from(ticketRepliesTable).where(eq(ticketRepliesTable.ticketId, id)).orderBy(sql`${ticketRepliesTable.createdAt} ASC`);
  res.json(replies);
});

// POST /api/tickets/:id/replies
router.post("/:id/replies", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body as { message: string; isInternal?: boolean; authorId?: number };
  const [reply] = await db.insert(ticketRepliesTable).values({
    ticketId: id,
    message: body.message,
    isInternal: body.isInternal ?? false,
    authorId: body.authorId ?? null,
    authorName: null,
  }).returning();
  res.status(201).json(reply);
});

export default router;
