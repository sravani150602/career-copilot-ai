import { Router, type IRouter } from "express";
import multer from "multer";
import { db, resumeProfiles } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { desc, eq } from "drizzle-orm";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

async function parseResumeWithAI(text: string) {
  const client = openai;
  const response = await client.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      {
        role: "system",
        content: `You are a resume parser. Extract structured information from the resume text and return ONLY valid JSON with this exact structure:
{
  "name": "string",
  "email": "string or null",
  "phone": "string or null",
  "summary": "string or null",
  "targetRole": "string or null (infer from experience/skills)",
  "skills": ["array of skill strings"],
  "education": [{ "institution": "string", "degree": "string or null", "field": "string or null", "graduationYear": "string or null", "gpa": "string or null" }],
  "experience": [{ "company": "string", "title": "string", "startDate": "string or null", "endDate": "string or null", "description": "string or null", "bullets": ["array of bullet points"] }],
  "projects": [{ "name": "string", "description": "string or null", "technologies": ["array"], "url": "string or null" }]
}`
      },
      { role: "user", content: `Parse this resume:\n\n${text.slice(0, 8000)}` }
    ],
    max_completion_tokens: 2000,
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");
  return JSON.parse(content);
}

router.get("/", async (req, res) => {
  try {
    const profiles = await db.select().from(resumeProfiles).orderBy(desc(resumeProfiles.updatedAt)).limit(1);
    if (profiles.length === 0) {
      res.status(404).json({ error: "No resume found" });
      return;
    }
    res.json(profiles[0]);
  } catch (err) {
    req.log.error({ err }, "Error fetching resume");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    const fileBuffer = req.file.buffer;
    let rawText = "";

    if (req.file.mimetype === "application/pdf" || req.file.originalname.endsWith(".pdf")) {
      try {
        const pdfParse = await import("pdf-parse");
        const data = await pdfParse.default(fileBuffer);
        rawText = data.text;
      } catch {
        rawText = fileBuffer.toString("utf-8");
      }
    } else {
      rawText = fileBuffer.toString("utf-8");
    }

    if (!rawText.trim()) {
      res.status(400).json({ error: "Could not extract text from file" });
      return;
    }

    const parsed = await parseResumeWithAI(rawText);

    const existing = await db.select().from(resumeProfiles).limit(1);
    let profile;

    const profileData = {
      name: parsed.name || "Unknown",
      email: parsed.email || null,
      phone: parsed.phone || null,
      summary: parsed.summary || null,
      targetRole: parsed.targetRole || null,
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      education: Array.isArray(parsed.education) ? parsed.education : [],
      experience: Array.isArray(parsed.experience) ? parsed.experience : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      rawText: rawText.slice(0, 10000),
    };

    if (existing.length > 0) {
      const [updated] = await db
        .update(resumeProfiles)
        .set({ ...profileData, updatedAt: new Date() })
        .where(eq(resumeProfiles.id, existing[0].id))
        .returning();
      profile = updated;
    } else {
      const [created] = await db
        .insert(resumeProfiles)
        .values(profileData)
        .returning();
      profile = created;
    }

    res.json(profile);
  } catch (err) {
    req.log.error({ err }, "Error uploading resume");
    res.status(500).json({ error: "Failed to parse resume. Please try a different file." });
  }
});

export default router;
