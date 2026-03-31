import { Link, useLocation } from "wouter";
import { Briefcase, LayoutDashboard, Search, FileText, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Find Jobs", icon: Search },
  { href: "/tracker", label: "Tracker", icon: Activity },
  { href: "/resume", label: "My Resume", icon: FileText },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card flex-shrink-0 flex md:flex-col p-4 md:p-6 justify-between md:justify-start">
        <div className="flex flex-col gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg group-hover:scale-105 transition-transform">
              <Briefcase size={20} className="text-accent" />
            </div>
            <span className="font-bold text-lg tracking-tight">CareerCopilot</span>
          </Link>

          <nav className="hidden md:flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = location.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="block">
                  <div
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon size={18} />
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
        
        {/* Mobile Navigation */}
        <nav className="flex md:hidden items-center gap-4">
          {NAV_ITEMS.map((item) => {
            const isActive = location.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="block">
                <div
                  className={cn(
                    "p-2 rounded-md transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary"
                  )}
                >
                  <Icon size={20} />
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>
      
      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8 max-w-6xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
