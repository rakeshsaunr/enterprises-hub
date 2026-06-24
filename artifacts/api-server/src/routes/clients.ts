import { Router } from "express";
import { db } from "@workspace/db";
import { clientsTable, clientNotesTable, activityLogTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/clients
router.get("/", async (_req, res) => {
  const clients = await db.select().from(clientsTable).orderBy(sql`${clientsTable.createdAt} DESC`);
  res.json(clients);
});

// POST /api/clients
router.post("/", async (req, res) => {
  const body = req.body;
  const [client] = await db.insert(clientsTable).values({
    companyName: body.companyName,
    contactPerson: body.contactPerson,
    email: body.email,
    phone: body.phone,
    address: body.address ?? null,
    gstNumber: body.gstNumber ?? null,
    website: body.website ?? null,
    status: body.status ?? "active",
    industry: body.industry ?? null,
    totalProjects: 0,
    totalRevenue: "0",
  }).returning();
  await db.insert(activityLogTable).values({ type: "client", description: `New client added: ${client.companyName}`, entityId: client.id });
  res.status(201).json(client);
});

// GET /api/clients/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, id));
  if (!client) { res.status(404).json({ error: "Not found" }); return; }
  res.json(client);
});

// PATCH /api/clients/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.companyName !== undefined) updates.companyName = body.companyName;
  if (body.contactPerson !== undefined) updates.contactPerson = body.contactPerson;
  if (body.email !== undefined) updates.email = body.email;
  if (body.phone !== undefined) updates.phone = body.phone;
  if (body.address !== undefined) updates.address = body.address;
  if (body.gstNumber !== undefined) updates.gstNumber = body.gstNumber;
  if (body.website !== undefined) updates.website = body.website;
  if (body.status !== undefined) updates.status = body.status;
  if (body.industry !== undefined) updates.industry = body.industry;
  const [client] = await db.update(clientsTable).set(updates).where(eq(clientsTable.id, id)).returning();
  if (!client) { res.status(404).json({ error: "Not found" }); return; }
  res.json(client);
});

// DELETE /api/clients/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(clientNotesTable).where(eq(clientNotesTable.clientId, id));
  await db.delete(clientsTable).where(eq(clientsTable.id, id));
  res.json({ success: true });
});

// GET /api/clients/:id/notes
router.get("/:id/notes", async (req, res) => {
  const id = parseInt(req.params.id);
  const notes = await db.select().from(clientNotesTable).where(eq(clientNotesTable.clientId, id)).orderBy(sql`${clientNotesTable.createdAt} DESC`);
  res.json(notes);
});

// POST /api/clients/:id/notes
router.post("/:id/notes", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body as { note: string; createdBy?: number };
  const [note] = await db.insert(clientNotesTable).values({
    clientId: id,
    note: body.note,
    createdBy: body.createdBy ?? null,
  }).returning();
  res.status(201).json(note);
});

export default router;
