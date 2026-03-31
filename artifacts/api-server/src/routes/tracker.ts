import { Router, type IRouter } from "express";
import { db, applications, jobs } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const results = await db
      .select({
        id: applications.id,
        jobId: applications.jobId,
        status: applications.status,
        notes: applications.notes,
        appliedAt: applications.appliedAt,
        createdAt: applications.createdAt,
        updatedAt: applications.updatedAt,
        job: {
          id: jobs.id,
          title: jobs.title,
          company: jobs.company,
          location: jobs.location,
          workMode: jobs.workMode,
          jobType: jobs.jobType,
          description: jobs.description,
          requirements: jobs.requirements,
          preferredSkills: jobs.preferredSkills,
          salaryMin: jobs.salaryMin,
          salaryMax: jobs.salaryMax,
          source: jobs.source,
          applyUrl: jobs.applyUrl,
          companyLogo: jobs.companyLogo,
          postedAt: jobs.postedAt,
          createdAt: jobs.createdAt,
        }
      })
      .from(applications)
      .leftJoin(jobs, eq(applications.jobId, jobs.id))
      .orderBy(desc(applications.updatedAt));

    res.json(results);
  } catch (err) {
    req.log.error({ err }, "Error listing applications");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { jobId, status = "saved", notes } = req.body as { jobId: number; status?: string; notes?: string };

    if (!jobId) {
      res.status(400).json({ error: "jobId is required" });
      return;
    }

    const [existing] = await db
      .select()
      .from(applications)
      .where(eq(applications.jobId, jobId))
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(applications)
        .set({ status: status as any, notes: notes || existing.notes, updatedAt: new Date() })
        .where(eq(applications.id, existing.id))
        .returning();

      const [withJob] = await db
        .select({
          id: applications.id, jobId: applications.jobId, status: applications.status,
          notes: applications.notes, appliedAt: applications.appliedAt,
          createdAt: applications.createdAt, updatedAt: applications.updatedAt,
          job: jobs
        })
        .from(applications)
        .leftJoin(jobs, eq(applications.jobId, jobs.id))
        .where(eq(applications.id, updated.id));
      res.status(201).json(withJob);
      return;
    }

    const [created] = await db
      .insert(applications)
      .values({ jobId, status: status as any, notes: notes || null })
      .returning();

    const [withJob] = await db
      .select({
        id: applications.id, jobId: applications.jobId, status: applications.status,
        notes: applications.notes, appliedAt: applications.appliedAt,
        createdAt: applications.createdAt, updatedAt: applications.updatedAt,
        job: jobs
      })
      .from(applications)
      .leftJoin(jobs, eq(applications.jobId, jobs.id))
      .where(eq(applications.id, created.id));

    res.status(201).json(withJob);
  } catch (err) {
    req.log.error({ err }, "Error creating application");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:applicationId", async (req, res) => {
  try {
    const applicationId = parseInt(req.params.applicationId);
    if (isNaN(applicationId)) {
      res.status(400).json({ error: "Invalid application ID" });
      return;
    }

    const { status, notes } = req.body as { status?: string; notes?: string };
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (status !== undefined) {
      updates.status = status;
      if (status === "applied") updates.appliedAt = new Date();
    }
    if (notes !== undefined) updates.notes = notes;

    const [updated] = await db
      .update(applications)
      .set(updates)
      .where(eq(applications.id, applicationId))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Application not found" });
      return;
    }

    const [withJob] = await db
      .select({
        id: applications.id, jobId: applications.jobId, status: applications.status,
        notes: applications.notes, appliedAt: applications.appliedAt,
        createdAt: applications.createdAt, updatedAt: applications.updatedAt,
        job: jobs
      })
      .from(applications)
      .leftJoin(jobs, eq(applications.jobId, jobs.id))
      .where(eq(applications.id, updated.id));

    res.json(withJob);
  } catch (err) {
    req.log.error({ err }, "Error updating application");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:applicationId", async (req, res) => {
  try {
    const applicationId = parseInt(req.params.applicationId);
    if (isNaN(applicationId)) {
      res.status(400).json({ error: "Invalid application ID" });
      return;
    }

    await db.delete(applications).where(eq(applications.id, applicationId));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting application");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
