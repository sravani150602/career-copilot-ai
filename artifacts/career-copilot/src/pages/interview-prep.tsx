import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useGenerateInterviewPrep, useGetJob } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, Mic, Building2, BookOpen, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const DIFFICULTY_COLORS = {
  easy: "bg-emerald-500/10 text-emerald-700 border-emerald-200 dark:text-emerald-400 dark:border-emerald-800",
  medium: "bg-amber-500/10 text-amber-700 border-amber-200 dark:text-amber-400 dark:border-amber-800",
  hard: "bg-red-500/10 text-red-700 border-red-200 dark:text-red-400 dark:border-red-800",
};

export default function InterviewPrepPage() {
  const { jobId: jobIdStr } = useParams();
  const jobId = parseInt(jobIdStr || "0", 10);
  const { toast } = useToast();
  
  const { data: job } = useGetJob(jobId, {
    query: { enabled: !!jobId, queryKey: ["/api/jobs", jobId] }
  });

  const prepMutation = useGenerateInterviewPrep();
  const [hasGenerated, setHasGenerated] = useState(false);

  useEffect(() => {
    if (jobId && !hasGenerated && !prepMutation.isPending && !prepMutation.isSuccess && !prepMutation.isError) {
      prepMutation.mutate(
        { data: { jobId } },
        {
          onSuccess: () => setHasGenerated(true),
          onError: () => {
            toast({
              variant: "destructive",
              title: "Generation Failed",
              description: "Could not generate interview prep."
            });
          }
        }
      );
    }
  }, [jobId, hasGenerated, prepMutation, toast]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20">
      <Link href={`/jobs/${jobId}`} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-2">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to job
      </Link>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary flex items-center">
            <Mic className="w-8 h-8 mr-3 text-accent" /> Interview Prep
          </h1>
          <p className="text-muted-foreground mt-1">
            Customized questions and strategy for <span className="font-medium text-foreground">{job?.company || "this role"}</span>
          </p>
        </div>
      </div>

      {prepMutation.isPending || (!hasGenerated && !prepMutation.isError) ? (
        <Card className="border-accent bg-accent/5">
          <CardContent className="p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 relative">
              <div className="absolute inset-0 border-4 border-accent/20 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div>
              <h3 className="text-xl font-bold">Building your interview strategy...</h3>
              <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                We're analyzing the job requirements and company profile to predict what they'll ask you.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : prepMutation.isError ? (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-12 text-center">
            <p className="text-destructive font-medium mb-4">Something went wrong while generating prep materials.</p>
            <Button onClick={() => prepMutation.mutate({ data: { jobId } })}>Try Again</Button>
          </CardContent>
        </Card>
      ) : prepMutation.data ? (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader className="border-b bg-card pb-4">
                <CardTitle className="flex items-center text-xl">
                  Technical Questions
                </CardTitle>
                <CardDescription>Domain-specific questions you should be ready for.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Accordion type="multiple" className="w-full">
                  {prepMutation.data.technicalQuestions.map((q, i) => (
                    <AccordionItem key={i} value={`tech-${i}`} className="px-6">
                      <AccordionTrigger className="hover:no-underline text-left py-4">
                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                          <span className="font-semibold text-sm">{q.question}</span>
                          <Badge variant="outline" className={`ml-auto w-fit uppercase text-[10px] ${DIFFICULTY_COLORS[q.difficulty]}`}>
                            {q.difficulty}
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground bg-secondary/30 p-4 rounded-lg mb-4 border">
                        <span className="font-medium text-foreground block mb-1 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1.5 text-accent" /> How to answer:
                        </span>
                        {q.hint}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b bg-card pb-4">
                <CardTitle className="flex items-center text-xl">
                  Behavioral Questions
                </CardTitle>
                <CardDescription>Prepare your STAR method stories for these scenarios.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Accordion type="multiple" className="w-full">
                  {prepMutation.data.behavioralQuestions.map((q, i) => (
                    <AccordionItem key={i} value={`behav-${i}`} className="px-6">
                      <AccordionTrigger className="hover:no-underline text-left py-4">
                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                          <span className="font-semibold text-sm">{q.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground bg-secondary/30 p-4 rounded-lg mb-4 border">
                        <span className="font-medium text-foreground block mb-1 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1.5 text-accent" /> Focus on:
                        </span>
                        {q.hint}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-primary text-primary-foreground border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Building2 className="w-5 h-5 mr-2 opacity-80" /> Company Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-primary-foreground/90 whitespace-pre-wrap">
                  {prepMutation.data.companyInsights}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <BookOpen className="w-5 h-5 mr-2 text-primary" /> Key Topics to Study
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {prepMutation.data.topicsToStudy.map((topic, i) => (
                    <li key={i} className="flex items-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 mr-2 shrink-0"></span>
                      <span className="text-sm font-medium">{topic}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}
