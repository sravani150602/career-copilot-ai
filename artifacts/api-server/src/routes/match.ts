import { Router, type IRouter } from "express";
import { db, jobs, resumeProfiles, jobMatches } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

async function computeMatch(resume: typeof resumeProfiles.$inferSelect, job: typeof jobs.$inferSelect) {
  const client = openai;

  const resumeSkills = resume.skills || [];
  const jobRequirements = job.requirements || [];
  const preferredSkills = job.preferredSkills || [];

  const allJobSkills = [...jobRequirements, ...preferredSkills];

  const lowerResumeSkills = resumeSkills.map(s => s.toLowerCase());
  const matched = allJobSkills.filter(s => lowerResumeSkills.some(rs => rs.includes(s.toLowerCase()) || s.toLowerCase().includes(rs)));
  const missing = jobRequirements.filter(s => !lowerResumeSkills.some(rs => rs.includes(s.toLowerCase()) || s.toLowerCase().includes(rs)));

  const keywordScore = allJobSkills.length > 0 ? Math.round((matched.length / allJobSkills.length) * 60) : 30;

  const response = await client.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      {
        role: "system",
        content: `You are a career advisor. Analyze the candidate's fit for a job. Return ONLY valid JSON:
{
  "aiScore": number (0-40, additional AI score on top of keyword matching),
  "strengths": ["3 specific strengths of this candidate for this role"],
  "recommendation": "2-3 sentence paragraph explaining why this job is/isn't a good fit and what the candidate should focus on"
}`
      },
      {
        role: "user",
        content: `Candidate skills: ${resumeSkills.join(", ")}
Experience: ${resume.experience?.map(e => `${e.title} at ${e.company}`).join(", ") || "None"}
Education: ${resume.education?.map(e => `${e.degree || "Degree"} in ${e.field || "Field"} from ${e.institution}`).join(", ") || "None"}
Projects: ${resume.projects?.map(p => `${p.name} (${p.technologies?.join(", ") || ""})`).join(", ") || "None"}

Job: ${job.title} at ${job.company}
Requirements: ${jobRequirements.join(", ")}
Preferred: ${preferredSkills.join(", ")}
Description: ${job.description.slice(0, 1000)}

Already matched skills: ${matched.join(", ")}
Missing skills: ${missing.join(", ")}`
      }
    ],
    max_completion_tokens: 600,
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No AI response");
  const aiResult = JSON.parse(content);

  const totalScore = Math.min(100, keywordScore + (aiResult.aiScore || 20));

  return {
    score: totalScore,
    matchedSkills: matched,
    missingSkills: missing,
    strengths: aiResult.strengths || [],
    recommendation: aiResult.recommendation || "Good fit for your background.",
  };
}

router.get("/:jobId", async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      res.status(400).json({ error: "Invalid job ID" });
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

    const cachedMatch = await db.select().from(jobMatches)
      .where(and(eq(jobMatches.jobId, jobId), eq(jobMatches.resumeId, resume.id)))
      .limit(1);

    if (cachedMatch.length > 0) {
      res.json({ ...cachedMatch[0], cached: true });
      return;
    }

    const matchResult = await computeMatch(resume, job);

    const [savedMatch] = await db.insert(jobMatches).values({
      jobId,
      resumeId: resume.id,
      score: matchResult.score,
      matchedSkills: matchResult.matchedSkills,
      missingSkills: matchResult.missingSkills,
      strengths: matchResult.strengths,
      recommendation: matchResult.recommendation,
    }).returning();

    res.json({ ...savedMatch, cached: false });
  } catch (err) {
    req.log.error({ err }, "Error computing job match");
    res.status(500).json({ error: "Failed to compute job match" });
  }
});

export default router;
