import { pgTable, serial, text, integer, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location"),
  workMode: text("work_mode").$type<"remote" | "hybrid" | "onsite">(),
  jobType: text("job_type").$type<"full-time" | "internship" | "part-time">(),
  description: text("description").notNull(),
  requirements: text("requirements").array().notNull().default([]),
  preferredSkills: text("preferred_skills").array().notNull().default([]),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  source: text("source"),
  applyUrl: text("apply_url"),
  companyLogo: text("company_logo"),
  postedAt: timestamp("posted_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("jobs_title_idx").on(table.title),
  index("jobs_company_idx").on(table.company),
  index("jobs_work_mode_idx").on(table.workMode),
  index("jobs_job_type_idx").on(table.jobType),
]);

export const insertJobSchema = createInsertSchema(jobs).omit({ id: true, createdAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;
