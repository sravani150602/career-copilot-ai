import { Router, type IRouter } from "express";
import { db, applications, jobMatches, resumeProfiles } from "@workspace/db";
import { sql, desc, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/summary", async (req, res) => {
  try {
    const [appStats] = await db.select({
      total: sql<number>`count(*)::int`,
      saved: sql<number>`count(*) filter (where status = 'saved')::int`,
      applied: sql<number>`count(*) filter (where status = 'applied')::int`,
      interviews: sql<number>`count(*) filter (where status = 'interview')::int`,
      offers: sql<number>`count(*) filter (where status = 'offer')::int`,
    }).from(applications);

    const [matchStats] = await db.select({
      total: sql<number>`count(*)::int`,
      avgScore: sql<number>`coalesce(avg(score)::int, 0)`,
    }).from(jobMatches);

    const recentApplications = await db
      .select({
        type: sql<string>`'application'`,
        description: sql<string>`'Application updated'`,
        createdAt: applications.updatedAt,
      })
      .from(applications)
      .orderBy(desc(applications.updatedAt))
      .limit(5);

    const statusCounts = await db
      .select({
        status: applications.status,
        count: sql<number>`count(*)::int`,
      })
      .from(applications)
      .groupBy(applications.status);

    const [resume] = await db.select().from(resumeProfiles).limit(1);
    const topMatchedSkills = resume?.skills?.slice(0, 5) || [];

    res.json({
      totalMatches: matchStats?.total ?? 0,
      savedJobs: appStats?.saved ?? 0,
      appliedJobs: appStats?.applied ?? 0,
      interviews: appStats?.interviews ?? 0,
      offers: appStats?.offers ?? 0,
      avgMatchScore: matchStats?.avgScore ?? 0,
      topMatchedSkills,
      recentActivity: recentApplications,
      applicationsByStatus: statusCounts,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching dashboard summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/skill-gaps", async (req, res) => {
  try {
    const matches = await db.select({ missingSkills: jobMatches.missingSkills }).from(jobMatches);

    const skillCount: Record<string, number> = {};
    for (const match of matches) {
      for (const skill of match.missingSkills || []) {
        skillCount[skill] = (skillCount[skill] || 0) + 1;
      }
    }

    const gaps = Object.entries(skillCount)
      .map(([skill, count]) => ({ skill, count, category: null as string | null }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);

    res.json(gaps);
  } catch (err) {
    req.log.error({ err }, "Error fetching skill gaps");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
