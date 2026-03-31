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

    const client = openai;
    const response = await client.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: `You are a senior technical interviewer. Generate realistic interview preparation for a candidate. Return ONLY valid JSON:
{
  "technicalQuestions": [
    { "question": "string", "hint": "string or null", "difficulty": "easy|medium|hard" }
  ],
  "behavioralQuestions": [
    { "question": "string", "hint": "string or null", "difficulty": "easy|medium|hard" }
  ],
  "topicsToStudy": ["list of specific topics/concepts to review"],
  "companyInsights": "2-3 sentences about what to know about the company and culture for the interview"
}
Generate 5 technical and 4 behavioral questions.`
        },
        {
          role: "user",
          content: `Job: ${job.title} at ${job.company}
Requirements: ${(job.requirements || []).join(", ")}
Description: ${job.description.slice(0, 1500)}

${resume ? `Candidate skills: ${(resume.skills || []).join(", ")}
Experience: ${resume.experience?.map(e => `${e.title} at ${e.company}`).join(", ") || "None"}` : "No resume provided"}`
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
      technicalQuestions: result.technicalQuestions || [],
      behavioralQuestions: result.behavioralQuestions || [],
      topicsToStudy: result.topicsToStudy || [],
      companyInsights: result.companyInsights || "",
    });
  } catch (err) {
    req.log.error({ err }, "Error generating interview prep");
    res.status(500).json({ error: "Failed to generate interview preparation" });
  }
});

export default router;
