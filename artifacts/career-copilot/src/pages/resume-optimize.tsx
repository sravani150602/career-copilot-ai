import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useOptimizeResume, useGetJob } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Wand2, CheckCircle2, ArrowRight, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function OptimizePage() {
  const { jobId: jobIdStr } = useParams();
  const jobId = parseInt(jobIdStr || "0", 10);
  const { toast } = useToast();
  
  const { data: job } = useGetJob(jobId, {
    query: { enabled: !!jobId, queryKey: ["/api/jobs", jobId] }
  });

  const optimizeMutation = useOptimizeResume();
  const [hasOptimized, setHasOptimized] = useState(false);

  useEffect(() => {
    if (jobId && !hasOptimized && !optimizeMutation.isPending && !optimizeMutation.isSuccess && !optimizeMutation.isError) {
      optimizeMutation.mutate(
        { data: { jobId } },
        {
          onSuccess: () => setHasOptimized(true),
          onError: () => {
            toast({
              variant: "destructive",
              title: "Optimization Failed",
              description: "Could not generate resume improvements."
            });
          }
        }
      );
    }
  }, [jobId, hasOptimized, optimizeMutation, toast]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20">
      <Link href={`/jobs/${jobId}`} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-2">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to job
      </Link>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary flex items-center">
            <Wand2 className="w-8 h-8 mr-3 text-accent" /> Resume Optimizer
          </h1>
          <p className="text-muted-foreground mt-1">
            Tailoring your experience for <span className="font-medium text-foreground">{job?.company || "this role"}</span>
          </p>
        </div>
      </div>

      {optimizeMutation.isPending || (!hasOptimized && !optimizeMutation.isError) ? (
        <Card className="border-accent bg-accent/5">
          <CardContent className="p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 relative">
              <div className="absolute inset-0 border-4 border-accent/20 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div>
              <h3 className="text-xl font-bold">Analyzing your experience...</h3>
              <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                We're comparing your resume against the job description to find the most impactful ways to frame your experience.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : optimizeMutation.isError ? (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-12 text-center">
            <p className="text-destructive font-medium mb-4">Something went wrong while generating suggestions.</p>
            <Button onClick={() => optimizeMutation.mutate({ data: { jobId } })}>Try Again</Button>
          </CardContent>
        </Card>
      ) : optimizeMutation.data ? (
        <div className="space-y-8">
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Bullet Improvements</CardTitle>
                <CardDescription>Update these points on your resume to better match the role requirements.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {optimizeMutation.data.improvedBullets.length === 0 ? (
                  <p className="text-muted-foreground">Your resume already looks highly optimized for this role!</p>
                ) : (
                  optimizeMutation.data.improvedBullets.map((bullet, i) => (
                    <div key={i} className="space-y-3">
                      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
                        <div className="flex-1 bg-muted/30 border border-border/50 p-4 rounded-xl text-sm text-muted-foreground relative">
                          <span className="absolute -top-2.5 left-4 bg-background px-2 text-xs font-medium text-muted-foreground">Original</span>
                          {bullet.original}
                        </div>
                        <div className="hidden lg:flex items-center justify-center shrink-0">
                          <ArrowRight className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1 bg-accent/5 border border-accent/20 p-4 rounded-xl text-sm font-medium text-foreground relative shadow-sm">
                          <span className="absolute -top-2.5 left-4 bg-background px-2 text-xs font-bold text-accent flex items-center">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> Improved
                          </span>
                          {bullet.improved}
                        </div>
                      </div>
                      <div className="flex items-start gap-2 bg-secondary/50 p-3 rounded-lg text-xs text-muted-foreground">
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <p>{bullet.reason}</p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Keywords to Add</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {optimizeMutation.data.keywordsToAdd.map((kw, i) => (
                      <Badge key={i} variant="outline" className="border-accent/30 text-accent bg-accent/5">
                        + {kw}
                      </Badge>
                    ))}
                    {optimizeMutation.data.keywordsToAdd.length === 0 && (
                      <span className="text-sm text-muted-foreground">No missing keywords found!</span>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-primary text-primary-foreground border-none">
                <CardHeader>
                  <CardTitle className="text-lg">AI Strategy</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-primary-foreground/90">
                    {optimizeMutation.data.summary}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}
