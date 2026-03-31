import { useParams, Link } from "wouter";
import { useGetJob, useGetJobMatch, useCreateApplication } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Building, MapPin, Briefcase, ExternalLink, Bookmark, CheckCircle2, AlertCircle, FileEdit, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function JobDetailPage() {
  const { id } = useParams();
  const jobId = parseInt(id || "0", 10);
  const { toast } = useToast();

  const { data: job, isLoading: jobLoading } = useGetJob(jobId, {
    query: { enabled: !!jobId, queryKey: ["/api/jobs", jobId] }
  });

  const { data: match, isLoading: matchLoading } = useGetJobMatch(jobId, {
    query: { enabled: !!jobId, queryKey: ["/api/match", jobId] }
  });

  const saveApplication = useCreateApplication();

  if (jobLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-40 w-full" />
        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="md:col-span-2 h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!job) {
    return <div className="p-8 text-center text-destructive">Job not found</div>;
  }

  const handleSave = () => {
    saveApplication.mutate(
      { data: { jobId, status: "saved" } },
      {
        onSuccess: () => {
          toast({ title: "Job Saved", description: "Added to your tracker." });
        }
      }
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20">
      <Link href="/jobs" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-2">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to jobs
      </Link>

      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between bg-card p-6 rounded-2xl border shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-xl bg-secondary border flex items-center justify-center flex-shrink-0">
            {job.companyLogo ? (
              <img src={job.companyLogo} alt={job.company} className="w-full h-full object-cover rounded-xl" />
            ) : (
              <Building className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-primary">{job.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-muted-foreground">
              <span className="flex items-center font-medium text-foreground">
                <Building className="w-4 h-4 mr-1" /> {job.company}
              </span>
              {job.location && (
                <span className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" /> {job.location}
                </span>
              )}
              {job.workMode && (
                <span className="flex items-center capitalize">
                  <Briefcase className="w-4 h-4 mr-1" /> {job.workMode}
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <Button variant="outline" size="lg" className="flex-1 md:flex-none" onClick={handleSave} disabled={saveApplication.isPending}>
            <Bookmark className="w-4 h-4 mr-2" /> Save Role
          </Button>
          <Button size="lg" className="flex-1 md:flex-none" asChild>
            <a href={job.applyUrl || "#"} target="_blank" rel="noreferrer">
              Apply Now <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>About the Role</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose dark:prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {job.description}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-accent bg-accent/5 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-accent"></div>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">AI Fit Analysis</CardTitle>
              <CardDescription>Based on your uploaded resume</CardDescription>
            </CardHeader>
            <CardContent>
              {matchLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : match ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4 border-accent/20">
                      <svg className="absolute w-full h-full -rotate-90">
                        <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted opacity-20" />
                        <circle 
                          cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="8" 
                          strokeDasharray={`${(match.score / 100) * 226} 226`}
                          className="text-accent transition-all duration-1000 ease-out" 
                        />
                      </svg>
                      <span className="text-2xl font-bold font-mono">{match.score}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm text-foreground/80 leading-snug">
                        {match.score > 80 ? "Strong match! You should definitely apply." : 
                         match.score > 60 ? "Good match. Optimize your resume to stand out." : 
                         "Stretch role. Focus on highlighting transferable skills."}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold flex items-center"><CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" /> Matched Skills</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {match.matchedSkills.map(s => <Badge key={s} variant="secondary" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20">{s}</Badge>)}
                    </div>
                  </div>

                  {match.missingSkills.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <h4 className="text-sm font-semibold flex items-center"><AlertCircle className="w-4 h-4 mr-2 text-amber-500" /> Missing Skills</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {match.missingSkills.map(s => <Badge key={s} variant="outline" className="text-amber-600 dark:text-amber-400 border-amber-500/30">{s}</Badge>)}
                      </div>
                    </div>
                  )}
                  
                  <div className="pt-4 flex flex-col gap-3">
                    <Link href={`/resume/optimize/${job.id}`}>
                      <Button variant="default" className="w-full gap-2">
                        <FileEdit className="w-4 h-4" /> Optimize Resume for Role
                      </Button>
                    </Link>
                    <Link href={`/interview/${job.id}`}>
                      <Button variant="secondary" className="w-full gap-2 bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20">
                        <MessageSquare className="w-4 h-4" /> Generate Interview Prep
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground mb-4">Upload a resume to see your match score and personalized insights.</p>
                  <Link href="/resume">
                    <Button size="sm" variant="outline">Upload Resume</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Required Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {job.requirements.map((req, i) => (
                  <Badge key={i} variant="secondary" className="font-normal">{req}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
