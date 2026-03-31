import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LandingPage from "@/pages/landing";
import { AppLayout } from "@/components/layout";
import DashboardPage from "@/pages/dashboard";
import JobsPage from "@/pages/jobs";
import JobDetailPage from "@/pages/job-detail";
import ResumePage from "@/pages/resume";
import OptimizePage from "@/pages/resume-optimize";
import InterviewPrepPage from "@/pages/interview-prep";
import TrackerPage from "@/pages/tracker";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

function App() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={base}>
          <Switch>
            <Route path="/" component={LandingPage} />
            <Route>
              <AppLayout>
                <Switch>
                  <Route path="/dashboard" component={DashboardPage} />
                  <Route path="/jobs" component={JobsPage} />
                  <Route path="/jobs/:id" component={JobDetailPage} />
                  <Route path="/resume" component={ResumePage} />
                  <Route path="/resume/optimize/:jobId" component={OptimizePage} />
                  <Route path="/interview/:jobId" component={InterviewPrepPage} />
                  <Route path="/tracker" component={TrackerPage} />
                  <Route component={NotFound} />
                </Switch>
              </AppLayout>
            </Route>
          </Switch>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
