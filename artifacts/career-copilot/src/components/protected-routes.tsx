import { AppLayout } from "@/components/layout";
import { Switch, Route } from "wouter";
import DashboardPage from "@/pages/dashboard";
import JobsPage from "@/pages/jobs";
import JobDetailPage from "@/pages/job-detail";
import ResumePage from "@/pages/resume";
import TrackerPage from "@/pages/tracker";
import OptimizePage from "@/pages/resume-optimize";
import InterviewPrepPage from "@/pages/interview-prep";

function ProtectedRoutes() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/dashboard" component={DashboardPage} />
        <Route path="/jobs" component={JobsPage} />
        <Route path="/jobs/:id" component={JobDetailPage} />
        <Route path="/resume" component={ResumePage} />
        <Route path="/resume/optimize/:jobId" component={OptimizePage} />
        <Route path="/interview/:jobId" component={InterviewPrepPage} />
        <Route path="/tracker" component={TrackerPage} />
      </Switch>
    </AppLayout>
  );
}

export default ProtectedRoutes;