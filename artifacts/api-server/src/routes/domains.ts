import { Router } from "express";
import { db } from "@workspace/db";
import { domainsTable, clientsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

async function enrichDomain(domain: typeof domainsTable.$inferSelect) {
  const clientId = domain.clientId;
  if (!clientId) return { ...domain, clientName: null };
  const [client] = await db.select({ companyName: clientsTable.companyName }).from(clientsTable).where(eq(clientsTable.id, clientId));
  return { ...domain, clientName: client?.companyName ?? null };
}

// GET /api/domains
router.get("/", async (_req, res) => {
  const domains = await db.select().from(domainsTable).orderBy(sql`${domainsTable.expiryDate} ASC`);
  const enriched = await Promise.all(domains.map(enrichDomain));
  res.json(enriched);
});

// POST /api/domains
router.post("/", async (req, res) => {
  const body = req.body;
  const [domain] = await db.insert(domainsTable).values({
    domainName: body.domainName,
    clientId: body.clientId ?? null,
    registrar: body.registrar,
    expiryDate: body.expiryDate,
    status: body.status ?? "active",
    hostingProvider: body.hostingProvider ?? null,
    hostingExpiryDate: body.hostingExpiryDate ?? null,
    sslExpiry: body.sslExpiry ?? null,
    sslStatus: body.sslStatus ?? "valid",
    notes: body.notes ?? null,
  }).returning();
  res.status(201).json(await enrichDomain(domain));
});

// GET /api/domains/expiring
router.get("/expiring", async (_req, res) => {
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  const threshold = thirtyDaysFromNow.toISOString().split("T")[0];
  const domains = await db.select().from(domainsTable).where(sql`${domainsTable.expiryDate} <= ${threshold}`).orderBy(sql`${domainsTable.expiryDate} ASC`);
  const enriched = await Promise.all(domains.map(enrichDomain));
  res.json(enriched);
});

// GET /api/domains/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [domain] = await db.select().from(domainsTable).where(eq(domainsTable.id, id));
  if (!domain) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichDomain(domain));
});

// PATCH /api/domains/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.domainName !== undefined) updates.domainName = body.domainName;
  if (body.clientId !== undefined) updates.clientId = body.clientId;
  if (body.registrar !== undefined) updates.registrar = body.registrar;
  if (body.expiryDate !== undefined) updates.expiryDate = body.expiryDate;
  if (body.status !== undefined) updates.status = body.status;
  if (body.hostingProvider !== undefined) updates.hostingProvider = body.hostingProvider;
  if (body.hostingExpiryDate !== undefined) updates.hostingExpiryDate = body.hostingExpiryDate;
  if (body.sslExpiry !== undefined) updates.sslExpiry = body.sslExpiry;
  if (body.sslStatus !== undefined) updates.sslStatus = body.sslStatus;
  if (body.notes !== undefined) updates.notes = body.notes;
  const [domain] = await db.update(domainsTable).set(updates).where(eq(domainsTable.id, id)).returning();
  if (!domain) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichDomain(domain));
});

// DELETE /api/domains/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(domainsTable).where(eq(domainsTable.id, id));
  res.json({ success: true });
});

export default router;
