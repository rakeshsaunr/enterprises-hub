import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable, clientsTable, activityLogTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/leads
router.get("/", async (_req, res) => {
  const leads = await db.select().from(leadsTable).orderBy(sql`${leadsTable.createdAt} DESC`);
  res.json(leads);
});

// POST /api/leads
router.post("/", async (req, res) => {
  const body = req.body;
  const [lead] = await db.insert(leadsTable).values({
    name: body.name,
    email: body.email,
    phone: body.phone,
    company: body.company ?? null,
    status: body.status ?? "new",
    source: body.source ?? "website",
    service: body.service,
    budget: body.budget ? String(body.budget) : null,
    notes: body.notes ?? null,
    followUpDate: body.followUpDate ?? null,
    assignedTo: body.assignedTo ?? null,
  }).returning();
  await db.insert(activityLogTable).values({ type: "lead", description: `New lead added: ${lead.name}`, entityId: lead.id });
  res.status(201).json(lead);
});

// GET /api/leads/pipeline
router.get("/pipeline", async (_req, res) => {
  const statuses = ["new", "contacted", "qualified", "proposal", "negotiation", "won", "lost"];
  const pipeline = await Promise.all(statuses.map(async (status) => {
    const leads = await db.select().from(leadsTable).where(eq(leadsTable.status, status));
    return { status, count: leads.length, leads };
  }));
  res.json(pipeline);
});

// GET /api/leads/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id));
  if (!lead) { res.status(404).json({ error: "Not found" }); return; }
  res.json(lead);
});

// PATCH /api/leads/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.email !== undefined) updates.email = body.email;
  if (body.phone !== undefined) updates.phone = body.phone;
  if (body.company !== undefined) updates.company = body.company;
  if (body.status !== undefined) updates.status = body.status;
  if (body.source !== undefined) updates.source = body.source;
  if (body.service !== undefined) updates.service = body.service;
  if (body.budget !== undefined) updates.budget = body.budget ? String(body.budget) : null;
  if (body.notes !== undefined) updates.notes = body.notes;
  if (body.followUpDate !== undefined) updates.followUpDate = body.followUpDate;
  if (body.assignedTo !== undefined) updates.assignedTo = body.assignedTo;
  const [lead] = await db.update(leadsTable).set(updates).where(eq(leadsTable.id, id)).returning();
  if (!lead) { res.status(404).json({ error: "Not found" }); return; }
  res.json(lead);
});

// DELETE /api/leads/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(leadsTable).where(eq(leadsTable.id, id));
  res.json({ success: true });
});

// POST /api/leads/:id/convert
router.post("/:id/convert", async (req, res) => {
  const id = parseInt(req.params.id);
  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id));
  if (!lead) { res.status(404).json({ error: "Not found" }); return; }
  const body = req.body as { contactPerson: string; email: string; phone: string; address?: string; gstNumber?: string };
  const [client] = await db.insert(clientsTable).values({
    companyName: lead.company ?? lead.name,
    contactPerson: body.contactPerson ?? lead.name,
    email: body.email ?? lead.email,
    phone: body.phone ?? lead.phone,
    address: body.address ?? null,
    gstNumber: body.gstNumber ?? null,
    status: "active",
    industry: null,
    totalProjects: 0,
    totalRevenue: "0",
  }).returning();
  await db.update(leadsTable).set({ status: "won" }).where(eq(leadsTable.id, id));
  await db.insert(activityLogTable).values({ type: "client", description: `Lead converted to client: ${client.companyName}`, entityId: client.id });
  res.json(client);
});

export default router;
