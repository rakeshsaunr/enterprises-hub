import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import leadsRouter from "./leads";
import clientsRouter from "./clients";
import projectsRouter from "./projects";
import tasksRouter from "./tasks";
import employeesRouter from "./employees";
import invoicesRouter from "./invoices";
import expensesRouter from "./expenses";
import seoRouter from "./seo";
import domainsRouter from "./domains";
import ticketsRouter from "./tickets";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/dashboard", dashboardRouter);
router.use("/leads", leadsRouter);
router.use("/clients", clientsRouter);
router.use("/projects", projectsRouter);
router.use("/tasks", tasksRouter);
router.use("/employees", employeesRouter);
router.use("/invoices", invoicesRouter);
router.use("/expenses", expensesRouter);
router.use("/seo-projects", seoRouter);
router.use("/domains", domainsRouter);
router.use("/tickets", ticketsRouter);
router.use("/reports", reportsRouter);

export default router;
