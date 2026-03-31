import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Target, Bookmark, BriefcaseBusiness, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { data: summary, isLoading, error } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-8 text-center text-destructive">
        <p>Failed to load dashboard data. Please try again later.</p>
      </div>
    );
  }

  const stats = [
    { label: "Matched Jobs", value: summary.totalMatches, icon: Target, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Saved Roles", value: summary.savedJobs, icon: Bookmark, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Applications", value: summary.appliedJobs, icon: BriefcaseBusiness, color: "text-primary", bg: "bg-primary/10" },
    { label: "Interviews", value: summary.interviews, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Overview</h1>
        <p className="text-muted-foreground mt-1">Here's what's happening with your job search.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="border-border/50 shadow-sm overflow-hidden">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-full ${stat.bg} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest interactions and application updates.</CardDescription>
          </CardHeader>
          <CardContent>
            {summary.recentActivity.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">No recent activity found.</p>
            ) : (
              <div className="space-y-6">
                {summary.recentActivity.map((activity, i) => (
                  <div key={i} className="flex gap-4 items-start relative">
                    {i !== summary.recentActivity.length - 1 && (
                      <div className="absolute left-2.5 top-6 w-[2px] h-full bg-border/50" />
                    )}
                    <div className="w-5 h-5 rounded-full bg-primary/20 border-2 border-primary mt-0.5 z-10 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt).toLocaleDateString(undefined, {
                          month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Top Matched Skills</CardTitle>
            <CardDescription>Skills employers are looking for right now.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {summary.topMatchedSkills.map((skill, i) => (
                <span 
                  key={i} 
                  className="px-3 py-1 bg-secondary text-secondary-foreground text-xs font-medium rounded-full border border-border/50"
                >
                  {skill}
                </span>
              ))}
              {summary.topMatchedSkills.length === 0 && (
                <p className="text-muted-foreground text-sm">Upload your resume to see skill matches.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
