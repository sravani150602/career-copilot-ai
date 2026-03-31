import { Router, type IRouter } from "express";
import { db, jobs } from "@workspace/db";
import { eq, ilike, or, and, sql, desc, asc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/featured", async (req, res) => {
  try {
    const featured = await db
      .select()
      .from(jobs)
      .orderBy(desc(jobs.postedAt))
      .limit(6);
    res.json(featured);
  } catch (err) {
    req.log.error({ err }, "Error fetching featured jobs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { role, location, workMode, jobType, search, limit = "20", offset = "0" } = req.query as Record<string, string>;
    const limitNum = Math.min(parseInt(limit) || 20, 50);
    const offsetNum = parseInt(offset) || 0;

    const conditions = [];

    if (role) {
      conditions.push(ilike(jobs.title, `%${role}%`));
    }

    if (location) {
      conditions.push(ilike(jobs.location, `%${location}%`));
    }

    if (workMode && workMode !== "any") {
      conditions.push(eq(jobs.workMode, workMode as any));
    }

    if (jobType && jobType !== "any") {
      conditions.push(eq(jobs.jobType, jobType as any));
    }

    if (search) {
      conditions.push(
        or(
          ilike(jobs.title, `%${search}%`),
          ilike(jobs.company, `%${search}%`),
          ilike(jobs.description, `%${search}%`)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [jobList, countResult] = await Promise.all([
      db.select().from(jobs).where(whereClause).orderBy(desc(jobs.postedAt)).limit(limitNum).offset(offsetNum),
      db.select({ count: sql<number>`count(*)::int` }).from(jobs).where(whereClause),
    ]);

    const total = countResult[0]?.count ?? 0;

    res.json({
      jobs: jobList,
      total,
      hasMore: offsetNum + limitNum < total,
    });
  } catch (err) {
    req.log.error({ err }, "Error listing jobs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:jobId", async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      res.status(400).json({ error: "Invalid job ID" });
      return;
    }
    const job = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
    if (job.length === 0) {
      res.status(404).json({ error: "Job not found" });
      return;
    }
    res.json(job[0]);
  } catch (err) {
    req.log.error({ err }, "Error fetching job");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
