import { useState } from "react";
import { useListJobs } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Building, Briefcase } from "lucide-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ListJobsWorkMode, ListJobsJobType } from "@workspace/api-client-react/src/generated/api.schemas";

export default function JobsPage() {
  const [search, setSearch] = useState("");
  const [workMode, setWorkMode] = useState<ListJobsWorkMode | "any">("any");
  const [jobType, setJobType] = useState<ListJobsJobType | "any">("any");

  const { data, isLoading } = useListJobs({
    search: search || undefined,
    workMode: workMode !== "any" ? workMode : undefined,
    jobType: jobType !== "any" ? jobType : undefined,
    limit: 50
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Find Jobs</h1>
          <p className="text-muted-foreground mt-1">Discover roles matched to your profile.</p>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search role, company, or keywords..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={workMode} onValueChange={(val) => setWorkMode(val as ListJobsWorkMode | "any")}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Work Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any Mode</SelectItem>
              <SelectItem value="remote">Remote</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
              <SelectItem value="onsite">On-site</SelectItem>
            </SelectContent>
          </Select>
          <Select value={jobType} onValueChange={(val) => setJobType(val as ListJobsJobType | "any")}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Job Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any Type</SelectItem>
              <SelectItem value="full-time">Full-time</SelectItem>
              <SelectItem value="internship">Internship</SelectItem>
              <SelectItem value="part-time">Part-time</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-40 rounded-xl w-full" />)}
        </div>
      ) : (
        <div className="grid gap-4">
          {data?.jobs.map((job) => (
            <Link key={job.id} href={`/jobs/${job.id}`}>
              <Card className="group cursor-pointer hover:border-primary/50 transition-colors border-border/50 shadow-sm hover:shadow-md">
                <CardContent className="p-6 flex flex-col md:flex-row gap-6">
                  <div className="w-16 h-16 rounded-xl bg-secondary border border-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {job.companyLogo ? (
                      <img src={job.companyLogo} alt={job.company} className="w-full h-full object-cover" />
                    ) : (
                      <Building className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div>
                      <h3 className="text-xl font-bold text-primary group-hover:text-accent transition-colors">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-muted-foreground">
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
                        {job.salaryMin && job.salaryMax && (
                          <span className="flex items-center font-mono bg-green-500/10 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-md">
                            ${(job.salaryMin/1000).toFixed(0)}k - ${(job.salaryMax/1000).toFixed(0)}k
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {job.requirements.slice(0, 4).map((req, i) => (
                        <Badge key={i} variant="secondary" className="font-normal text-xs">{req}</Badge>
                      ))}
                      {job.requirements.length > 4 && (
                        <Badge variant="outline" className="text-xs">+{job.requirements.length - 4} more</Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center justify-center md:justify-start gap-4">
                    {/* Placeholder for Match Score. Will add real data if API allows or just visual for now */}
                    <div className="flex flex-col items-center justify-center p-3 bg-secondary rounded-lg border border-border">
                      <span className="text-2xl font-bold font-mono">--</span>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Match</span>
                    </div>
                    <Button variant="ghost" className="hidden md:inline-flex w-full group-hover:bg-primary/5">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}

          {data?.jobs.length === 0 && (
            <div className="text-center py-12 px-4 border rounded-xl border-dashed">
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-medium">No jobs found</h3>
              <p className="text-muted-foreground">Try adjusting your filters or search terms.</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
