import { Link } from "wouter";
import { ArrowRight, BrainCircuit, Target, BookOpenCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
            <Target size={24} className="text-accent" />
          </div>
          <span className="font-bold text-xl tracking-tight text-primary">CareerCopilot AI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" className="hidden sm:inline-flex">Sign In</Button>
          </Link>
          <Link href="/dashboard">
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-full px-6">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main>
        <section className="container mx-auto px-6 py-20 text-center max-w-4xl">
          <div className="inline-flex items-center rounded-full border border-accent/30 bg-accent/5 px-3 py-1 text-sm font-medium text-accent mb-8">
            <span className="flex h-2 w-2 rounded-full bg-accent mr-2"></span>
            AI-Powered Career Mentor for Students
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground mb-8 leading-tight">
            Stop guessing.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Start landing offers.</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Upload your resume, find the right roles, and get personalized advice on how to improve your chances. It's like having a senior engineer mentoring your job search.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard">
              <Button size="lg" className="rounded-full px-8 h-14 text-base font-semibold w-full sm:w-auto shadow-xl shadow-primary/20">
                Go to Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/resume">
              <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-base font-medium w-full sm:w-auto bg-card hover:bg-secondary">
                Upload Resume First
              </Button>
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="bg-card py-24 border-y">
          <div className="container mx-auto px-6 max-w-6xl">
            <h2 className="text-3xl font-bold text-center mb-16 text-primary">Your end-to-end career toolkit</h2>
            
            <div className="grid md:grid-cols-3 gap-12">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-6">
                  <BrainCircuit className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-xl font-bold">Smart Matching</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We analyze your resume against thousands of jobs to find the ones where you actually stand a chance. No more black holes.
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <Target className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Resume Optimizer</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Tailor your bullets for each specific role. We'll show you exactly which keywords you're missing and how to frame your experience.
                </p>
              </div>

              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-6">
                  <BookOpenCheck className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-xl font-bold">Interview Prep</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Generate technical and behavioral questions tailored to the company and role you're interviewing for.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
