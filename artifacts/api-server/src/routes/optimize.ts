import { Router, type IRouter } from "express";
import { db, jobs, resumeProfiles } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/", async (req, res) => {
  try {
    const { jobId } = req.body as { jobId: number };
    if (!jobId) {
      res.status(400).json({ error: "jobId is required" });
      return;
    }

    const [job] = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
    if (!job) {
      res.status(404).json({ error: "Job not found" });
      return;
    }

    const [resume] = await db.select().from(resumeProfiles).limit(1);
    if (!resume) {
      res.status(404).json({ error: "No resume found. Please upload your resume first." });
      return;
    }

    const bullets = resume.experience?.flatMap(e => e.bullets || []) || [];

    const client = openai;
    const response = await client.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: `You are an expert resume optimizer. Given a job description and resume bullet points, improve each bullet for maximum impact at this specific company. Return ONLY valid JSON:
{
  "improvedBullets": [
    { "original": "string", "improved": "string", "reason": "brief explanation" }
  ],
  "keywordsToAdd": ["list of important keywords from job description missing from resume"],
  "summary": "2-3 sentence overall assessment of how to optimize the resume for this role"
}`
        },
        {
          role: "user",
          content: `Job: ${job.title} at ${job.company}
Requirements: ${(job.requirements || []).join(", ")}
Preferred: ${(job.preferredSkills || []).join(", ")}
Description: ${job.description.slice(0, 1500)}

Resume candidate skills: ${(resume.skills || []).join(", ")}
Resume bullet points:
${bullets.slice(0, 10).map((b, i) => `${i + 1}. ${b}`).join("\n")}

Improve these bullets to target this specific role.`
        }
      ],
      max_completion_tokens: 2000,
      response_format: { type: "json_object" }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No AI response");
    const result = JSON.parse(content);

    res.json({
      jobId,
      jobTitle: job.title,
      company: job.company,
      improvedBullets: result.improvedBullets || [],
      keywordsToAdd: result.keywordsToAdd || [],
      summary: result.summary || "",
    });
  } catch (err) {
    req.log.error({ err }, "Error optimizing resume");
    res.status(500).json({ error: "Failed to generate optimization suggestions" });
  }
});

export default router;
