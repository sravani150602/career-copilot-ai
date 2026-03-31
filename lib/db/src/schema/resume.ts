import { pgTable, serial, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const educationSchema = z.object({
  institution: z.string(),
  degree: z.string().nullish(),
  field: z.string().nullish(),
  graduationYear: z.string().nullish(),
  gpa: z.string().nullish(),
});

export const workExperienceSchema = z.object({
  company: z.string(),
  title: z.string(),
  startDate: z.string().nullish(),
  endDate: z.string().nullish(),
  description: z.string().nullish(),
  bullets: z.array(z.string()).default([]),
});

export const projectSchema = z.object({
  name: z.string(),
  description: z.string().nullish(),
  technologies: z.array(z.string()).default([]),
  url: z.string().nullish(),
});

export const resumeProfiles = pgTable("resume_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  summary: text("summary"),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  education: jsonb("education").$type<z.infer<typeof educationSchema>[]>().notNull().default([]),
  experience: jsonb("experience").$type<z.infer<typeof workExperienceSchema>[]>().notNull().default([]),
  projects: jsonb("projects").$type<z.infer<typeof projectSchema>[]>().notNull().default([]),
  targetRole: text("target_role"),
  rawText: text("raw_text"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertResumeProfileSchema = createInsertSchema(resumeProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertResumeProfile = z.infer<typeof insertResumeProfileSchema>;
export type ResumeProfile = typeof resumeProfiles.$inferSelect;
