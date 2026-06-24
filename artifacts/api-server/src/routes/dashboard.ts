import { Router } from "express";
import { db } from "@workspace/db";
import {
  leadsTable, clientsTable, projectsTable, invoicesTable, expensesTable,
  seoProjectsTable, ticketsTable, employeesTable, activityLogTable
} from "@workspace/db";
import { sql, count, sum } from "drizzle-orm";

const router = Router();

// GET /api/dashboard/stats
router.get("/stats", async (_req, res) => {
  const [leadCount] = await db.select({ count: count() }).from(leadsTable);
  const [clientCount] = await db.select({ count: count() }).from(clientsTable);
  const [activeProjects] = await db.select({ count: count() }).from(projectsTable).where(sql`${projectsTable.status} = 'in_progress'`);
  const [totalRevenue] = await db.select({ total: sum(invoicesTable.totalAmount) }).from(invoicesTable).where(sql`${invoicesTable.status} = 'paid'`);
  const [pendingPayments] = await db.select({ total: sum(invoicesTable.totalAmount) }).from(invoicesTable).where(sql`${invoicesTable.status} IN ('sent', 'overdue')`);
  const [seoCount] = await db.select({ count: count() }).from(seoProjectsTable).where(sql`${seoProjectsTable.status} = 'active'`);
  const [openTickets] = await db.select({ count: count() }).from(ticketsTable).where(sql`${ticketsTable.status} IN ('open', 'in_progress')`);
  const [empCount] = await db.select({ count: count() }).from(employeesTable).where(sql`${employeesTable.status} = 'active'`);

  res.json({
    totalLeads: leadCount.count,
    totalClients: clientCount.count,
    activeProjects: activeProjects.count,
    totalRevenue: parseFloat(totalRevenue.total ?? "0"),
    pendingPayments: parseFloat(pendingPayments.total ?? "0"),
    seoProjects: seoCount.count,
    openTickets: openTickets.count,
    totalEmployees: empCount.count,
  });
});

// GET /api/dashboard/revenue-chart
router.get("/revenue-chart", async (_req, res) => {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("default", { month: "short", year: "2-digit" });
    const monthStr = String(d.getMonth() + 1).padStart(2, "0");
    const yearStr = String(d.getFullYear());
    const [rev] = await db.select({ total: sum(invoicesTable.totalAmount) }).from(invoicesTable)
      .where(sql`${invoicesTable.status} = 'paid' AND to_char(${invoicesTable.createdAt}, 'YYYY-MM') = ${yearStr + "-" + monthStr}`);
    const [exp] = await db.select({ total: sum(expensesTable.amount) }).from(expensesTable)
      .where(sql`${expensesTable.date} LIKE ${yearStr + "-" + monthStr + "%"}`);
    months.push({
      month: label,
      revenue: parseFloat(rev.total ?? "0"),
      expenses: parseFloat(exp.total ?? "0"),
    });
  }
  res.json(months);
});

// GET /api/dashboard/recent-activity
router.get("/recent-activity", async (_req, res) => {
  const activities = await db.select().from(activityLogTable).orderBy(sql`${activityLogTable.createdAt} DESC`).limit(10);
  res.json(activities);
});

// GET /api/dashboard/project-status
router.get("/project-status", async (_req, res) => {
  const result = await db.select({
    status: projectsTable.status,
    count: count(),
  }).from(projectsTable).groupBy(projectsTable.status);
  res.json(result);
});

export default router;
