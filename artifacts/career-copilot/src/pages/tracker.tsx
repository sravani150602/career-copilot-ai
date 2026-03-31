import { useListApplications, useUpdateApplication } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building, Calendar, ExternalLink, MoreHorizontal } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { ApplicationStatus } from "@workspace/api-client-react/src/generated/api.schemas";
import { useToast } from "@/hooks/use-toast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const STATUS_COLORS: Record<string, string> = {
  saved: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700",
  applied: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/50",
  oa: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800/50",
  interview: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800/50",
  offer: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50",
  rejected: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/50"
};

const STATUS_LABELS: Record<string, string> = {
  saved: "Saved",
  applied: "Applied",
  oa: "Online Assessment",
  interview: "Interviewing",
  offer: "Offer Extended",
  rejected: "Rejected"
};

export default function TrackerPage() {
  const { data: applications, isLoading } = useListApplications();
  const updateApp = useUpdateApplication();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleStatusChange = (id: number, newStatus: string) => {
    updateApp.mutate(
      { id, data: { status: newStatus as ApplicationStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/tracker"] });
          toast({ title: "Status Updated", description: "Application status changed." });
        }
      }
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Application Tracker</h1>
          <p className="text-muted-foreground mt-1">Keep track of your active job search.</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="font-semibold text-sm text-muted-foreground p-4">Company & Role</th>
                <th className="font-semibold text-sm text-muted-foreground p-4">Status</th>
                <th className="font-semibold text-sm text-muted-foreground p-4 hidden md:table-cell">Applied Date</th>
                <th className="font-semibold text-sm text-muted-foreground p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                [1, 2, 3].map(i => (
                  <tr key={i}>
                    <td className="p-4"><Skeleton className="h-12 w-48" /></td>
                    <td className="p-4"><Skeleton className="h-8 w-24" /></td>
                    <td className="p-4 hidden md:table-cell"><Skeleton className="h-6 w-24" /></td>
                    <td className="p-4"><Skeleton className="h-8 w-8 ml-auto" /></td>
                  </tr>
                ))
              ) : applications?.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary text-muted-foreground mb-4">
                      <Building className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-medium">No tracked applications</h3>
                    <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-1 mb-4">
                      Save jobs you're interested in or log applications to start tracking your progress.
                    </p>
                    <Link href="/jobs">
                      <Button variant="outline">Find Jobs</Button>
                    </Link>
                  </td>
                </tr>
              ) : (
                applications?.map((app) => (
                  <tr key={app.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-secondary border flex items-center justify-center flex-shrink-0">
                          {app.job.companyLogo ? (
                            <img src={app.job.companyLogo} alt="" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Building className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <Link href={`/jobs/${app.job.id}`} className="font-bold text-primary hover:underline line-clamp-1">
                            {app.job.title}
                          </Link>
                          <div className="text-xs text-muted-foreground flex items-center mt-0.5">
                            {app.job.company}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Select 
                        value={app.status} 
                        onValueChange={(val) => handleStatusChange(app.id, val)}
                      >
                        <SelectTrigger className={`w-[160px] h-8 text-xs font-semibold border ${STATUS_COLORS[app.status]}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(STATUS_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5 mr-1.5" />
                        {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : '—'}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/jobs/${app.job.id}`} className="w-full cursor-pointer flex items-center">
                              <ExternalLink className="w-4 h-4 mr-2 text-muted-foreground" />
                              View Job
                            </Link>
                          </DropdownMenuItem>
                          {/* More actions could go here */}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
