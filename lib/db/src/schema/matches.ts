import { pgTable, serial, integer, text, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { jobs } from "./jobs";
import { resumeProfiles } from "./resume";

export const jobMatches = pgTable("job_matches", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  resumeId: integer("resume_id").notNull().references(() => resumeProfiles.id, { onDelete: "cascade" }),
  score: integer("score").notNull(),
  matchedSkills: jsonb("matched_skills").$type<string[]>().notNull().default([]),
  missingSkills: jsonb("missing_skills").$type<string[]>().notNull().default([]),
  strengths: jsonb("strengths").$type<string[]>().notNull().default([]),
  recommendation: text("recommendation").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("job_matches_job_resume_idx").on(table.jobId, table.resumeId),
]);

export const insertJobMatchSchema = createInsertSchema(jobMatches).omit({ id: true, createdAt: true });
export type InsertJobMatch = z.infer<typeof insertJobMatchSchema>;
export type JobMatch = typeof jobMatches.$inferSelect;
