import { db } from "@workspace/db";
import {
  usersTable, leadsTable, clientsTable, projectsTable, tasksTable,
  employeesTable, invoicesTable, expensesTable, seoProjectsTable,
  keywordsTable, backlinksTable, domainsTable, ticketsTable,
  ticketRepliesTable, activityLogTable
} from "@workspace/db";
import { createHash } from "crypto";

const SECRET = process.env.SESSION_SECRET ?? "erp-secret";

function hashPassword(pw: string): string {
  return createHash("sha256").update(pw + SECRET).digest("hex");
}

async function seed() {
  console.log("Seeding database...");

  // Users
  const users = await db.insert(usersTable).values([
    { name: "Rakesh Saunr", email: "rakesh@rakeshsaunr.com", passwordHash: hashPassword("Admin123!"), role: "super_admin" },
    { name: "Admin User", email: "admin@rakeshsaunr.com", passwordHash: hashPassword("Admin123!"), role: "admin" },
    { name: "Priya Sharma", email: "priya@rakeshsaunr.com", passwordHash: hashPassword("Emp123!"), role: "employee" },
    { name: "Arjun Mehta", email: "arjun@rakeshsaunr.com", passwordHash: hashPassword("Emp123!"), role: "employee" },
    { name: "Sunita Patel", email: "sunita@rakeshsaunr.com", passwordHash: hashPassword("Emp123!"), role: "employee" },
    { name: "Vikram Singh", email: "vikram@rakeshsaunr.com", passwordHash: hashPassword("Emp123!"), role: "employee" },
    { name: "Client One", email: "client@techstartup.com", passwordHash: hashPassword("Client123!"), role: "client" },
  ]).returning();

  // Clients
  const clients = await db.insert(clientsTable).values([
    { companyName: "TechStartup Pvt Ltd", contactPerson: "Rohan Gupta", email: "rohan@techstartup.com", phone: "9876543210", address: "Mumbai, Maharashtra", gstNumber: "27AAAAA0000A1Z5", website: "https://techstartup.com", status: "active", industry: "Technology", totalProjects: 3, totalRevenue: "185000" },
    { companyName: "RetailHub Solutions", contactPerson: "Meena Joshi", email: "meena@retailhub.in", phone: "9876543211", address: "Pune, Maharashtra", gstNumber: "27BBBBB0000B1Z6", website: "https://retailhub.in", status: "active", industry: "Retail", totalProjects: 2, totalRevenue: "95000" },
    { companyName: "GreenAgro Exports", contactPerson: "Ramesh Patil", email: "ramesh@greenagro.in", phone: "9876543212", address: "Nashik, Maharashtra", website: "https://greenagro.in", status: "active", industry: "Agriculture", totalProjects: 1, totalRevenue: "45000" },
    { companyName: "EduLearn Online", contactPerson: "Kavita Rao", email: "kavita@edulearn.in", phone: "9876543213", address: "Bengaluru, Karnataka", gstNumber: "29CCCCC0000C1Z7", website: "https://edulearn.in", status: "active", industry: "Education", totalProjects: 2, totalRevenue: "72000" },
    { companyName: "HealthFirst Clinics", contactPerson: "Dr. Anil Kumar", email: "anil@healthfirst.in", phone: "9876543214", address: "Hyderabad, Telangana", status: "inactive", industry: "Healthcare", totalProjects: 1, totalRevenue: "28000" },
  ]).returning();

  // Leads
  await db.insert(leadsTable).values([
    { name: "Deepak Verma", email: "deepak@newecomm.in", phone: "9811111111", company: "NewEcomm", status: "qualified", source: "website", service: "ecommerce_website", budget: "80000", notes: "Needs full ecommerce portal with payment gateway", followUpDate: "2026-07-01", assignedTo: users[2].id },
    { name: "Sneha Kapoor", email: "sneha@fashionbrand.in", phone: "9822222222", company: "FashionBrand India", status: "proposal", source: "referral", service: "digital_marketing", budget: "30000", notes: "Running Meta ads for apparel brand", followUpDate: "2026-06-28", assignedTo: users[3].id },
    { name: "Amit Jain", email: "amit@logisticsco.in", phone: "9833333333", company: "LogisticsCo", status: "new", source: "instagram", service: "website_development", budget: "60000", notes: "Wants company website redesign", followUpDate: "2026-07-05", assignedTo: null },
    { name: "Pooja Nair", email: "pooja@beautystore.in", phone: "9844444444", company: "Beauty Store", status: "negotiation", source: "google_ads", service: "seo", budget: "20000", notes: "Monthly SEO package interest", followUpDate: "2026-06-30", assignedTo: users[2].id },
    { name: "Suresh Reddy", email: "suresh@realestate.in", phone: "9855555555", company: "Prime Properties", status: "won", source: "event", service: "software_development", budget: "150000", notes: "CRM software for property sales", followUpDate: null, assignedTo: users[4].id },
    { name: "Anita Desai", email: "anita@restaurant.in", phone: "9866666666", company: "Spice Garden", status: "lost", source: "cold_call", service: "graphic_design", budget: "15000", notes: "Went with another vendor", followUpDate: null, assignedTo: users[3].id },
    { name: "Rajesh Malhotra", email: "rajesh@consulting.in", phone: "9877777777", company: "BizConsult", status: "contacted", source: "linkedin", service: "website_development", budget: "45000", notes: "Corporate website and blog", followUpDate: "2026-07-10", assignedTo: users[5].id },
  ]).returning();

  // Projects
  const projects = await db.insert(projectsTable).values([
    { name: "TechStartup Website Redesign", description: "Complete redesign of company website with React", clientId: clients[0].id, status: "in_progress", priority: "high", startDate: "2026-05-01", endDate: "2026-07-31", budget: "85000", progress: 65, teamMembers: [String(users[2].id), String(users[3].id)], serviceType: "website_development" },
    { name: "TechStartup SEO Campaign", description: "6-month SEO campaign for tech keywords", clientId: clients[0].id, status: "in_progress", priority: "medium", startDate: "2026-04-01", endDate: "2026-09-30", budget: "60000", progress: 40, teamMembers: [String(users[4].id)], serviceType: "seo" },
    { name: "RetailHub E-Commerce Portal", description: "Full e-commerce platform with inventory management", clientId: clients[1].id, status: "planning", priority: "urgent", startDate: "2026-07-01", endDate: "2026-12-31", budget: "120000", progress: 10, teamMembers: [String(users[2].id), String(users[5].id)], serviceType: "software_development" },
    { name: "GreenAgro Export Website", description: "Static website showcasing products and exports", clientId: clients[2].id, status: "completed", priority: "low", startDate: "2026-02-01", endDate: "2026-05-01", budget: "45000", progress: 100, teamMembers: [String(users[3].id)], serviceType: "website_development" },
    { name: "EduLearn App Development", description: "Mobile-first learning management system", clientId: clients[3].id, status: "on_hold", priority: "high", startDate: "2026-03-01", endDate: "2026-08-31", budget: "90000", progress: 30, teamMembers: [String(users[2].id), String(users[4].id)], serviceType: "software_development" },
    { name: "RetailHub Digital Marketing", description: "Social media + Google Ads management", clientId: clients[1].id, status: "in_progress", priority: "medium", startDate: "2026-06-01", endDate: "2026-11-30", budget: "42000", progress: 20, teamMembers: [String(users[5].id)], serviceType: "digital_marketing" },
  ]).returning();

  // Tasks
  await db.insert(tasksTable).values([
    { title: "Design homepage mockup", projectId: projects[0].id, assignedTo: users[2].id, status: "done", priority: "high", dueDate: "2026-05-15", estimatedHours: "16" },
    { title: "Build React components", projectId: projects[0].id, assignedTo: users[2].id, status: "in_progress", priority: "high", dueDate: "2026-06-30", estimatedHours: "40" },
    { title: "SEO on-page optimization", projectId: projects[0].id, assignedTo: users[3].id, status: "in_progress", priority: "medium", dueDate: "2026-07-15", estimatedHours: "20" },
    { title: "Backend API integration", projectId: projects[0].id, assignedTo: users[3].id, status: "todo", priority: "high", dueDate: "2026-07-20", estimatedHours: "32" },
    { title: "QA testing", projectId: projects[0].id, assignedTo: null, status: "todo", priority: "medium", dueDate: "2026-07-28", estimatedHours: "16" },
    { title: "Keyword research report", projectId: projects[1].id, assignedTo: users[4].id, status: "done", priority: "high", dueDate: "2026-04-15", estimatedHours: "8" },
    { title: "On-page SEO audit", projectId: projects[1].id, assignedTo: users[4].id, status: "done", priority: "medium", dueDate: "2026-04-30", estimatedHours: "12" },
    { title: "Backlink outreach", projectId: projects[1].id, assignedTo: users[4].id, status: "in_progress", priority: "medium", dueDate: "2026-07-31", estimatedHours: "24" },
    { title: "E-Commerce database design", projectId: projects[2].id, assignedTo: users[2].id, status: "in_progress", priority: "urgent", dueDate: "2026-07-15", estimatedHours: "20" },
    { title: "UI wireframes", projectId: projects[2].id, assignedTo: users[5].id, status: "review", priority: "high", dueDate: "2026-07-10", estimatedHours: "24" },
  ]);

  // Employees
  await db.insert(employeesTable).values([
    { name: "Priya Sharma", email: "priya@rakeshsaunr.com", phone: "9800000001", department: "Development", designation: "Senior Web Developer", joiningDate: "2024-01-15", status: "active", salary: "55000", userId: users[2].id, address: "Mumbai, Maharashtra" },
    { name: "Arjun Mehta", email: "arjun@rakeshsaunr.com", phone: "9800000002", department: "Development", designation: "Full Stack Developer", joiningDate: "2024-03-10", status: "active", salary: "48000", userId: users[3].id, address: "Pune, Maharashtra" },
    { name: "Sunita Patel", email: "sunita@rakeshsaunr.com", phone: "9800000003", department: "SEO & Marketing", designation: "SEO Specialist", joiningDate: "2024-02-01", status: "active", salary: "42000", userId: users[4].id, address: "Thane, Maharashtra" },
    { name: "Vikram Singh", email: "vikram@rakeshsaunr.com", phone: "9800000004", department: "Design", designation: "UI/UX Designer", joiningDate: "2024-06-01", status: "active", salary: "40000", userId: users[5].id, address: "Navi Mumbai, Maharashtra" },
    { name: "Rekha Joshi", email: "rekha@rakeshsaunr.com", phone: "9800000005", department: "Sales", designation: "Business Development Executive", joiningDate: "2025-01-10", status: "active", salary: "35000", userId: null, address: "Mumbai, Maharashtra" },
  ]);

  // Invoices
  await db.insert(invoicesTable).values([
    { invoiceNumber: "INV-0001", clientId: clients[0].id, projectId: projects[0].id, description: "Website Redesign - Phase 1", amount: "42500", gstRate: "18", gstAmount: "7650", totalAmount: "50150", status: "paid", dueDate: "2026-06-01", paidDate: "2026-05-28", items: [{ name: "Design & Development", amount: 42500 }] },
    { invoiceNumber: "INV-0002", clientId: clients[0].id, projectId: projects[1].id, description: "SEO Services - April 2026", amount: "10000", gstRate: "18", gstAmount: "1800", totalAmount: "11800", status: "paid", dueDate: "2026-05-01", paidDate: "2026-04-29", items: [{ name: "Monthly SEO Package", amount: 10000 }] },
    { invoiceNumber: "INV-0003", clientId: clients[1].id, projectId: projects[2].id, description: "E-Commerce Portal - Initial Payment", amount: "60000", gstRate: "18", gstAmount: "10800", totalAmount: "70800", status: "sent", dueDate: "2026-07-15", items: [{ name: "Software Development - Advance", amount: 60000 }] },
    { invoiceNumber: "INV-0004", clientId: clients[3].id, projectId: projects[4].id, description: "EduLearn App - Design Phase", amount: "30000", gstRate: "18", gstAmount: "5400", totalAmount: "35400", status: "paid", dueDate: "2026-04-01", paidDate: "2026-04-05", items: [{ name: "Mobile App Design", amount: 30000 }] },
    { invoiceNumber: "INV-0005", clientId: clients[0].id, projectId: projects[0].id, description: "Website Redesign - Phase 2", amount: "42500", gstRate: "18", gstAmount: "7650", totalAmount: "50150", status: "overdue", dueDate: "2026-06-15", items: [{ name: "Development & Testing", amount: 42500 }] },
    { invoiceNumber: "INV-0006", clientId: clients[2].id, projectId: projects[3].id, description: "GreenAgro Website - Final Payment", amount: "22500", gstRate: "18", gstAmount: "4050", totalAmount: "26550", status: "paid", dueDate: "2026-05-10", paidDate: "2026-05-08", items: [{ name: "Website Development", amount: 22500 }] },
    { invoiceNumber: "INV-0007", clientId: clients[1].id, projectId: projects[5].id, description: "Digital Marketing - June 2026", amount: "7000", gstRate: "18", gstAmount: "1260", totalAmount: "8260", status: "draft", dueDate: "2026-07-30", items: [{ name: "Social Media Management", amount: 4000 }, { name: "Google Ads Management", amount: 3000 }] },
  ]);

  // Expenses
  await db.insert(expensesTable).values([
    { title: "Google Workspace Subscription", amount: "1800", category: "software", date: "2026-06-01", description: "Annual Google Workspace for team" },
    { title: "Canva Pro", amount: "4000", category: "software", date: "2026-06-01", description: "Annual Canva subscription for design team" },
    { title: "Office Rent - June", amount: "25000", category: "office", date: "2026-06-01", description: "Monthly office space rental" },
    { title: "Ahrefs SEO Tool", amount: "8000", category: "software", date: "2026-06-05", description: "Monthly Ahrefs subscription for SEO team" },
    { title: "Team Lunch", amount: "3500", category: "meals", date: "2026-06-10", description: "Monthly team outing" },
    { title: "Internet & Server Costs", amount: "5000", category: "utilities", date: "2026-06-01", description: "Monthly hosting and internet" },
    { title: "Figma Pro Plan", amount: "3200", category: "software", date: "2026-06-15", description: "Design tool subscription" },
    { title: "Office Supplies", amount: "2200", category: "supplies", date: "2026-06-18", description: "Stationery and peripherals" },
  ]);

  // SEO Projects
  const seoProjects = await db.insert(seoProjectsTable).values([
    { clientId: clients[0].id, websiteUrl: "https://techstartup.com", status: "active", startDate: "2026-04-01", targetKeywords: 30, rankedKeywords: 12, monthlyTraffic: 4500, domainAuthority: 24 },
    { clientId: clients[3].id, websiteUrl: "https://edulearn.in", status: "active", startDate: "2026-03-01", targetKeywords: 20, rankedKeywords: 8, monthlyTraffic: 2800, domainAuthority: 18 },
    { clientId: clients[2].id, websiteUrl: "https://greenagro.in", status: "completed", startDate: "2026-01-01", targetKeywords: 15, rankedKeywords: 13, monthlyTraffic: 1200, domainAuthority: 15 },
  ]).returning();

  // Keywords
  await db.insert(keywordsTable).values([
    { seoProjectId: seoProjects[0].id, keyword: "software development company Mumbai", currentRank: 8, previousRank: 15, searchVolume: 720, targetPage: "/services" },
    { seoProjectId: seoProjects[0].id, keyword: "web development agency India", currentRank: 5, previousRank: 9, searchVolume: 1200, targetPage: "/" },
    { seoProjectId: seoProjects[0].id, keyword: "React.js development India", currentRank: 12, previousRank: 20, searchVolume: 880, targetPage: "/react-development" },
    { seoProjectId: seoProjects[0].id, keyword: "IT services Mumbai startup", currentRank: 3, previousRank: 6, searchVolume: 480, targetPage: "/about" },
    { seoProjectId: seoProjects[1].id, keyword: "online learning platform India", currentRank: 14, previousRank: 22, searchVolume: 2400, targetPage: "/" },
    { seoProjectId: seoProjects[1].id, keyword: "e-learning courses affordable", currentRank: 7, previousRank: 12, searchVolume: 1100, targetPage: "/courses" },
  ]);

  // Backlinks
  await db.insert(backlinksTable).values([
    { seoProjectId: seoProjects[0].id, sourceUrl: "https://techblog.in/best-agencies", targetUrl: "https://techstartup.com", domainAuthority: 42, status: "active" },
    { seoProjectId: seoProjects[0].id, sourceUrl: "https://startupindia.net/resources", targetUrl: "https://techstartup.com/services", domainAuthority: 35, status: "active" },
    { seoProjectId: seoProjects[0].id, sourceUrl: "https://devforum.co.in/partners", targetUrl: "https://techstartup.com", domainAuthority: 28, status: "lost" },
    { seoProjectId: seoProjects[1].id, sourceUrl: "https://edureview.in/platforms", targetUrl: "https://edulearn.in", domainAuthority: 38, status: "active" },
  ]);

  // Domains
  await db.insert(domainsTable).values([
    { domainName: "techstartup.com", clientId: clients[0].id, registrar: "GoDaddy", expiryDate: "2027-03-15", status: "active", hostingProvider: "AWS", hostingExpiryDate: "2026-12-31", sslExpiry: "2026-09-15", sslStatus: "valid", notes: "Primary domain with AWS hosting" },
    { domainName: "retailhub.in", clientId: clients[1].id, registrar: "BigRock", expiryDate: "2026-08-20", status: "expiring_soon", hostingProvider: "DigitalOcean", hostingExpiryDate: "2026-08-20", sslExpiry: "2026-08-20", sslStatus: "expiring_soon", notes: "Renewal reminder sent" },
    { domainName: "greenagro.in", clientId: clients[2].id, registrar: "Namecheap", expiryDate: "2027-01-10", status: "active", hostingProvider: "Hostinger", hostingExpiryDate: "2027-01-10", sslExpiry: "2027-01-10", sslStatus: "valid", notes: "" },
    { domainName: "edulearn.in", clientId: clients[3].id, registrar: "GoDaddy", expiryDate: "2026-11-05", status: "active", hostingProvider: "AWS", hostingExpiryDate: "2027-11-05", sslExpiry: "2026-11-05", sslStatus: "valid", notes: "" },
    { domainName: "healthfirst.in", clientId: clients[4].id, registrar: "Reseller Club", expiryDate: "2026-07-01", status: "expiring_soon", hostingProvider: null, hostingExpiryDate: null, sslExpiry: "2026-07-01", sslStatus: "expiring_soon", notes: "Client unresponsive" },
    { domainName: "rakeshsaunr.com", clientId: null, registrar: "GoDaddy", expiryDate: "2028-06-01", status: "active", hostingProvider: "AWS", hostingExpiryDate: "2027-06-01", sslExpiry: "2026-12-01", sslStatus: "valid", notes: "Agency own domain" },
  ]);

  // Tickets
  const tickets = await db.insert(ticketsTable).values([
    { subject: "Website loading slowly on mobile", description: "The website loads in 8+ seconds on mobile. Need urgent optimization.", clientId: clients[0].id, assignedTo: users[2].id, status: "in_progress", priority: "high", category: "performance" },
    { subject: "Payment gateway not working on checkout", description: "Getting error 503 on checkout page when using Razorpay.", clientId: clients[1].id, assignedTo: users[3].id, status: "open", priority: "urgent", category: "bug" },
    { subject: "Need new landing page for product launch", description: "Launch is next month, need a conversion-focused landing page.", clientId: clients[3].id, assignedTo: users[5].id, status: "open", priority: "medium", category: "design" },
    { subject: "SSL certificate renewal inquiry", description: "Will you handle SSL renewal for our domain?", clientId: clients[2].id, assignedTo: null, status: "resolved", priority: "low", category: "hosting" },
    { subject: "Monthly SEO report not received", description: "April SEO report is overdue. Please send ASAP.", clientId: clients[0].id, assignedTo: users[4].id, status: "closed", priority: "medium", category: "reporting" },
  ]).returning();

  // Ticket Replies
  await db.insert(ticketRepliesTable).values([
    { ticketId: tickets[0].id, message: "We've identified the issue — unoptimized images and no lazy loading. Working on the fix.", isInternal: false, authorId: users[2].id, authorName: "Priya Sharma" },
    { ticketId: tickets[0].id, message: "Internal note: Will also enable caching and CDN for this client.", isInternal: true, authorId: users[1].id, authorName: "Admin User" },
    { ticketId: tickets[3].id, message: "Yes, we handle SSL renewal. We'll renew it 30 days before expiry automatically.", isInternal: false, authorId: users[1].id, authorName: "Admin User" },
    { ticketId: tickets[4].id, message: "Report sent to your email. Apologies for the delay.", isInternal: false, authorId: users[4].id, authorName: "Sunita Patel" },
  ]);

  // Activity Log
  await db.insert(activityLogTable).values([
    { type: "client", description: "New client added: TechStartup Pvt Ltd", entityId: clients[0].id },
    { type: "project", description: "Project started: TechStartup Website Redesign", entityId: projects[0].id },
    { type: "invoice", description: "Invoice paid: INV-0001 — ₹50,150", entityId: 1 },
    { type: "lead", description: "Lead qualified: Deepak Verma (NewEcomm)", entityId: 1 },
    { type: "ticket", description: "Urgent ticket opened: Payment gateway not working", entityId: tickets[1].id },
    { type: "project", description: "Project completed: GreenAgro Export Website", entityId: projects[3].id },
    { type: "payment", description: "Payment received for INV-0006 — ₹26,550", entityId: 6 },
    { type: "employee", description: "New employee added: Vikram Singh", entityId: 4 },
  ]);

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((e) => {
  console.error("Seed error:", e);
  process.exit(1);
});
