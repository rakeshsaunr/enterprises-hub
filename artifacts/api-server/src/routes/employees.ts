import { Router } from "express";
import { db } from "@workspace/db";
import { employeesTable, attendanceTable, leavesTable, salaryRecordsTable, activityLogTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/employees
router.get("/", async (_req, res) => {
  const employees = await db.select().from(employeesTable).orderBy(sql`${employeesTable.createdAt} DESC`);
  res.json(employees);
});

// POST /api/employees
router.post("/", async (req, res) => {
  const body = req.body;
  const [emp] = await db.insert(employeesTable).values({
    name: body.name,
    email: body.email,
    phone: body.phone,
    department: body.department,
    designation: body.designation,
    joiningDate: body.joiningDate,
    status: body.status ?? "active",
    salary: String(body.salary),
    userId: body.userId ?? null,
    address: body.address ?? null,
  }).returning();
  await db.insert(activityLogTable).values({ type: "employee", description: `New employee added: ${emp.name}`, entityId: emp.id });
  res.status(201).json(emp);
});

// GET /api/employees/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, id));
  if (!emp) { res.status(404).json({ error: "Not found" }); return; }
  res.json(emp);
});

// PATCH /api/employees/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.email !== undefined) updates.email = body.email;
  if (body.phone !== undefined) updates.phone = body.phone;
  if (body.department !== undefined) updates.department = body.department;
  if (body.designation !== undefined) updates.designation = body.designation;
  if (body.status !== undefined) updates.status = body.status;
  if (body.salary !== undefined) updates.salary = String(body.salary);
  if (body.address !== undefined) updates.address = body.address;
  const [emp] = await db.update(employeesTable).set(updates).where(eq(employeesTable.id, id)).returning();
  if (!emp) { res.status(404).json({ error: "Not found" }); return; }
  res.json(emp);
});

// DELETE /api/employees/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(employeesTable).where(eq(employeesTable.id, id));
  res.json({ success: true });
});

// GET /api/employees/:id/attendance
router.get("/:id/attendance", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(attendanceTable).where(eq(attendanceTable.employeeId, id)).orderBy(sql`${attendanceTable.date} DESC`);
  res.json(records);
});

// POST /api/employees/:id/attendance
router.post("/:id/attendance", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body as { date: string; status: string; checkIn?: string; checkOut?: string };
  const [record] = await db.insert(attendanceTable).values({
    employeeId: id,
    date: body.date,
    status: body.status,
    checkIn: body.checkIn ?? null,
    checkOut: body.checkOut ?? null,
  }).returning();
  res.status(201).json(record);
});

// GET /api/employees/:id/leaves
router.get("/:id/leaves", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(leavesTable).where(eq(leavesTable.employeeId, id)).orderBy(sql`${leavesTable.createdAt} DESC`);
  res.json(records);
});

// POST /api/employees/:id/leaves
router.post("/:id/leaves", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body as { type: string; startDate: string; endDate: string; reason: string; status?: string };
  const [record] = await db.insert(leavesTable).values({
    employeeId: id,
    type: body.type,
    startDate: body.startDate,
    endDate: body.endDate,
    reason: body.reason,
    status: body.status ?? "pending",
  }).returning();
  res.status(201).json(record);
});

// GET /api/employees/:id/salary
router.get("/:id/salary", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(salaryRecordsTable).where(eq(salaryRecordsTable.employeeId, id)).orderBy(sql`${salaryRecordsTable.year} DESC, ${salaryRecordsTable.month} DESC`);
  res.json(records);
});

// POST /api/employees/:id/salary
router.post("/:id/salary", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;
  const [record] = await db.insert(salaryRecordsTable).values({
    employeeId: id,
    month: body.month,
    year: body.year,
    basicSalary: String(body.basicSalary),
    deductions: body.deductions ? String(body.deductions) : "0",
    bonuses: body.bonuses ? String(body.bonuses) : "0",
    netSalary: String(body.netSalary),
    status: body.status ?? "pending",
    paidOn: body.paidOn ?? null,
  }).returning();
  res.status(201).json(record);
});

export default router;
