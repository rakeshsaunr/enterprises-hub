import { Router } from "express";
import { db } from "@workspace/db";
import {
  invoicesTable, expensesTable, clientsTable, employeesTable,
  seoProjectsTable, keywordsTable, backlinksTable, attendanceTable, salaryRecordsTable
} from "@workspace/db";
import { sql, count, sum, eq } from "drizzle-orm";

const router = Router();

// GET /api/reports/revenue
router.get("/revenue", async (_req, res) => {
  const [totalRevenue] = await db.select({ total: sum(invoicesTable.totalAmount) }).from(invoicesTable).where(sql`${invoicesTable.status} = 'paid'`);
  const [totalExpenses] = await db.select({ total: sum(expensesTable.amount) }).from(expensesTable);
  const [pending] = await db.select({ total: sum(invoicesTable.totalAmount) }).from(invoicesTable).where(sql`${invoicesTable.status} IN ('sent', 'overdue')`);
  const rev = parseFloat(totalRevenue.total ?? "0");
  const exp = parseFloat(totalExpenses.total ?? "0");

  const invoicesByStatus = await db.select({ status: invoicesTable.status, count: count() }).from(invoicesTable).groupBy(invoicesTable.status);

  const topClients = await db.select({ clientId: clientsTable.id, clientName: clientsTable.companyName, revenue: clientsTable.totalRevenue })
    .from(clientsTable).orderBy(sql`${clientsTable.totalRevenue} DESC`).limit(5);

  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("default", { month: "short", year: "2-digit" });
    const monthStr = String(d.getMonth() + 1).padStart(2, "0");
    const yearStr = String(d.getFullYear());
    const [r] = await db.select({ total: sum(invoicesTable.totalAmount) }).from(invoicesTable)
      .where(sql`${invoicesTable.status} = 'paid' AND to_char(${invoicesTable.createdAt}, 'YYYY-MM') = ${yearStr + "-" + monthStr}`);
    const [e] = await db.select({ total: sum(expensesTable.amount) }).from(expensesTable)
      .where(sql`${expensesTable.date} LIKE ${yearStr + "-" + monthStr + "%"}`);
    months.push({ month: label, revenue: parseFloat(r.total ?? "0"), expenses: parseFloat(e.total ?? "0") });
  }

  res.json({
    totalRevenue: rev,
    totalExpenses: exp,
    netProfit: rev - exp,
    pendingPayments: parseFloat(pending.total ?? "0"),
    invoicesByStatus,
    monthlyData: months,
    topClients: topClients.map(c => ({ clientId: c.clientId, clientName: c.clientName, revenue: parseFloat(c.revenue ?? "0") })),
  });
});

// GET /api/reports/clients
router.get("/clients", async (_req, res) => {
  const [total] = await db.select({ count: count() }).from(clientsTable);
  const [active] = await db.select({ count: count() }).from(clientsTable).where(eq(clientsTable.status, "active"));
  const byIndustry = await db.select({ status: clientsTable.industry, count: count() }).from(clientsTable).groupBy(clientsTable.industry);
  const recent = await db.select().from(clientsTable).orderBy(sql`${clientsTable.createdAt} DESC`).limit(5);
  res.json({
    totalClients: total.count,
    activeClients: active.count,
    clientsByIndustry: byIndustry.map(r => ({ status: r.status ?? "Unknown", count: r.count })),
    recentClients: recent,
  });
});

// GET /api/reports/employees
router.get("/employees", async (_req, res) => {
  const [total] = await db.select({ count: count() }).from(employeesTable);
  const [active] = await db.select({ count: count() }).from(employeesTable).where(eq(employeesTable.status, "active"));
  const byDept = await db.select({ status: employeesTable.department, count: count() }).from(employeesTable).groupBy(employeesTable.department);
  const [salarySum] = await db.select({ total: sum(salaryRecordsTable.netSalary) }).from(salaryRecordsTable).where(eq(salaryRecordsTable.status, "paid"));
  const attendanceSummary = await db.select({ status: attendanceTable.status, count: count() }).from(attendanceTable).groupBy(attendanceTable.status);
  res.json({
    totalEmployees: total.count,
    activeEmployees: active.count,
    employeesByDepartment: byDept,
    totalSalaryExpense: parseFloat(salarySum.total ?? "0"),
    recentAttendance: attendanceSummary,
  });
});

// GET /api/reports/seo
router.get("/seo", async (_req, res) => {
  const [total] = await db.select({ count: count() }).from(seoProjectsTable);
  const [active] = await db.select({ count: count() }).from(seoProjectsTable).where(eq(seoProjectsTable.status, "active"));
  const [kwTotal] = await db.select({ count: count() }).from(keywordsTable);
  const [kwRanked] = await db.select({ count: count() }).from(keywordsTable).where(sql`${keywordsTable.currentRank} IS NOT NULL AND ${keywordsTable.currentRank} <= 10`);
  const [blTotal] = await db.select({ count: count() }).from(backlinksTable);
  const [blActive] = await db.select({ count: count() }).from(backlinksTable).where(eq(backlinksTable.status, "active"));
  const byStatus = await db.select({ status: seoProjectsTable.status, count: count() }).from(seoProjectsTable).groupBy(seoProjectsTable.status);
  res.json({
    totalProjects: total.count,
    activeProjects: active.count,
    totalKeywords: kwTotal.count,
    rankedKeywords: kwRanked.count,
    totalBacklinks: blTotal.count,
    activeBacklinks: blActive.count,
    projectsByStatus: byStatus,
  });
});

export default router;
